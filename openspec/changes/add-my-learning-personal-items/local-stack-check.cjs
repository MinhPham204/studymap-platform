const {login}=require('../add-community-topics-and-posts/local-community-auth.cjs');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const base='http://localhost:8090/roadmap';const root='/learning/api/v1/my-learning';
const prefix='ml-test-'+new Date().toISOString().replace(/[^0-9]/g,'').slice(0,14);
const result={date:new Date().toISOString(),prefix,checks:[],records:[],snapshots:{},notRun:[]};
async function call(label,method,path,token,body,expected=200){
 const response=await fetch(base+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`} : {}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
 const raw=await response.text();let data;try{data=JSON.parse(raw)}catch{data={};}
 result.checks.push({label,method,path,status:response.status,expected,code:data.code,pass:response.status===expected});console.log(`${response.status===expected?'PASS':'FAIL'} ${label}: HTTP ${response.status}`);
 if(response.status!==expected)throw Error(`${label}: HTTP ${response.status}, code ${data.code}`);return data.result;
}
function record(collection,id,payload){if(!id)throw Error('Missing record id');result.records.push({collection,id,payload});}
function mongo(script){return JSON.parse(execFileSync('docker',['exec','memap-mongo','mongosh','--quiet','roadmap_service','--eval',script],{encoding:'utf8'}).trim());}
function assert(condition,message){if(!condition)throw Error(message);}
(async()=>{
 const teacher=await login('teacher-test'),student=await login('student-test');const subject=JSON.parse(Buffer.from(student.split('.')[1],'base64url').toString()).sub;
 const rid='local-accounts-v1-d32b463f-course-1';const published=await call('Read local Published fixture','GET',`/api/roadmap/${rid}/published`,teacher);const node=published.nodes.find(n=>n.resources?.length)||published.nodes[0];assert(node?.nodeId,'No Published node');const nid=node.nodeId;result.source={roadmapId:rid,nodeId:nid,publishEventId:published.publishEventId};
 const progressScript=`print(JSON.stringify(db.NodeProgressTracking.find({userId:${JSON.stringify(subject)},roadmapId:${JSON.stringify(rid)},nodeId:${JSON.stringify(nid)}}).sort({_id:1}).toArray()));`;
 result.snapshots.progressBefore=mongo(progressScript);
 await call('No-token list rejected','GET',root+'/items',null,undefined,401);
 await call('No-token save rejected','PUT',root+'/items',null,{roadmapId:rid,nodeId:nid,note:prefix},401);
 const note=prefix+'-student-only';const payload={roadmapId:rid,nodeId:nid,bookmarked:true,note};
 const item=await call('Student saves bookmark and note','PUT',root+'/items',student,payload);record('MyLearningItem',item.id,payload);assert(item.note===note&&item.bookmarked,'Saved flags/note mismatch');assert(!('userId' in item)&&!('content' in item),'Private API exposes identity/lesson');
 const state=await call('Reload node through Spring repository','GET',root+`/node-state?roadmapId=${rid}&nodeId=${nid}`,student);assert(state.item?.id===item.id&&state.item.note===note,'Repository roundtrip failed');
 const teacherState=await call('Roadmap owner cannot read student state','GET',root+`/node-state?roadmapId=${rid}&nodeId=${nid}`,teacher);assert(teacherState.item===null,'Roadmap owner saw student note');
 const search=await call('Owner search does not reveal student note','GET',root+`/items?q=${encodeURIComponent(note)}`,teacher);assert(search.data.length===0,'Owner search leaked note');
 await call('Owner cannot delete direct student ID','DELETE',root+`/items/${item.id}`,teacher,undefined,404);
 const spoof={roadmapId:rid,nodeId:nid,id:item.id,userId:subject,note:prefix+'-teacher-only'};const own=await call('Body identity cannot modify another user','PUT',root+'/items',teacher,spoof);assert(own.id!==item.id,'Body identity overrode JWT');record('MyLearningItem',own.id,{roadmapId:rid,nodeId:nid,note:spoof.note});
 const unchanged=await call('Student note unchanged after owner write','GET',root+`/node-state?roadmapId=${rid}&nodeId=${nid}`,student);assert(unchanged.item.note===note,'Student note changed by teacher');
 await call('Set needs review independently','PUT',root+'/items',student,{roadmapId:rid,nodeId:nid,needsReview:true});
 const reviewed=await call('Reload review keeps bookmark and note','GET',root+`/node-state?roadmapId=${rid}&nodeId=${nid}`,student);assert(reviewed.item.needsReview&&reviewed.item.bookmarked&&reviewed.item.note===note,'Marks not independent');
 result.snapshots.progressAfter=mongo(progressScript);assert(JSON.stringify(result.snapshots.progressBefore)===JSON.stringify(result.snapshots.progressAfter),'Review changed progress records');
 if(!result.snapshots.progressBefore.some(p=>p.trackingStatus==='DONE'))result.notRun.push('DONE case: selected local test node has no DONE record; no artificial completion or legacy bypass used. Progress unchanged was verified for actual pre-existing state.');
 for(const suffix of ['A','B']){
  const body={name:prefix+'-'+suffix,description:'Disposable My Learning allocation test'};const classroom=await call('Create prefixed test class '+suffix,'POST','/api/classes',teacher,body,201);record('Classroom',classroom.classId,body);
  await call('Student joins test class '+suffix,'POST','/api/classes/join',student,{code:classroom.joinCode});
  const allocation=await call('Create test allocation '+suffix,'POST',`/api/classes/${classroom.classId}/allocations`,teacher,{roadmapId:rid},201);record('ClassRoadmapAllocation',allocation.allocationId,{classId:classroom.classId,roadmapId:rid});
  const request={roadmapId:rid,nodeId:nid,allocationId:allocation.allocationId,note:prefix+'-allocation-'+suffix};const allocated=await call('Save allocation note '+suffix,'PUT',root+'/items',student,request);record('MyLearningItem',allocated.id,request);assert(allocated.classId===classroom.classId,'classId must come from allocation');assert(allocated.id!==item.id,'Allocation merged with self-study');
  const loaded=await call('Reload allocation '+suffix,'GET',root+`/node-state?roadmapId=${rid}&nodeId=${nid}&allocationId=${allocation.allocationId}`,student);assert(loaded.item?.note===request.note,'Allocation note mixed');
 }
 const allocated=result.records.filter(r=>r.collection==='MyLearningItem'&&r.payload.allocationId);assert(allocated.length===2&&allocated[0].id!==allocated[1].id,'Two allocations merged');
 if(node.resources?.length){const resource=node.resources[0];const request={roadmapId:rid,nodeId:nid,resourceUrl:resource.url,bookmarked:true};const saved=await call('Bookmark Published resource','PUT',root+'/items',student,request);record('MyLearningItem',saved.id,request);const restored=await call('Reload resource bookmark','GET',root+`/node-state?roadmapId=${rid}&nodeId=${nid}`,student);assert(restored.resources.some(r=>r.url===resource.url.trim()&&r.bookmarked),'Resource bookmark missing');const cleared=await call('Remove final resource mark','PUT',root+'/items',student,{...request,bookmarked:false});assert(cleared==null,'Empty item not removed');result.records.find(r=>r.id===saved.id).removedByApi=true;}
 else result.notRun.push('Published fixture node has no resource; resource API covered by unit tests, stack resource case NOT RUN.');
 const ids=result.records.filter(r=>r.collection==='MyLearningItem').map(r=>r.id);result.snapshots.items=mongo(`print(JSON.stringify(db.MyLearningItem.find({_id:{$in:${JSON.stringify(ids)}}}).toArray()));`);assert(result.snapshots.items.some(i=>i._id===item.id&&i.user_id===subject&&i.note===note&&i.needs_review===true),'Mongo snake_case mapping mismatch');
 result.snapshots.indexes=mongo('print(JSON.stringify(db.MyLearningItem.getIndexes().map(i=>({name:i.name,key:i.key}))));');
 for(const collection of ['Classroom','ClassRoadmapAllocation']){const selected=result.records.filter(r=>r.collection===collection).map(r=>r.id);result.snapshots[collection]=mongo(`print(JSON.stringify(db.getCollection(${JSON.stringify(collection)}).find({_id:{$in:${JSON.stringify(selected)}}},{joinCode:0}).toArray()));`);}
 await call('No-token delete rejected','DELETE',root+`/items/${item.id}`,null,undefined,401);
 const literal=await call('Literal regex search remains private','GET',root+'/items?q=.*',student);assert(!literal.data.some(i=>i.note===note),'Regex query matched arbitrary note');
 result.notRun.push('Browser UI E2E: NOT RUN; user manual test required.');result.pass=true;
})().catch(error=>{result.pass=false;result.failure=error.message;console.error(error.message);process.exitCode=1;}).finally(()=>fs.writeFileSync(__dirname+'/LOCAL-STACK-RESULTS.json',JSON.stringify(result,null,2)));

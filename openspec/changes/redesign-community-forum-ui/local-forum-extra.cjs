const fs=require('fs'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const {login}=require('../add-community-topics-and-posts/local-community-auth.cjs');
const file=__dirname+'/LOCAL-STACK-RESULTS.json',out=JSON.parse(fs.readFileSync(file,'utf8')),root='/learning/api/v1/community';
const save=()=>fs.writeFileSync(file,JSON.stringify(out,null,2));
function mongo(script){return JSON.parse(execFileSync('docker',['exec','memap-mongo','mongosh','--quiet','roadmap_service','--eval',script],{encoding:'utf8'}).trim());}
function check(label,value){out.checks.push({label,pass:!!value});save();assert(value,label);console.log('PASS '+label);}
async function call(label,method,url,token,body,status=200){const r=await fetch('http://localhost:8090/roadmap'+url,{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});const data=await r.json();out.checks.push({label,status:r.status,pass:r.status===status});save();assert.equal(r.status,status,label);return data.result;}
function record(collection,value){out.records.push({collection,id:value.id});save();return value;}
(async()=>{
 const teacher=await login('teacher-test'),student=await login('student-test');const prefix=out.prefix;
 const own=await call('Read dedicated local source fixture','GET','/api/roadmap/my-roadmap?page=1&size=100',teacher);
 const source=own.data.find(r=>r.id==='local-accounts-v1-d32b463f-teacher-draft');check('Whitelisted test source is private',source?.scope==='GROUP');
 out.existingSourceFixture={id:source.id,originalScope:source.scope};save();
 const topic=out.records.find(r=>r.collection==='CommunityTopic').id;
 await call('Reject private source','POST',root+`/topics/${topic}/posts`,student,{postType:'POST',title:prefix+'-private',body:'x',sourceRoadmapId:source.id},400);
 let changed=false;try{
  await call('Expose only dedicated fixture temporarily','PATCH',`/api/roadmap/${source.id}/scope?scope=PUBLIC`,teacher);changed=true;
  const post=record('CommunityPost',await call('Attach public source','POST',root+`/topics/${topic}/posts`,student,{postType:'POST',title:prefix+'-source',body:'<p>source</p>',bodyFormat:'HTML',sourceRoadmapId:source.id}));
  check('Public source preview',post.source?.status==='AVAILABLE'&&post.source.name===source.name);
  await call('Restore dedicated fixture private','PATCH',`/api/roadmap/${source.id}/scope?scope=GROUP`,teacher);changed=false;out.existingSourceFixture.restored=true;save();
  const read=await call('Read source now private','GET',root+`/posts/${post.id}`,student);check('Private source no metadata',read.source?.status==='UNAVAILABLE'&&!('name' in read.source)&&!('description' in read.source));
 }finally{if(changed){await call('Finally restore scope','PATCH',`/api/roadmap/${source.id}/scope?scope=GROUP`,teacher);out.existingSourceFixture.restored=true;save();}}
 const t=record('CommunityTopic',await call('Create tie fixture topic','POST',root+'/topics',teacher,{name:prefix+'-ties'}));const ids=[];
 for(let i=0;i<2;i++)ids.push(record('CommunityPost',await call('Create tie post','POST',root+`/topics/${t.id}/posts`,student,{postType:'POST',title:prefix+'-tie-'+i,body:'tie'})).id);
 const updated=mongo(`const ids=${JSON.stringify(ids)}.map(x=>ObjectId(x));const r=db.CommunityPost.updateMany({_id:{$in:ids},topic_id:${JSON.stringify(t.id)},title:{$regex:${JSON.stringify('^'+prefix+'-tie-')}}},{$set:{created_at:ISODate('2026-11-08T00:00:00Z')}});print(JSON.stringify({matched:r.matchedCount}));`);check('Only own tie fixtures adjusted',updated.matched===2);out.fixtureAdjustments={postIds:ids,createdAt:'2026-11-08T00:00:00Z'};
 for(const sort of ['recent','replies']){const a=await call('Tie '+sort+' page1','GET',root+`/posts?topicId=${t.id}&sort=${sort}&size=1&page=1`,student),b=await call('Tie '+sort+' page2','GET',root+`/posts?topicId=${t.id}&sort=${sort}&size=1&page=2`,student);check(sort+' tie ID order and stable pages',[a.data[0].id,b.data[0].id].join(',')===ids.slice().sort().reverse().join(','));}
 out.explain=mongo(`print(JSON.stringify(db.CommunityPost.find({topic_id:${JSON.stringify(t.id)},deleted:false}).sort({reply_count:-1,created_at:-1,_id:-1}).hint('idx_community_topic_replies').explain('executionStats').queryPlanner.winningPlan));`);
 const deleted=mongo(`const r=db.CommunityTopic.updateOne({_id:ObjectId(${JSON.stringify(t.id)}),name:${JSON.stringify(prefix+'-ties')}},{$set:{deleted:true}});print(JSON.stringify({matched:r.matchedCount}));`);check('Only own topic deletion fixture adjusted',deleted.matched===1);out.deletedTopicFixture=t.id;save();await call('Deleted topic404','GET',root+`/posts?topicId=${t.id}`,student,null,404);
 out.extraPass=true;
})().catch(e=>{out.extraPass=false;out.extraFailure=e.message;console.error('FAIL '+e.message);process.exitCode=1;}).finally(save);

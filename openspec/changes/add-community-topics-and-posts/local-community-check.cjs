const {login}=require('./local-community-auth.cjs');
const fs=require('node:fs');
const gateway='http://localhost:8090/roadmap';const root='/learning/api/v1/community';
const evidence={date:new Date().toISOString(),checks:[],records:[]};
async function call(label,method,path,token,body,expected=200){
 const r=await fetch(gateway+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`} : {}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
 const text=await r.text();let data;try{data=JSON.parse(text)}catch{data={};}
 evidence.checks.push({label,method,path,status:r.status,expected,code:data.code,pass:r.status===expected});console.log(`${r.status===expected?'PASS':'FAIL'} ${label}: HTTP ${r.status}`);
 if(r.status!==expected)throw Error(`${label}: expected ${expected}, got ${r.status}, code ${data.code}`);return data.result;
}
function record(collection,value){if(!value?.id)throw Error(`Missing ${collection} ID`);evidence.records.push({collection,id:value.id});return value;}
(async()=>{
 const teacher=await login('teacher-test'),student=await login('student-test');
 await call('No token POST rejected','POST',root+'/topics',null,{name:'Unauthorized probe'},401);
 const topic=record('CommunityTopic',await call('Teacher creates topic','POST',root+'/topics',teacher,{name:'Trở thành Backend Engineer',description:'Community 4.1 local integration test'}));
 await call('Student cannot create topic','POST',root+'/topics',student,{name:'Student forbidden'},403);
 const post=record('CommunityPost',await call('Student question without roadmap','POST',root+`/topics/${topic.id}/posts`,student,{postType:'QUESTION',title:'[Community 4.1 test] Học backend bắt đầu từ đâu?',body:'Câu hỏi thử local, không gắn roadmap.'}));
 if(post.source)throw Error('Unexpected source on independent question');
 const reply=record('CommunityReply',await call('Teacher replies','POST',root+`/posts/${post.id}/replies`,teacher,{body:'Bắt đầu với HTTP và API, sau đó học database.'}));
 const read=await call('Reply count reflects teacher reply','GET',root+`/posts/${post.id}`,student);if(read.replyCount!==1)throw Error('replyCount must be 1');
 await call('Teacher cannot delete student post','DELETE',root+`/posts/${post.id}`,teacher,undefined,403);
 const categories=await call('Read existing roadmap categories','GET','/api/roadmap-category',teacher);const category=(Array.isArray(categories)?categories:categories.data)?.[0];if(!category?.id)throw Error('No category available');
 const roadmap=record('RoadMap',await call('Create dedicated private test roadmap','POST','/api/roadmap',teacher,{roadmapCategoryId:category.id,name:'[Community 4.1 test] Source roadmap',description:'Dedicated local test source; no shared fixture modified.'}));
 await call('Private roadmap source rejected','POST',root+`/topics/${topic.id}/posts`,student,{postType:'POST',title:'Private source probe',body:'Must not be created',sourceRoadmapId:roadmap.id},400);
 await call('Teacher makes dedicated source public','PATCH',`/api/roadmap/${roadmap.id}/scope?scope=PUBLIC`,teacher);
 const sourced=record('CommunityPost',await call('Attach public roadmap','POST',root+`/topics/${topic.id}/posts`,student,{postType:'POST',title:'[Community 4.1 test] Public source',body:'Public source preview test',sourceRoadmapId:roadmap.id}));
 if(sourced.source?.status!=='AVAILABLE'||sourced.source?.name!==roadmap.name)throw Error('Public source preview missing');
 await call('Teacher returns dedicated source to private','PATCH',`/api/roadmap/${roadmap.id}/scope?scope=GROUP`,teacher);
 const unavailable=await call('Read after public source becomes private','GET',root+`/posts/${sourced.id}`,student);
 if(unavailable.source?.status!=='UNAVAILABLE'||'name' in unavailable.source||'description' in unavailable.source)throw Error('Private source metadata leaked');
 const replies=await call('Read replies persisted','GET',root+`/posts/${post.id}/replies`,student);if(!replies.data.some(r=>r.id===reply.id))throw Error('Reply missing');
 evidence.pass=true;
})().catch(e=>{evidence.pass=false;evidence.failure=e.message;console.error(e.message);process.exitCode=1;}).finally(()=>{fs.writeFileSync(__dirname+'/local-community-4.1-results.json',JSON.stringify(evidence,null,2));});

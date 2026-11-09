const fs=require('fs'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const {login}=require('../add-community-topics-and-posts/local-community-auth.cjs');
const file=__dirname+'/LOCAL-STACK-RESULTS.json',out=JSON.parse(fs.readFileSync(file,'utf8')),root='/learning/api/v1/community';
const save=()=>fs.writeFileSync(file,JSON.stringify(out,null,2));
async function call(label,method,url,token,body,status=200){const r=await fetch('http://localhost:8090/roadmap'+url,{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});const data=await r.json();out.checks.push({label,status:r.status,pass:r.status===status});save();assert.equal(r.status,status,label);return data.result;}
function record(collection,value){out.records.push({collection,id:value.id});save();return value;}
function check(label,value){out.checks.push({label,pass:!!value});save();assert(value,label);console.log('PASS '+label);}
function doc(id){return JSON.parse(execFileSync('docker',['exec','memap-mongo','mongosh','--quiet','roadmap_service','--eval',`print(JSON.stringify(db.CommunityPost.findOne({_id:ObjectId(${JSON.stringify(id)})})));`],{encoding:'utf8'}).trim());}
(async()=>{
 const student=await login('student-test'),topic=out.records.find(r=>r.collection==='CommunityTopic').id,id=out.records.find(r=>r.collection==='file_metadata').id;
 const request={postType:'POST',title:out.prefix+'-image-limits',bodyFormat:'HTML',body:'<p>Five</p>'+`<img src="/storage/file/${id}/access">`.repeat(5)};
 const five=record('CommunityPost',await call('Five images accepted','POST',root+`/topics/${topic}/posts`,student,request));check('Five image tags in Mongo',(doc(five.id).body.match(/<img /g)||[]).length===5);
 await call('Six images rejected','POST',root+`/topics/${topic}/posts`,student,{...request,body:request.body+`<img src="/storage/file/${id}/access">`},400);
 const probe=record('CommunityPost',await call('Create source filter probe','POST',root+`/topics/${topic}/posts`,student,{...request,title:out.prefix+'-url-probe',body:'<p>Probe</p>'}));
 const invalid=[`/storage/file/550e8400-e29b-41d4-a716-446655440000/access`,`/storage/file/${id}/access?q=1`,`/storage/file/${id}/access#x`,`/storage/file/../${id}/access`,`https://localhost:8090/storage/file/${id}/access`,`data:image/png;base64,AA`];
 for(let i=0;i<invalid.length;i++){await call('Invalid image URL '+i,'PUT',root+`/posts/${probe.id}`,student,{title:out.prefix+'-url-probe',body:'<p>Probe</p><img src="'+invalid[i]+'">',bodyFormat:'HTML'});check('Invalid image URL removed in Mongo '+i,!doc(probe.id).body.includes('<img'));}
 const reply=record('CommunityReply',await call('Plain reply with markup','POST',root+`/posts/${probe.id}/replies`,student,{body:'<b>'+out.prefix+'-literal</b>'}));const read=await call('Reload plain reply','GET',root+`/posts/${probe.id}/replies`,student);check('Reply remains literal text',read.data.some(r=>r.id===reply.id&&r.body===reply.body));
 out.limitsPass=true;
})().catch(e=>{out.limitsPass=false;out.limitsFailure=e.message;console.error('FAIL '+e.message);process.exitCode=1;}).finally(save);

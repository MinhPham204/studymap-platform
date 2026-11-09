const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {execFileSync}=require('child_process');
const {login}=require('../add-community-topics-and-posts/local-community-auth.cjs');
const prefix='community-forum-test-'+Date.now(),root='/learning/api/v1/community';
const out={prefix,date:new Date().toISOString(),checks:[],records:[],mongo:[],notRun:['7.4 browser E2E: NOT RUN'],pass:false};
const persist=()=>fs.writeFileSync(path.join(__dirname,'LOCAL-STACK-RESULTS.json'),JSON.stringify(out,null,2));
function record(collection,value){const id=value.id??value.fileId;if(!id)throw Error('Missing ID');out.records.push({collection,id});persist();return value;}
function check(label,condition){out.checks.push({label,pass:!!condition});persist();assert(condition,label);console.log('PASS '+label);}
function mongo(script){return JSON.parse(execFileSync('docker',['exec','memap-mongo','mongosh','--quiet','roadmap_service','--eval',script],{encoding:'utf8'}).trim());}
async function call(label,method,url,token,body,status=200){const response=await fetch('http://localhost:8090/roadmap'+url,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});const responseText=await response.text();let data={};try{data=JSON.parse(responseText);}catch{}out.checks.push({label,method,url,status:response.status,code:data.code,pass:response.status===status});persist();assert.equal(response.status,status,label+' code '+data.code);console.log('PASS '+label);return data.result;}
const postDoc=id=>mongo(`const p=db.CommunityPost.findOne({$or:[{_id:${JSON.stringify(id)}},{_id:ObjectId(${JSON.stringify(id)})}]});if(p)p.reply_count=Number(p.reply_count.toString());print(JSON.stringify(p));`);
(async()=>{
 const teacher=await login('teacher-test'),student=await login('student-test');
 await call('No-token GET 401','GET',root+'/posts',null,null,401);await call('No-token POST 401','POST',root+'/topics',null,{name:prefix},401);
 await call('Student topic 403','POST',root+'/topics',student,{name:prefix},403);
 const t1=record('CommunityTopic',await call('Create topic A','POST',root+'/topics',teacher,{name:prefix+'-A'}));
 const t2=record('CommunityTopic',await call('Create topic B','POST',root+'/topics',teacher,{name:prefix+'-B'}));
 const create=async(t,title,postType='POST',extra={})=>record('CommunityPost',await call('Create '+title,'POST',root+`/topics/${t}/posts`,student,{postType,title:prefix+'-'+title,body:'<p>Safe</p>',bodyFormat:'HTML',...extra}));
 const a=await create(t1.id,'A','QUESTION'),b=await create(t1.id,'B'),c=await create(t2.id,'C');
 await call('Teacher cannot edit student post','PUT',root+`/posts/${a.id}`,teacher,{title:'Rejected',body:'Rejected'},403);
 await call('Teacher cannot delete student post','DELETE',root+`/posts/${a.id}`,teacher,null,403);
 for(let i=0;i<3;i++)record('CommunityReply',await call('Create reply '+i,'POST',root+`/posts/${a.id}/replies`,student,{body:prefix+'-reply-'+i}));
 const replies=out.records.filter(r=>r.collection==='CommunityReply');await call('Delete one reply','DELETE',root+`/replies/${replies[0].id}`,student);
 let doc=postDoc(a.id);check('Real Mongo reply_count two',doc.reply_count===2);out.mongo.push({stage:'after delete',post:doc});
 await call('Edit title preserves count','PUT',root+`/posts/${a.id}`,student,{title:prefix+'-edited',body:'<p>Safe</p>',bodyFormat:'HTML'});doc=postDoc(a.id);check('Real Mongo count remains two after edit',doc.reply_count===2);out.mongo.push({stage:'after edit',post:doc});
 const feed=await call('Feed replies sort','GET',root+`/posts?topicId=${t1.id}&sort=replies`,student);check('Reply sort uses real count',feed.data[0].id===a.id&&feed.data[0].topicName===t1.name);
 const recent=await call('Recent feed','GET',root+`/posts?topicId=${t1.id}`,student);check('Recent sort descending',recent.data[0].id===b.id);
 const q=await call('Filter question','GET',root+`/posts?topicId=${t1.id}&type=QUESTION`,student);check('Type filter count',q.totalElements===1&&q.data[0].id===a.id);
 const all=await call('All topics feed','GET',root+'/posts',student);check('All includes both topics',all.data.some(p=>p.id===a.id)&&all.data.some(p=>p.id===c.id));
 check('Size clamp50',(await call('Clamp size','GET',root+`/posts?topicId=${t1.id}&size=500`,student)).pageSize===50);
 for(const sort of ['recent','replies']){const one=await call(sort+' page1','GET',root+`/posts?topicId=${t1.id}&sort=${sort}&size=1&page=1`,student),two=await call(sort+' page2','GET',root+`/posts?topicId=${t1.id}&sort=${sort}&size=1&page=2`,student);check(sort+' pages stable',one.data[0].id!==two.data[0].id);}
 await call('Missing topic404','GET',root+'/posts?topicId='+prefix+'-missing',student,null,404);
 const payloads=['<script>bad()</script>','<img src=x onerror=bad()>','<a href="javascript:bad()">x</a>','<img src="data:image/png;base64,AA">','<img src="https://evil.test/x">','<p style="color:red" class=x>x</p>','<iframe src=x></iframe>','<svg onload=bad()>x</svg>','<math><mtext><table><mglyph><style><!--</style><img title="--><img src=x onerror=bad()>">'];
 for(let i=0;i<payloads.length;i++){
  const body='<p>Safe</p>'+payloads[i];const p=await create(t1.id,'xss-'+i,'POST',{body});
  await call('Edit XSS '+i,'PUT',root+`/posts/${p.id}`,student,{title:prefix+'-xss-edit-'+i,body,bodyFormat:'HTML'});
  const saved=postDoc(p.id);check('Mongo sanitized payload '+i,!/<(?:script|iframe|svg|math|style)\b|\son\w+=|\sstyle=|javascript:|data:image|evil\.test/.test(saved.body)&&saved.body_format==='HTML');out.mongo.push({stage:'sanitize-'+i,post:saved});
 }
 const plain=await create(t2.id,'plain','POST',{body:'<strong>Literal</strong><script>literal</script>',bodyFormat:null});check('PLAIN preserved response',plain.bodyFormat==='PLAIN'&&plain.body.includes('<script>'));const plainDoc=postDoc(plain.id);check('PLAIN preserved Mongo',plainDoc.body===plain.body&&plainDoc.body_format==='PLAIN');out.mongo.push({stage:'plain',post:plainDoc});
 await call('Reject depth','POST',root+`/topics/${t1.id}/posts`,student,{postType:'POST',title:prefix+'-depth',body:'<ul>'.repeat(24000)+'x',bodyFormat:'HTML'},400);
 const files=[];
 for(const [extension,type] of [['png','image/png'],['jpg','image/jpeg'],['webp','image/webp']]){
  const bytes=fs.readFileSync(path.join(__dirname,'fixtures','community-forum-test-image.'+extension)),form=new FormData();form.append('file',new Blob([bytes],{type}),prefix+'.'+extension);
  const response=await fetch('http://localhost:8090/storage/file/upload',{method:'POST',headers:{Authorization:'Bearer '+student},body:form,signal:AbortSignal.timeout(30000)});const data=await response.json();check('Upload '+extension,response.ok&&!!data.result?.fileId);const file=record('file_metadata',data.result);check('ObjectId '+extension,/^[0-9a-fA-F]{24}$/.test(file.fileId));
  const access=await fetch('http://localhost:8090/storage/file/'+file.fileId+'/access');check('Public access '+extension,access.status===200&&access.headers.get('content-type')?.startsWith(type));check('Image bytes '+extension,Buffer.from(await access.arrayBuffer()).equals(bytes));files.push(file.fileId);
 }
 const imageBody='<p>Images</p>'+files.map(id=>`<img src="/storage/file/${id}/access">`).join('');const imagePost=await create(t2.id,'images','POST',{body:imageBody});
 await call('Image post edit roundtrip','PUT',root+`/posts/${imagePost.id}`,student,{title:prefix+'-images-edited',body:imagePost.body,bodyFormat:'HTML'});const stored=postDoc(imagePost.id);check('Mongo relative image roundtrip',!stored.body.includes('http')&&files.every(id=>stored.body.includes('/storage/file/'+id+'/access'))&&stored.body_format==='HTML');out.mongo.push({stage:'images',post:stored});
 const names=['idx_community_feed_recent','idx_community_feed_replies','idx_community_topic_recent','idx_community_topic_replies'];out.indexes=mongo('print(JSON.stringify(db.CommunityPost.getIndexes().map(i=>({name:i.name,key:i.key}))));');check('Four real indexes',names.every(n=>out.indexes.some(i=>i.name===n)));
 await call('Delete post','DELETE',root+`/posts/${b.id}`,student);await call('Deleted read404','GET',root+`/posts/${b.id}`,student,null,404);const after=await call('Feed omits deleted','GET',root+`/posts?topicId=${t1.id}`,student);check('Deleted absent',!after.data.some(p=>p.id===b.id));
 out.pass=true;
})().catch(e=>{out.failure=e.message;console.error('FAIL '+e.message);process.exitCode=1;}).finally(persist);

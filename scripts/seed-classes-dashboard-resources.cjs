const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {login}=require('../openspec/changes/add-community-topics-and-posts/local-community-auth.cjs');
const deps=require('node:module').createRequire(path.resolve(__dirname,'../memap-frontend/package.json'));
const {HocuspocusProvider,HocuspocusProviderWebsocket}=deps('@hocuspocus/provider');
const Y=deps('yjs'),WS=deps('ws');
const inventoryFile=path.resolve(__dirname,'../openspec/changes/add-classes-dashboard-overview/demo-resources-inventory.json');
const classInventoryFile=path.resolve(__dirname,'../openspec/changes/add-classes-dashboard-overview/demo-inventory.json');
(async()=>{
 // Chỉ gắn tài liệu vào các lớp mẫu đã được seed-classes-dashboard-demo.cjs ghi lại.
 if(!fs.existsSync(classInventoryFile))throw Error('Run seed-classes-dashboard-demo.cjs first');
 const sampleClassIds=new Set(JSON.parse(fs.readFileSync(classInventoryFile)).classes.map(c=>c.classId));
 const teacher=await login('teacher-test'),student=await login('student-test');
 async function api(token,p,method='GET',body){
  const r=await fetch('http://localhost:8090/roadmap/api/'+p,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  const b=await r.json();if(!r.ok||b.code!==1000)throw Error(method+' '+p+' HTTP '+r.status+' code '+b.code);return b.result;
 }
 const state=fs.existsSync(inventoryFile)?JSON.parse(fs.readFileSync(inventoryFile)):{};
 const save=()=>fs.writeFileSync(inventoryFile,JSON.stringify(state,null,2));
 if(!state.roadmapId){
  const source=await api(teacher,'roadmap/local-accounts-v1-d32b463f-course-2/published');
  const roadmap=await api(teacher,'roadmap','POST',{name:'Java and SQL Study Resources',description:'Reference materials for Java programming and relational database practice.',roadmapCategoryId:source.category.id});
  state.roadmapId=roadmap.id; save();
 }
 const socket=new HocuspocusProviderWebsocket({url:'ws://127.0.0.1:1234',WebSocketPolyfill:WS});
 const doc=new Y.Doc();let provider;
 try{
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Draft sync timeout')),15000);
   provider=new HocuspocusProvider({websocketProvider:socket,name:state.roadmapId,document:doc,token:teacher,
    onSynced:()=>{clearTimeout(timer);resolve();},onAuthenticationFailed:()=>{clearTimeout(timer);reject(Error('Draft permission failed'));}});
   provider.attach();
  });
  doc.transact(()=>{
   for(const n of [
    {nodeId:'demo-java-topic',label:'Java programming foundations',content:'Read the Java language guide and review collections before completing the lab.',
     nodeType:'TOPIC_NODE',resources:[{resourceId:'demo-java-guide',title:'Java language and collections guide',url:'https://dev.java/learn/',kind:'REFERENCE',purpose:'LESSON',required:false,order:0}],style:{position:{x:0,y:0}}},
    {nodeId:'demo-sql-topic',label:'SQL and relational design',content:'Study the PostgreSQL tutorial and practice JOIN queries.',
     nodeType:'TOPIC_NODE',resources:[{resourceId:'demo-postgres-guide',title:'PostgreSQL tutorial: SQL and JOIN queries',url:'https://www.postgresql.org/docs/current/tutorial.html',kind:'REFERENCE',purpose:'LESSON',required:false,order:0}],style:{position:{x:400,y:0}}}
   ])doc.getMap('nodes').set(n.nodeId,n);
  });
  await new Promise(r=>setTimeout(r,1000));
  if(!state.publishRequestId){state.publishRequestId=crypto.randomUUID();save();}
  const published=await api(teacher,'roadmap/'+state.roadmapId+'/publish','POST',{publishRequestId:state.publishRequestId});
  state.published=!!published.publishEventId;save();
 }finally{provider?.destroy();socket.destroy();doc.destroy();}
 const classes=(await api(teacher,'classes')).filter(c=>sampleClassIds.has(c.classId));
 state.allocations=[];
 for(const c of classes){
  let a=(await api(teacher,'classes/'+c.classId+'/allocations')).find(a=>a.roadmapId===state.roadmapId);
  if(!a)a=await api(teacher,'classes/'+c.classId+'/allocations','POST',{roadmapId:state.roadmapId});
  await api(student,'classes/'+c.classId+'/allocations/'+a.allocationId+'/published');
  state.allocations.push({classId:c.classId,allocationId:a.allocationId});save();
 }
 const recent=await api(student,'classes/dashboard/recent-content');
 const upcoming=await api(student,'classes/dashboard/upcoming');
 console.log(JSON.stringify({published:state.published,newAllocations:state.allocations.length,recent:recent.map(i=>({type:i.type,title:i.title})),upcoming:upcoming.items.map(i=>({title:i.title,dueAt:i.dueAt}))}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});

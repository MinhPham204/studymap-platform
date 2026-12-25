const {login}=require('../openspec/changes/add-community-topics-and-posts/local-community-auth.cjs');
const fs=require('node:fs');
(async()=>{
 const token=await login('teacher-test');
 const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
 const name='plan-limits-compat-test-'+Date.now();
 const report={name,account:'teacher-test',browserE2E:'NOT RUN'};
 const path='local-demo-backups/plan-limits-compat-live.json';
 const r=await fetch('http://localhost:8090/roadmap/api/roadmap/ai-generated',{method:'POST',headers,body:JSON.stringify({name,description:'Temporary Save AI roadmap compatibility verification',nodes:[{nodeId:'compat-node-1',label:'Compatibility check',content:'Temporary test content',style:{}}],edges:[]})});
 const b=await r.json();report.saveStatus=r.status;report.saveCode=b.code;report.roadmapId=b.result?.id;
 fs.writeFileSync(path,JSON.stringify(report,null,2));
 if(!r.ok||!report.roadmapId)throw Error('Save failed HTTP '+r.status+' code '+b.code);
 try{
  const read=await fetch('http://localhost:8090/roadmap/api/roadmap/'+report.roadmapId,{headers});const body=await read.json();
  report.readStatus=read.status;report.savedNameMatches=body.result?.name===name;
 }finally{
  const del=await fetch('http://localhost:8090/roadmap/api/roadmap/'+report.roadmapId,{method:'DELETE',headers});report.deleteStatus=del.status;report.softDeleted=del.ok;
  fs.writeFileSync(path,JSON.stringify(report,null,2));
 }
 console.log(JSON.stringify(report));
 if(report.readStatus!==200||!report.savedNameMatches||!report.softDeleted)process.exitCode=1;
})().catch(e=>{console.error(e.message);process.exitCode=1});

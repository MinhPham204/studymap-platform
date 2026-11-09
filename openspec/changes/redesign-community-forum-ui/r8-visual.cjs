const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, 'R8-browser');
async function main() {
  const tab = JSON.parse(fs.readFileSync(path.join(dir, 'tab.json')));
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let seq=0; const pending=new Map();
  ws.onmessage=e=>{const r=JSON.parse(e.data);if(pending.has(r.id)){const p=pending.get(r.id);pending.delete(r.id);r.error?p.reject(Error(r.error.message)):p.resolve(r.result);}};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;
  await send('Runtime.evaluate',{expression:'document.fonts.ready',awaitPromise:true});
  const metrics=[];
  for(const width of [1440,375]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
    await evaluate('window.scrollTo(0,0)');
    await new Promise(r=>setTimeout(r,500));
    metrics.push(await evaluate(`(()=>{const root=document.querySelector('.community-forum'); const rect=s=>{const r=document.querySelector(s)?.getBoundingClientRect();return r?{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}:null};const toolbar=root.querySelector('.community-filters');return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,community:rect('.community-forum'),communityWidth:root.scrollWidth,columns:getComputedStyle(root.querySelector('.community-feed-layout')).gridTemplateColumns,toolbar:{width:toolbar.clientWidth,scrollWidth:toolbar.scrollWidth},newPost:[...root.querySelectorAll('button')].find(b=>b.textContent==='New post')?.getBoundingClientRect().toJSON(),guidelines:rect('[aria-label="Discussion guidelines"]'),secondaryColors:[...new Set([...root.querySelectorAll('.community-meta')].map(el=>getComputedStyle(el).color))],themeButtons:[...document.querySelectorAll('button')].map(b=>({text:b.textContent?.trim(),label:b.getAttribute('aria-label'),title:b.getAttribute('title')})).filter(b=>/theme|dark|light|mode/i.test(b.text+' '+b.label+' '+b.title)),overflowOutsideCommunity:[...document.querySelectorAll('body *')].filter(el=>!root.contains(el)&&el.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(el=>({tag:el.tagName,classes:el.className?.toString().slice(0,130),right:el.getBoundingClientRect().right}))};})()`));
    const image=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,`light-${width}.png`),Buffer.from(image.data,'base64'));
  }
  // Supplement only: no application theme toggle exists. A temporary DOM class
  // checks token rendering, and MUST NOT be reported as app-toggle verification.
  for(const width of [1440,375]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
    await evaluate('document.documentElement.classList.add("dark");window.scrollTo(0,0)');
    await new Promise(r=>setTimeout(r,300));
    metrics.push(await evaluate(`(()=>{const root=document.querySelector('.community-forum');return {supplementOnly:true,method:'temporary DOM .dark; no app theme toggle',width:innerWidth,communityWidth:root.scrollWidth,communityClientWidth:root.clientWidth,foregroundMuted:getComputedStyle(root.querySelector('.community-meta')).color,surface:getComputedStyle(root.querySelector('.community-thread-list')).backgroundColor};})()`));
    const image=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,`dark-supplement-${width}.png`),Buffer.from(image.data,'base64'));
  }
  await evaluate('document.documentElement.classList.remove("dark")');
  // Read-only interactions against the real feed. No records are created.
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
  await evaluate(`[...document.querySelectorAll('[aria-label="Post pagination"] button')].find(b=>b.textContent==='Next')?.click()`);
  for(let i=0;i<30;i++){if(await evaluate(`document.querySelector('[aria-current="page"]')?.textContent==='2'`))break;await new Promise(r=>setTimeout(r,200));}
  metrics.push(await evaluate(`({interaction:'Next real API',current:document.querySelector('[aria-current="page"]')?.textContent,summary:document.querySelector('.community-pagination p')?.textContent})`));
  await evaluate(`document.querySelector('.community-pagination')?.scrollIntoView({block:'center'})`);
  const pagerImage=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,'pagination-real.png'),Buffer.from(pagerImage.data,'base64'));
  await evaluate(`document.querySelector('[aria-label="Topic filters"] button:nth-child(2)')?.click()`);
  for(let i=0;i<30;i++){if(await evaluate(`!!document.querySelector('.community-pagination')`))break;await new Promise(r=>setTimeout(r,200));}
  metrics.push(await evaluate(`({interaction:'topic filter resets to first page',summary:document.querySelector('.community-pagination p')?.textContent,selected:document.querySelector('[aria-label="Topic filters"] button[aria-pressed="true"]')?.textContent})`));
  await evaluate(`document.querySelector('[aria-label="Topic filters"] button')?.click()`);
  for(let i=0;i<30;i++){if(await evaluate(`!!document.querySelector('.community-pagination')`))break;await new Promise(r=>setTimeout(r,200));}
  await send('Emulation.setDeviceMetricsOverride',{width:375,height:1100,deviceScaleFactor:1,mobile:false});
  await evaluate(`window.scrollTo(0,0);const toolbar=document.querySelector('.community-filters');toolbar.scrollLeft=toolbar.scrollWidth;[...toolbar.querySelectorAll('button')].find(b=>b.textContent==='New post')?.focus()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  metrics.push(await evaluate(`({interaction:'mobile toolbar keyboard Tab after New post',focus:document.activeElement.textContent,focusVisible:document.activeElement.matches(':focus-visible'),documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,toolbarScroll:document.querySelector('.community-filters').scrollLeft})`));
  const mobileActions=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,'mobile-toolbar-actions.png'),Buffer.from(mobileActions.data,'base64'));
  await evaluate(`document.querySelector('.community-filters').scrollLeft=0;document.activeElement.blur();window.scrollTo(0,0)`);
  fs.writeFileSync(path.join(dir,'metrics.json'),JSON.stringify(metrics,null,2));console.log(JSON.stringify(metrics,null,2));ws.close();
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});

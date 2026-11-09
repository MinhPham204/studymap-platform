// Local Chrome visual verification. No API writes; session cookies stay in RAM/profile only.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const out = path.join(__dirname, 'R8-browser');
fs.mkdirSync(out, { recursive: true });
async function main() {
  const tab = await fetch('http://localhost:9338/json/new?about:blank', { method: 'PUT' }).then(r => r.json());
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let seq = 0; const pending = new Map();
  ws.onmessage = e => { const r = JSON.parse(e.data); if (r.id && pending.has(r.id)) { const p = pending.get(r.id); pending.delete(r.id); r.error ? p.reject(Error(r.error.message)) : p.resolve(r.result); } };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  const evaluate = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  await send('Page.enable'); await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  if (process.argv.includes('--session')) {
    const config = JSON.parse(execFileSync('docker', ['exec', 'memap-keycloak', 'cat', '/opt/keycloak/.keycloak/kcadm.config'], { encoding: 'utf8' }));
    const admin = config.endpoints['http://localhost:8080'].master.token;
    const users = await fetch('http://localhost:8080/admin/realms/tech_map/users?username=teacher-test&exact=true', { headers: { Authorization: `Bearer ${admin}` } }).then(r => r.json());
    if (!Array.isArray(users) || users.length !== 1) throw Error('Local test session unavailable');
    const auth = await fetch(`http://localhost:8080/admin/realms/tech_map/users/${users[0].id}/impersonation`, { method: 'POST', headers: { Authorization: `Bearer ${admin}` } });
    if (!auth.ok) throw Error(`Local session HTTP ${auth.status}`);
    for (const cookie of auth.headers.getSetCookie()) {
      const [pair, ...options] = cookie.split(';'); const pos = pair.indexOf('=');
      const cookiePath = options.find(x => /^\s*path=/i.test(x))?.trim().slice(5) || '/';
      await send('Network.setCookie', { name: pair.slice(0,pos), value: pair.slice(pos+1), domain: 'localhost', path: cookiePath, httpOnly: true, secure: false });
    }
  }
  await send('Page.navigate', { url: 'http://localhost:5173/community?tab=discussions' });
  for (let i = 0; i < 30; i++) { if (await evaluate('!!document.querySelector(".community-forum")')) break; await new Promise(r => setTimeout(r, 500)); }
  console.log(JSON.stringify({ title: await evaluate('document.title'), url: await evaluate('location.origin+location.pathname'), text: await evaluate('document.body.innerText.slice(0,4500)') }));
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(path.join(out, 'initial.png'), Buffer.from(shot.data, 'base64'));
  // Keep a reusable tab ID (no credentials) for subsequent read-only verification.
  fs.writeFileSync(path.join(out, 'tab.json'), JSON.stringify({ id: tab.id, webSocketDebuggerUrl: tab.webSocketDebuggerUrl }));
  ws.close();
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });

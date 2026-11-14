const {execFileSync}=require('node:child_process');
const crypto=require('node:crypto');
const base='http://localhost:8080';
async function login(username){
 const config=JSON.parse(execFileSync('docker',['exec','memap-keycloak','cat','/opt/keycloak/.keycloak/kcadm.config'],{encoding:'utf8'}));
 const admin=config.endpoints[base].master.token;
 const users=await fetch(`${base}/admin/realms/tech_map/users?username=${username}&exact=true`,{headers:{Authorization:`Bearer ${admin}`}}).then(r=>r.json());
 if(!Array.isArray(users)||users.length!==1)throw Error('Local test account unavailable');
 const response=await fetch(`${base}/admin/realms/tech_map/users/${users[0].id}/impersonation`,{method:'POST',headers:{Authorization:`Bearer ${admin}`}});
 if(!response.ok)throw Error(`Impersonation HTTP ${response.status}`);
 const cookies=response.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
 const verifier=crypto.randomBytes(32).toString('base64url');
 const params=new URLSearchParams({client_id:'memap-web',redirect_uri:'http://localhost:5173',response_type:'code',scope:'openid',code_challenge:crypto.createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',prompt:'none'});
 const auth=await fetch(`${base}/realms/tech_map/protocol/openid-connect/auth?${params}`,{headers:{Cookie:cookies},redirect:'manual'});
 const location=auth.headers.get('location');const code=location&&new URL(location).searchParams.get('code');
 if(!code)throw Error(`OAuth code unavailable HTTP ${auth.status}`);
 const token=await fetch(`${base}/realms/tech_map/protocol/openid-connect/token`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',client_id:'memap-web',redirect_uri:'http://localhost:5173',code,code_verifier:verifier})}).then(r=>r.json());
 if(!token.access_token)throw Error('OAuth token unavailable');return token.access_token;
}
module.exports={login};
if(require.main===module)login('teacher-test').then(()=>console.log('PASS: local teacher OAuth/PKCE session acquired; token not printed')).catch(e=>{console.error(e.message);process.exitCode=1;});

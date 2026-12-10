import {ACCOUNT_ADMIN_ORIGIN} from './edu-release-config.mjs';
export const accountServiceAvailable=Boolean(ACCOUNT_ADMIN_ORIGIN);
export async function accountRequest(user,path,options={}){
 if(!accountServiceAvailable)throw new Error('Account management service is not connected.');
 const origin=new URL(ACCOUNT_ADMIN_ORIGIN),url=new URL(path,origin);
 if(origin.protocol!=='https:'||url.origin!==origin.origin||!user)throw new Error('Account service endpoint unavailable.');
 const r=await fetch(url,{...options,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{...options.headers,Authorization:'Bearer '+await user.getIdToken()}});
 if(r.status===204)return {};
 const data=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Error(data.error||'Account request failed.'),{status:r.status,code:data.code});
 return data;
}
export async function checkAccountAccess(user,{required=false}={}){
 if(!accountServiceAvailable)return !required;
 try{return (await accountRequest(user,'/account/access',{signal:AbortSignal.timeout(6500)})).allowed===true}
 catch(e){
  if(e.status===401||e.status===403)return false;
  throw e;
 }
}

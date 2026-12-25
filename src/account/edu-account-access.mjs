import {ACCOUNT_ADMIN_ORIGIN} from '../shared/edu-release-config.mjs';
export const accountServiceAvailable=Boolean(ACCOUNT_ADMIN_ORIGIN);
export async function accountRequest(user,path,options={}){
 if(!accountServiceAvailable)throw new Error('Account management service is not connected.');
 const origin=new URL(ACCOUNT_ADMIN_ORIGIN),url=new URL(path,origin);
 if(origin.protocol!=='https:'||url.origin!==origin.origin||!user)throw new Error('Account service endpoint unavailable.');
 const {forceRefresh=false,...requestOptions}=options;
 const r=await fetch(url,{...requestOptions,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{...requestOptions.headers,Authorization:'Bearer '+await user.getIdToken(forceRefresh)}});
 if(r.status===204)return {};
 const data=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Error(data.error||'Account request failed.'),{status:r.status,code:data.code});
 return data;
}
export async function checkAccountAccess(user,{required=false}={}){
 if(!accountServiceAvailable)return !required;
 const signal=AbortSignal.timeout(6500);
 const check=async forceRefresh=>(await accountRequest(user,'/account/access',{signal,forceRefresh})).allowed===true;
 try{return await check(false)}
 catch(e){
  if(e.status===403)return false;
  if(e.status!==401)throw e;
 }
 // A refreshed token must still be accepted by the same account access endpoint.
 // A blocked or revoked account never gains access from a retry.
 try{return await check(true)}
 catch(e){
  if(e.status===401||e.status===403||
     ['auth/user-token-expired','auth/invalid-user-token','auth/user-disabled','auth/user-not-found'].includes(e.code))return false;
  throw e;
 }
}

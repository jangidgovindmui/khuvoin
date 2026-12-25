import config from '../account/edu-auth-config.js';

const appUrl='https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
const authUrl='https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
const storeName='pdfs';
let dbPromise,authPromise;
function auth(){
 return authPromise??=Promise.all([import(appUrl),import(authUrl)]).then(async([app,sdk])=>{
  const client=app.getApps().length?app.getApp():app.initializeApp(config);
  const auth=sdk.getAuth(client);await auth.authStateReady();return auth;
 }).catch(e=>{authPromise=null;throw e});
}
async function owner(){
 const user=(await auth()).currentUser;
 if(!user||!(user.emailVerified||user.providerData.some(p=>p.providerId==='google.com')))throw new Error('Sign in to access your downloads.');
 return user.uid;
}
function db(){
 return dbPromise??=new Promise((resolve,reject)=>{
  const r=indexedDB.open('meduworld-offline',1);
  r.onupgradeneeded=()=>{const store=r.result.createObjectStore(storeName,{keyPath:['owner','id']});store.createIndex('owner','owner');};
  r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbPromise=null};resolve(r.result)};
  r.onerror=()=>reject(r.error);
 }).catch(e=>{dbPromise=null;throw e});
}
async function transact(mode,run){
 const conn=await db();
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction(storeName,mode);const req=run(tx.objectStore(storeName));
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error||req.error||new Error('Could not access downloads.'));
  tx.onerror=()=>reject(tx.error||req.error);
 });
}
export async function listDownloads(){
 const uid=await owner();
 // Return metadata without reading the PDF bytes.
 const conn=await db();
 return new Promise((resolve,reject)=>{
  const rows=[],tx=conn.transaction(storeName),cursor=tx.objectStore(storeName).index('owner').openCursor(IDBKeyRange.only(uid));
  cursor.onsuccess=()=>{const item=cursor.result;if(item){const {id,title,subject,semester,mime,size,savedAt}=item.value;rows.push({id,title,subject,semester,mime,size,savedAt});item.continue()}};
  tx.oncomplete=()=>resolve(rows);
  tx.onabort=tx.onerror=()=>reject(tx.error||cursor.error);
 });
}
export async function idFor(source){
 const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source));
 return Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function getDownload(id){
 if(!/^[a-f0-9]{64}$/.test(id||''))return null;
 const uid=await owner();return (await transact('readonly',s=>s.get([uid,id])))||null;
}
export async function saveDownload(item,source,blob){
 if(!(blob instanceof Blob)||blob.type!=='application/pdf'||blob.size===0)throw new Error('This file is not a PDF.');
 const uid=await owner(),id=await idFor(source);
 const record={owner:uid,id,blob,title:String(item.title||'Study PDF').slice(0,200),subject:String(item.subject||'').slice(0,100),semester:String(item.semester||'').slice(0,100),mime:'application/pdf',size:blob.size,savedAt:Date.now()};
 await transact('readwrite',s=>s.put(record));return record;
}
export async function deleteDownload(id){
 if(!/^[a-f0-9]{64}$/.test(id||''))throw new Error('Invalid download.');
 const uid=await owner();await transact('readwrite',s=>s.delete([uid,id]));
}

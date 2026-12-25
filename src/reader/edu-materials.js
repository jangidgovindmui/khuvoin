import config from '../account/edu-auth-config.js';
import {sources} from './material-sources.js';
let sdk;
const start=()=>sdk??=(async()=>{
 const [app,a,f]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js')]);
 const client=app.getApps().length?app.getApp():app.initializeApp(config);
 const auth=a.getAuth(client);await auth.authStateReady();
 return {auth,f,db:f.getFirestore(client)};
})().catch(e=>{sdk=null;throw e;});
const norm=v=>String(v??'').trim().toLowerCase();
const requests=new Map();
export async function getLegacySemesterMaterials(semester){
 if(!config||!/^(?:1st|2nd|3rd|[456]th) Sem$/.test(semester))return [];
 const {auth,f,db}=await start(),uid=auth.currentUser?.uid;
 if(!uid)return [];
 const key=uid+'|'+semester;
 if(!requests.has(key)){
  requests.set(key,(async()=>{
   const q=f.query(f.collection(db,'study_materials'),f.where('semester','==',semester),f.limit(150));
   const snapshot=await f.getDocs(q);
   return snapshot.docs.map(d=>d.data()).filter(d=>norm(d.access)!=='paid'&&norm(d.status)!=='draft'&&[d.course,d.link,d.semester,d.subject,d.title,d.type].every(x=>typeof x==='string')&&norm(d.course)==='b.sc'&&sources(d.link)).map(({course,link,semester,subject,title,type})=>({course,link,semester,subject,title,type}));
  })().catch(e=>{requests.delete(key);throw e;}));
 }
 const rows=await requests.get(key);
 return auth.currentUser?.uid===uid?rows:[];
}
window.eduFetchMaterials=async ({semester,subject})=>(await getLegacySemesterMaterials(semester)).filter(d=>norm(d.subject)===norm(subject));
window.dispatchEvent(new Event('edu-materials-ready'));

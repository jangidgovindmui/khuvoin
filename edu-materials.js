import config from './edu-auth-config.js';
import {sources} from './material-sources.js';
let sdk;
const start=()=>sdk??=(async()=>{
 const [app,a,f]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js')]);
 const client=app.getApps().length?app.getApp():app.initializeApp(config);
 const auth=a.getAuth(client);await auth.authStateReady();
 return {auth,f,db:f.getFirestore(client)};
})();
const norm=v=>String(v??'').trim().toLowerCase();
window.eduFetchMaterials=async ({semester,subject})=>{
 if(!config)return [];
 const {auth,f,db}=await start();
 // Existing public static catalog stays available to guests or if Firestore denies reads.
 if(!auth.currentUser)return [];
 const q=f.query(f.collection(db,'study_materials'),f.where('semester','==',semester),f.limit(150));
 const snapshot=await f.getDocs(q);
 return snapshot.docs.map(d=>d.data()).filter(d=>norm(d.access)!=='paid'&&norm(d.status)!=='draft'&&[d.course,d.link,d.semester,d.subject,d.title,d.type].every(x=>typeof x==='string')&&norm(d.course)==='b.sc'&&norm(d.subject)===norm(subject)&&sources(d.link)).map(({course,link,semester,subject,title,type})=>({course,link,semester,subject,title,type}));
};
window.dispatchEvent(new Event('edu-materials-ready'));

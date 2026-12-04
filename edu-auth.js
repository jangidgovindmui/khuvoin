import config from './edu-auth-config.js';
const el=id=>document.getElementById(id),status=text=>{el('status').textContent=text;};
let auth,db,methods,identity=null,revision=0,savedProfile=null;
const entry=new URLSearchParams(location.search);
function finish(profile, replace=false){
 if(!profile||!identity)return;
 const path=new URL('./index.html',location.href);
 if(profile.course==='B.Sc'&&Number.isInteger(profile.semester)&&profile.semester>=1&&profile.semester<=6)path.searchParams.set('sem',String(profile.semester));
 if(entry.get('next')==='subjects')path.hash='subjects';
 try{sessionStorage.setItem('meduworld.entry','member')}catch{path.searchParams.set('entry','member')}
 if(replace)location.replace(path.href);else location.assign(path.href);
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
const defaults=(v,num)=>{for(let i=1;i<=num;i++)v.add(new Option('Semester '+i,String(i)))};
defaults(el('semester'),8);
if(new URLSearchParams(location.search).get('next')==='subjects')for(const a of document.querySelectorAll('a[href$="entry=guest"]'))a.href+='#subjects';
const setBusy=(b)=>{for(const id of ['google','save','logout'])el(id).disabled=b};
const errors=e=>({
 'auth/popup-closed-by-user':'Sign-in was closed. Try again when ready.',
 'auth/popup-blocked':'Allow pop-ups for this site, then try again.',
 'auth/unauthorized-domain':'Google sign-in is not authorized for this web address yet.',
 'auth/operation-not-allowed':'Google sign-in has not been enabled in Firebase yet.',
 'permission-denied':'Profile storage is not ready or permission was denied.',
 unavailable:'Profile storage is temporarily unavailable. Try again.'
})[e?.code]||'Could not finish that action. Try again.';
async function render(user){
 const mark=++revision;identity=user;savedProfile=null;el('open-home').hidden=true;el('entry').hidden=!!user;el('account').hidden=!user;
 if(!user){status('');setBusy(false);return}
 el('identity').textContent=user.email||'Google account connected';
 el('profile-title').textContent='Set up your profile';el('student').reset();el('displayName').value=(user.displayName||'').slice(0,60);
 status('Loading your saved profile…');setBusy(true);
 try{
   const snap=await methods.getDoc(methods.doc(db,'students',user.uid));if(mark!==revision)return;
   if(snap.exists()){const d=snap.data();savedProfile=d;for(const k of ['displayName','college','course','semester'])el(k).value=d[k];el('profile-title').textContent='Your student profile';el('open-home').hidden=false;if(entry.get('from')==='home')return finish(d,true)}
   status('');
 }catch(e){if(mark===revision)status(errors(e))}
 finally{if(mark===revision)setBusy(false)}
}
el('google').onclick=async()=>{setBusy(true);status('Opening Google sign-in…');try{
 const provider=new methods.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
 await methods.signInWithPopup(auth,provider);
}catch(e){status(errors(e));setBusy(false)}};
el('student').onsubmit=async e=>{e.preventDefault();if(!identity)return;const uid=identity.uid,mark=revision;
 const displayName=el('displayName').value.trim();if(displayName.length<2){status('Enter at least two characters for your name.');return}
 const ref=methods.doc(db,'students',uid),fields={displayName,college:el('college').value.trim(),course:el('course').value,semester:Number(el('semester').value)};
 setBusy(true);status('Saving…');
 try{await methods.runTransaction(db,async tx=>{
    const last=await tx.get(ref);const createdAt=last.exists()?last.data().createdAt:methods.serverTimestamp();
    tx.set(ref,{...fields,createdAt,updatedAt:methods.serverTimestamp()});
 });if(mark===revision){savedProfile=fields;el('profile-title').textContent='Your student profile';el('open-home').hidden=false;status('Profile saved. Opening M-EDUWORLD…');finish(fields,true);}}
 catch(e){if(mark===revision)status(errors(e))}
 finally{if(mark===revision)setBusy(false)}
};
el('open-home').onclick=()=>finish(savedProfile);
el('logout').onclick=async()=>{setBusy(true);try{await methods.signOut(auth);try{sessionStorage.removeItem('meduworld.entry')}catch{}}catch(e){status(errors(e));setBusy(false)}};
if(!config){el('entry').hidden=false;el('google').disabled=true;status('Google sign-in will be available once M-EDUWORLD account setup is complete.');}
else {
 try{
  const [app,a,f]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js')]);
  const client=app.initializeApp(config);auth=a.getAuth(client);db=f.getFirestore(client);methods={...a,...f};a.onAuthStateChanged(auth,render,e=>status(errors(e)));
 }catch {el('entry').hidden=false;el('google').disabled=true;status('Could not load Google sign-in. Check your connection and reload.');}
}

import {standalone,afterAccount} from './edu-folio-mode.mjs';
import config from './edu-auth-config.js';
import { checkAccountAccess } from './edu-account-access.mjs';
import { LEARNER_COLLECTION, COURSES, STATES, normalizeLearner, readLearner } from './edu-profile.mjs';
const el=id=>document.getElementById(id);
const openLoader=text=>{
 const loader=el('edu-loading'),label=el('edu-load-note');
 if(label)label.textContent=text;
 if(loader)loader.hidden=false;
};
const accountHandoff=()=>standalone()&&entry.get('return')!=='folio-profile'&&entry.get('from')!=='admin';
const openAccountHandoff=()=>{
 if(!accountHandoff())return false;
 const root=document.documentElement;
 if(el('edu-loading'))el('edu-loading').hidden=true;
 root.dataset.eduIntro='static';
 root.dataset.eduBoot='splash';
 return true;
};
const closeLoader=()=>{
 const loader=el('edu-loading');
 if(loader)loader.hidden=true;
 if(document.documentElement.dataset.eduBoot==='splash'){
  delete document.documentElement.dataset.eduBoot;
  delete document.documentElement.dataset.eduIntro;
 }
};
function buttonProgress(id,label){
 const button=el(id);
 button.setAttribute('data-edu-progress','');
 button.setAttribute('aria-busy','true');
 status(label);
 return ()=>{button.removeAttribute('data-edu-progress');button.removeAttribute('aria-busy');
  for(const id of ['status','auth-feedback'])if(el(id).textContent===label)el(id).textContent='';};
}
const status=text=>{el('status').textContent=el('entry').hidden?text:'';el('auth-feedback').textContent=el('entry').hidden?'':text;};
const fieldErrors={'auth-email':'email-error','auth-password':'password-error','confirm-password':'confirmation-error','otp-code':'otp-error'};
function fieldError(id,message,focus=true){const box=el(fieldErrors[id]);box.textContent=message;box.hidden=!message;el(id).setAttribute('aria-invalid',String(!!message));if(message&&focus&&!el(id).disabled)el(id).focus()}
function clearErrors(){for(const id of Object.keys(fieldErrors))fieldError(id,'',false)}
const otpDigits=[...document.querySelectorAll('.code-digits span')];
function paintCode(){const input=el('otp-code');input.value=input.value.replace(/[^0-9]/g,'').slice(0,6);otpDigits.forEach((box,i)=>box.textContent=input.value[i]||'')}
for(const id of Object.keys(fieldErrors))el(id).addEventListener('input',()=>{fieldError(id,'',false);if(id==='auth-password')fieldError('confirm-password','',false);if(id==='otp-code'){paintCode();syncOtp(submitting);}});
let auth,db,methods,identity=null,revision=0,savedProfile=null,mode='login',verificationSentAt=0;
const entry=new URLSearchParams(location.search);
const profileEditBack=entry.get('view')==='profile'&&entry.get('return')==='folio-profile'&&standalone()?el('profile-edit-back'):null;
if(profileEditBack)profileEditBack.onclick=()=>finish(savedProfile,true);
let showProfile=entry.get('view')==='profile', awaitingCode=false, submitting=false;
const OTP='https://meduworldotp.marutytechs.workers.dev';
function finish(profile, replace=false){
 if(!identity)return;
 const branded=openAccountHandoff();
 if(!branded)openLoader('Getting your study desk ready…');
 const appRoute=afterAccount(location.href,standalone());
 if(appRoute){
  const target=new URL(appRoute,location.href);
  if(branded)target.searchParams.set('boot','account');
  if(replace)location.replace(target.href);else location.assign(target.href);
  return;
 }
 const path=new URL('./folio-app.html',location.href);
 if(branded)path.searchParams.set('boot','account');
 if(profile?.course==='B.Sc'&&Number.isInteger(profile.semester)&&profile.semester>=1&&profile.semester<=6)path.searchParams.set('sem',String(profile.semester));
 if(entry.get('next')==='subjects')path.hash='subjects';
 if(replace)location.replace(path.href);else location.assign(path.href);
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
const defaults=(id,label,num)=>{for(let i=1;i<=num;i++)el(id).add(new Option(label+' '+i,String(i)))};
defaults('grade','Class',12);defaults('semester','Semester',12);defaults('year','Year',6);
for(const name of COURSES)el('course').add(new Option(name,name));
for(const name of STATES)el('state').add(new Option(name,name));
function toggleFields(){
 const kind=el('kind').value, academic=['college','self'].includes(kind), byYear=el('period-mode').value==='year';
 for(const row of document.querySelectorAll('[data-profile-for]')){
  const enabled=row.dataset.profileFor.split(' ').includes(kind)
     &&(row.id!=='semester-row'||!byYear)&&(row.id!=='year-row'||byYear)
     &&(row.id!=='period-mode-row'||!!el('course').value)
     &&(!['semester-row','year-row'].includes(row.id)||!!el('course').value);
  row.hidden=!enabled;
  const control=row.querySelector('input,select');
  control.disabled=!enabled;
  control.required=enabled&&(control.id!=='university'||kind==='college');
 }
 el('institution-label').textContent=kind==='school'?'School name':'College name';
 const cap=el('course').value==='B.Sc'?6:12;
 for(const opt of el('semester').options)opt.disabled=Number(opt.value)>cap;
 if(academic&&!byYear&&Number(el('semester').value)>cap)el('semester').value='';
}
for(const id of ['kind','course','period-mode'])el(id).addEventListener('change',toggleFields);
toggleFields();
function clearSavedUniversityChoice(){
 for(const option of el('university').querySelectorAll('[data-saved-university]'))option.remove();
}
function fillSavedUniversity(value){
 const field=el('university');
 clearSavedUniversityChoice();
 const clean=String(value??'').trim();
 const aliases=['university of rajasthan','rajasthan university','university of rajasthan, jaipur','uniraj','uor'];
 const next=aliases.includes(clean.toLowerCase())?'University of Rajasthan':clean;
 if(next&&![...field.options].some(option=>option.value===next)){
  const existing=new Option(next+' (saved)',next);
  existing.dataset.savedUniversity='yes';field.add(existing);
 }
 field.value=next;
}
function fillProfile(p){
 fillSavedUniversity(p.university);
 for(const key of ['displayName','mobile','kind','board','institution','grade','course','semester','year','exam','district','state']){
  const field=el(key), value=p[key];
  if(value!=null&&value!==' '&&(typeof value!=='number'||value>0))field.value=String(value);
 }
 el('period-mode').value=p.year?'year':'semester';toggleFields();
}
const otpKey=uid=>'meduworld.otp-sent.'+uid;
const sentAt=uid=>{try{return Number(localStorage.getItem(otpKey(uid)))||0}catch{return 0}};
const syncOtp=busy=>{
 const preparing=mode==='signup'||awaitingCode, ready=awaitingCode&&verificationSentAt>0, complete=ready&&/^\d{6}$/.test(el('otp-code').value);
 el('otp-row').hidden=!preparing;
 el('otp-code').disabled=!!busy||!ready;el('otp-code').required=ready;
 el('verification-actions').hidden=!awaitingCode;el('resend').hidden=!ready;
 el('confirmation-row').hidden=mode!=='signup'||awaitingCode;el('confirm-password').disabled=el('confirmation-row').hidden;
 el('send-code').disabled=!!busy;el('send-code').textContent=complete?'Verify code':ready?'Resend code':'Send email code';
 if(preparing)el('email-submit').textContent='Submit';
};
const setBusy=b=>{for(const id of ['google','save','logout','email-submit','reset-mode','mode-login','mode-signup','resend','verify-logout'])el(id).disabled=b;syncOtp(b)};
const errors=e=>({
 'auth/popup-closed-by-user':'Sign-in was closed. Try again when ready.',
 'auth/popup-blocked':'Allow pop-ups for this site, then try again.',
 'auth/unauthorized-domain':'Google sign-in is not authorized for this web address yet.',
 'auth/operation-not-allowed':'Google sign-in has not been enabled in Firebase yet.',
 'auth/invalid-credential':'Email or password is incorrect. If you signed up with Google, use Continue with Google.',
 'auth/email-already-in-use':'An account already uses that email. Log in, reset your password, or continue with Google.',
 'auth/weak-password':'Choose a stronger password.',
 'auth/too-many-requests':'Too many attempts. Please try again later.',
 INVALID_OR_EXPIRED_CODE:'That code is incorrect or expired. Request a new code if needed.',
 INVALID_CODE:'Enter the six digits from your email.',
 TRY_LATER:'Too many requests. Please wait and try again later.',
 EMAIL_UNAVAILABLE:'We could not send the code. Please try again later.',
 VERIFICATION_UNAVAILABLE:'Could not verify right now. Please request a new code.',
 'permission-denied':'Profile storage is not ready or permission was denied.',
 unavailable:'Profile storage is temporarily unavailable. Try again.'
})[e?.code]||'Could not finish that action. Try again.';
async function render(user){
 const mark=++revision, previous=identity?.uid;identity=user;savedProfile=null;
 if(previous!==user?.uid){clearSavedUniversityChoice();el('university').value='';}
 if(!user||previous!==user.uid)verificationSentAt=user?sentAt(user.uid):0;
 const wasAwaitingCode=awaitingCode;
 awaitingCode=!!user&&!user.emailVerified&&user.providerData.some(p=>p.providerId==='password');
 el('open-home').hidden=true;if(profileEditBack)profileEditBack.hidden=true;el('entry').hidden=!!user&&!awaitingCode;
 syncOtp(submitting);el('account').hidden=true;
 el('auth-modes').hidden=awaitingCode;el('auth-email').readOnly=awaitingCode;
 el('email-submit').hidden=false;
 if(awaitingCode){
   closeLoader();
   el('auth-title').textContent='Verify your email';
   el('auth-intro').textContent='One last step to create your student account.';
   el('auth-email').value=user.email||'';el('auth-password').value='';
   el('password-row').hidden=true;el('auth-password').required=false;
   el('alt-entry').hidden=true;el('reset-mode').hidden=true;
   if(!wasAwaitingCode){el('otp-code').value='';paintCode();}
   status(verificationSentAt?'Check your inbox for the 6-digit code.':'Send a code to verify your email.');setBusy(submitting);return;
 }
 if(!user){closeLoader();if(wasAwaitingCode){el('auth-email').value='';setMode('login')}status(entry.get('reason')==='session-ended'?'Your session ended or this account is temporarily unavailable.':'');setBusy(false);return}
 el('identity').textContent=user.email||'Account connected';
 el('profile-title').textContent='Set up your student profile';el('student').reset();toggleFields();el('displayName').value=(user.displayName||'').slice(0,60);
 if(showProfile||!openAccountHandoff())openLoader('Getting your study desk ready…');
 setBusy(true);
 try{
   if(!await checkAccountAccess(user)){
     await methods.signOut(auth);closeLoader();status('Your session ended or this account is temporarily unavailable.');return;
   }
   if(mark!==revision)return;
   if(entry.get('next')==='review'&&!showProfile){location.replace('./#rate-this-app');return}
   const gate=await readLearner(methods,db,user.uid);if(mark!==revision)return;
   savedProfile=gate.profile;
   if(savedProfile&&!showProfile){finish(savedProfile,true);return}
   closeLoader();el('account').hidden=false;
   if(savedProfile){
      if(profileEditBack)profileEditBack.hidden=false;
      fillProfile(savedProfile);el('profile-title').textContent=gate.modern?'Your student profile':'Complete your student profile';el('open-home').hidden=!!profileEditBack;
   }
   status('');
 }catch(e){
   if(mark===revision){
    closeLoader();el('account').hidden=false;
    status(errors(e)+' If the problem continues, sign out and try again.');
   }
 }finally{if(mark===revision)setBusy(false)}
}
function setMode(next){
 if(awaitingCode)return;
 mode=next;const signup=mode==='signup',reset=mode==='reset';
 el('mode-login').setAttribute('aria-pressed',String(!signup));
 el('mode-signup').setAttribute('aria-pressed',String(signup));
 el('auth-title').textContent=reset?'Reset your password':signup?'Join your study desk':'Welcome back';
 el('auth-intro').textContent=reset?'We’ll email a reset link if an account exists.':signup?'Sign up with your email or Google.':'Log in to your account.';
 el('password-row').hidden=reset;el('auth-password').required=!reset;el('auth-password').minLength=signup?8:0;
 el('auth-password').autocomplete=signup?'new-password':'current-password';el('auth-password').value='';
 el('password-label').textContent=signup?'Create password':'Password';
 el('email-submit').textContent=reset?'Send reset link':signup?'Submit':'Log in';
 el('otp-code').value='';el('confirm-password').value='';paintCode();clearErrors();syncOtp(false);
 el('alt-entry').hidden=reset;el('reset-mode').hidden=signup;el('reset-mode').textContent=reset?'Back to log in':'Forgot password?';status('');
}
el('mode-login').onclick=()=>setMode('login');
el('mode-signup').onclick=()=>setMode('signup');
el('reset-mode').onclick=()=>setMode(mode==='reset'?'login':'reset');
const returnToAccount=()=>({url:new URL('./account.html?from=home',location.href).href});
async function otpRequest(user,action,body={}){
 const token=await user.getIdToken();
 const response=await fetch(OTP+'/otp/'+action,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const result=await response.json();
 if(!response.ok)throw Object.assign(new Error('OTP request failed'),{code:result.error});
 if(result.verified){await user.reload();if(!user.emailVerified)throw new Error('Verification not confirmed');await user.getIdToken(true);await render(user);}
 return result;
}
async function sendVerification(user){
 const data=await otpRequest(user,'send');
 if(data.sent&&identity?.uid===user.uid){
  verificationSentAt=Date.now();
  try{localStorage.setItem(otpKey(user.uid),String(verificationSentAt))}catch{}
  syncOtp(submitting);
 }
 return data;
}
function checkFields(email,password,op){
 if(!email){fieldError('auth-email','Enter your email address first.');return false}
 if(!el('auth-email').validity.valid){fieldError('auth-email','Enter a valid email address.');return false}
 if(op==='reset')return true;
 if(!password){fieldError('auth-password',op==='signup'?'Create a password first.':'Enter your password first.');return false}
 if(op==='signup'){
  if(password.length<8){fieldError('auth-password','Use at least 8 characters.');return false}
  if(password!==el('confirm-password').value){fieldError('confirm-password',el('confirm-password').value?'Passwords do not match.':'Re-enter your password.');return false}
 }
 return true;
}
function authError(e){const code=e?.code,text=errors(e);
 if(['auth/invalid-credential','auth/wrong-password','auth/user-not-found','auth/weak-password'].includes(code)){fieldError('auth-password',code==='auth/weak-password'?text:'Email or password is incorrect. If you use Google, choose Continue with Google.');return}
 if(['auth/email-already-in-use','auth/invalid-email'].includes(code)){fieldError('auth-email',text);return}
 if(['INVALID_CODE','INVALID_OR_EXPIRED_CODE'].includes(code)){fieldError('otp-code',text,false);return}
 status(text);
}
async function emailAction(action,progressTarget){
 if(!auth||submitting)return;
 const email=el('auth-email').value.trim(),password=el('auth-password').value,op=mode,pending=awaitingCode,userNow=identity;
 const code=el('otp-code').value;
 clearErrors();status('');
 if(!pending&&!checkFields(email,password,op))return;
 if(pending&&action==='verify'&&!/^\d{6}$/.test(code)){fieldError('otp-code','Enter the six digits from your email.');return}
 if(action==='submit'&&(pending?!verificationSentAt:op==='signup')){status('Choose Send email code first.');el('send-code').focus();return}
 if(pending&&action==='submit'&&!/^\d{6}$/.test(code)){fieldError('otp-code','Enter the six digits from your email.');return}
 if(pending&&action==='send'&&verificationSentAt&&Date.now()-verificationSentAt<60000){status('Please wait a minute before requesting another email.');return}
 let focusCode=false;
 submitting=true;setBusy(true);
 const label=action==='send'?'Sending email code…':(action==='verify'||pending)?'Verifying code…':op==='reset'?'Sending reset link…':'Signing in…';
 const stopProgress=buttonProgress(progressTarget||(action==='submit'?'email-submit':'send-code'),label);
 try{
  if(pending){
   if(action==='verify'||action==='submit'){
    await otpRequest(userNow,'verify',{code});el('otp-code').value='';paintCode();
   }else if((await sendVerification(userNow)).sent){
    el('otp-code').value='';paintCode();status('Code sent. Check your inbox and spam folder.');focusCode=true;
   }
  }else if(op==='reset'){
   try{await methods.sendPasswordResetEmail(auth,email,returnToAccount())}catch(e){if(e?.code!=='auth/user-not-found')throw e}
   status('If an account exists with that email, a reset link has been sent. Check your inbox and spam folder.');
  }else if(op==='signup'){
   showProfile=false;const {user}=await methods.createUserWithEmailAndPassword(auth,email,password);
   if(identity?.uid!==user.uid)await render(user);
   el('auth-password').value='';el('confirm-password').value='';
   if((await sendVerification(user)).sent){status('Code sent. Check your inbox and spam folder.');focusCode=true;}
  }else{
   showProfile=false;await methods.signInWithEmailAndPassword(auth,email,password);el('auth-password').value='';
  }
 }catch(e){status('');authError(e)}
 finally{stopProgress();submitting=false;setBusy(false);if((focusCode||el('otp-error').textContent)&&!el('otp-code').disabled)el('otp-code').focus();}
}
el('email-form').onsubmit=e=>{e.preventDefault();void emailAction('submit')};
el('send-code').onclick=()=>emailAction(awaitingCode&&verificationSentAt&&/^\d{6}$/.test(el('otp-code').value)?'verify':'send');
el('resend').onclick=()=>emailAction('send','resend');
el('verify-logout').onclick=()=>el('logout').click();
el('google').onclick=async()=>{showProfile=false;setBusy(true);const stopProgress=buttonProgress('google','Opening Google sign-in…');try{
 const provider=new methods.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
 await methods.signInWithPopup(auth,provider);
}catch(e){status(errors(e));setBusy(false)}finally{stopProgress()}};
el('student').onsubmit=async e=>{e.preventDefault();if(!identity)return;const uid=identity.uid,mark=revision;
 let fields;
 try{fields=normalizeLearner(Object.fromEntries(new FormData(el('student'))))}catch(e){status(e.message);return}
 const ref=methods.doc(db,LEARNER_COLLECTION,uid);
 setBusy(true);const stopProgress=buttonProgress('save','Saving profile…');
 try{await methods.runTransaction(db,async tx=>{
    const last=await tx.get(ref);const createdAt=last.exists()?last.data().createdAt:methods.serverTimestamp();
    tx.set(ref,{...fields,createdAt,updatedAt:methods.serverTimestamp()},{merge:true});
 });if(mark===revision){savedProfile=fields;el('profile-title').textContent='Your student profile';el('open-home').hidden=!!profileEditBack;status('Profile saved. Opening M-EDUWORLD…');finish(fields,true);}}
 catch(e){if(mark===revision)status(errors(e))}
 finally{stopProgress();if(mark===revision)setBusy(false)}
};
el('open-home').onclick=()=>finish(savedProfile);
el('logout').onclick=async()=>{setBusy(true);try{await methods.signOut(auth);showProfile=false;}catch(e){status(errors(e));setBusy(false)}};
if(!config){closeLoader();el('entry').hidden=false;el('google').disabled=true;el('email-submit').disabled=true;status('Google sign-in will be available once M-EDUWORLD account setup is complete.');}
else {
 try{
  const [app,a,f]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js')]);
  const client=app.initializeApp(config);auth=a.getAuth(client);db=f.getFirestore(client);methods={...a,...f};a.onAuthStateChanged(auth,render,e=>{closeLoader();el('entry').hidden=false;status(errors(e));});
 }catch {closeLoader();el('entry').hidden=false;el('google').disabled=true;el('email-submit').disabled=true;status('Could not load Google sign-in. Check your connection and reload.');}
}

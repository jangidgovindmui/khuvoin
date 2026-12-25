import * as CONFIG from '../shared/edu-release-config.mjs';
import {accountRequest,accountServiceAvailable} from './edu-account-access.mjs';
import {createEduAnalytics} from './edu-analytics-client.mjs';

const path='/account/analytics-consent';
const PAUSE_KEY='meduworld.usage-pause.v1';
const defaults=Object.freeze({kind:'unavailable',allowed:false,eligible:false});
function validated(data) {
  if (typeof data?.allowed!=='boolean'||typeof data.eligible!=='boolean') throw Error('Usage preference unavailable.');
  return {kind:'ready',eligible:data.eligible,allowed:data.eligible&&data.allowed};
}
function verifiedEndpoint(origin) {
  if (!origin) return null;
  try{
    const url=new URL(origin);
    if (url.protocol!=='https:'||origin!==url.origin) return null;
    return new URL('/app/analytics/event',url.origin).href;
  }catch{return null;}
}
export function createUsageController({read,write,change,enable,pause}) {
  let seq=0,ready=defaults,stopping=pause?.read()===true;
  const publish=(next,{go=false,status='',sync=true}={})=>{
    if (sync) enable(!stopping&&next.kind==='ready'&&next.allowed===true&&next.eligible===true);
    ready=next;change(next,{go,status});return next;
  };
  return {
    async reload() {
      if (ready.kind==='saving') return null;
      const tag=++seq;
      publish({...ready,kind:'loading'},{sync:false});
      try {
        const received=await read();
        if (tag!==seq) return null;
        const state=validated(received);
        const status=stopping&&state.allowed?'Sharing is paused in this tab. Turn it off to update your account.':'';
        if(stopping&&!state.allowed) {stopping=false;pause?.store(false);}
        return publish(state,{status});
      } catch {
        if (tag!==seq) return null;
        return publish(defaults,{status:'Could not check your preference. No usage data is being sent.'});
      }
    },
    async update(allowed) {
      if (typeof allowed!=='boolean'||ready.kind!=='ready'||!ready.eligible) return null;
      const tag=++seq;
      if (!allowed) {stopping=true;pause?.store(true);enable(false);}
      publish({...ready,kind:'saving'},{sync:false});
      try {
        const received=await write(allowed);
        if (tag!==seq) return null;
        const state=validated(received);
        if (state.allowed!==allowed) throw Error('Preference not saved.');
        stopping=false;pause?.store(false);
        return publish(state,{status:allowed?'Analytics is on.':'Analytics is off.'});
      } catch {
        if (tag!==seq) return null;
        return publish(defaults,{status:'Could not save the preference. Collection is paused here; try again to update your account.'});
      }
    },
    invalidate() { seq++; publish(defaults); }
  };
}
function node(doc,tag,words) {
  const e=doc.createElement(tag);
  if(words) e.textContent=words;
  return e;
}
let cleanup;
export function mountUsageSettings(user,_profile) {
  if (!user || typeof user.getIdToken!=='function') return null;
  cleanup?.();
  const doc=document,win=window;
  const endpoint=verifiedEndpoint(CONFIG.ANALYTICS_ORIGIN);
  const connected=!!endpoint&&accountServiceAvailable;
  const collector=connected?createEduAnalytics({endpoint,token:()=>user.getIdToken()}):null;

  // The control is in Home's drawer, not in the signup form and never required to use the app.
  const nav=doc.querySelector('#navigation nav'),drawer=doc.getElementById('navigation')||doc.getElementById('panel');
  let dialog,button,checkbox,feedback,retry;
  if ((nav||drawer?.id==='panel') && typeof HTMLDialogElement!=='undefined') {
    if (!doc.getElementById('usage-styles')) {
      const css=node(doc,'link');css.id='usage-styles';css.rel='stylesheet';
      css.href=new URL('./edu-usage-settings.css',import.meta.url).href;doc.head.append(css);
    }
    button=node(doc,'button','Privacy & usage data');button.type='button';
    button.setAttribute('aria-haspopup','dialog');
    if(nav){const footer=nav.querySelector('hr');footer?nav.insertBefore(button,footer):nav.append(button);}else button.id='usage-privacy';
    dialog=node(doc,'dialog');dialog.className='usage-settings';
    dialog.setAttribute('aria-labelledby','usage-title');
    const title=node(doc,'h2','Optional usage data');title.id='usage-title';
    const intro=node(doc,'p','Help us improve M EDUWORLD. If you turn this on, we measure website and installed-app sessions, time the app is visible, supported install events, and opened study materials. Reports may group counts by your saved study level and broad region. We do not use GPS or your precise location.');
    const label=node(doc,'label');label.className='usage-check';
    checkbox=node(doc,'input');checkbox.type='checkbox';checkbox.disabled=true;
    checkbox.setAttribute('aria-describedby','usage-feedback');
    label.append(checkbox,node(doc,'span','Share optional usage data'));
    feedback=node(doc,'p',connected?'Checking your preference…':'Usage analytics is not connected.');feedback.id='usage-feedback';
    feedback.setAttribute('role','status');
    retry=node(doc,'button','Try again');retry.type='button';retry.hidden=true;
    const cancel=node(doc,'button','Done');cancel.type='button';
    const actions=node(doc,'div');actions.className='usage-actions';actions.append(retry,cancel);
    dialog.append(title,intro,label,feedback,actions);doc.body.append(dialog);
    cancel.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{if (!drawer.open&&typeof drawer.showModal==='function') drawer.showModal();button.focus();});
  }

  const updateUI=(state,{status})=>{
    if (!dialog) return;
    checkbox.disabled=state.kind!=='ready'||!state.eligible;
    checkbox.checked=state.kind==='ready'&&state.allowed;
    retry.hidden=state.kind!=='unavailable'||!connected;
    feedback.textContent=status||(
      state.kind==='loading'?'Checking your preference…':
      state.kind==='saving'?'Saving your preference…':
      state.kind==='ready'?(state.eligible?(state.allowed?'Analytics is on.':'Analytics is off.'):'This optional setting is not available for your account.'):
      'Usage analytics is not connected.'
    );
  };
  const controller=createUsageController({
    read:()=>accountRequest(user,path,{signal:AbortSignal.timeout(6500)}),
    write:allowed=>accountRequest(user,path,{method:'PUT',signal:AbortSignal.timeout(6500),
      headers:{'Content-Type':'application/json'},body:JSON.stringify({allowed})}),
    enable:enabled=>collector?.setEnabled(enabled),
    change:updateUI,
    pause:{
      read:()=>{try{return win.sessionStorage.getItem(PAUSE_KEY)==='1';}catch{return false;}},
      store:paused=>{try{if(paused)win.sessionStorage.setItem(PAUSE_KEY,'1');else win.sessionStorage.removeItem(PAUSE_KEY);}catch{}}
    }
  });
  let pending=null;
  function reload() {
    if(!connected) return;
    if(!pending) pending=controller.reload().finally(()=>{pending=null;});
    return pending;
  }
  if (button) button.onclick=()=>{
    if(drawer?.open) drawer.close();
    dialog.showModal();
    void reload();
  };
  const putControl=()=>{
    if(!button||nav||drawer?.id!=='panel')return;
    const area=drawer.querySelector('.menu-sources');
    if(area&&!area.contains(button)){button.className='menu-source-link';area.append(button);}
  };
  const observer=button&&!nav?new MutationObserver(putControl):null;
  if(observer){observer.observe(drawer,{childList:true,subtree:true});putControl();}
  if (checkbox) checkbox.onchange=()=>{void controller.update(checkbox.checked);};
  if (retry) retry.onclick=()=>{void reload();};
  const opened=event=>{
    const id=event.detail?.id;
    if(typeof id==='string') void collector?.materialOpened(id);
  };
  const signOut=()=>{
    controller.invalidate();
    collector?.destroy(); // Disable immediately, even if sign-out's network step fails.
  };
  doc.getElementById('dashboardSignOut')?.addEventListener('click',signOut,{capture:true});
  win.addEventListener('edu:session-ended',signOut);
  win.addEventListener('edu:material-opened',opened);
  void reload();
  cleanup=()=>{
    controller.invalidate();collector?.destroy();
    doc.getElementById('dashboardSignOut')?.removeEventListener('click',signOut,{capture:true});
    win.removeEventListener('edu:session-ended',signOut);
    win.removeEventListener('edu:material-opened',opened);
    observer?.disconnect();button?.remove();dialog?.remove();
  };
  return cleanup;
}

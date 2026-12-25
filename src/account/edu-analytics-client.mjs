// Attach only to pages whose cookie/privacy controls can enable optional usage analytics.
const IST=19_800_000;
const day = ms => new Date(ms+IST).toISOString().slice(0,10);
const idRX=/^[a-zA-Z0-9_.:-]{1,80}$/;
const sessionRX=/^[0-9a-f-]{36}$/;
const TRACK='m-eduworld.analytics.session.v1';

export function createEduAnalytics({ endpoint, token, win=window, doc=document, fetcher=fetch, clock=Date.now }) {
  const url=new URL(endpoint,win.location.href);
  if (url.protocol!=='https:' && url.hostname!=='localhost') throw new TypeError('HTTPS analytics endpoint required.');
  let enabled=false,generation=0,session=null,opened=false,visibleSince=null,installAt=null;
  let timer=null,queue=Promise.resolve(),heartbeatAt=null,seconds=0;
  const now=()=>clock();
  const visible=()=>doc.visibilityState==='visible';
  const surface=()=>win.matchMedia('(display-mode: standalone)').matches||win.navigator.standalone===true?'pwa':'web';
  function removeSession() {
    try { win.sessionStorage.removeItem(TRACK); } catch {}
  }
  function loadSession() {
    try {
      const s=JSON.parse(win.sessionStorage.getItem(TRACK));
      if (!s || !sessionRX.test(s.sid) || s.day!==day(now()) || !Number.isFinite(s.last)
          || s.last>now() || now()-s.last>=540_000) return null;
      return s;
    } catch { return null; }
  }
  function remember() {
    try { win.sessionStorage.setItem(TRACK,JSON.stringify(session)); } catch {}
  }
  function getSession() {
    if (session&&session.day===day(now())&&now()-session.last<540_000) return;
    session={sid:win.crypto.randomUUID(),day:day(now()),last:now()};
    opened=false; heartbeatAt=null; seconds=0; visibleSince=visible()?now():null;
  }
  async function post(e,g) {
    if (!enabled || generation!==g) return false;
    try {
      const bearer=await token();
      if (!bearer || !enabled || generation!==g) return false;
      return (await fetcher(url.href,{method:'POST',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
        headers:{Authorization:'Bearer '+bearer,'Content-Type':'application/json'},
        body:JSON.stringify(e),signal:AbortSignal.timeout(6500)})).ok;
    } catch { return false; } // Analytics never blocks login, the material reader or dashboard.
  }
  function enqueue(work) {
    const g=generation;
    queue=queue.then(()=>enabled&&generation===g?work(g):false).catch(()=>false);
    return queue;
  }
  async function ensureOpen(g) {
    getSession();
    if (opened) return true;
    if (!await post({type:'open',sid:session.sid,surface:surface()},g) || generation!==g) return false;
    opened=true;
    session.last=now();
    remember();
    heartbeatAt=now();
    visibleSince=visible()?now():null;
    return true;
  }
  function accumulate() {
    const ms=now();
    if (visibleSince!==null) seconds=Math.min(60,seconds+Math.max(0,(ms-visibleSince)/1000));
    visibleSince=visible()?ms:null;
  }
  function onTick() {
    if (!visible()) return;
    void enqueue(async g=>{
      if (!await ensureOpen(g)) return;
      accumulate();
      const ms=now();
      if (heartbeatAt!==null && ms-heartbeatAt>=22_000 && seconds>=1) {
        const duration=Math.floor(seconds);
        if (await post({type:'heartbeat',sid:session.sid,seconds:duration},g)&&generation===g) {
          heartbeatAt=ms;
          seconds-=duration;
          session.last=ms;
          remember();
        }
      }
      if (installAt!==null) {
        if (now()-installAt>120_000) installAt=null;
        else if(await post({type:'install',sid:session.sid},g)&&generation===g) installAt=null;
      }
    });
  }
  const onVisibility=()=>{ if (!enabled) return; accumulate(); if (visible()) onTick(); };
  const onInstall=e=>{ if (enabled && e.isTrusted) { installAt=now(); onTick(); } };
  doc.addEventListener('visibilitychange',onVisibility);
  win.addEventListener('appinstalled',onInstall);
  return {
    // Call with false at sign-out/account switch or withdrawal, before enabling for another account.
    // Host must save/grant server-side consent (not just this in-memory setting) before enabling.
    setEnabled(value) {
      if (value===enabled) return;
      enabled=value===true; generation++;
      if (!enabled) {
        win.clearInterval(timer); timer=null;
        session=null; opened=false; seconds=0; visibleSince=null; heartbeatAt=null; installAt=null;
        removeSession();
        return;
      }
      session=loadSession();
      visibleSince=visible()?now():null;
      timer=win.setInterval(onTick,30_000);
      onTick();
    },
    materialOpened(material) {
      if (!enabled||!visible()||typeof material!=='string'||!idRX.test(material)) return Promise.resolve(false);
      return enqueue(async g=>await ensureOpen(g) && post({type:'view',sid:session.sid,material},g));
    },
    destroy() {
      this.setEnabled(false);
      doc.removeEventListener('visibilitychange',onVisibility);
      win.removeEventListener('appinstalled',onInstall);
    }
  };
}

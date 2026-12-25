(() => {
  const $ = id => document.getElementById(id);
  const install = $('install-pwa'), dialog = $('pwa-dialog');
  let offer, prompting = false;
  let installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const manual = () => /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints>1)
    ? 'Open this site in Safari. Tap Share, then Add to Home Screen and Add.'
    : 'Open the browser menu and choose Install app or Add to Home screen. On a Mac, Safari also offers File → Add to Dock. If you already installed M Eduworld, look for it in your apps.';
  function help(copy) {
    dialog.querySelector('p').textContent = copy;
    if (!dialog.open) dialog.showModal();
  }
  function markInstalled() {
    installed = true;
    offer = null;
    for(const el of [install,$('nav-install'),$('mobile-nav-install')]) el.textContent='Open app';
    if(dialog.open) dialog.close();
  }
  addEventListener('beforeinstallprompt', event => {
    if (!installed) {event.preventDefault(); offer=event;}
  });
  addEventListener('appinstalled',markInstalled);
  if (installed) markInstalled();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
  window.installEdu=async()=>{
    if (installed) {location.assign('./folio-app.html'); return;}
    if (prompting) return;
    if (!offer) return help(manual());
    const prompt=offer;
    offer=null; prompting=true;
    try {
      const result=await prompt.prompt();
      const choice=result?.outcome ? result : await prompt.userChoice;
      if(!installed && choice?.outcome==='dismissed') help('Installation cancelled. You can continue in your browser or try installing again from the browser menu.');
    } catch { if (!installed) help(manual()); }
    finally {prompting=false;}
  };

  const details=$('listing-details'), marker=document.createComment('mobile feedback');
  details.before(marker);
  const mobile=matchMedia('(max-width:620px)');
  function place() {
    if(mobile.matches) marker.after(details);
    else $('site-footer').before(details);
  }
  mobile.addEventListener('change',place);place();
  function anchor(){
    if(location.hash==='#public-feedback') $('public-feedback').open=true;
    if(['#public-feedback','#rate-this-app'].includes(location.hash)) {
      const id=location.hash.slice(1);
      requestAnimationFrame(()=>$(id).scrollIntoView({block:'start'}));
    }
  }
  addEventListener('hashchange',anchor);anchor();

  const base='https://meduworld-admin.marutytechs.workers.dev/app/reviews';
  const form=$('rating-form'),msg=$('review-status'),box=$('review-compose'),write=$('write'),
        text=box.querySelector('textarea'),remove=$('delete-rating'),hint=$('feedback-help');
  const labels=form.querySelectorAll('.review-stars label');
  let viewer=null,dirty=false,epoch=0,busy=false,page=0,serial=0;
  function paint(){labels.forEach((label,i)=>label.classList.toggle('filled',i<Number(form.elements.rating.value)))}
  function toggle(open){
    box.hidden=!open;write.setAttribute('aria-expanded',String(open));
    if(open) text.focus();
  }
  write.onclick=()=>toggle(box.hidden);
  $('clear-text').onclick=()=>{dirty=true;text.value='';text.focus();msg.textContent=''};
  form.addEventListener('input',()=>{dirty=true;msg.textContent='';paint()});
  form.addEventListener('change',paint);
  addEventListener('pageshow',paint);
  const count=(n,word)=>n+' '+word+(n===1?'':'s');
  // A cold connection or a brief network switch can interrupt the initial read.
  // Only retry the public GET. Never replay a rating or a review.
  async function readPage(next,ticket) {
    for(let attempt=0;attempt<2;attempt++){
      try {
        const r=await fetch(base+'?page='+next,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(16000)});
        if(r.ok)return await r.json();
        if(r.status<500)break;
      } catch {}
      if(ticket!==serial||!navigator.onLine||attempt===1)break;
      await new Promise(resolve=>setTimeout(resolve,650));
      if(ticket!==serial)break;
    }
    throw Error('Ratings unavailable');
  }
  addEventListener('online',()=>refresh());
  async function refresh(more=false) {
    const ticket=++serial;
    const next=more?page+1:1;
    $('more-reviews').disabled=true;
    try {
      const data=await readPage(next,ticket);
      if(ticket!==serial)return;
      const {average,total,published,reviews}=data;
      if(!Array.isArray(reviews)||!Number.isInteger(total)||!Number.isInteger(published)||(total&&!Number.isFinite(average)))throw Error();
      const score=total?average.toFixed(1)+' ★':'—';
      $('score').textContent=score;
      $('count').textContent=count(total,'rating');
      $('review-count').textContent=count(published,'review');
      $('summary-score').textContent=total?score+' · '+count(total,'rating'):'No ratings yet';
      $('rating-total').textContent=(total?average.toFixed(1)+' out of 5 from '+count(total,'rating')+'.':'Be the first to rate M Eduworld.')+
          (published?' '+count(published,'published review')+'.':' No published reviews yet.');
      if(!more)$('published-reviews').replaceChildren();
      for(const review of reviews){
        const row=document.createElement('article'),stars=document.createElement('strong'),copy=document.createElement('p');
        stars.textContent='★'.repeat(review.stars)+'☆'.repeat(5-review.stars);
        stars.setAttribute('aria-label',review.stars+' out of 5 stars');
        copy.textContent=review.body;copy.dir='auto';row.append(stars,copy);$('published-reviews').append(row);
      }
      page=next;
      $('more-reviews').hidden=page*10>=published;
    }catch{
      if(ticket!==serial)return;
      $('rating-total').textContent='Could not load the latest reviews. Please try again.';
      $('summary-score').textContent='Retry →';
      if(!more){$('score').textContent='—';$('count').textContent='Ratings';$('review-count').textContent='Reviews';$('published-reviews').replaceChildren();$('more-reviews').hidden=true;}
    }finally{if(ticket===serial)$('more-reviews').disabled=false;}
  }
  $('more-reviews').onclick=()=>refresh(true);
  $('refresh-reviews').onclick=()=>refresh();
  $('public-feedback').addEventListener('toggle',()=>{if($('public-feedback').open)refresh()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  refresh();
  const storageKey='meduworld.feedback.guest.v1';
  const guestHint=hint.textContent;
  let guestKey='',temporary=false;
  function storedKey(){
    try{
      const value=localStorage.getItem(storageKey);
      if(/^[a-f0-9]{64}$/.test(value))return value;
    }catch{}
    return '';
  }
  function guestCredential(){
    if(guestKey)return guestKey;
    guestKey=storedKey();
    if(!guestKey){
      const bytes=crypto.getRandomValues(new Uint8Array(32));
      guestKey=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      try{localStorage.setItem(storageKey,guestKey)}catch{}
      temporary=storedKey()!==guestKey;
      if(temporary)hint.textContent='Browser storage is off. You can edit this rating until you leave this page.';
    }
    return guestKey;
  }
  async function own(user,method,body){
    const auth=user?'Bearer '+await user.getIdToken():'Guest '+guestCredential();
    if(viewer!==user)throw Error('The session changed. Please try again.');
    const headers={Authorization:auth};
    if(body)headers['Content-Type']='application/json';
    const url=base+(user?'/mine':'/guest');
    const r=await fetch(url,{method,headers,body:body?JSON.stringify(body):undefined,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(14000)});
    const data=await r.json();
    if(!r.ok)throw new Error(data.error||'Please try again.');
    return data.mine;
  }
  const stateHint={pending:'Your review is waiting for approval.',approved:'Your review is public.',rejected:'Your review was removed. You can submit an updated version.',none:''};
  function display(mine){
    form.elements.rating.value=mine?.stars?String(mine.stars):'';
    paint();text.value=mine?.body||'';remove.hidden=!mine;
    msg.textContent=stateHint[mine?.state]||''; dirty=false;
  }
  function setBusy(on){
    busy=on;
    for(const el of form.querySelectorAll('button,input,textarea'))el.disabled=on;
  }
  async function save(mode){
    if(busy)return;
    const stars=Number(form.elements.rating.value);
    if(mode!=='remove'&&!stars){msg.textContent='Choose a star rating first.';return;}
    if(mode==='review'&&!text.value.trim()){msg.textContent='Write your review before submitting.';text.focus();return;}
    if(mode==='remove'&&!confirm('Remove your rating and any review from M Eduworld?'))return;
    const ticket=++epoch;
    setBusy(true);msg.textContent='Saving…';
    try {
      const data=mode==='remove'?undefined:mode==='review'?{stars,body:text.value.trim()}:{stars};
      const mine=await own(viewer,mode==='remove'?'DELETE':'POST',data);
      if(epoch!==ticket)return;
      const draft=text.value;
      display(mine);
      if(mode==='remove'&&!viewer){
        try{if(storedKey()===guestKey)localStorage.removeItem(storageKey)}catch{}
        guestKey='';temporary=false;hint.textContent=guestHint;
      }
      if(mode==='stars'&&!box.hidden)text.value=draft;
      else toggle(false);
      msg.textContent=mine?'Rating saved. '+(stateHint[mine.state]||''):'Your rating and review have been removed.';
      refresh();
    }catch(error){
      if(ticket===epoch)msg.textContent=error.name==='Error'?error.message:'Could not confirm the change. Check your connection and reload.';
    }finally{if(ticket===epoch)setBusy(false);}
  }
  $('save-stars').onclick=()=>save('stars');
  remove.onclick=()=>save('remove');
  form.onsubmit=e=>{e.preventDefault();save('review')};
  async function restore(user){
    const ticket=++epoch;
    try{
      const mine=await own(user,'GET');
      if(ticket!==epoch)return;
      if(!dirty)display(mine);else remove.hidden=!mine;
    }catch{
      if(ticket===epoch&&!dirty)msg.textContent='Could not load your previous rating. Reload to try again.';
    }
  }
  // Guests can use the form immediately, even with the sign-in SDK offline.
  // Keep returning guests on their existing rating after sign-in.
  guestKey=storedKey();
  if(guestKey)restore(null);
  async function connect(){
    const [{default:config},app,sdk]=await Promise.all([import('./edu-auth-config.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js')]);
    const auth=sdk.getAuth(app.getApps().length?app.getApp():app.initializeApp(config));
    sdk.onAuthStateChanged(auth,user=>{
      const next=user?.emailVerified?user:null;
      if(viewer===next)return;
      if(!viewer && (guestKey||busy||dirty))return;
      ++epoch;
      if(viewer){form.reset();toggle(false);display(null);setBusy(false);}
      viewer=next;
      hint.textContent=viewer?'You can edit your rating with this account.':guestHint;
      if(viewer)restore(viewer);
      else if((guestKey=storedKey()))restore(null);
    });
  }
  connect().catch(()=>{});
})();

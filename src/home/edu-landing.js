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
    if(['#public-feedback','#rate-this-app'].includes(location.hash)) $('public-feedback').open=true;
    if(['#public-feedback','#rate-this-app'].includes(location.hash)) {
      const id=location.hash.slice(1);
      requestAnimationFrame(()=>$(id).scrollIntoView({block:'start'}));
    }
  }
  addEventListener('hashchange',anchor);anchor();

  const base='https://meduworld-admin.marutytechs.workers.dev/app/reviews';
  let page=0,serial=0;
  const count=(n,word)=>n+' '+word+(n===1?'':'s');
  // A cold connection or a brief network switch can interrupt the initial read.
  // Only retry the public GET. Never replay a rating or a review.
  async function readPage(next,ticket) {
    for(let attempt=0;attempt<2;attempt++){
      try {
        const r=await fetch(base+(next?'?view=more&page='+next:'?page=1'),{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(16000)});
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
  const list=$('published-reviews'),moreButton=$('more-reviews'),lessButton=$('less-reviews');
  let selection='',seen=0;
  function reviewRow(review){
    const row=document.createElement('article'),stars=document.createElement('strong'),copy=document.createElement('p');
    stars.textContent='★'.repeat(review.stars)+'☆'.repeat(5-review.stars);
    stars.setAttribute('aria-label',review.stars+' out of 5 stars');
    copy.textContent=review.body;copy.dir='auto';row.append(stars,copy);
    return row;
  }
  function collapse(){
    for(const row of list.querySelectorAll('[data-extra]'))row.remove();
    page=0;lessButton.hidden=true;moreButton.hidden=false;
    moreButton.setAttribute('aria-expanded','false');
    moreButton.textContent='View more';
    list.scrollTop=0;
  }
  async function refresh(more=false) {
    const ticket=++serial;
    const next=more?page+1:0;
    moreButton.disabled=true;lessButton.disabled=true;
    try {
      const data=await readPage(next,ticket);
      if(ticket!==serial)return;
      const {average,total,published,reviews,others,hasMore}=data;
      if(!Array.isArray(reviews)||(more&&!Array.isArray(others))||!Number.isInteger(total)||!Number.isInteger(published)||(total&&!Number.isFinite(average)))throw Error();
      const key=JSON.stringify(reviews);
      if(next>1&&(selection!==key||seen!==published))return refresh();
      const score=total?average.toFixed(1)+' ★':'—';
      $('score').textContent=score;
      $('score').setAttribute('aria-label',total?average.toFixed(1)+' stars. Read reviews':'Read reviews');
      $('count').textContent=count(total,'rating');
      $('review-count').textContent=count(published,'review');
      $('summary-score').textContent=total?score+' · '+count(total,'rating'):'No ratings yet';
      $('rating-total').textContent=(total?average.toFixed(1)+' out of 5 from '+count(total,'rating')+'.':'Be the first to rate M Eduworld.')+
          (published?' '+count(published,'published review')+'.':' No published reviews yet.');
      if(next<=1){
        list.replaceChildren(...reviews.map(reviewRow));
        list.scrollTop=0;
        selection=key;seen=published;
      }
      page=next;
      let first;
      if(more){
        for(const review of others){
          const row=reviewRow(review);row.dataset.extra='true';
          if(!first)first=row;
          list.append(row);
        }
      }
      lessButton.hidden=!more||published<=reviews.length;
      moreButton.hidden=!hasMore;
      moreButton.textContent='View more';
      moreButton.setAttribute('aria-expanded',String(more));
      if(first){
        first.tabIndex=-1;
        first.focus({preventScroll:true});
        list.scrollTop+=first.getBoundingClientRect().top-list.getBoundingClientRect().top;
        if(first.getBoundingClientRect().bottom>innerHeight)first.scrollIntoView({block:'nearest'});
      }
    }catch{
      if(ticket!==serial)return;
      $('rating-total').textContent='Could not load the latest reviews. Please try again.';
      if(!more){
        $('summary-score').textContent='Unavailable';
        $('score').textContent='—';$('count').textContent='Ratings';$('review-count').textContent='Reviews';
        list.replaceChildren();moreButton.hidden=true;lessButton.hidden=true;page=0;
      }
    }finally{if(ticket===serial){moreButton.disabled=false;lessButton.disabled=false}}
  }
  moreButton.onclick=()=>refresh(true);
  lessButton.onclick=()=>{collapse();moreButton.focus({preventScroll:true});list.scrollIntoView({block:'nearest'})};
  $('public-feedback').addEventListener('toggle',()=>{if($('public-feedback').open)refresh()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!page)refresh()});
  refresh();
  async function users(){
    try{
      const res=await fetch(base+'/users',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12500)});
      if(!res.ok)return;
      const {users}=await res.json();
      if(!Number.isSafeInteger(users)||users<0)return;
      const value=users.toLocaleString('en-IN');
      $('registered-total').textContent=value;
      $('registered-desktop').textContent=value+' registered '+(users===1?'user':'users');
      $('registered-desktop').hidden=false;
    }catch{}
  }
  users();addEventListener('online',users);
  // Previous guests keep the right to withdraw feedback using the original browser.
  async function previousGuest(){
    const key='meduworld.feedback.guest.v1';
    let value;
    try{value=localStorage.getItem(key)}catch{return}
    if(!/^[a-f0-9]{64}$/.test(value))return;
    const section=$('legacy-guest'),btn=section.querySelector('button'),msg=section.querySelector('p');
    async function send(method){
      const res=await fetch(base+'/guest',{method,headers:{Authorization:'Guest '+value},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(14000)});
      if(!res.ok)throw Error();
      return (await res.json()).mine;
    }
    try{if(!await send('GET'))return}catch{return}
    section.hidden=false;
    btn.onclick=async()=>{
      if(!confirm('Remove your old guest rating and any review from M Eduworld?'))return;
      btn.disabled=true;
      try{
        await send('DELETE');
        try{if(localStorage.getItem(key)===value)localStorage.removeItem(key)}catch{}
        btn.hidden=true;msg.textContent='Guest feedback removed.';refresh();
      }catch{msg.textContent='Could not confirm removal. Please reload and try again.';btn.disabled=false}
    };
  }
  previousGuest();
})();

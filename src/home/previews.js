// Install and navigation
document.getElementById('install-pwa').addEventListener('click',()=>window.installEdu());const navMore=document.querySelector('.nav-more');
const navSummary=navMore.querySelector('summary');
document.getElementById('nav-install').addEventListener('click',()=>{
  navMore.open=false;
  navSummary.focus({preventScroll:true});
  window.installEdu();
});
document.addEventListener('click',event=>{
  if(navMore.open && !navMore.contains(event.target)) navMore.open=false;
});
navMore.querySelector('a').addEventListener('click',()=>{navMore.open=false;});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && navMore.open && !document.querySelector('dialog[open]')){
    event.preventDefault();
    navMore.open=false;
    if(navMore.contains(document.activeElement)) navSummary.focus({preventScroll:true});
  }
});

// Header visibility
(() => {
  const header = document.querySelector('.site-top');
  const section = document.querySelector('.home-classroom');
  const copy = section.querySelector('article');
  const caption = section.querySelector('figcaption');
  const fit = () => {
    document.documentElement.style.setProperty('--home-header-height', header.offsetHeight + 'px');
    section.style.setProperty('--classroom-image-max', Math.max(110, Math.floor(copy.getBoundingClientRect().height - caption.getBoundingClientRect().height - 21)) + 'px');
  };
  fit();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(fit);
    observer.observe(header);
    observer.observe(copy);
    observer.observe(caption);
  }
  window.addEventListener('resize', fit);
})();

// Dashboard and Library details
document.querySelectorAll('.dash-gallery').forEach(gallery => {
  const controls = [...gallery.querySelectorAll('[data-screen]')];
  const screens = [...gallery.querySelectorAll('.dash-phone img')];
  const caption = gallery.querySelector('figcaption');
  const panel = gallery.closest('.dashboard-feature');
  const dock = panel.querySelector('.feature-dock');
  const detail = dock.querySelector('.feature-panel');
  const content = detail.querySelector('.feature-panel-main');
  const title = detail.querySelector('h3');
  const art = detail.querySelector('img');
  const close = detail.querySelector('.feature-close');
  const buttons = [...panel.querySelectorAll('.dash-full')];
  const hoverMode = window.matchMedia('(min-width: 721px) and (hover: hover) and (pointer: fine)');
  let pinned = null;
  let timer;

  const showFeature = (button, pinnedMode) => {
    const tile = button.closest('.dash-tile');
    title.textContent = tile.querySelector('strong').textContent;
    detail.querySelector('p').textContent = button.dataset.detail;
    art.src = tile.querySelector('img').src;
    buttons.forEach(el => el.setAttribute('aria-expanded', String(pinnedMode && el === button)));
    detail.hidden = false;
    detail.inert = !pinnedMode;
    close.hidden = !pinnedMode;
    dock.dataset.view = pinnedMode ? 'detail' : 'peek';
    content.classList.remove('feature-enter');
    void content.offsetWidth;
    content.classList.add('feature-enter');
    if (pinnedMode) {
      title.focus({preventScroll:true});
      const box = detail.getBoundingClientRect();
      const header = document.querySelector('.site-top').getBoundingClientRect().bottom;
      if (box.top < header || box.bottom > innerHeight) detail.scrollIntoView({block:'start'});
    }
  };
  const reset = () => {
    clearTimeout(timer);
    detail.hidden = true;
    delete dock.dataset.view;
    buttons.forEach(el => el.setAttribute('aria-expanded','false'));
  };
  const unpin = () => {
    const trigger = pinned;
    pinned = null;
    reset();
    if (trigger) trigger.focus();
  };
  buttons.forEach(button => {
    const tile = button.closest('.dash-tile');
    tile.addEventListener('pointerenter', event => {
      if (!hoverMode.matches || event.pointerType !== 'mouse' || pinned || gallery.contains(document.activeElement)) return;
      clearTimeout(timer);
      timer=setTimeout(() => { if (!pinned && tile.matches(':hover') && !gallery.contains(document.activeElement)) showFeature(button,false); }, 170);
    });
    tile.addEventListener('pointerleave', () => { if (!pinned) reset(); });
    button.addEventListener('click', () => {
      clearTimeout(timer);
      if (pinned===button) { unpin(); return; }
      pinned=button;
      showFeature(button,true);
    });
  });
  close.addEventListener('click',unpin);
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape' && pinned) {event.preventDefault();unpin();}
  });
  hoverMode.addEventListener?.('change',()=>{ if(!pinned)reset(); });
  controls.forEach((button, index) => button.addEventListener('click', () => {
    controls.forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
    screens.forEach((screen, i) => {
      const changed = i === index && screen.hidden;
      screen.hidden = i !== index;
      if (changed) screen.classList.add('edu-switch');
      if (screen.hidden) screen.classList.remove('edu-switch');
    });
    caption.textContent = button.textContent + ' · ' + (index + 1) + ' of ' + screens.length;
  }));
});

// Section entrances
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pieces = [
    '.clean-hero .large-identity', '.clean-hero .hero-copy',
    '.home-classroom article > h2', '.home-classroom figure',
    '.dashboard-feature article > h2', '.dashboard-feature .dash-gallery',
    '.edu-benefits h2', '.about-hero h2', '.team-intro h2', '.closing-note h2'
  ].join(',');
  const onScreen = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      onScreen.unobserve(entry.target);
      entry.target.classList.add('edu-revealed');
    }
  }, { threshold: .12 });
  document.querySelectorAll(pieces).forEach(element => onScreen.observe(element));
})();

// Mobile disclosures and preview thumbnails
(() => {
 const phone=matchMedia('(max-width:620px)');
 const controls=[...document.querySelectorAll('[data-disclose]')];
 const sync=()=>{
  controls.forEach(button=>{
   const expanded=button.getAttribute('aria-expanded')==='true';
   button.textContent=expanded?'View Less':'View More';
   button.setAttribute('aria-label',button.getAttribute('aria-label').replace(/^View (more|less)/i,expanded?'View less':'View more'));
   button.dataset.disclose.split(',').forEach(id=>{
    document.getElementById(id).dataset.mobileCollapsed=String(phone.matches&&!expanded);
   });
  });
  document.querySelectorAll('.dash-full').forEach(button=>{
   const title=button.closest('.dash-tile').querySelector('strong').textContent;
   button.textContent=phone.matches?'View More':'View Full';
   button.setAttribute('aria-label',button.textContent+': '+title);
  });
 };
 controls.forEach(button=>button.addEventListener('click',()=>{
  button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'));
  sync();
 }));
 const openAnchor=()=>{
  const id=location.hash.slice(1);
  if(['purpose','who-its-for','what-it-offers','our-approach','our-vision','about-story'].includes(id)){
   controls.find(button=>button.dataset.disclose.includes('about-story')).setAttribute('aria-expanded','true');
   sync();
   requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}));
  }
 };
 const addScreens=()=>document.querySelectorAll('[data-shot]').forEach(link=>{
  if(!phone.matches||link.firstElementChild.tagName==='IMG')return;
  const original=document.querySelector(link.dataset.shot);
  if(!original)return;
  const thumb=document.createElement('img');
  thumb.alt='';
  thumb.src=original.getAttribute('src');
  thumb.decoding='async';
  link.prepend(thumb);
 });
 phone.addEventListener('change',()=>{sync();addScreens();});
 addEventListener('hashchange',openAnchor);
 sync();
 addScreens();
 openAnchor();
})();

// Mobile media viewer
(() => {
 const phone=matchMedia('(max-width:620px)');
 const links=[...document.querySelectorAll('[data-mobile-target]')];
 const menu=document.getElementById('mobile-nav-more');
 const viewer=document.getElementById('store-viewer');
 const shots=[...document.querySelectorAll('.listing-shots [data-shot]')];
 let active=0;
 const markers=[['home-intro','home'],['previews','overview'],['why-m-eduworld','about'],['our-team','team']];
 const highlight=()=>{
   if(!phone.matches)return;
   let view='home';
   const markerHeight=Math.min(100,innerHeight*.17);
   for(const [id,tab] of markers){
     if(document.getElementById(id).getBoundingClientRect().top<=markerHeight)view=tab;
   }
   if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4 && window.scrollY>0)view='team';
   for(const link of links){if(link.dataset.mobileTarget===view)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
 };
 let queued=false;
 const track=()=>{
   if(queued||!phone.matches)return;
   queued=true;requestAnimationFrame(()=>{queued=false;highlight();});
 };
 function render(navigate=false){
   if(!phone.matches){delete document.body.dataset.mobileView;menu.open=false;if(viewer.open)viewer.close();return;}
   document.body.dataset.mobileView='scroll';
   const id=location.hash.slice(1);
   if(navigate&&id)requestAnimationFrame(()=>{document.getElementById(id)?.scrollIntoView({block:'start'});track();});
   track();
 }
 addEventListener('scroll',track,{passive:true});
 const showShot=(index)=>{
   active=(index+shots.length)%shots.length;
   const shot=shots[active], original=document.querySelector(shot.dataset.shot);
   viewer.querySelector('h2').textContent=shot.querySelector('span').textContent+' · '+(active+1)+' / '+shots.length;
   viewer.querySelector('img').src=original.src;
   viewer.querySelector('img').alt=original.alt;
 };
 shots.forEach((button,i)=>button.addEventListener('click',()=>{showShot(i);viewer.showModal();}));
 viewer.querySelectorAll('[data-shot-shift]').forEach(b=>b.addEventListener('click',()=>showShot(active+Number(b.dataset.shotShift))));
 viewer.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showShot(active+(e.key==='ArrowRight'?1:-1));}});
 let start=0;const pictured=viewer.querySelector('img');
 pictured.addEventListener('touchstart',e=>{start=e.changedTouches[0].clientX;},{passive:true});
 pictured.addEventListener('touchend',e=>{const diff=e.changedTouches[0].clientX-start;if(Math.abs(diff)>40)showShot(active+(diff<0?1:-1));},{passive:true});
 document.getElementById('mobile-nav-install').addEventListener('click',()=>{menu.open=false;window.installEdu();});
 document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
 menu.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
 links.forEach(l=>l.addEventListener('click',()=>{if(l.hash===location.hash)render(true);}));
 addEventListener('hashchange',()=>render(true));
 phone.addEventListener('change',()=>render(true));
 render(Boolean(location.hash));
})();

// Floating navigation
(() => {
 const orb=document.querySelector('.mobile-orb'),hide=document.querySelector('.mobile-hide');
 document.body.dataset.mobileNav='hidden';
 let point=null,drag=null,suppress=false;
 try{const p=JSON.parse(localStorage.getItem('edu-orb-position')||'null');if(Number.isFinite(p?.x)&&Number.isFinite(p?.y))point=p;}catch{}
 const room=()=>({w:Math.max(0,document.documentElement.clientWidth-64),h:Math.max(0,window.innerHeight-64)});
 function place(p){
  const {w,h}=room();
  orb.style.left=(8+w*Math.max(0,Math.min(1,p.x)))+'px';
  orb.style.top=(8+h*Math.max(0,Math.min(1,p.y)))+'px';
  orb.style.right='auto';
  orb.style.bottom='auto';
 }
 hide.addEventListener('click',()=>{
   document.getElementById('mobile-nav-more').open=false;
   document.body.dataset.mobileNav='hidden';
   if(point)place(point);
   orb.focus({preventScroll:true});
 });
 if(point)place(point);
 orb.addEventListener('click',()=>{
  if(suppress){suppress=false;return;}
  delete document.body.dataset.mobileNav;
  hide.focus({preventScroll:true});
 });
 orb.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   suppress=false;
   const pos=orb.getBoundingClientRect();
   drag={id:e.pointerId,cx:e.clientX,cy:e.clientY,x:pos.left,y:pos.top,moved:false};
   orb.setPointerCapture(e.pointerId);
 });
 orb.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.cx,dy=e.clientY-drag.cy;
   if(!drag.moved&&Math.hypot(dx,dy)<7)return;
   const {w,h}=room();
   drag.moved=true;
   orb.dataset.dragging='true';
   point={x:Math.max(0,Math.min(1,(drag.x+dx-8)/(w||1))),y:Math.max(0,Math.min(1,(drag.y+dy-8)/(h||1)))};
   place(point);
 });
 function end(e){
  if(drag?.id!==e.pointerId)return;
  if(drag.moved){
    suppress=true;
    try{localStorage.setItem('edu-orb-position',JSON.stringify(point));}catch{}
    setTimeout(()=>{suppress=false;},380);
  }
  drag=null;
  delete orb.dataset.dragging;
 }
 orb.addEventListener('pointerup',end);
 orb.addEventListener('pointercancel',end);
 addEventListener('resize',()=>{if(point)place(point);});
})();

// Scroll through the screens inside each phone
(() => {
 for(const phone of document.querySelectorAll('.dash-gallery .dash-phone')){
  const lib=phone.id==='library-screens', frames=phone.querySelectorAll('img');
  const shell=document.createElement('div');
  shell.className='scroll-phone';
  const area=document.createElement('div');
  area.className='phone-feed';area.tabIndex=0;area.setAttribute('role','region');
  area.setAttribute('aria-label',(lib?'Library':'Dashboard')+' preview, scroll for more');
  function part(i,start,end){
    const node=document.createElement('div');
    node.style.aspectRatio='700 / '+(end-start);
    node.style.backgroundImage='url("'+frames[i].src+'")';
    node.style.backgroundSize='100% auto';
    node.style.backgroundPosition='center '+(100*start/((lib?1424:1433)-(end-start)))+'%';
    node.style.backgroundRepeat='no-repeat';
    return node;
  }
  const slices=lib?[[0,112,782],[1,113,1320]]:[[0,112,1325],[1,112,1284],[2,147,1325]];
  for(const slice of slices)area.append(part(...slice));
  shell.append(part(0,0,112),area,part(0,lib?1320:1325,lib?1424:1433));
  phone.after(shell);
 }
})();

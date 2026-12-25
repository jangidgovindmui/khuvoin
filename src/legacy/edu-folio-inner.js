(() => {
 if(!(window.matchMedia?.('(display-mode: standalone)')?.matches===true||navigator.standalone===true))return;
 if(document.getElementById('folio-inner-bar'))return;
 const css=document.createElement('link');css.rel='stylesheet';css.href='./src/legacy/edu-folio-inner.css?v=1';document.head.append(css);
 document.documentElement.classList.add('folio-present');
 const bar=document.createElement('nav');bar.id='folio-inner-bar';bar.setAttribute('aria-label','App navigation');
 const back=document.createElement('a');back.href='./folio-app.html';back.textContent='←';back.setAttribute('aria-label','Go back');
 back.addEventListener('click',e=>{
  let u;try{u=new URL(document.referrer);}catch{}
  if(u?.origin===location.origin&&/\/(?:folio-app|catalogue|downloads|study-room|gaming-room|materials|math-battle|subject)\.html$/.test(u.pathname)&&history.length>1){e.preventDefault();history.back();}
 });
 const home=document.createElement('a');home.href='./folio-app.html';home.className='folio-inner-brand';home.textContent='M EDUWORLD';
 const logo=document.createElement('img');logo.src='./icon-192.png';logo.alt='';logo.width=30;logo.height=30;home.prepend(logo);
 const dash=document.createElement('a');dash.href='./folio-app.html#dashboard';dash.textContent='Dashboard';
 bar.append(back,home,dash);document.body.prepend(bar);
 if(location.pathname.endsWith('/study-room.html')){
  const old=document.getElementById('editProfile');
  const greeting=document.getElementById('greeting');
  if(greeting)greeting.hidden=true;
  if(old){old.hidden=true;const profile=document.createElement('a');profile.href='./folio-app.html#profile';profile.className='folio-profile-link';profile.textContent='Profile';old.after(profile);}
 }
})();

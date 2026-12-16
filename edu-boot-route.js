(() => {
 const root=document.documentElement;
 const installed=window.matchMedia?.('(display-mode: standalone)')?.matches===true||navigator.standalone===true;
 if(!installed)return;
 const nav=performance.getEntriesByType?.('navigation')?.[0]?.type
   ||({1:'reload',2:'back_forward'}[performance.navigation?.type]);
 const url=new URL(location.href);
 const home=url.pathname==='/'||url.pathname==='/index.html';
 const fromAccount=url.searchParams.get('boot')==='account';
 if(fromAccount){
  url.searchParams.delete('boot');
  try{history.replaceState(history.state,'',url.pathname+url.search+url.hash);}catch{}
 }
 if(nav==='reload'||nav==='back_forward'||(!home&&!fromAccount)){
  root.dataset.eduBoot='legacy';
  return;
 }
 root.dataset.eduBoot='splash';
 window.eduBootStarted=performance.now();
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)root.dataset.eduIntro='static';
})();

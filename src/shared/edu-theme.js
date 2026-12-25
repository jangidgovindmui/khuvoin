(() => {
 const key='meduworld.theme.v1';
 const valid=new Set(['device','light','dark']);
 const normalize=value=>valid.has(value)?value:'device';
 const system=window.matchMedia('(prefers-color-scheme: dark)');
 const root=document.documentElement;
 let preference='device';
 try{preference=normalize(window.localStorage.getItem(key));}catch{}
 function apply(){
  const actual=preference==='device'?(system.matches?'dark':'light'):preference;
  root.dataset.eduTheme=actual;
  root.style.colorScheme=actual;
  document.querySelector('meta[data-edu-theme-color]')?.setAttribute('content',actual==='dark'?'#0b1425':'#e8effb');
 }
 system.addEventListener?.('change',apply);
 window.addEventListener('storage',event=>{
  if(event.key===key||event.key===null){preference=normalize(event.newValue);apply();}
 });
 window.eduTheme=Object.freeze({
  get preference(){return preference;},
  set(value){
   preference=normalize(value);
   let saved=true;try{window.localStorage.setItem(key,preference);}catch{saved=false;}
   apply();return saved;
  }
 });
 apply();
})();

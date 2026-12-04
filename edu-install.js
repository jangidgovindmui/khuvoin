(() => {
 const button=document.getElementById('install-app'),help=document.getElementById('install-help');
 if(!button||!help)return;
 let installPrompt;
 const explain=(message)=>{help.textContent=message;help.hidden=false;button.setAttribute('aria-expanded','true');};
 const installed=()=>{button.hidden=true;help.hidden=true;installPrompt=null;};
 if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true){installed();return;}
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
 window.addEventListener('appinstalled',installed);
 button.addEventListener('click',async()=>{
  if(!installPrompt){
   const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   if(apple)explain('Open this page in Safari. Tap Share, then Add to Home Screen.');
   else explain('Use your browser’s menu to choose Install app or Add to Home screen. If you don’t see it, open this link in a regular Chrome or Edge tab.');
   return;
  }
  const prompt=installPrompt;installPrompt=null;button.disabled=true;
  try{await prompt.prompt();const result=await prompt.userChoice;if(result?.outcome==='accepted')installed();}
  catch{explain('Use your browser’s menu to install M-EDUWORLD.');}
  finally{button.disabled=false;}
 });
})();

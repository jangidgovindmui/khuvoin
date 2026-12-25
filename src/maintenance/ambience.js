const sound=document.querySelector('#construction-ambience');
const control=document.querySelector('#construction-toggle');
const video=document.querySelector('video');
let enabled=true, resumeAfterVideo=false, videoStarted=false, sequenceAttempted=false;
function refresh(){
  const label=sound.paused?'Play sound':'Mute sound';
  control.textContent=label;
  control.setAttribute('aria-label',label+' — construction ambience');
}
async function play(){
  if(!enabled||document.hidden||(!video.paused&&!video.ended))return;
  try{await sound.play();}catch{refresh();}
}
sound.volume=.45;
control.addEventListener('click',()=>{
  if(!sound.paused||resumeAfterVideo){
    enabled=false;resumeAfterVideo=false;sound.pause();refresh();
  }else{
    enabled=true;if(sound.ended)sound.currentTime=0;
    if(!video.paused&&!video.ended)video.pause();
    play();
  }
});
['playing','pause','ended'].forEach(e=>sound.addEventListener(e,refresh));
sound.addEventListener('ended',async()=>{
  if(sequenceAttempted||videoStarted||!enabled||document.hidden||!video.paused)return;
  sequenceAttempted=true;
  try{await video.play();}catch{/* Browser autoplay policy: keep the native Play control. */}
});
video.addEventListener('play',()=>{videoStarted=true;resumeAfterVideo=!sound.paused;sound.pause();});
video.addEventListener('ended',()=>{if(resumeAfterVideo)play();resumeAfterVideo=false;});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resumeAfterVideo=false;sound.pause();}
});
window.addEventListener('pageshow',play,{once:true});
refresh();

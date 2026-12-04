import {sources,fetchPdf} from './material-sources.js';
import {getDownload,saveDownload,idFor} from './offline-store.js';

const pdfBase='https://cdn.jsdelivr.net/npm/pdfjs-dist@5.6.205/';
const pdfModule=new URL('./vendor/pdfjs-5.6.205/pdf.min.js',import.meta.url).href;
const pdfWorker=new URL('./vendor/pdfjs-5.6.205/pdf.worker.min.js',import.meta.url).href;
const firebaseBase='https://www.gstatic.com/firebasejs/11.10.0/';
const offlineDependencies=[pdfModule,pdfWorker,firebaseBase+'firebase-app.js',firebaseBase+'firebase-auth.js'];
const byId=id=>document.getElementById(id);
const dialog=byId('material-reader'), frame=byId('material-frame'), viewport=byId('material-viewport');
const canvas=byId('material-canvas'), tools=byId('reader-page-tools'), pageStatus=byId('reader-page'), status=byId('reader-status');
const frameStage=byId('reader-frame-stage'),pageGroup=byId('reader-page-group');
const button=byId('reader-download'),prev=byId('reader-prev'),next=byId('reader-next');
const zoomIn=byId('reader-zoom-in'),zoomOut=byId('reader-zoom-out'),zoomFit=byId('reader-zoom-fit');
const minZoom=0.75,maxZoom=3;
let active,engine,dependencies;
function loadEngine(){
 return engine??=import(pdfModule).then(m=>{m.GlobalWorkerOptions.workerSrc=pdfWorker;return m}).catch(e=>{engine=null;throw e});
}
function prepareOffline(){
 if(!('serviceWorker' in navigator)||!('caches' in window))return Promise.reject(new Error('This browser cannot save PDFs for offline use.'));
 return dependencies??=(async()=>{
  await navigator.serviceWorker.register('./sw.js');
  const start=Date.now();
  let shellReady=false;
  while(Date.now()-start<14000){
   const shell=await caches.open('m-eduworld-cache-v21');
   if(navigator.serviceWorker.controller&&await shell.match('./downloads.html')&&await shell.match('./materials.html')){shellReady=true;break;}
   await new Promise(resolve=>setTimeout(resolve,250));
  }
  if(!shellReady)throw new Error('Offline setup is still loading. Refresh and try Download again.');
  const cache=await caches.open('meduworld-reader-dependencies-v1');
  await Promise.all(offlineDependencies.map(async url=>{
   if(await cache.match(url))return;
   try{
    const response=await fetch(url,{mode:'cors',credentials:'omit'});
    if(!response.ok)throw new Error('Reader dependency unavailable.');
    await cache.put(url,response);
   }catch{throw new Error('Could not prepare the offline reader. Check your connection and try again.');}
  }));
 })().catch(e=>{dependencies=null;throw e});
}
function say(message){status.textContent=message;}
const transfers=new Map();
async function pdfFor(info,signal){
 if(signal)return fetchPdf(info.download,signal);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(new DOMException('Download timed out.','TimeoutError')),35000);
 try{return await fetchPdf(info.download,controller.signal);}
 finally{clearTimeout(timer);}
}
async function download(item){
 const info=sources(item.link);
 if(!info?.download)throw new Error('No downloadable PDF is available.');
 const key=info.download;
 if(transfers.has(key))return transfers.get(key);
 const task=(async()=>{
  const id=await idFor(key);
  let record=await getDownload(id);
  if(!record){
   const current=active?.info?.download===key?active:null;
   const blob=current?.blob||await pdfFor(info);
   record=await saveDownload(item,key,blob);
  }
  // A dependency problem must not discard an already downloaded PDF.
  const readiness=prepareOffline().then(()=>true,()=>false);
  const offlineReady=await Promise.race([readiness,new Promise(resolve=>setTimeout(()=>resolve(false),3500))]);
  return {...record,offlineReady};
 })();
 transfers.set(key,task);
 try{return await task}finally{transfers.delete(key)}
}
async function renderPage(view,number){
 if(active!==view||!view.pdf)return;
 const ticket=++view.paintTicket;
 view.paint?.cancel();
 try{
  const page=await view.pdf.getPage(number);
  if(active!==view||ticket!==view.paintTicket)return;
  const raw=page.getViewport({scale:1});
  const cssWidth=Math.max(220,Math.min(viewport.clientWidth-20,1120));
  view.fitWidth=cssWidth;view.fitHeight=raw.height*cssWidth/raw.width;
  const fit=cssWidth/raw.width*view.zoom;
  const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(12000000/(raw.width*raw.height*fit*fit)));
  const scaled=page.getViewport({scale:fit*ratio});
  const buffer=document.createElement('canvas');buffer.width=Math.floor(scaled.width);buffer.height=Math.floor(scaled.height);
  const render=page.render({canvas:buffer,canvasContext:buffer.getContext('2d',{alpha:false}),viewport:scaled});
  view.paint=render;
  await render.promise;
  if(active!==view||ticket!==view.paintTicket)return;
  canvas.width=buffer.width;canvas.height=buffer.height;
  view.preview=false;applySize(view);
  canvas.getContext('2d',{alpha:false}).drawImage(buffer,0,0);
  canvas.hidden=false;canvas.setAttribute('aria-label',view.item.title+' page '+number);
  frameStage.hidden=true;frame.hidden=true;frame.removeAttribute('src');tools.hidden=false;pageGroup.hidden=false;
  view.page=number;pageStatus.textContent=number+' / '+view.pdf.numPages;
  prev.disabled=number<=1;next.disabled=number>=view.pdf.numPages;
  zoomLabel(view);
  buffer.width=0;buffer.height=0;
 }catch(e){
  if(active!==view||ticket!==view.paintTicket||e?.name==='RenderingCancelledException')return;
  throw e;
 }
}
async function openPdfDocument(blob){
 const m=await loadEngine();
 return m.getDocument({
  data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false,enableXfa:false,useWasm:false,
  standardFontDataUrl:pdfBase+'standard_fonts/',cMapUrl:pdfBase+'cmaps/',cMapPacked:true,useSystemFonts:true
 });
}
async function showPdf(view,blob){
 const job=await openPdfDocument(blob);
 if(active!==view){await job.destroy();return;}
 view.loadingTask=job;
 view.pdf=await job.promise;
 if(active!==view)return;
 await renderPage(view,1);
}
function applySize(view){
 if(view.preview){
  const w=viewport.clientWidth,h=viewport.clientHeight;
  frameStage.style.width=Math.max(w,w*view.zoom)+'px';frameStage.style.height=Math.max(h,h*view.zoom)+'px';
  frame.style.width=w+'px';frame.style.height=h+'px';frame.style.transform='scale('+view.zoom+')';
  return;
 }
 canvas.style.width=(view.fitWidth*view.zoom)+'px';
 canvas.style.height=(view.fitHeight*view.zoom)+'px';
}
function zoomLabel(view){
 zoomFit.textContent=Math.round(view.zoom*100)+'%';
 zoomOut.disabled=view.zoom<=minZoom;zoomIn.disabled=view.zoom>=maxZoom;
}
let pinch,zoomTimer;
function resizePdf(view,value,point){
 if(active!==view||(!view.preview&&(canvas.hidden||!view.fitWidth)))return;
 const valueNow=Math.min(maxZoom,Math.max(minZoom,value));
 if(valueNow===view.zoom)return;
 const surface=view.preview?frame:canvas;
 const bounds=viewport.getBoundingClientRect(),before=surface.getBoundingClientRect();
 const x=point?.x??(bounds.left+bounds.width/2),y=point?.y??(bounds.top+bounds.height/2);
 const left=Math.min(1,Math.max(0,(x-before.left)/Math.max(1,before.width))),top=Math.min(1,Math.max(0,(y-before.top)/Math.max(1,before.height)));
 view.zoom=valueNow;applySize(view);zoomLabel(view);
 const after=surface.getBoundingClientRect();
 viewport.scrollLeft+=after.left+left*after.width-x;
 viewport.scrollTop+=after.top+top*after.height-y;
 clearTimeout(zoomTimer);
 zoomTimer=setTimeout(()=>{if(active===view&&!view.preview)void renderPage(view,view.page).catch(()=>{});},140);
}
const fingers=new Map();
let drag;
function pointPair(points){
 const [a,b]=points;
 return {distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
}
function resetTouch(view){
 if(fingers.size===2){
  const point=pointPair(fingers.values());
  pinch=point.distance?{view,zoom:view.zoom,distance:point.distance}:null;drag=null;
 }else if(fingers.size===1){
  pinch=null;const point=fingers.values().next().value;
  drag={x:point.x,y:point.y,scrollLeft:viewport.scrollLeft,scrollTop:viewport.scrollTop};
 }else{pinch=null;drag=null;}
}
canvas.addEventListener('pointerdown',event=>{
 const view=active;if(!view?.pdf||canvas.hidden||event.pointerType!=='touch'||fingers.size>=2)return;
 fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
 try{canvas.setPointerCapture(event.pointerId)}catch{}
 resetTouch(view);
 if(event.cancelable)event.preventDefault();
},{passive:false});
canvas.addEventListener('pointermove',event=>{
 const view=active;if(!view||!fingers.has(event.pointerId))return;
 fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
 if(event.cancelable)event.preventDefault();
 if(pinch&&fingers.size===2){
  const point=pointPair(fingers.values());resizePdf(view,pinch.zoom*point.distance/pinch.distance,point);
 }else if(drag){
  viewport.scrollLeft=drag.scrollLeft+drag.x-event.clientX;
  viewport.scrollTop=drag.scrollTop+drag.y-event.clientY;
 }
},{passive:false});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,event=>{
 if(fingers.delete(event.pointerId)&&active)resetTouch(active);
});
for(const type of ['gesturestart','gesturechange'])dialog.addEventListener(type,event=>{
 if(active?.pdf&&event.cancelable)event.preventDefault();
},{passive:false});
viewport.addEventListener('wheel',event=>{
 if(!active?.pdf||!(event.ctrlKey||event.metaKey))return;
 if(event.cancelable)event.preventDefault();
 resizePdf(active,active.zoom*Math.exp(-event.deltaY*.007),{x:event.clientX,y:event.clientY});
},{passive:false});
zoomIn.onclick=()=>{if(active)resizePdf(active,active.zoom*1.25)};
zoomOut.onclick=()=>{if(active)resizePdf(active,active.zoom/1.25)};
zoomFit.onclick=()=>{if(active)resizePdf(active,1)};
function fallback(view,message){
 if(active!==view||view.preview)return;
 const inline=view.info?.inline||(view.blob?URL.createObjectURL(view.blob):null);
 if(inline){
  if(!view.info?.inline)view.blobUrl=inline;
  view.preview=true;canvas.hidden=true;frameStage.hidden=false;frame.hidden=false;frame.title=view.item.title||'PDF';frame.src=inline;
  tools.hidden=false;pageGroup.hidden=true;applySize(view);zoomLabel(view);say('');
 }else say(message||'Could not open this PDF.');

}
async function start(view,stored){
 void loadEngine().catch(()=>{});
 try{
  const existing=stored||(view.info?.download?await getDownload(await idFor(view.info.download)).catch(()=>null):null);
  if(active!==view)return;
  view.saved=!!existing;
  let blob=existing?.blob;
  if(!blob)blob=await pdfFor(view.info,view.abort.signal);
  if(active!==view)return;
  view.blob=blob;
  await showPdf(view,blob);
  if(active!==view||view.preview)return;
  say(view.saved?'Saved on this device.':'');
  if(view.saved){button.textContent='Downloaded';button.disabled=true;}
 }catch(e){
  if(active===view)fallback(view,e?.message||'Could not open this PDF.');
 }
}
function stop(){
 const view=active;if(!view)return;
 active=null;pinch=null;drag=null;fingers.clear();clearTimeout(zoomTimer);view.abort.abort();view.paint?.cancel();
 if(view.loadingTask)void view.loadingTask.destroy().catch(()=>{});
 frame.removeAttribute('src');frame.hidden=true;frameStage.hidden=true;canvas.hidden=true;canvas.width=0;canvas.height=0;
 if(view.blobUrl)URL.revokeObjectURL(view.blobUrl);
 document.documentElement.classList.remove('reader-open');
 if(view.returnToDownloads){location.replace('./downloads.html');return;}
 view.opener?.focus();
}
function open(item,opener,stored){
 const info=stored?null:sources(item.link);
 if(!stored&&!info)return false;
 if(!dialog?.showModal)return false;
 if(active)return true;
 const abort=new AbortController();
 const view={item,opener,info,abort,returnToDownloads:!!stored,paintTicket:0,zoom:1};
 active=view;
 canvas.hidden=true;frame.hidden=true;frameStage.hidden=true;tools.hidden=true;
 byId('material-name').textContent=item.title||'PDF reader';
 byId('reader-close').textContent=stored?'← Downloads':'← Back';
 button.textContent=stored?'Downloaded':'Download';button.disabled=!!stored;button.hidden=false;
 say('Opening PDF…');
 document.documentElement.classList.add('reader-open');
 dialog.showModal();
 try{screen.orientation?.unlock?.()}catch{}
 const timer=setTimeout(()=>{
  if(active!==view||!canvas.hidden)return;
  if(view.info?.inline)fallback(view);
 },5000);
 const hardStop=setTimeout(()=>abort.abort(),35000);
 void start(view,stored).finally(()=>{clearTimeout(timer);clearTimeout(hardStop)});

 return true;
}
function turn(step){
 const view=active;if(!view?.pdf)return;
 const page=Math.max(1,Math.min(view.pdf.numPages,view.page+step));
 if(page!==view.page){
  clearTimeout(zoomTimer);viewport.scrollTop=0;renderPage(view,page).catch(()=>say('Could not show this page. Please try again.'));
 }
}
prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
let resizeTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
 const view=active;if(view?.preview)applySize(view);else if(view?.pdf)void renderPage(view,view.page||1).catch(()=>{});
},170)});
byId('reader-close').onclick=()=>dialog.close();
dialog.addEventListener('close',stop);
button.onclick=async()=>{
 const view=active;if(!view||view.saved)return;
 button.disabled=true;button.textContent='Downloading…';say('');
 try{
  const result=await download(view.item);
  if(active===view){view.saved=true;button.textContent='Downloaded';say(result.offlineReady?'Saved. Open from Downloads on this device.':'PDF saved. Open it once from Downloads while online to finish preparing offline reading.');}
 }catch(e){
  if(active===view){button.textContent='Download';button.disabled=false;say(e?.message||'Could not save this PDF. Try again.');}
 }
};
window.eduMaterialReader={urls:sources,open,download};
window.dispatchEvent(new Event('edu-material-reader-ready'));
const params=new URLSearchParams(location.search),id=params.get('download');
if(id){
 byId('back-link').href='./downloads.html';byId('back-link').textContent='← Downloads';
 byId('page-title').textContent='Opening download…';byId('query').hidden=true;document.querySelector('.search-label').hidden=true;
 getDownload(id).then(record=>{
  if(!record)throw new Error('This PDF was not found on this device.');
  if(!open(record,byId('back-link'),record))throw new Error('This browser cannot open the reader.');
 }).catch(e=>{byId('page-title').textContent='Download unavailable';byId('match-count').textContent=e?.message||'Open Downloads to try again.';});
}

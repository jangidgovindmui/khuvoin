import {sources,fetchPdf} from './material-sources.js';
import {getDownload,saveDownload,idFor} from './offline-store.js';

const pdfBase='https://cdn.jsdelivr.net/npm/pdfjs-dist@5.6.205/';
const pdfModule=pdfBase+'legacy/build/pdf.min.mjs';
const pdfWorker=pdfBase+'legacy/build/pdf.worker.min.mjs';
const firebaseBase='https://www.gstatic.com/firebasejs/11.10.0/';
const offlineDependencies=[pdfModule,pdfWorker,firebaseBase+'firebase-app.js',firebaseBase+'firebase-auth.js'];
const byId=id=>document.getElementById(id);
const dialog=byId('material-reader'), frame=byId('material-frame'), viewport=byId('material-viewport');
const canvas=byId('material-canvas'), tools=byId('reader-page-tools'), pageStatus=byId('reader-page'), status=byId('reader-status');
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
   const shell=await caches.open('m-eduworld-cache-v19');
   if(navigator.serviceWorker.controller&&await shell.match('./downloads.html')&&await shell.match('./materials.html')){shellReady=true;break;}
   await new Promise(resolve=>setTimeout(resolve,250));
  }
  if(!shellReady)throw new Error('Offline setup is still loading. Refresh and try Download again.');
  const cache=await caches.open('meduworld-reader-dependencies-v1');
  await Promise.all(offlineDependencies.map(async url=>{
   if(await cache.match(url))return;
   const response=await fetch(url,{mode:'cors',credentials:'omit'});
   if(!response.ok)throw new Error('Could not prepare offline reading. Please try again.');
   await cache.put(url,response);
  }));
 })().catch(e=>{dependencies=null;throw e});
}
function say(message){status.textContent=message;}
const transfers=new Map();
async function pdfFor(info,signal){
 return fetchPdf(info.download,signal||AbortSignal.timeout(35000));
}
async function download(item){
 const info=sources(item.link);
 if(!info?.download)throw new Error('No downloadable PDF is available.');
 const key=info.download;
 if(transfers.has(key))return transfers.get(key);
 const task=(async()=>{
  const id=await idFor(key);
  const existing=await getDownload(id);
  if(existing)return existing;
  const current=active?.info?.download===key?active:null;
  const blob=current?.blob||await pdfFor(info);
  await prepareOffline();
  if(!current?.pdf){
   const job=await openPdfDocument(blob);
   try{const doc=await job.promise;await doc.getPage(1);}
   finally{await job.destroy();}
  }
  return saveDownload(item,key,blob);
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
  applySize(view);
  canvas.getContext('2d',{alpha:false}).drawImage(buffer,0,0);
  canvas.hidden=false;canvas.setAttribute('aria-label',view.item.title+' page '+number);
  frame.hidden=true;frame.removeAttribute('src');tools.hidden=false;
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
 canvas.style.width=(view.fitWidth*view.zoom)+'px';
 canvas.style.height=(view.fitHeight*view.zoom)+'px';
}
function zoomLabel(view){
 zoomFit.textContent=Math.round(view.zoom*100)+'%';
 zoomOut.disabled=view.zoom<=minZoom;zoomIn.disabled=view.zoom>=maxZoom;
}
let pinch,zoomTimer;
function resizePdf(view,value,point){
 if(active!==view||canvas.hidden||!view.fitWidth)return;
 const valueNow=Math.min(maxZoom,Math.max(minZoom,value));
 if(valueNow===view.zoom)return;
 const bounds=viewport.getBoundingClientRect(),before=canvas.getBoundingClientRect();
 const x=point?.x??(bounds.left+bounds.width/2),y=point?.y??(bounds.top+bounds.height/2);
 const left=Math.min(1,Math.max(0,(x-before.left)/before.width)),top=Math.min(1,Math.max(0,(y-before.top)/before.height));
 view.zoom=valueNow;applySize(view);zoomLabel(view);
 const after=canvas.getBoundingClientRect();
 viewport.scrollLeft+=after.left+left*after.width-x;
 viewport.scrollTop+=after.top+top*after.height-y;
 clearTimeout(zoomTimer);
 zoomTimer=setTimeout(()=>{if(active===view)void renderPage(view,view.page).catch(()=>{});},140);
}
const touchPair=touches=>{
 const [a,b]=touches;
 return {distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2};
};
viewport.addEventListener('touchstart',event=>{
 if(!active?.pdf||event.touches.length!==2||canvas.hidden)return;
 const point=touchPair(event.touches);if(!point.distance)return;
 pinch={view:active,zoom:active.zoom,distance:point.distance};
 if(event.cancelable)event.preventDefault();
},{passive:false});
viewport.addEventListener('touchmove',event=>{
 if(!pinch||active!==pinch.view||event.touches.length!==2)return;
 if(event.cancelable)event.preventDefault();
 const point=touchPair(event.touches);resizePdf(pinch.view,pinch.zoom*point.distance/pinch.distance,point);
},{passive:false});
const endPinch=event=>{if(event.touches.length<2)pinch=null;};
viewport.addEventListener('touchend',endPinch);viewport.addEventListener('touchcancel',endPinch);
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
 if(active!==view)return;
 if(view.info?.inline){
  frame.hidden=false;frame.title=view.item.title||'Document preview';frame.src=view.info.inline;
  say('Online preview. A file must allow downloads to be saved offline.');
 }else say(message||'Could not open this PDF.');
}
async function start(view,stored){
 try{
  const existing=stored||(view.info?.download?await getDownload(await idFor(view.info.download)).catch(()=>null):null);
  if(active!==view)return;
  view.saved=!!existing;
  let blob=existing?.blob;
  if(!blob)blob=await pdfFor(view.info,view.abort.signal);
  if(active!==view)return;
  view.blob=blob;
  await showPdf(view,blob);
  if(active!==view)return;
  say(view.saved?'Saved on this device.':'');
  if(view.saved){button.textContent='Downloaded';button.disabled=true;}
 }catch(e){
  if(active===view)fallback(view,e?.message||'Could not open this PDF.');
 }
}
function stop(){
 const view=active;if(!view)return;
 active=null;pinch=null;clearTimeout(zoomTimer);view.abort.abort();view.paint?.cancel();
 if(view.loadingTask)void view.loadingTask.destroy().catch(()=>{});
 frame.removeAttribute('src');frame.hidden=true;canvas.hidden=true;canvas.width=0;canvas.height=0;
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
 canvas.hidden=true;frame.hidden=true;tools.hidden=true;
 byId('material-name').textContent=item.title||'PDF reader';
 byId('reader-close').textContent=stored?'← Downloads':'← Back';
 button.textContent=stored?'Downloaded':'Download';button.disabled=!!stored;button.hidden=false;
 say('Opening PDF…');
 document.documentElement.classList.add('reader-open');
 dialog.showModal();const timer=setTimeout(()=>abort.abort(),35000);
 void start(view,stored).finally(()=>clearTimeout(timer));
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
 const view=active;if(view?.pdf)void renderPage(view,view.page||1).catch(()=>{});
},170)});
byId('reader-close').onclick=()=>dialog.close();
dialog.addEventListener('close',stop);
button.onclick=async()=>{
 const view=active;if(!view||view.saved)return;
 button.disabled=true;button.textContent='Downloading…';say('');
 try{
  await download(view.item);
  if(active===view){view.saved=true;button.textContent='Downloaded';say('Saved. Open it anytime from Downloads on this device.');}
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

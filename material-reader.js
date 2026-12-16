import {loadReadingPreferences,loadReadingPosition,saveReadingPosition,readingZoom} from './edu-reading-preferences.mjs?v=3';
import {wireMarks} from './reader-annotations.mjs?v=compact-reader-live-1';
import {sources,fetchPdf} from './material-sources.js?v=existing-pdf-catalogue-1';
import {getDownload,saveDownload,idFor} from './offline-store.js?v=production-179';
import {assertOfflineDownloadAllowed} from './edu-download-policy.mjs?v=1';

const pdfBase='https://cdn.jsdelivr.net/npm/pdfjs-dist@5.6.205/';
const pdfModule=new URL('./vendor/pdfjs-5.6.205/pdf.min.js',import.meta.url).href;
const pdfWorker=new URL('./vendor/pdfjs-5.6.205/pdf.worker.min.js',import.meta.url).href;
const byId=id=>document.getElementById(id);
const dialog=byId('material-reader'), viewport=byId('material-viewport'), pages=byId('reader-pages');
const seek=byId('reader-scroll-seek'),rail=byId('reader-scroll-rail');
const status=byId('reader-status'), tools=byId('reader-footer'), pageStatus=byId('reader-page');
const prev=byId('reader-prev'), next=byId('reader-next');
const zoomIn=byId('reader-zoom-in'),zoomOut=byId('reader-zoom-out'),zoomFit=byId('reader-zoom-fit');
let active,engine,gesture,timer,raf,tapOrigin,positionTimer;
const fitMode=byId('reader-fit-mode'), noteButton=byId('reader-add-note'), noteStatus=byId('reader-note-status');
const showControls=byId('reader-show-controls'), focusButton=byId('reader-focus-mode');
const header=dialog.querySelector('.reader-header');
const moreToggle=byId('reader-more-toggle'),moreTools=byId('reader-more-tools'),pencilToggle=byId('reader-mark-toggle');
function setMore(open,{restore=false}={}){
 moreTools.hidden=!open;
 moreToggle.setAttribute('aria-expanded',String(open));
 if(open)fitMode.focus({preventScroll:true});
 else if(restore)moreToggle.focus({preventScroll:true});
}
moreToggle.onclick=()=>setMore(moreTools.hidden,{restore:!moreTools.hidden});
dialog.addEventListener('pointerdown',e=>{
 if(!moreTools.hidden&&!moreTools.contains(e.target)&&!moreToggle.contains(e.target))setMore(false);
});
pencilToggle.addEventListener('click',()=>setMore(false));
const mobile=()=>matchMedia('(max-width:700px)').matches;
const marking=wireMarks({
 root:dialog,control:byId('reader-mark-toggle'),bar:byId('reader-mark-tools'),undo:byId('reader-mark-undo'),
 options:[...byId('reader-mark-tools').querySelectorAll('[data-mark]')],
 colors:[...byId('reader-mark-tools').querySelectorAll('[data-ink]')],
 reset:byId('reader-mark-reset'),done:byId('reader-mark-done'),
 relayout(change){
  const view=active;if(!view?.slots.length){change();return;}
  const slot=view.slots[view.current-1],old=slot.el.getBoundingClientRect().top,oldHeight=viewport.clientHeight;
  change();if(viewport.clientHeight===oldHeight){queue();return;}
  view.rev++;view.painting?.task?.cancel();size(view);
  viewport.scrollTop+=slot.el.getBoundingClientRect().top-old;queue();
 }
});
function loadEngine(){
 return engine??=import(pdfModule).then(m=>{m.GlobalWorkerOptions.workerSrc=pdfWorker;return m}).catch(e=>{engine=null;throw e});
}
function say(message){status.textContent=message;}
const transfers=new Map(),pdfRequests=new Map();
async function pdfFor(info){
 const key=info?.download;
 if(!key)throw new Error('No downloadable PDF is available.');
 if(pdfRequests.has(key))return pdfRequests.get(key);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(new DOMException('Download timed out.','TimeoutError')),35000);
 const pending=fetchPdf(key,controller.signal);pdfRequests.set(key,pending);
 try{return await pending;}
 finally{clearTimeout(timer);pdfRequests.delete(key);}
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
   if(!current?.blob)assertOfflineDownloadAllowed();
   const blob=current?.blob||await pdfFor(info);
   record=await saveDownload(item,key,blob);
  }
  return record;
 })();
 transfers.set(key,task);
 try{return await task}finally{transfers.delete(key)}
}
export function dimensions(width,height,ratio,zoom,fit='width',edge=12){
 const availableWidth=Math.max(120,Math.min(width-edge,1120));
 const availableHeight=Math.max(100,height-16);
 const fitWidth=fit==='page'?Math.min(availableWidth,availableHeight/ratio):availableWidth;
 const pageWidth=fitWidth*zoom,pageHeight=pageWidth*ratio;
 return {pageWidth,pageHeight,slotHeight:pageHeight};
}
function sizeSlot(view,slot){
 const d=dimensions(viewport.clientWidth,viewport.clientHeight,slot.ratio,view.zoom,view.fit,view.focus?8:16);
 slot.displayWidth=d.pageWidth;
 slot.el.style.width=(view.horizontal?Math.max(viewport.clientWidth,d.pageWidth+24):d.pageWidth)+'px';
 slot.el.style.height=(view.horizontal?Math.max(viewport.clientHeight,d.pageHeight+20):d.slotHeight)+'px';
 slot.surface.style.width=view.horizontal?d.pageWidth+'px':'';
 slot.surface.style.height=d.pageHeight+'px';
}
function size(view){
 let max=0;for(const slot of view.slots){sizeSlot(view,slot);max=Math.max(max,slot.displayWidth);}
 pages.style.setProperty('--page-width',max+'px');
}
function scrollLimit(){return Math.max(0,viewport.scrollHeight-viewport.clientHeight);}
function syncScrollHandle(view,page,count){
 const limit=scrollLimit();
 rail.hidden=view.horizontal?count<2:limit<2;
 const progress=view.horizontal?(count>1?Math.round(1000*(page-1)/(count-1)):0):(limit>0?Math.round(1000*Math.min(1,Math.max(0,viewport.scrollTop/limit))):0);
 if(Number(seek.value)!==progress)seek.value=String(progress);
 const label='Page '+page+' of '+count;
 if(seek.getAttribute('aria-valuetext')!==label)seek.setAttribute('aria-valuetext',label);
 if(pageStatus.textContent!==page+' / '+count)pageStatus.textContent=page+' / '+count;
}
function flashPosition(){
 if(!active?.slots.length)return;
 rail.classList.add('is-position-visible');
 clearTimeout(positionTimer);positionTimer=setTimeout(()=>rail.classList.remove('is-position-visible'),1100);
}
seek.addEventListener('input',()=>{
 flashPosition();
 const view=active;if(!view?.slots.length)return;
 const fraction=Number(seek.value)/1000;
 if(view.horizontal)scrollToPage(view,1+Math.round(fraction*(view.slots.length-1)));
 else viewport.scrollTop=scrollLimit()*fraction;
 queue();
});
function update(view,render=true){
 if(active!==view||!view.slots.length)return;
 const box=viewport.getBoundingClientRect();
 const start=view.horizontal?'left':'top',end=view.horizontal?'right':'bottom',length=view.horizontal?box.width:box.height;
 if(!length)return;
 let best=-1,current=0;
 const near=[];
 for(let i=0;i<view.slots.length;i++){
  const slot=view.slots[i],r=slot.el.getBoundingClientRect();
  const intersection=Math.max(0,Math.min(r[end],box[end])-Math.max(r[start],box[start]));
  if(intersection>best){best=intersection;current=i;}
  const distance=Math.max(0,box[start]-r[end],r[start]-box[end]);
  if(slot.note)continue;
  if(render&&distance<=length)near.push({slot,distance,intersection});
  else if(render&&distance>length*3&&slot!==view.painting?.slot&&slot.token!=null){slot.canvas.width=0;slot.canvas.height=0;slot.canvas.hidden=true;slot.token=null;}
 }
 const page=view.slots[current].number;
 view.current=page;
 if(view.resume&&view.documentId&&page!==view.lastSavedPage){
  view.lastSavedPage=page;saveReadingPosition(view.scope,view.documentId,page);
 }
 if(!render)return;
 syncScrollHandle(view,page,view.slots.length);

 prev.disabled=page===1;next.disabled=page===view.slots.length;
 const fitLabel=view.fit==='width'?'Fit Width':'Fit Page';fitMode.setAttribute('aria-label',fitLabel);fitMode.title=fitLabel;fitMode.setAttribute('aria-pressed',String(view.fit==='width'));
 const zoom=Math.round(view.zoom*100);zoomFit.textContent=zoom+'%';zoomOut.disabled=zoom<=75;zoomIn.disabled=zoom>=300;
 if(view.painting||view.zooming)return;
 near.sort((a,b)=>b.intersection-a.intersection||a.distance-b.distance);
 const entry=near.find(x=>x.slot.token!==view.rev&&x.slot.error!==view.rev);
 if(entry)void paint(view,entry.slot);
}
function queue(){
 if(raf)return;
 raf=requestAnimationFrame(()=>{raf=0;if(active)update(active);});
}
async function paint(view,slot){
 const rev=view.rev,job={slot,task:null};view.painting=job;
 try{
  const page=await view.pdf.getPage(slot.number);
  if(active!==view||view.rev!==rev)return;
  const base=page.getViewport({scale:1});
  const aspect=base.height/base.width;
  if(slot.ratio!==aspect){
   const rect=slot.el.getBoundingClientRect(),box=viewport.getBoundingClientRect();
   const wasBefore=view.horizontal?rect.right<=box.left:rect.bottom<box.top;
   const old=view.horizontal?slot.el.offsetWidth:slot.el.offsetHeight;
   slot.ratio=aspect;size(view);
   if(wasBefore){
    if(view.horizontal)viewport.scrollLeft+=slot.el.offsetWidth-old;
    else viewport.scrollTop+=slot.el.offsetHeight-old;
   }
  }
  const fit=slot.displayWidth/base.width;
  const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(4800000/(base.width*base.height*fit*fit)));
  const target=page.getViewport({scale:fit*ratio});
  const buffer=document.createElement('canvas');buffer.width=Math.max(1,Math.floor(target.width));buffer.height=Math.max(1,Math.floor(target.height));
  job.task=page.render({canvas:buffer,canvasContext:buffer.getContext('2d',{alpha:false}),viewport:target});
  await job.task.promise;
  if(active!==view||view.rev!==rev)return;
  slot.canvas.width=buffer.width;slot.canvas.height=buffer.height;
  slot.canvas.getContext('2d',{alpha:false}).drawImage(buffer,0,0);
  slot.canvas.hidden=false;delete slot.el.dataset.error;slot.token=rev;
  buffer.width=0;buffer.height=0;
 }catch(e){
  if(active===view&&view.rev===rev&&e?.name!=='RenderingCancelledException'){slot.error=rev;slot.el.dataset.error='true';slot.el.setAttribute('aria-label','Could not display page '+slot.number);}
 }finally{
  if(view.painting===job)view.painting=null;
  if(active===view)queue();
 }
}
async function start(view,stored){
 try{
  const init=loadEngine();init.catch(()=>{});
  const saved=stored||(view.info?.download?await getDownload(await idFor(view.info.download)).catch(()=>null):null);
  const blob=saved?.blob||await pdfFor(view.info);
  const engine=await init;if(active!==view)return;
  view.blob=blob;
  const data=new Uint8Array(await blob.arrayBuffer());if(active!==view)return;
  view.loading=engine.getDocument({data,isEvalSupported:false,enableXfa:false,useWasm:false,standardFontDataUrl:pdfBase+'standard_fonts/',cMapUrl:pdfBase+'cmaps/',cMapPacked:true,useSystemFonts:true});
  view.pdf=await view.loading.promise;
  const first=(await view.pdf.getPage(1)).getViewport({scale:1});
  const annotationId=saved?.id||await idFor(view.info.download);if(active!==view)return;
  view.documentId=annotationId;
  view.lastSavedPage=view.resume?loadReadingPosition(view.scope,annotationId):1;
  marking.begin(annotationId);
  const frag=document.createDocumentFragment();
  for(let n=1;n<=view.pdf.numPages;n++){
   const el=document.createElement('div'),surface=document.createElement('div'),canvas=document.createElement('canvas');
   surface.className='reader-paper';
   el.className='reader-sheet';el.dataset.page=String(n);
   canvas.width=0;canvas.height=0;canvas.hidden=true;
   canvas.setAttribute('role','img');canvas.setAttribute('aria-label',view.item.title+' · Page '+n);
   surface.append(canvas);marking.add(n,surface);el.append(surface);frag.append(el);
   view.slots.push({el,surface,canvas,number:n,ratio:first.height/first.width,token:null,error:null});
  }
  say('');pages.append(frag);tools.hidden=false;size(view);viewport.scrollTop=0;viewport.scrollLeft=0;
  for(const note of readNotes(view))appendNote(view,note);size(view);
  if(view.resume&&view.lastSavedPage>1)scrollToPage(view,Math.min(view.lastSavedPage,view.slots.length));
  update(view);
 }catch(e){if(active===view)say(e?.message||'Could not open this PDF.');}
}
function open(item,opener,stored){
 const info=stored?null:sources(item.link);
 if((!stored&&!info)||!dialog?.showModal)return false;
 if(active)return true;
 const student=window.eduFolioSession?.own();
 const scope=student?.uid||student?.email?.trim().toLowerCase()||'private-preview';
 const preferences=loadReadingPreferences(scope);
 active={item,opener,info,scope,resume:preferences.resume,horizontal:preferences.pageMode==='horizontal',fit:mobile()?'width':'page',focus:false,notes:[],slots:[],current:1,zoom:readingZoom(preferences.zoom),rev:0};
 if(active.horizontal)dialog.classList.add('reader-swipe-pages');else dialog.classList.remove('reader-swipe-pages');
 seek.setAttribute('aria-orientation',active.horizontal?'horizontal':'vertical');
 const title=byId('material-name');title.textContent=item.title||'PDF reader';title.title=title.textContent;
 const close=byId('reader-close'),label=stored?'Back to Downloads':'Back';close.setAttribute('aria-label',label);close.title=label;
 tools.hidden=true;rail.hidden=true;seek.value='0';showControls.hidden=true;setMore(false);noteStatus.textContent='';say('Opening PDF…');document.documentElement.classList.add('reader-open');
 dialog.showModal();void start(active,stored);return true;
}
function scrollToPage(view,page){
 const r=view.slots[page-1].el.getBoundingClientRect(),v=viewport.getBoundingClientRect();
 if(view.horizontal){viewport.scrollTop=0;viewport.scrollLeft+=r.left-v.left;}
 else viewport.scrollTop+=r.top-v.top-8;
}
function jump(delta){
 const view=active;if(!view?.slots.length)return;
 scrollToPage(view,Math.min(view.slots.length,Math.max(1,view.current+delta)));queue();
}
prev.onclick=()=>jump(-1);next.onclick=()=>jump(1);
viewport.addEventListener('scroll',()=>{flashPosition();queue();},{passive:true});
viewport.addEventListener('keydown',event=>{
 if(!active?.horizontal||event.target!==viewport||!['ArrowLeft','ArrowRight'].includes(event.key))return;
 event.preventDefault();jump(event.key==='ArrowRight'?1:-1);
});
function zoom(wanted,point){
 const view=active;if(!view?.slots.length)return;
 const value=Math.min(3,Math.max(.75,wanted));
 if(Math.abs(view.zoom-value)<.001)return;
 const box=viewport.getBoundingClientRect(),x=point?.x??box.left+box.width/2,y=point?.y??box.top+box.height/2;
 const slots=view.slots,slot=slots.find(s=>{const r=s.el.getBoundingClientRect();return view.horizontal?x>=r.left&&x<=r.right:y>=r.top&&y<=r.bottom;})||slots[view.current-1];
 const target=view.horizontal?slot.surface:slot.el,old=target.getBoundingClientRect();
 const fx=(x-old.left)/old.width,fy=(y-old.top)/old.height;
 view.zoom=value;view.rev++;view.zooming=true;view.painting?.task?.cancel();size(view);
 const now=target.getBoundingClientRect();
 viewport.scrollTop+=now.top+fy*now.height-y;
 viewport.scrollLeft+=now.left+fx*now.width-x;
 clearTimeout(timer);timer=setTimeout(()=>{if(active===view){view.zooming=false;queue();}},115);update(view);
}
zoomIn.onclick=()=>{if(active)zoom(active.zoom+.1);};
zoomOut.onclick=()=>{if(active)zoom(active.zoom-.1);};
zoomFit.onclick=()=>zoom(1);
function applyLayout(view,change){
 if(!view?.slots.length)return;
 const slot=view.slots[view.current-1],bounds=slot.el.getBoundingClientRect(),windowRect=viewport.getBoundingClientRect();
 const frac=view.horizontal?(windowRect.left-bounds.left)/Math.max(1,bounds.width):(windowRect.top-bounds.top)/Math.max(1,bounds.height);
 view.rev++;view.painting?.task?.cancel();change();size(view);
 const after=slot.el.getBoundingClientRect(),visible=viewport.getBoundingClientRect();
 if(view.horizontal)viewport.scrollLeft+=after.left-visible.left+frac*after.width;
 else viewport.scrollTop+=after.top-visible.top+frac*after.height;
 queue();
}
fitMode.onclick=()=>{applyLayout(active,()=>{active.fit=active.fit==='width'?'page':'width';active.zoom=1;});setMore(false,{restore:true});};
function setFocus(value,{moveFocus=true}={}){
 const view=active;if(!view?.slots.length)return;
 applyLayout(view,()=>{view.focus=value;dialog.classList.toggle('reader-focus',value);header.inert=tools.inert=value;showControls.hidden=!value;});
 setMore(false);
 if(moveFocus)(value?viewport:moreToggle).focus({preventScroll:true});
}
focusButton.onclick=()=>setFocus(true);showControls.onclick=()=>setFocus(false);
viewport.addEventListener('pointerdown',e=>{tapOrigin={x:e.clientX,y:e.clientY};},{passive:true});
viewport.addEventListener('click',e=>{
 if(dialog.classList.contains('is-marking')||e.target.closest('textarea,button')||!active?.slots.length)return;
 if(tapOrigin&&Math.hypot(e.clientX-tapOrigin.x,e.clientY-tapOrigin.y)>8)return;
 setFocus(!active.focus,{moveFocus:false});
});
dialog.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!moreTools.hidden){e.preventDefault();setMore(false,{restore:true});return;}
 if(e.key==='Escape'&&active?.focus){e.preventDefault();setFocus(false);}
});
const noteKey=view=>'meduworld-paper-notes-v1:'+view.scope+':'+view.documentId;
function readNotes(view){
 try{const rows=JSON.parse(localStorage.getItem(noteKey(view))||'[]');return Array.isArray(rows)?rows.filter(x=>typeof x==='string').slice(0,20).map(x=>x.slice(0,5000)):[];}catch{return [];}
}
function writeNotes(view){
 try{localStorage.setItem(noteKey(view),JSON.stringify(view.notes));noteStatus.textContent='Notes page saved on this device.';return true;}
 catch{noteStatus.textContent='Could not save notes on this device.';return false;}
}
function appendNote(view,value){
 const number=view.slots.length+1,index=view.notes.push(value)-1;
 const el=document.createElement('div'),surface=document.createElement('section'),heading=document.createElement('h3'),body=document.createElement('textarea');
 el.className='reader-sheet reader-personal-sheet';el.dataset.page=String(number);
 surface.className='reader-paper reader-personal-paper';heading.textContent='My Notes '+(index+1);
 body.value=value;body.maxLength=5000;body.placeholder='Write your notes here…';body.setAttribute('aria-label',heading.textContent);
 body.addEventListener('input',()=>{view.notes[index]=body.value;writeNotes(view);});
 surface.append(heading,body);el.append(surface);pages.append(el);
 view.slots.push({el,surface,number,ratio:1.414,note:true});
 return {number,body};
}
noteButton.onclick=()=>{
 const view=active;if(!view?.documentId||view.notes.length>=20){noteStatus.textContent='Notes page limit reached.';return;}
 const slot=appendNote(view,'');writeNotes(view);setMore(false);size(view);scrollToPage(view,slot.number);queue();slot.body.focus({preventScroll:true});
};
function pinch(e){
 if(e.touches.length!==2){gesture=null;return;}
 marking.cancel();
 const [a,b]=e.touches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
 if(!d||!active?.slots.length)return;
 if(e.cancelable)e.preventDefault();
 if(gesture)zoom(gesture.zoom*d/gesture.d,{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2});
 else gesture={d,zoom:active.zoom};
}
for(const type of ['touchstart','touchmove'])viewport.addEventListener(type,pinch,{passive:false});
for(const type of ['touchend','touchcancel'])viewport.addEventListener(type,()=>{gesture=null;},{passive:true});
window.addEventListener('resize',()=>{if(!active?.slots.length)return;active.rev++;active.painting?.task?.cancel();size(active);if(active.horizontal)scrollToPage(active,active.current);queue();});
function flushReadingPosition(){if(active?.resume&&dialog.open)update(active,false);}
byId('reader-close').onclick=()=>{flushReadingPosition();dialog.close();};
dialog.addEventListener('cancel',flushReadingPosition);
window.addEventListener('pagehide',flushReadingPosition);
dialog.addEventListener('close',()=>{
 const view=active;active=null;gesture=null;clearTimeout(timer);clearTimeout(positionTimer);rail.classList.remove('is-position-visible');view?.painting?.task?.cancel();
 if(view?.loading)void view.loading.destroy().catch(()=>{});
 marking.end();pages.replaceChildren();dialog.classList.remove('reader-swipe-pages','reader-focus');header.inert=tools.inert=false;showControls.hidden=true;setMore(false);rail.hidden=true;say('');document.documentElement.classList.remove('reader-open');view?.opener?.focus();
});
window.eduMaterialReader={urls:sources,open,download,async openSaved(id){
 const record=await getDownload(id);
 if(!record?.blob)throw new Error('Sample file is no longer saved.');
 return open(record,document.activeElement,record);
}};
window.dispatchEvent(new Event('edu-material-reader-ready'));

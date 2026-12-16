const NS='http://www.w3.org/2000/svg';
const kinds=new Set(['underline','highlight']);
const palette=new Set(['blue','yellow','green','pink']);
const defaults={underline:'blue',highlight:'yellow'};
const ownColor=(kind,color)=>palette.has(color)?color:defaults[kind];
const limits={marks:400,points:180};
const storageKey=id=>'meduworld-preview-annotations-v1:'+id;
const cap=n=>Math.max(0,Math.min(1000,Math.round(n)));
export function normalizePoint(rect,x,y){
 return [cap(1000*(x-rect.left)/Math.max(1,rect.width)),cap(1000*(y-rect.top)/Math.max(1,rect.height))];
}
function validate(mark){
 return mark&&kinds.has(mark.kind)&&(!('color' in mark)||palette.has(mark.color))&&Number.isInteger(mark.page)&&mark.page>0&&Array.isArray(mark.points)&&mark.points.length>=2&&mark.points.length<=limits.points&&mark.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=1000));
}
export function loadMarks(id,storage=localStorage){
 try{const rows=JSON.parse(storage.getItem(storageKey(id)));return Array.isArray(rows)?rows.filter(validate).slice(-limits.marks):[];}catch{return [];}
}
export function saveMarks(id,rows,storage=localStorage){
 try{storage.setItem(storageKey(id),JSON.stringify(rows.filter(validate).slice(-limits.marks)));return true;}catch{return false;}
}
const svg=(name,attrs)=>{
 const el=document.createElementNS(NS,name);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
};
export function wireMarks({root,control,bar,undo,reset,done,options,colors,relayout}){
 let session=null,mode=null,chosen='highlight',pending=null,strokeMode='freehand';
 const strokeModeControl=bar.querySelector('#reader-stroke-mode');
 const selected={...defaults};
 function cancel(){
  const mark=pending;pending=null;if(mark){mark.line.remove();if(mark.layer.hasPointerCapture?.(mark.id))mark.layer.releasePointerCapture(mark.id);}
 }
 function storedPath(mark){
  return svg('polyline',{class:'reader-stroke '+mark.kind+' ink-'+ownColor(mark.kind,mark.color),points:mark.points.map(p=>p.join(',')).join(' ')});
 }
 function show(page){
  const layer=session?.layers.get(page);if(!layer)return;
  layer.replaceChildren(...session.rows.filter(mark=>mark.page===page).map(storedPath));
 }
 function setMode(value){
  cancel();mode=value;
  if(kinds.has(value))chosen=value;
  root.classList.toggle('is-marking',!!value);
  root.classList.toggle('is-drawing',kinds.has(value));
  bar.hidden=!value;
  control.setAttribute('aria-pressed',String(!!value));
  control.setAttribute('aria-expanded',String(!!value));
  for(const option of options)option.setAttribute('aria-pressed',String(value===option.dataset.mark));
  syncButtons();
 }
 function syncButtons(){
  for(const btn of colors){btn.disabled=!kinds.has(mode);btn.setAttribute('aria-pressed',String(kinds.has(mode)&&selected[mode]===btn.dataset.ink));}
  strokeModeControl.disabled=mode!=='highlight';
  strokeModeControl.textContent=strokeMode==='straight'?'Straight':'Freehand';
  strokeModeControl.setAttribute('aria-pressed',String(strokeMode==='straight'));
  reset.disabled=undo.disabled=!session?.rows.length;
 }
 function commit(){
  if(!session)return;
  const ok=saveMarks(session.id,session.rows);
  byStatus(ok?'':'Marks cannot be saved in this browser.');
  syncButtons();
 }
 function finish(){
  const mark=pending;if(!mark||!session)return;pending=null;
  if(mark.layer.hasPointerCapture?.(mark.id))mark.layer.releasePointerCapture(mark.id);
  if(mark.points.length<2){mark.line.remove();return;}
  const {page,kind,color,points}=mark;session.rows.push({page,kind,color,points});commit();
 }
 function byStatus(message){bar.querySelector('[role=status]').textContent=message;}
 control.onclick=()=>{if(!session)return;relayout(()=>setMode(mode?null:chosen));};
 for(const option of options)option.onclick=()=>{if(session)setMode(option.dataset.mark);};
 undo.onclick=()=>{
  if(!session?.rows.length)return;
  cancel();const previous=session.rows.pop();show(previous.page);commit();
 };
 for(const btn of colors)btn.onclick=()=>{
  if(!kinds.has(mode)||!palette.has(btn.dataset.ink))return;
  cancel();selected[mode]=btn.dataset.ink;syncButtons();
 };
 strokeModeControl.onclick=()=>{if(mode==='highlight'){cancel();strokeMode=strokeMode==='straight'?'freehand':'straight';syncButtons();}};
 done.onclick=()=>{finish();if(session)for(const page of session.layers.keys())show(page);relayout(()=>setMode(null));control.focus();};
 reset.onclick=()=>{
  if(!session?.rows.length||!window.confirm('Reset all underlines and highlights in this PDF? Other PDFs will not change.'))return;
  cancel();
  if(!saveMarks(session.id,[])){byStatus('Could not reset marks in this browser.');return;}
  session.rows=[];for(const page of session.layers.keys())show(page);
  byStatus('Marks cleared for this PDF.');syncButtons();
 };
 return {
  begin(id){setMode(null);session={id,layers:new Map(),rows:loadMarks(id)};byStatus('');},
  end(){setMode(null);session=null;byStatus('');},
  cancel,
  add(page,surface){
   if(!session)return;
   const layer=svg('svg',{class:'reader-mark-layer',viewBox:'0 0 1000 1000',preserveAspectRatio:'none','aria-hidden':'true'});
   surface.append(layer);session.layers.set(page,layer);show(page);
   layer.addEventListener('pointerdown',e=>{
    if(!kinds.has(mode)||!session)return;
    if(!e.isPrimary){cancel();return;}
    if(e.button!==0)return;
    e.preventDefault();cancel();
    if(session.rows.length>=limits.marks){byStatus('Mark limit reached. Undo a mark to continue.');return;}
    const first=normalizePoint(layer.getBoundingClientRect(),e.clientX,e.clientY);
    const color=selected[mode];const line=storedPath({kind:mode,color,points:[first]});layer.append(line);
    layer.setPointerCapture(e.pointerId);pending={page,layer,line,id:e.pointerId,kind:mode,color,points:[first],straight:mode==='highlight'&&strokeMode==='straight'};
   });
   function move(e){
    const mark=pending;if(!mark||mark.id!==e.pointerId)return;
    const point=normalizePoint(layer.getBoundingClientRect(),e.clientX,e.clientY);
    if(mark.straight)point[1]=mark.points[0][1];
    const last=mark.points.at(-1);
    if(Math.hypot(point[0]-last[0],point[1]-last[1])<2)return;
    if(mark.straight)mark.points[1]=point;
    else if(mark.points.length<limits.points)mark.points.push(point);
    else mark.points[mark.points.length-1]=point;
    mark.line.setAttribute('points',mark.points.map(p=>p.join(',')).join(' '));
   }
   layer.addEventListener('pointermove',move);
   layer.addEventListener('pointerup',e=>{
    if(pending?.id!==e.pointerId)return;
    move(e);finish();
   });
   for(const event of ['pointercancel','lostpointercapture'])layer.addEventListener(event,e=>{if(pending?.id===e.pointerId)cancel();});
  }
 };
}

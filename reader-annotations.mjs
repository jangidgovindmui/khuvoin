const NS='http://www.w3.org/2000/svg';
const kinds=new Set(['pen','highlight','dotted','underline','line']);
const available=new Set([...kinds,'erase','scroll']);
export const palette=Object.freeze({
 black:'#1e2430',slate:'#546477',gray:'#81909f',white:'#ffffff',red:'#e54442',burgundy:'#9f2547',
 pink:'#f878b0',rose:'#ed4b82',purple:'#823ac6',lavender:'#b596ff',indigo:'#4d51b9',blue:'#4e97eb',
 navy:'#174c91',cyan:'#27abdd',teal:'#168e8d',mint:'#83e1cb',green:'#4fc988',forest:'#167a49',
 lime:'#a4d64a',yellow:'#ffd640',amber:'#ffb72e',orange:'#f58539',coral:'#ff715c',brown:'#885331'
});
const defaults={pen:'black',highlight:'yellow',dotted:'purple',underline:'blue',line:'navy'};
const legacyInk={blue:'#145cbd',yellow:'#986800',green:'#0b7850',pink:'#bd2869'};
const widths={pen:[1.5,3,5],highlight:[8,13,21],dotted:[1.6,2.6,4.5],underline:[1,2,4],line:[1.5,2.8,5]};
const limits={marks:1200,points:180,history:24};
const storageKey=id=>'meduworld-preview-annotations-v1:'+id;
const cap=n=>Math.max(0,Math.min(1000,Math.round(n)));
const colorOk=c=>Object.hasOwn(palette,c);
const sizeOk=s=>Number.isInteger(s)&&s>=1&&s<=3;
const label={pen:'Pen',highlight:'Highlight',dotted:'Dotted line',underline:'Underline',line:'Straight line',erase:'Eraser',scroll:'Scroll'};
export function normalizePoint(rect,x,y){
 return [cap(1000*(x-rect.left)/Math.max(1,rect.width)),cap(1000*(y-rect.top)/Math.max(1,rect.height))];
}
function valid(mark){
 return mark&&kinds.has(mark.kind)&&(!('color' in mark)||colorOk(mark.color))&&(!('size' in mark)||sizeOk(mark.size))&&Number.isInteger(mark.page)&&mark.page>0&&Array.isArray(mark.points)&&mark.points.length>=2&&mark.points.length<=limits.points&&mark.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=1000));
}
export function loadMarks(id,storage=localStorage){
 try{const rows=JSON.parse(storage.getItem(storageKey(id)));return Array.isArray(rows)?rows.filter(valid).slice(-limits.marks):[];}catch{return [];}
}
export function saveMarks(id,rows,storage=localStorage){
 try{storage.setItem(storageKey(id),JSON.stringify(rows.filter(valid).slice(-limits.marks)));return true;}catch{return false;}
}
// Clip strokes against the round, screen-space path swept by the eraser.
function disk(ax,ay,dx,dy,cx,cy,r){
 const x=ax-cx,y=ay-cy,a=dx*dx+dy*dy,c=x*x+y*y-r*r;
 if(a<1e-10)return c<0?[0,1]:null;
 const b=x*dx+y*dy,d=b*b-a*c;if(d<=1e-9)return null;
 const f=Math.sqrt(d),lo=Math.max(0,(-b-f)/a),hi=Math.min(1,(-b+f)/a);
 return hi-lo>1e-6?[lo,hi]:null;
}
function strip(x,y,dx,dy,w,r){
 let lo=0,hi=1;
 for(const [v,d,min,max] of [[x,dx,0,w],[y,dy,-r,r]]){
  if(Math.abs(d)<1e-9){if(v<min||v>max)return null;continue;}
  const a=(min-v)/d,b=(max-v)/d;
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
  if(hi-lo<=1e-6)return null;
 }return [lo,hi];
}
function sweep(ax,ay,bx,by,start,end,r){
 const dx=bx-ax,dy=by-ay,ex=end[0]-start[0],ey=end[1]-start[1],len=Math.hypot(ex,ey);
 const first=disk(ax,ay,dx,dy,start[0],start[1],r);
 if(len<0.001)return first;
 const tx=ex/len,ty=ey/len,x=ax-start[0],y=ay-start[1];
 const hits=[first,disk(ax,ay,dx,dy,end[0],end[1],r),strip(x*tx+y*ty,-x*ty+y*tx,dx*tx+dy*ty,-dx*ty+dy*tx,len,r)].filter(Boolean);
 return hits.length?[Math.min(...hits.map(v=>v[0])),Math.max(...hits.map(v=>v[1]))]:null;
}
export function clipStroke(mark,rect,start,end,radius=12){
 if(!rect.width||!rect.height)return [mark];
 const sx=rect.width/1000,sy=rect.height/1000,ox=rect.left,oy=rect.top;
 const r=radius+(widths[mark.kind]?.[(sizeOk(mark.size)?mark.size:2)-1]||2)/2;
 const minX=Math.min(start[0],end[0])-r,maxX=Math.max(start[0],end[0])+r,minY=Math.min(start[1],end[1])-r,maxY=Math.max(start[1],end[1])+r;
 const runs=[];let current=[],changed=false;
 const add=pt=>{const last=current.at(-1);if(!last||last[0]!==pt[0]||last[1]!==pt[1])current.push(pt);};
 const flush=()=>{if(current.length>=2)runs.push(current);current=[];};
 for(let i=1;i<mark.points.length;i++){
  const a=mark.points[i-1],b=mark.points[i],ax=ox+a[0]*sx,ay=oy+a[1]*sy,bx=ox+b[0]*sx,by=oy+b[1]*sy;
  const outside=Math.max(ax,bx)<minX||Math.min(ax,bx)>maxX||Math.max(ay,by)<minY||Math.min(ay,by)>maxY;
  const interval=outside?null:sweep(ax,ay,bx,by,start,end,r);
  if(!interval){add(a);add(b);continue;}
  changed=true;const [lo,hi]=interval,point=t=>[cap(a[0]+(b[0]-a[0])*t),cap(a[1]+(b[1]-a[1])*t)];
  if(lo>1e-6){add(a);add(point(lo));}
  flush();
  if(hi<1-1e-6){add(point(hi));add(b);}
 }
 flush();
 return changed?runs.map(points=>({...mark,points})):[mark];
}
const svg=(name,attrs)=>{
 const el=document.createElementNS(NS,name);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
};
function stroke(mark){
 const c=colorOk(mark.color)?mark.color:defaults[mark.kind];
 const width=widths[mark.kind][(sizeOk(mark.size)?mark.size:2)-1];
 const line=svg('polyline',{class:'reader-stroke '+mark.kind,points:mark.points.map(p=>p.join(',')).join(' ')});
 line.style.stroke=(mark.kind==='underline'&&legacyInk[c])||palette[c];line.style.strokeWidth=String(width);
 return line;
}
export function wireMarks({root,control,bar,undo,done,options,colors,relayout}){
 let session=null,mode=null,chosen='highlight',pending=null,hiddenPalette=false,shape='freehand';
 const settings=Object.fromEntries(Object.entries(defaults).map(([key,color])=>[key,{color,size:2}]));
 const drawer=bar.querySelector('#reader-palette'),paletteTitle=bar.querySelector('#reader-palette-title');
 const closePalette=bar.querySelector('#reader-palette-close'),paletteButton=bar.querySelector('#reader-palette-toggle');
 const sizes=[...bar.querySelectorAll('[data-ink-size]')],shapes=[...bar.querySelectorAll('[data-highlight-shape]')];
 const shapeGroup=bar.querySelector('#reader-highlight-shapes');
 function signal(s){bar.querySelector('[role=status]').textContent=s;}
 function show(page){
  const layer=session?.layers.get(page);if(layer)layer.replaceChildren(...session.rows.filter(mark=>mark.page===page).map(stroke));
 }
 function redraw(){if(session)for(const page of session.layers.keys())show(page);}
 function release(mark){if(mark?.layer.hasPointerCapture?.(mark.id))mark.layer.releasePointerCapture(mark.id);}
 function cancel(){
  const mark=pending;pending=null;if(!mark)return;
  if(mark.erase){if(mark.before&&session){session.rows=mark.before;show(mark.page);}}
  else mark.line.remove();
  release(mark);
 }
 function buttons(){
  const tool=settings[mode],shown=!!tool&&!hiddenPalette;
  drawer.hidden=!shown;
  paletteButton.hidden=!tool;paletteButton.setAttribute('aria-expanded',String(shown));
  if(tool)paletteTitle.textContent=label[mode];
  shapeGroup.hidden=mode!=='highlight';
  for(const btn of options)btn.setAttribute('aria-pressed',String(mode===btn.dataset.mark));
  for(const btn of colors)btn.setAttribute('aria-pressed',String(tool?.color===btn.dataset.ink));
  for(const btn of sizes)btn.setAttribute('aria-pressed',String(tool?.size===Number(btn.dataset.inkSize)));
  for(const btn of shapes)btn.setAttribute('aria-pressed',String(shape===btn.dataset.highlightShape));
  undo.disabled=!session?.history.length&&!session?.rows.length;
 }
 function persist(){
  if(!session)return;
  signal(saveMarks(session.id,session.rows)?'':'Marks cannot be saved in this browser.');
  buttons();
 }
 function remember(rows){
  session.history.push(rows);if(session.history.length>limits.history)session.history.shift();
 }
 function setMode(value){
  cancel();mode=available.has(value)?value:null;
  if(kinds.has(mode)){chosen=mode;hiddenPalette=false;}
  root.classList.toggle('is-marking',!!mode);
  root.classList.toggle('is-drawing',kinds.has(mode)||mode==='erase');
  root.classList.toggle('is-erasing',mode==='erase');
  root.classList.toggle('is-mark-scrolling',mode==='scroll');
  bar.hidden=!mode;
  control.setAttribute('aria-pressed',String(!!mode));control.setAttribute('aria-expanded',String(!!mode));buttons();
 }
 function erase(mark,event){
  const end=[event.clientX,event.clientY],start=mark.last||end;
  if(mark.last&&Math.hypot(end[0]-start[0],end[1]-start[1])<2)return;
  mark.last=end;const rect=mark.layer.getBoundingClientRect(),next=[];
  let changed=false;
  for(const row of session.rows){
   if(row.page!==mark.page){next.push(row);continue;}
   const clipped=clipStroke(row,rect,start,end);
   if(clipped.length!==1||clipped[0]!==row)changed=true;
   next.push(...clipped);
  }
  if(!changed)return;
  if(next.length>limits.marks){signal('Too many separate marks to erase here. Undo a recent edit and try again.');return;}
  mark.before??=session.rows.slice();
  session.rows=next;show(mark.page);
 }
 function finish(){
  const mark=pending;if(!mark||!session)return;pending=null;release(mark);
  if(mark.erase){if(mark.before){remember(mark.before);persist();}return;}
  if(mark.points.length<2){mark.line.remove();return;}
  remember(session.rows.slice());const {page,kind,color,size,points}=mark;
  session.rows.push({page,kind,color,size,points});persist();
 }
 control.onclick=()=>{if(session)relayout(()=>setMode(mode?null:chosen));};
 for(const option of options)option.onclick=()=>{if(session)setMode(option.dataset.mark);};
 paletteButton.onclick=()=>{if(settings[mode]){hiddenPalette=!hiddenPalette;buttons();if(!hiddenPalette)closePalette.focus();}};
 closePalette.onclick=()=>{hiddenPalette=true;buttons();paletteButton.focus();};
 for(const btn of colors)btn.onclick=()=>{const t=settings[mode];if(t&&colorOk(btn.dataset.ink)){cancel();t.color=btn.dataset.ink;buttons();}};
 for(const btn of sizes)btn.onclick=()=>{const t=settings[mode],v=Number(btn.dataset.inkSize);if(t&&sizeOk(v)){cancel();t.size=v;buttons();}};
 for(const btn of shapes)btn.onclick=()=>{if(mode==='highlight'&&['freehand','straight'].includes(btn.dataset.highlightShape)){cancel();shape=btn.dataset.highlightShape;buttons();}};
 undo.onclick=()=>{
  if(!session)return;cancel();
  const before=session.history.pop();if(before)session.rows=before;else if(session.rows.length)session.rows.pop();
  redraw();persist();
 };
 done.onclick=()=>{finish();redraw();relayout(()=>setMode(null));control.focus();};
 return {
  begin(id){setMode(null);session={id,layers:new Map(),rows:loadMarks(id),history:[]};signal('');buttons();},
  end(){setMode(null);session=null;signal('');},
  cancel,
  add(page,surface){
   if(!session)return;
   const layer=svg('svg',{class:'reader-mark-layer',viewBox:'0 0 1000 1000',preserveAspectRatio:'none','aria-hidden':'true'});
   surface.append(layer);session.layers.set(page,layer);show(page);
   layer.addEventListener('pointerdown',e=>{
    if((!kinds.has(mode)&&mode!=='erase')||!session)return;
    if(!e.isPrimary){cancel();return;}if(e.button!==0)return;
    e.preventDefault();cancel();layer.setPointerCapture(e.pointerId);
    if(mode==='erase'){pending={page,layer,id:e.pointerId,erase:true,before:null};erase(pending,e);return;}
    if(session.rows.length>=limits.marks){if(layer.hasPointerCapture(e.pointerId))layer.releasePointerCapture(e.pointerId);signal('Mark limit reached. Undo or erase a mark to continue.');return;}
    const first=normalizePoint(layer.getBoundingClientRect(),e.clientX,e.clientY),{color,size}=settings[mode];
    const line=stroke({kind:mode,color,size,points:[first]});layer.append(line);
    pending={page,layer,line,id:e.pointerId,kind:mode,color,size,points:[first],straight:mode==='line'||mode==='underline'||(mode==='highlight'&&shape==='straight'),level:mode==='underline'||(mode==='highlight'&&shape==='straight')};
   });
   function move(e){
    const mark=pending;if(!mark||mark.id!==e.pointerId)return;
    if(mark.erase){erase(mark,e);return;}
    const point=normalizePoint(layer.getBoundingClientRect(),e.clientX,e.clientY);
    if(mark.level)point[1]=mark.points[0][1];
    const last=mark.points.at(-1);if(Math.hypot(point[0]-last[0],point[1]-last[1])<2)return;
    if(mark.straight)mark.points[1]=point;else if(mark.points.length<limits.points)mark.points.push(point);
    else mark.points[mark.points.length-1]=point;
    mark.line.setAttribute('points',mark.points.map(p=>p.join(',')).join(' '));
   }
   layer.addEventListener('pointermove',move);
   layer.addEventListener('pointerup',e=>{if(pending?.id===e.pointerId){move(e);finish();}});
   for(const name of ['pointercancel','lostpointercapture'])layer.addEventListener(name,e=>{if(pending?.id===e.pointerId)cancel();});
  }
 };
}

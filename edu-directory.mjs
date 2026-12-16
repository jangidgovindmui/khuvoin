import {artwork,catalogueHref,classFor,isBSc,isUniRaj,keyFor,labels,normal,periodFor,scoped,strings,webUrl} from './edu-content.mjs';

export const elem=(tag,text='',className='')=>{
  const el=document.createElement(tag);
  if(className) el.className=className;
  if(text) el.textContent=text;
  return el;
};
export const link=(title,href,cls='')=>{
  const node=elem('a',title,cls);
  node.href=href;
  return node;
};
export function external(title,href,cls='') {
  const a=link(title,href,cls);
  a.target='_blank'; a.rel='noopener noreferrer';
  return a;
}
export function image(url,cls=''){
  const img=elem('img','',cls);
  img.src=url; img.alt=''; img.loading='lazy'; img.decoding='async'; img.referrerPolicy='no-referrer';
  img.addEventListener('error',()=>img.remove(),{once:true});
  return img;
}
export function decorate(node,url) {
  if (!url) return;
  const img=image(url,'edu-art');
  node.prepend(img); node.classList.add('edu-has-art');
  img.addEventListener('error',()=>node.classList.remove('edu-has-art'),{once:true});
}
const symbols={university:'▥',board:'◎',exam:'◇',book:'▤',course:'▧',subject:'≡',notes:'✎',syllabus:'☷',pyq:'?'};
export function tile(title,subtitle,href,theme='',art=''){
  const a=link('',href,'edu-tile');
  const i=elem('span',symbols[theme]||'↗','edu-symbol');
  i.setAttribute('aria-hidden','true');
  a.append(i,elem('strong',title),elem('small',subtitle));
  decorate(a,art);
  return a;
}
export function selection(label,values,selected,onChange) {
  const l=elem('label');
  const s=elem('select');
  l.append(elem('span',label),s);
  for(const [value,text] of values) {
    const o=document.createElement('option');
    o.value=value; o.textContent=text; s.append(o);
  }
  s.value=selected;
  s.addEventListener('change',()=>onChange(s.value));
  return l;
}
export const missing=(text='No published materials here yet.')=>elem('p',text,'edu-empty');
export const chapters={
  university:{key:'university',select:'Choose university',placeholder:'Select a university'},
  board:{key:'board',select:'Choose board',placeholder:'Select a board'},
  exam:{key:'exam',select:'Choose exam',placeholder:'Select an exam'}
};
export function legacyCompatible(course,university){
  return isBSc(course) && (!university || isUniRaj(university));
}
export function legacyLink(page,sem,subject='',access=''){
  const p=new URLSearchParams({sem:String(sem||3)});
  if(subject)p.set('subject',subject);
  if(['free','paid'].includes(access))p.set('access',access);
  return './'+page+'.html?'+p+(page==='index'?'#subjects':'');
}
function materialButton(label,item,status){
  const button=elem('button',label,'edu-control');
  button.type='button';
  button.setAttribute('aria-label',label+' '+item.title);
  button.onclick=async()=>{
    const reader=window.eduMaterialReader;
    if(!reader) {status.textContent='PDF reader is loading. Try again in a moment.';return}
    try {
      if (label==='Open') {
        if(!reader.open(item,button)) throw new Error('Could not open this file.');
        return;
      }
      button.disabled=true;
      button.textContent='Downloading…';
      status.textContent='';
      await reader.download(item);
      button.textContent='Downloaded';
      status.textContent='Saved to Downloads on this device.';
    } catch(e) {
      button.disabled=false;button.textContent=label;
      status.textContent=e?.message||'Could not open this file.';
    }
  };
  return button;
}
function materialLabel(row){
  if(!['free','paid'].includes(row.access))return null;
  return elem('span',row.access==='paid'?'Paid':'Free','material-access-label material-access-'+row.access);
}
function addMaterialActions(row,actions,status,{compact=false}={}){
  if(row.access==='paid'){
    const buy=elem('button','Buy','btn material-buy');buy.type='button';
    buy.setAttribute('aria-label','Buy '+row.title);
    if(Number.isSafeInteger(row.pricePaise)&&row.pricePaise>0){
      const price=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(row.pricePaise/100);
      actions.append(elem('span',price,'material-listed-price'));
    }
    buy.disabled=true;status.textContent='Purchasing is not available yet.';
    actions.append(buy);return null;
  }
  if(row.access!=='free'||!row.downloadUrl){
    status.textContent='File is not available in the reader yet.';return null;
  }
  const item={title:row.title,subject:row.subject,type:row.type,semester:periodFor(row),link:row.downloadUrl,description:row.description};
  const open=materialButton('Open',item,status),download=materialButton('Download',item,status);
  if(compact){open.classList.add('mini-note-open');download.classList.add('mini-note-download');}
  actions.append(open,download);return open;
}
function miniCover(subject,type){
  const category=({'Syllabus':'syllabus','Practicals':'practical','Previous Year Questions':'pyq','Assignments':'assignment','Books':'book'})[type];
  const theme=category||(/physics/i.test(subject)?'physics':/math/i.test(subject)?'math':/chem/i.test(subject)?'chem':'general');
  const cover=elem('span','','mini-note-cover');cover.dataset.theme=theme;cover.setAttribute('aria-hidden','true');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 86 78');
  const paths={syllabus:'M28 14h32v50H28z M34 26h19m-19 9h19m-19 9h19m-19 9h12',practical:'M34 14h18M38 14v20L26 55q-4 9 6 9h24q10 0 6-9L48 34V14M32 49h24',pyq:'M26 15h35v49H26z M36 30q0-7 8-7 7 0 7 6 0 5-4 7t-4 7m0 9h1',assignment:'M28 15h32v49H28z M35 30l3 3 5-6m4 4h6m-18 12 3 3 5-6m4 4h6m-18 11h18',book:'M14 21q15-6 29 4 14-10 29-4v38q-15-6-29 4-14-10-29-4ZM43 25v38',physics:'M4 39 Q14 19 24 39 T44 39 T64 39 T84 39 M4 49 Q14 29 24 49 T44 49 T64 49 T84 49',math:'M13 62h60M21 67V17M20 50Q36 18 48 36T73 26',chem:'M34 14h18M38 14v20L26 55q-4 9 6 9h24q10 0 6-9L48 34V14M32 49h24',general:'M14 21q15-6 29 4 14-10 29-4v38q-15-6-29 4-14-10-29-4ZM43 25v38'};
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[theme]);svg.append(path);
  const binding=elem('span','','mini-note-binding');
  for(let n=0;n<7;n++)binding.append(elem('i'));
  cover.append(svg,binding);return cover;
}
function miniNote(r){
  const card=elem('article','','mini-note');
  const info=elem('div','','mini-note-info');
  const type=r.type||'Material',coverLabel=type==='Practicals'?'Practical':type==='Books'?'Book':type==='Previous Year Questions'?'Previous Year Papers':type,unit=r.unit?(/^unit\s/i.test(r.unit)?r.unit:'Unit '+r.unit):'';
  info.append(elem('span',[r.subject,coverLabel].filter(Boolean).join(' · '),'mini-note-unit'),elem('h3',r.title));
  const meta=elem('p','','mini-note-meta');
  meta.append(elem('strong',coverLabel));
  const access=materialLabel(r);if(access)meta.append(access);
  const year=type==='Previous Year Questions'?(r.examYear||r.paperYear||r.academicYear):(r.academicYear||r.examYear||r.publicationYear);
  meta.append(elem('span',year?String(year):'Year not listed','mini-note-year'));
  info.append(meta);
  if(r.description)info.append(elem('p',r.description,'mini-note-description'));
  if(unit)info.append(elem('p',unit,'mini-note-unit-detail'));
  const actions=elem('div','','mini-note-actions'),status=elem('p','','mini-note-status');status.setAttribute('role','status');
  const cover=miniCover(r.subject||'',type);
  card.dataset.theme=cover.dataset.theme;
  const corner=elem('span','','mini-note-logo-corner');corner.setAttribute('aria-hidden','true');
  const icon=elem('img');icon.src='./icon-192.png';icon.alt='';icon.width=24;icon.height=24;corner.append(icon);
  card.append(cover,corner,info,actions,status);
  const open=addMaterialActions(r,actions,status,{compact:true});
  if(!open)return card;
  card.classList.add('is-openable');
  card.addEventListener('click',e=>{if(!e.target.closest('button,a')&&!getSelection()?.toString())open.click();});
  return card;
}
export function renderSubjectBooks(root,rows){
  const grid=elem('div','','published-book-grid subject-published-book-grid');
  function coverFor(r){
    const cover=elem('span','','published-book-cover');
    const fallback=()=>cover.replaceChildren(elem('span',r.title,'published-book-fallback'));
    const coverUrl=webUrl(r.coverUrl);
    if(coverUrl){
      const img=elem('img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';
      img.addEventListener('error',fallback);img.src=coverUrl;cover.append(img);
    }else fallback();
    return cover;
  }
  const dialog=elem('dialog','','subject-book-dialog');
  dialog.setAttribute('aria-labelledby','subject-book-detail-title');
  let trigger;
  dialog.addEventListener('close',()=>trigger?.focus({preventScroll:true}));
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  function showBook(r,card){
    trigger=card;
    const panel=elem('div','','subject-book-dialog-panel');
    const close=elem('button','Close','subject-book-dialog-close');close.type='button';close.onclick=()=>dialog.close();
    const content=elem('article','','published-book-detail');
    const copy=elem('div'),heading=elem('h2',r.title);heading.id='subject-book-detail-title';copy.append(heading);
    if(r.author)copy.append(elem('p',r.author,'published-book-author'));
    const details=elem('dl','','subject-book-details');
    for(const [label,value] of [['Publisher',r.publisher],['Imprint',r.imprint],['Edition',r.edition],['Publication year',r.publicationYear],['ISBN',r.isbn]]){
      if(value)details.append(elem('dt',label),elem('dd',String(value)));
    }
    if(details.childElementCount)copy.append(details);
    if(r.description)copy.append(elem('p',r.description,'published-book-meta'));
    const source=webUrl(r.publisherUrl);
    if(source){const official=link('View publisher listing',source,'subject-book-source');official.target='_blank';official.rel='noopener noreferrer';copy.append(official);}
    const access=materialLabel(r);if(access)copy.append(access);
    if(r.access==='paid'||(r.access==='free'&&r.downloadUrl)){
      const actions=elem('div','','mini-note-actions'),status=elem('p','','mini-note-status');status.setAttribute('role','status');
      addMaterialActions(r,actions,status);copy.append(actions,status);
    }
    content.append(coverFor(r),copy);panel.append(close,content);dialog.replaceChildren(panel);
    dialog.showModal();close.focus({preventScroll:true});
  }
  for(const r of rows){
    const card=elem('button','','published-book-tile subject-book-tile');card.type='button';
    card.setAttribute('aria-haspopup','dialog');
    card.append(coverFor(r),elem('span',r.title,'subject-book-title'));
    if(r.author)card.append(elem('span',r.author,'published-book-author'));
    card.onclick=()=>showBook(r,card);grid.append(card);
  }
  root.append(grid,dialog);
}
export function renderMaterials(node,rows,content,{miniNotes=false}={}){
  if(!rows.length) {node.append(missing());return;}
  const kinds = strings(rows,'type');
  const toolbar = elem('div','','edu-material-kinds');
  toolbar.setAttribute('role','group');
  toolbar.setAttribute('aria-label','Material type');
  const grid=elem('div','',miniNotes?'mini-notes-list':'edu-grid edu-material-grid');
  function draw(type) {
    const relevant=type?scoped(rows,{type}):rows;
    grid.replaceChildren();
    for(const r of relevant){
      if(miniNotes){grid.append(miniNote(r));continue;}
      const card=elem('article','','edu-material');
      const imageUrl=r.imageUrl||artwork(content,keyFor('material',r.materialId||r.id))||artwork(content,keyFor('material',r.title));
      decorate(card,imageUrl);
      const status=elem('p','','edu-unavailable');status.setAttribute('role','status');
      card.append(elem('span',r.type,'edu-kicker'),elem('h3',r.title));
      const access=materialLabel(r);if(access)card.append(access);
      if(r.unit)card.append(elem('p',/^unit\s/i.test(r.unit)?r.unit:'Unit '+r.unit,'edu-subtitle'));
      if(r.description)card.append(elem('p',r.description,'edu-subtitle'));
      const actions=elem('div','','edu-material-actions');
      addMaterialActions(r,actions,status);card.append(actions,status);
      grid.append(card);
    }
  }
  if(kinds.length>1) for(const label of ['All types',...kinds]){
    const button=elem('button',label,'edu-control');button.type='button';
    button.setAttribute('aria-pressed',String(label==='All types'));
    button.addEventListener('click',()=>{
      for(const b of toolbar.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b===button));
      draw(label==='All types'?'':label);
    });
    toolbar.append(button);
  }
  if(toolbar.childElementCount)node.append(toolbar);
  node.append(grid);
  draw('');
}
export {artwork,catalogueHref,classFor,keyFor,labels,normal,periodFor,scoped,strings,webUrl};

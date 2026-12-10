import {artwork,catalogueHref,classFor,isBSc,isUniRaj,keyFor,labels,normal,periodFor,scoped,strings} from './edu-content.mjs';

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
export function renderMaterials(node,rows,content){
  if(!rows.length) {node.append(missing());return;}
  const kinds = strings(rows,'type');
  const toolbar = elem('div','','edu-material-kinds');
  toolbar.setAttribute('role','group');
  toolbar.setAttribute('aria-label','Material type');
  const grid=elem('div','','edu-grid edu-material-grid');
  function draw(type) {
    const relevant=type?scoped(rows,{type}):rows;
    grid.replaceChildren();
    for(const r of relevant){
      const card=elem('article','','edu-material');
      const imageUrl=r.imageUrl||artwork(content,keyFor('material',r.materialId||r.id))||artwork(content,keyFor('material',r.title));
      decorate(card,imageUrl);
      const paid=r.access==='paid';
      const status=elem('p','','edu-unavailable');status.setAttribute('role','status');
      const price=r.pricePaise?new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(r.pricePaise/100):'';
      card.append(elem('span',r.type,'edu-kicker'),elem('h3',r.title));
      if(r.unit)card.append(elem('p',/^unit\s/i.test(r.unit)?r.unit:'Unit '+r.unit,'edu-subtitle'));
      if(r.description)card.append(elem('p',r.description,'edu-subtitle'));
      if(paid) {
        card.append(elem('p',['Paid material',price,'Purchasing is not available yet.'].filter(Boolean).join(' · '),'edu-unavailable'));
      } else if(r.downloadUrl) {
        const item={title:r.title,subject:r.subject,type:r.type,semester:periodFor(r),link:r.downloadUrl};
        const row=elem('div','','edu-material-actions');
        row.append(materialButton('Open',item,status),materialButton('Download',item,status),status);
        card.append(row);
      } else {
        card.append(elem('p','File is not available in the reader yet.','edu-unavailable'));
      }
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
export {artwork,catalogueHref,classFor,keyFor,labels,normal,periodFor,scoped,strings};

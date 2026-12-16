import {deleteDownload,listDownloads} from './offline-store.js?v=preview-2';

const node=(tag,text='',cls='')=>{
 const el=document.createElement(tag);
 if(text)el.textContent=text;
 if(cls)el.className=cls;
 return el;
};
const button=(text,fn,cls='btn out')=>{
 const b=node('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;
};
const link=(text,href,cls='btn')=>{
 const a=node('a',text,cls);a.href=href;return a;
};
function fileDetails(file){
 const parts=[file.subject,file.semester&&'Semester '+file.semester].filter(Boolean);
 const bytes=Number(file.size);
 if(Number.isFinite(bytes)&&bytes>0)parts.push(bytes>=1048576?(bytes/1048576).toFixed(1)+' MB':Math.ceil(bytes/1024)+' KB');
 return parts.join(' · ');
}
export function mountDownloads(main){
 const page=node('section','','folio-downloads'),hero=node('header','','hero brand-card downloads-hero');
 const corner=node('span','','maruty-corner'),brand=node('img');
 brand.src='./maruty-account-mark.png';brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
 const heading=node('h1','Downloads');heading.tabIndex=-1;
 hero.append(corner,node('p','YOUR OFFLINE LIBRARY','kicker'),heading,node('p','Your saved study materials, ready to open.'));
 const status=node('p','','download-status');status.setAttribute('role','status');
 const list=node('ul','','download-list');list.setAttribute('aria-label','Saved study materials');
 const empty=node('section','','box download-empty');empty.hidden=true;
 empty.append(node('h2','No downloads yet'),node('p','Save study materials from Classroom to find them here.'),link('Open Classroom','#classroom'));
 const retry=button('Try again',()=>void load());retry.hidden=true;
 const dialog=node('dialog','','download-confirm');dialog.setAttribute('aria-labelledby','folio-download-confirm-title');
 const dialogTitle=node('h2','Remove this download?');dialogTitle.id='folio-download-confirm-title';
 const dialogText=node('p'),feedback=node('p');feedback.setAttribute('role','status');
 const cancel=button('Cancel',()=>dialog.close());cancel.autofocus=true;
 let pending=null,busy=false,rows=[],ticket=0;
 const remove=button('Remove',async()=>{
  if(!pending||busy)return;
  const {file}=pending;busy=true;remove.disabled=true;cancel.disabled=true;feedback.textContent='Removing download…';
  try{await deleteDownload(file.id);if(!page.isConnected)return;rows=rows.filter(x=>x.id!==file.id);render();status.textContent='Download removed from this device.';dialog.close();}
  catch{feedback.textContent='Could not remove this download. Try again.';}
  finally{busy=false;remove.disabled=false;cancel.disabled=false;}
 },'btn download-remove');
 const actions=node('div','','download-actions');actions.append(cancel,remove);
 dialog.append(dialogTitle,dialogText,actions,feedback);
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 dialog.addEventListener('close',()=>{const trigger=pending?.trigger;pending=null;if(trigger?.isConnected)trigger.focus();else if(heading.isConnected)heading.focus();});
 page.append(hero,status,retry,list,empty,dialog);main.append(page);
 function render(){
  const cards=rows.map(file=>{
   const card=node('li','','box download-file'),badge=node('span','','download-badge');
   badge.setAttribute('aria-hidden','true');
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','20');svg.setAttribute('height','20');
   const glyph=document.createElementNS(svg.namespaceURI,'path');
   glyph.setAttribute('d','M6 3h8l4 4v14H6z M14 3v5h4 M9 13h6 M9 17h6');
   glyph.setAttribute('fill','none');glyph.setAttribute('stroke','currentColor');glyph.setAttribute('stroke-width','1.7');
   svg.append(glyph);badge.append(svg);
   const info=node('div','','download-info');info.append(node('h2',file.title),node('p',fileDetails(file)));
   const buttons=node('div','','download-actions');
   const open=button('Open',async()=>{try{await window.eduMaterialReader.openSaved(file.id);}catch(e){status.textContent=e.message;}});
   open.setAttribute('aria-label','Open: '+file.title);
   const trigger=button('Remove',()=>{
    if(dialog.open)return;
    pending={file,trigger};dialogText.textContent='Remove “'+file.title+'” from this device?';feedback.textContent='';dialog.showModal();
   });
   trigger.setAttribute('aria-label','Remove download: '+file.title);
   buttons.append(open,trigger);card.append(badge,info,buttons);return card;
  });
  list.replaceChildren(...cards);empty.hidden=rows.length>0;
  status.textContent=rows.length?rows.length+(rows.length===1?' saved item':' saved items'):'';
 }
 async function load(){
  const request=++ticket;retry.hidden=true;status.textContent='Checking saved materials…';
  try{
   const stored=await listDownloads();
   if(!page.isConnected||request!==ticket)return;
   rows=stored.filter(x=>x&&typeof x.id==='string'&&x.id)
    .map(x=>({...x,title:typeof x.title==='string'&&x.title.trim()?x.title:'Saved material'}))
    .sort((a,b)=>(new Date(b.savedAt).getTime()||0)-(new Date(a.savedAt).getTime()||0));
   render();
  }catch{
   if(!page.isConnected||request!==ticket)return;
   empty.hidden=true;retry.hidden=false;status.textContent='Downloads could not be loaded. Try again.';
  }
 }
 void load();
}

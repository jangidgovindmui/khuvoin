import {artwork,getContent,keyFor,normal} from '../library/edu-content.mjs';
import {image} from '../library/edu-directory.mjs';

const content=await getContent();
if(content.available) {
 const p=new URLSearchParams(location.search);
 const subject=p.get('subject');
 const watches=[
   [document.getElementById('books'),'.book','strong','subject:b.sc'],
   [document.getElementById('types'),'.type-card','strong',keyFor('type','b.sc',subject)],
   [document.getElementById('results'),'.result','h2','material']
 ];
 for(const [parent,selector,heading,key] of watches){
   if(!parent)continue;
   const draw=()=>{
     for(const card of parent.querySelectorAll(selector)){
       if(card.dataset.eduArtFound)continue;
       const title=card.querySelector(heading)?.textContent;
       if(!title)continue;
       card.dataset.eduArtFound='checked';
       let url='';
       if(key==='material')url=content.catalog.find(r=>normal(r.title)===normal(title) && normal(r.subject)===normal(subject))?.imageUrl||'';
       url ||= artwork(content,keyFor(key,title));
       if(!url)continue;
       const span=document.createElement('span');
       span.className='edu-legacy-art';span.setAttribute('aria-hidden','true');
       const pic=image(url);
       pic.addEventListener('error',()=>span.remove(),{once:true});
       span.append(pic);card.prepend(span);card.classList.add('edu-legacy-card');
     }
   };
   new MutationObserver(draw).observe(parent,{childList:true});
   draw();
 }
}

export const shareUrl='https://maruty-eduworld.in/';
export const shareTitle='M EDUWORLD';
export const shareCard='./assets/meduworld-share-card.jpg';
export const shareCopy='M EDUWORLD | Your everyday study partner\n\nFind notes, syllabi, books and exam-prep resources. Organize your learning in up to five classrooms on one device.\n\nExplore M EDUWORLD:\n'+shareUrl;
export const whatsappShareUrl=()=> 'https://wa.me/?text='+encodeURIComponent(shareCopy);
export function nativeShareData(card,native){
 const plain={title:shareTitle,text:shareCopy};
 if(!card||typeof native?.canShare!=='function')return plain;
 const full={...plain,files:[card]};
 try{return native.canShare(full)?full:plain;}catch{return plain;}
}
export function mountSharePreview({elem,link,button,native=navigator,fetchAsset=fetch,cardUrl=shareCard,sendToWhatsApp=whatsappShareUrl(),demo=false}){
 const section=elem('section','','menu-info-content menu-share-content');
 const intro=elem('p','Send a study partner to a classmate.','share-intro');
 const art=elem('img');art.src=cardUrl;art.alt='M EDUWORLD: Your everyday study partner';art.width=1200;art.height=630;
 const figure=elem('figure','','share-card-preview');figure.append(art);
 const message=elem('textarea','','share-message');message.readOnly=true;message.rows=6;message.value=shareCopy;
 message.setAttribute('aria-label','Message to share');
 const actions=elem('div','','share-actions');
 const status=elem('p','','share-status');status.setAttribute('role','status');
 const whatsapp=link('Share on WhatsApp',sendToWhatsApp,'btn share-whatsapp');
 whatsapp.target='_blank';whatsapp.rel='noopener noreferrer';
 const download=link('Save image',cardUrl,'btn out');download.download='M-EDUWORLD-Share-Card.jpg';
 const copy=button('Copy message',async()=>{
  try{await native.clipboard.writeText(shareCopy);status.textContent='Message copied.';}
  catch{message.focus();message.select();status.textContent='Select and copy the message.';}
 },'btn out');
 let file=null;
 const more=button('Share to…',async()=>{
  if(demo){status.textContent='Preview only: this opens your device’s sharing menu in the app.';return;}
  const payload=nativeShareData(file,native);
  try{await native.share(payload);}
  catch(err){if(err?.name!=='AbortError')status.textContent='Couldn’t open your sharing menu. Try WhatsApp, Copy message, or Save image.';}
 },'btn out');
 more.hidden=!demo&&typeof native.share!=='function';
 if(!demo&&typeof native.share==='function'&&typeof native.canShare==='function'&&typeof File==='function'){
  void fetchAsset(cardUrl).then(r=>{if(!r.ok)throw Error('Image unavailable');return r.blob();})
   .then(blob=>{if(blob.type.startsWith('image/'))file=new File([blob],'M-EDUWORLD-Share-Card.jpg',{type:blob.type});}).catch(()=>{});
 }
 if(demo)whatsapp.addEventListener('click',event=>{event.preventDefault();status.textContent='Preview only: WhatsApp will open with the message and link ready to share.';});
 actions.append(whatsapp,more,copy,download);
 const note=elem('p','Some apps don’t attach the image or show a link preview. You can save the card and attach it yourself.','share-note');
 section.append(intro,figure,message,actions,note,status);
 return section;
}

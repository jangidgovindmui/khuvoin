import {deleteDownload,listDownloads} from './offline-store.js?v=preview-2';
import {isWifiConnection,readWifiOnly,writeWifiOnly} from './edu-download-policy.mjs?v=1';

const defaultNode=(tag,text='',cls='')=>{
 const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;
};

export function summarizeSavedStorage(rows){
 return rows.reduce((total,{size})=>{
  if(Number.isSafeInteger(size)&&size>=0)total.bytes+=size;else total.unknown++;
  return total;
 },{bytes:0,unknown:0});
}

function bytesText(bytes){
 if(bytes<1024)return bytes.toLocaleString()+(bytes===1?' byte':' bytes');
 const sizes=['KiB','MiB','GiB','TiB'];
 let value=bytes/1024,unit=0;
 while(value>=1024&&unit<sizes.length-1){value/=1024;unit++;}
 return value.toLocaleString(undefined,{maximumFractionDigits:2})+' '+sizes[unit];
}

export function mountDownloadSettings(container,{elem=defaultNode,t=x=>x}={}){
 const root=elem('section','','download-settings');
 const preferences=elem('section','','download-settings-preferences');
 const row=elem('label','','theme-choice');
 const wifi=elem('input');wifi.type='checkbox';wifi.checked=readWifiOnly();
 const hint=elem('p','','download-settings-hint');hint.id='wifi-download-hint';
 const wifiStatus=elem('p','','download-settings-status');wifiStatus.setAttribute('role','status');
 wifi.setAttribute('aria-describedby',hint.id);
 row.append(wifi,elem('span',t('Wi-Fi only downloads')));
 function updateHint(){
  hint.textContent=wifi.checked&&!isWifiConnection()
   ?t('Wi-Fi is not confirmed. New PDF transfers are blocked until Wi-Fi is confirmed or you turn this off.')
   :t('Blocks new PDF transfers unless the browser confirms Wi-Fi. Saved files still open offline.');
 }
 wifi.addEventListener('change',()=>{
  wifiStatus.textContent='';
  if(!writeWifiOnly(wifi.checked)){
   wifi.checked=readWifiOnly();
   wifiStatus.textContent=t('This browser could not save the setting.');
  }
  updateHint();
 });
 updateHint();
 preferences.append(row,hint,wifiStatus);

 const storage=elem('section','','download-settings-storage');
 const title=elem('h3',t('Saved on this browser'));title.tabIndex=-1;
 const summary=elem('p','','download-settings-summary');summary.setAttribute('aria-live','polite');
 const feedback=elem('p','','download-settings-status');feedback.setAttribute('role','status');
 const empty=elem('p',t('No saved PDFs yet.'),'download-settings-hint');empty.hidden=true;
 const list=elem('ul','','download-settings-files');
 const makeButton=(title,onClick,cls='btn out')=>{
  const button=elem('button',title,cls);button.type='button';button.addEventListener('click',onClick);return button;
 };
 const retry=makeButton(t('Try again'),()=>void load());retry.hidden=true;
 let rows=[],revision=0,pending=null,busy=false;
 storage.append(title,summary,list,empty,feedback,retry);
 root.append(preferences,storage);container.append(root);

 function updateSummary(){
  const {bytes,unknown}=summarizeSavedStorage(rows);
  const exact=bytes>=1024?' ('+bytes.toLocaleString()+' bytes)':'';
  summary.textContent=rows.length+(rows.length===1?' PDF':' PDFs')+' · '+bytesText(bytes)+exact+
   (unknown?' · '+unknown+(unknown===1?' file size unavailable':' file sizes unavailable'):'');
 }
 function render(){
  updateSummary();empty.hidden=rows.length>0;
  list.replaceChildren(...rows.map(file=>{
   const item=elem('li','','download-settings-file');
   const meta=elem('div','','download-settings-file-meta');
   meta.append(elem('strong',file.title),elem('small',Number.isSafeInteger(file.size)&&file.size>=0?bytesText(file.size):t('Size unavailable')));
   const actions=elem('div','','download-settings-file-actions');
   function clearConfirmation(restoreFocus){
    if(pending?.id!==file.id)return;
    pending=null;actions.replaceChildren(trigger);
    if(restoreFocus&&trigger.isConnected)trigger.focus();
   }
   const trigger=makeButton(t('Remove'),()=>{
    if(busy)return;
    pending?.cancel(false);
    pending={id:file.id,cancel:clearConfirmation};
    const warn=elem('p',t('Remove this saved copy?'),'download-settings-hint');
    const cancel=makeButton(t('Cancel'),()=>clearConfirmation(true));
    const agree=makeButton(t('Remove copy'),async()=>{
     if(pending?.id!==file.id||busy)return;
     busy=true;cancel.disabled=true;agree.disabled=true;feedback.textContent=t('Removing saved copy…');
     try{
      await deleteDownload(file.id);
      if(!root.isConnected)return;
      pending=null;rows=rows.filter(row=>row.id!==file.id);
      render();title.focus();
      feedback.textContent=t('Saved copy removed from this browser. Your account and purchases are unchanged.');
     }catch{
      if(root.isConnected)feedback.textContent=t('Could not remove this saved copy. Try again.');
     }finally{
      busy=false;cancel.disabled=false;agree.disabled=false;
     }
    },'btn danger download-settings-remove');
    actions.replaceChildren(warn,cancel,agree);cancel.focus();
   });
   trigger.setAttribute('aria-label',t('Remove saved copy')+': '+file.title);
   actions.append(trigger);item.append(meta,actions);return item;
  }));
 }
 async function load(){
  const request=++revision;retry.hidden=true;feedback.textContent='';summary.textContent=t('Checking saved PDFs…');
  try{
   const all=await listDownloads();
   if(request!==revision||!root.isConnected)return;
   rows=all.filter(file=>file&&typeof file.id==='string'&&/^[a-f0-9]{64}$/.test(file.id))
    .map(file=>({...file,title:typeof file.title==='string'&&file.title.trim()?file.title:t('Saved PDF')}))
    .sort((a,b)=>(Number(b.savedAt)||0)-(Number(a.savedAt)||0));
   render();
  }catch{
   if(request!==revision||!root.isConnected)return;
   summary.textContent=t('Could not check saved PDF storage.');retry.hidden=false;
  }
 }
 void load();
 return root;
}

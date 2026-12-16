export const shareUrl='https://maruty-eduworld.in/';
export const shareTitle='M EDUWORLD';
export const shareCopy='M EDUWORLD | Your everyday study partner\n\nFind notes, syllabi, books and exam-prep resources. Organize your learning in up to five classrooms on one device.\n\nExplore M EDUWORLD:\n'+shareUrl;
const logoCardPath='./assets/meduworld-install-share-card.jpg';
let logoFile=null, preloading=null;

// Fetch ahead of the click to keep the native Share call inside the tap.
export function prepareShareLogo(native=globalThis.navigator,fetcher=globalThis.fetch,FileType=globalThis.File){
 if(logoFile||preloading)return preloading;
 if(typeof native?.share!=='function'||typeof native.canShare!=='function'||typeof fetcher!=='function'||typeof FileType!=='function')return;
 preloading=(async()=>{
  try{
   const response=await fetcher(logoCardPath,{cache:'force-cache',credentials:'same-origin'});
   if(!response.ok)return;
   const blob=await response.blob();
   if(blob.type==='image/jpeg'&&blob.size>1000&&blob.size<=1_000_000)logoFile=new FileType([blob],'M-EDUWORLD.jpg',{type:'image/jpeg'});
  }catch{}finally{preloading=null;}
 })();
 return preloading;
}
export function makeSharePayload(native,file){
 // Keep the approved message and URL exactly once; the receiving app controls rendering.
 const plain={title:shareTitle,text:shareCopy};
 if(file&&typeof native?.canShare==='function'){
  const withLogo={...plain,files:[file]};
  try{if(native.canShare(withLogo))return withLogo;}catch{}
 }
 return plain;
}
export async function openDeviceShare(native=globalThis.navigator,file=logoFile){
 if(typeof native?.share==='function'){
  const data=makeSharePayload(native,file);
  try{await native.share(data);return 'shared';}
  catch(error){
   if(error?.name==='AbortError')return 'cancelled';
   // Some browsers reject this file synchronously despite canShare().
   if(data.files&&error?.name==='TypeError'){
    try{await native.share(makeSharePayload(native,null));return 'shared';}
    catch(retry){if(retry?.name==='AbortError')return 'cancelled';}
   }
  }
 }
 try{await native.clipboard.writeText(shareCopy);return 'copied';}
 catch{return 'manual';}
}

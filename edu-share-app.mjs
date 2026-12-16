export const shareUrl='https://maruty-eduworld.in/';
export const shareTitle='M EDUWORLD';
export const shareCopy='M EDUWORLD | Your everyday study partner\n\nFind notes, syllabi, books and exam-prep resources. Organize your learning in up to five classrooms on one device.\n\nExplore M EDUWORLD:\n'+shareUrl;
// Keep the public URL inside the approved message so it arrives exactly once.
export async function openDeviceShare(native=navigator){
 if(typeof native?.share==='function'){
  try{await native.share({title:shareTitle,text:shareCopy});return 'shared';}
  catch(error){if(error?.name==='AbortError')return 'cancelled';}
 }
 try{await native.clipboard.writeText(shareCopy);return 'copied';}
 catch{return 'manual';}
}

const safeId=/^[A-Za-z0-9_-]{10,200}$/;
const safeKey=/^[A-Za-z0-9_-]{1,160}$/;
export const maxPdfBytes=60*1024*1024;
export function sources(raw,base=location.href){
 let u;
 if(typeof raw!=='string'||!/^(https:\/\/|\.\/|\/[^/])/i.test(raw.trim()))return null;
 try{u=new URL(raw,base)}catch{return null}
 if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
 const withKey=target=>{
  const key=u.searchParams.get('resourcekey');if(safeKey.test(key||''))target.searchParams.set('resourcekey',key);return target.href;
 };
 if(u.hostname==='drive.google.com'||u.hostname==='drive.usercontent.google.com'){
  const fromPath=/^\/file\/d\/([A-Za-z0-9_-]+)(?:\/(?:view|preview|edit))?\/?$/.exec(u.pathname)?.[1];
  const id=fromPath||(['/open','/uc','/download'].includes(u.pathname)?u.searchParams.get('id'):null);
  if(!safeId.test(id||''))return null;
  const download=new URL('https://drive.usercontent.google.com/download');
  download.searchParams.set('id',id);download.searchParams.set('export','download');
  return {inline:withKey(new URL('https://drive.google.com/file/d/'+id+'/preview')),download:withKey(download)};
 }
 if(u.hostname==='docs.google.com'){
  const [,kind,id]=/^\/(document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]{10,200})(?:\/.*)?$/.exec(u.pathname)||[];
  if(!id)return null;
  const prefix='https://docs.google.com/'+kind+'/d/'+id;
  return {inline:withKey(new URL(prefix+'/preview')),download:withKey(new URL(prefix+(kind==='presentation'?'/export/pdf':'/export?format=pdf')))};
 }
 if(/\.pdf$/i.test(u.pathname))return {inline:null,download:u.href};
 return null;
}
export async function fetchPdf(url,signal,limit=maxPdfBytes){
 const r=await fetch(url,{signal,mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok||!r.body)throw new Error('This source does not allow the app to download the PDF.');
 if(Number(r.headers.get('Content-Length')||0)>limit)throw new Error('This PDF is too large to save on this device.');
 const reader=r.body.getReader(),chunks=[];let size=0;
 try{
  while(true){
   const {done,value}=await reader.read();if(done)break;
   size+=value.byteLength;if(size>limit)throw new Error('This PDF is too large to save on this device.');
   chunks.push(value);
   if(size>=1024&&size-value.byteLength<1024){
    const peek=await new Blob(chunks).slice(0,1024).text();
    if(!peek.includes('%PDF-'))throw new Error('This source did not return a downloadable PDF.');
   }
  }
 }catch(e){await reader.cancel().catch(()=>{});throw e}
 const file=new Blob(chunks,{type:'application/pdf'});
 if(!(await file.slice(0,1024).text()).includes('%PDF-'))throw new Error('This source did not return a downloadable PDF.');
 return file;
}

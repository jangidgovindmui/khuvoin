// Local copies only for individually reviewed, already publicly readable notes.
// The Drive file ID remains the stable reader/download/annotation identifier.
const localPublicPdfs=new Map([
 ['1DAFfbbZi80oLXYur8BD2Oi3I84MCvHNb','uniraj-bsc-sem3-physics-optics-unit3.pdf'],
 ['1Sluc4Ru3yIB7wgIz1gYMt7jbB5VQZL_w','uniraj-bsc-sem3-physics-optics-unit1.pdf'],
 ['1IbNmfIb97C34nDULSiPqA7mXliDlpEjI','uniraj-bsc-sem3-physics-optics-unit2.pdf'],
 ['18Ka7OQeC4UE0RPG1xUZTgPmVHzY1XILi','uniraj-bsc-sem3-physics-optics-unit4.pdf'],
 ['1AIaGcL0sRu6dwed6croInmwqFo2tUZtc','uniraj-bsc-sem3-chemistry-unit1.pdf'],
 ['1oUwkthMdmFHplRhxse6V5oKd0GKPHKfL','uniraj-bsc-sem3-chemistry-unit3.pdf'],
 ['1o2S7NSZzMRWb9b0JQEuQJrBRPJWWIQOr','uniraj-bsc-sem3-chemistry-unit4.pdf'],
 ['1Joj3H6Pbc3XgXZZU0UBtxM21j0iR7VCg','uniraj-bsc-sem3-mathematics-unit1.pdf'],
 ['11pykkDL_B4QLmWUn9yXRXS7h6EdwiMWB','uniraj-bsc-sem3-mathematics-unit2.pdf'],
 ['1U67FXq5n1Xwxg4Y6_DGPRUUBOo4XRQsY','uniraj-bsc-sem2-chemistry-unit2-important-en.pdf'],
 ['1i_ArqPt3KNrhEYCFdY5J9WG8ZPatlL9A','uniraj-bsc-sem2-chemistry-unit4-important-en.pdf'],
 ['13PLQcO993etoArrCf3GXtZNNftEnttXm','uniraj-bsc-sem2-mathematics-envelope-notes.pdf'],
]);
const safeId=/^[A-Za-z0-9_-]{10,200}$/;
const safeKey=/^[A-Za-z0-9_-]{1,160}$/;
const freeContentOrigin='https://meduworld-admin.marutytechs.workers.dev';
function freeContentPath(url){
 try{
  const u=new URL(url);
  return u.origin===freeContentOrigin&&!u.username&&!u.password&&!u.search&&!u.hash&&
       /^\/app\/content\/free\/[0-9a-z_-]{1,100}$/i.test(u.pathname);
 }catch{return false}
}
let firebaseAuth;
async function freeContentHeaders(){
 firebaseAuth??=(async()=>{
  const [{default:config},app,sdk]=await Promise.all([
   import('../account/edu-auth-config.js'),
   import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
   import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js')
  ]);
  return sdk.getAuth(app.getApps().length?app.getApp():app.initializeApp(config));
 })().catch(e=>{firebaseAuth=undefined;throw e;});
 const auth=await firebaseAuth;
 await auth.authStateReady();
 const user=auth.currentUser;
 if(!user||!(user.emailVerified||user.providerData.some(p=>p.providerId==='google.com')))
  throw new Error('Sign in to M EDUWORLD to open this PDF.');
 return {Authorization:'Bearer '+await user.getIdToken()};
}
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
 if(freeContentPath(u.href)||/\.pdf$/i.test(u.pathname))return {inline:null,download:u.href};
 return null;
}
const retryableHttp=new Set([408,500,502,503,504]);

function sourceNote(){return 'Try again on a stable connection.';}

class TemporaryPdfError extends Error {}
class PdfResponseError extends Error {}

async function requestPdf(url,signal,limit){
 const note=sourceNote(url);
 const protectedFree=freeContentPath(url);
 const headers=protectedFree?await freeContentHeaders():undefined;
 let r;
 try{
  r=await fetch(url,{signal,mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',headers,
   ...(protectedFree?{redirect:'error',cache:'no-store'}:{})});
 }catch(error){
  if(signal?.aborted||error?.name==='AbortError'||error?.name==='TimeoutError')throw error;
  throw new TemporaryPdfError('Could not connect to the PDF source. '+note);
 }
 if(retryableHttp.has(r.status)){
  void r.body?.cancel().catch(()=>{});
  throw new TemporaryPdfError('The PDF source is temporarily unavailable. '+note);
 }
 if(r.status===401||r.status===403){
  void r.body?.cancel().catch(()=>{});
  throw new Error('The source did not allow downloading this PDF in the app. Check whether this file allows downloads.');
 }
 if(!r.ok||!r.body){
  void r.body?.cancel().catch(()=>{});
  throw new Error('The PDF is not available for download from this source. Check that the file has a valid PDF link.');
 }
 if(Number(r.headers.get('Content-Length')||0)>limit){
  void r.body.cancel().catch(()=>{});
  throw new Error('This PDF is too large to save on this device.');
 }
 const reader=r.body.getReader(),chunks=[];let size=0;
 try{
  while(true){
   let part;
   try{part=await reader.read();}catch(error){
    if(signal?.aborted||error?.name==='AbortError'||error?.name==='TimeoutError')throw error;
    throw new TemporaryPdfError('The PDF transfer was interrupted. '+note);
   }
   const {done,value}=part;if(done)break;
   size+=value.byteLength;if(size>limit)throw new Error('This PDF is too large to save on this device.');
   chunks.push(value);
   if(size>=1024&&size-value.byteLength<1024){
    const peek=await new Blob(chunks).slice(0,1024).text();
    if(!peek.includes('%PDF-'))throw new PdfResponseError('The source returned a web page instead of a PDF. Check that the file has a valid PDF link.');
   }
  }
 }catch(e){await reader.cancel().catch(()=>{});throw e}
 const file=new Blob(chunks,{type:'application/pdf'});
 if(!(await file.slice(0,1024).text()).includes('%PDF-'))throw new PdfResponseError('The source did not return a PDF. Check that the file has a valid PDF link.');
 return file;
}

export async function fetchPdf(url,signal,limit=maxPdfBytes){
 const alternative=new URL(url);
 // Preserve the original URL as the offline/download and annotation identity.
 const localName=alternative.origin==='https://drive.usercontent.google.com'&&alternative.pathname==='/download'&&!alternative.searchParams.has('resourcekey')
  ?localPublicPdfs.get(alternative.searchParams.get('id')):undefined;
 if(localName&&globalThis.location?.origin==='https://maruty-eduworld.in'){
  const fallback=signal&&typeof AbortSignal.any==='function'&&typeof AbortSignal.timeout==='function'
   ?AbortSignal.any([signal,AbortSignal.timeout(5000)]):signal;
  try{return await requestPdf(new URL('/assets/study-pdfs/'+localName,location.origin).href,fallback,limit);}
  catch(error){if(signal?.aborted)throw error;}
 }
 const googleDownload=alternative.origin==='https://drive.usercontent.google.com'&&alternative.pathname==='/download'&&!alternative.searchParams.has('confirm');
 if(googleDownload)alternative.searchParams.set('confirm','t');
 for(let attempt=0;;attempt++){
  try{return await requestPdf(attempt&&googleDownload?alternative.href:url,signal,limit);}
  catch(error){
   if(signal?.aborted||error?.name==='AbortError'||error?.name==='TimeoutError'){
    if(signal?.reason?.name!=='TimeoutError'&&error?.name!=='TimeoutError')throw error;
    throw new Error('The PDF source took too long to respond. '+sourceNote(url));
   }
   if(attempt>=1||!(error instanceof TemporaryPdfError||(googleDownload&&error instanceof PdfResponseError)))throw error;
   await new Promise(resolve=>setTimeout(resolve,350));
   if(signal?.aborted)throw signal.reason||new DOMException('Download cancelled.','AbortError');
  }
 }
}

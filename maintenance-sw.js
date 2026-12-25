const CACHE='m-eduworld-cache-v70-maintenance';
const entries=['/','/index.html','/account.html','/catalogue.html','/downloads.html','/folio-app.html','/gaming-room.html','/materials.html','/math-battle.html','/study-room.html','/subject.html'];
const notices=['/icon-192.png','/maruty-account-mark.png','/construction-barricade.svg','/update-development-poster.jpg','/update-voice-only.mp4','/update.vtt','/construction-recording.mp3','/src/maintenance/ambience.js?v=sequence-1'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(['/index.html',...notices].map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Leave individual offline downloads and browser storage intact.
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('m-eduworld-cache-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 if(e.request.mode==='navigate'&&entries.includes(u.pathname)){
   e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error();return r;}).catch(async()=>await caches.match('/index.html')));
 }else{
   const cached=notices.find(path=>path.split('?')[0]===u.pathname);
   if(cached&&!e.request.headers.has('range')){
     e.respondWith(fetch(e.request).catch(async()=>await caches.match(cached)));
   }
 }
});

const CACHE = 'm-eduworld-cache-v98-feedback-loading';
const SHELL = [
    './', './index.html', './edu-landing.js', './terms.html', './privacy.html', './official-app-icon.png', './official-maruty-mark.png', './launch.jpg', './edu-public-home.css', './assets/whatsapp-chat-green.svg', './edu-home-install.js','./edu-share-app.mjs','./assets/meduworld-install-share-card.jpg', './script.js', './data.js', './manifest.json', './bookshelf.css', './subject.html', './materials.html', './material-reader.js', './material-reader.css', './material-sources.js', './offline-store.js', './edu-materials.js', './downloads.html', './downloads.js', './vendor/pdfjs-5.6.205/pdf.min.js', './vendor/pdfjs-5.6.205/pdf.worker.min.js',
    './account.html', './maruty-account-mark.png', './edu-auth.css', './edu-loading.css','./edu-boot.css','./edu-boot-route.js', './edu-auth.js', './edu-profile.mjs', './edu-account-access.mjs', './edu-release-config.mjs', './edu-auth-config.js', './edu-entry.js', './edu-dashboard-session.js', './study-room.html', './rooms.css', './study.js', './battle.js', './gaming-room.html', './math-battle.html',
    './folio-app.html','./assets/edu-tablet-liquid-rail-v1.webp','./edu-folio.css','./edu-folio-app.mjs','./edu-folio-downloads.mjs','./edu-folio-study-room.mjs','./edu-folio-wellbeing.mjs','./edu-folio-wellbeing.css','./edu-dashboard-exam-panels.mjs','./edu-dashboard-exam-panels.css','./edu-dashboard-pathways.mjs','./edu-dashboard-pathways.css','./edu-folio-data.mjs','./edu-folio-inner.js','./edu-folio-inner.css','./edu-folio-mode.mjs','./catalogue.html','./edu-catalogue.css','./assets/uniraj-gate.webp','./assets/einstein-loc-1947.jpg','./assets/newton-kneller-1689.jpg','./assets/aryabhata-illustration.svg','./assets/curie-1920.jpg','./edu-content.mjs','./edu-uor-programmes.mjs','./edu-uor-programme-data.mjs','./edu-directory.mjs','./edu-home-content.mjs','./edu-browse.mjs','./edu-legacy-art.mjs',
    './edu-usage-settings.mjs','./edu-usage-settings.css','./edu-analytics-client.mjs',
    './edu-app-language.mjs', './edu-classroom-preferences.mjs', './edu-classrooms.mjs', './edu-download-policy.mjs', './edu-download-settings.mjs', './edu-folio-navigation.mjs', './edu-government-exams.mjs', './edu-library-explore.mjs', './edu-library-regions.mjs', './edu-national-directory.mjs', './edu-national-programme-data.mjs', './edu-notification-preferences.mjs', './edu-partner.mjs', './edu-profile-editor.mjs', './edu-published-books.mjs', './edu-rajasthan-directory.mjs', './edu-reading-preferences.mjs', './edu-regional-programme-data.mjs', './edu-school-boards.mjs', './edu-shared-subjects.mjs', './edu-subscriptions.mjs', './edu-theme.js', './reader-annotations.mjs',
    './icon-192.png', './icon-512.png', './My-pic.jpeg', './screenshot-desktop.jpg'
];
const DEPENDENCIES='meduworld-reader-dependencies-v1';
const pdfBase='https://cdn.jsdelivr.net/npm/pdfjs-dist@5.6.205/';
const firebaseBase='https://www.gstatic.com/firebasejs/11.10.0/';
const deps=[firebaseBase+'firebase-app.js',firebaseBase+'firebase-auth.js',firebaseBase+'firebase-firestore.js'];
const versioned=/\/(?:edu-(?:auth|entry|boot-route|dashboard-session|home-install|landing)\.js|edu-materials\.js|edu-(?:loading|boot)\.css|edu-folio(?:-[a-z]+)?\.(?:css|js|mjs)|edu-folio-study-room\.mjs|edu-dashboard-(?:exam-panels|pathways)\.(?:mjs|css)|edu-(?:profile|account-access|release-config|usage-settings|analytics-client|content|uor-programmes|uor-programme-data|directory|home-content|browse|legacy-art)\.mjs|study\.js|battle\.js|script\.js|data\.js|rooms\.css|material-reader\.(?:js|css)|material-sources\.js|manifest\.json)$/;
const shellURLs = new Set(SHELL.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll(SHELL.map(path => new Request(path, {cache: 'reload'})));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith('m-eduworld-cache-') && key !== CACHE)
            .map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    if(deps.includes(url.href)||url.href.startsWith(pdfBase+'standard_fonts/')||url.href.startsWith(pdfBase+'cmaps/')){
        event.respondWith((async()=>{
            const cache=await caches.open(DEPENDENCIES);
            const hit=await cache.match(event.request);if(hit)return hit;
            const response=await fetch(event.request);
            if(response.ok&&response.type!=='opaque')await cache.put(event.request,response.clone()).catch(()=>{});
            return response;
        })());
        return;
    }
    if (event.request.mode === 'navigate' || versioned.test(url.pathname)) url.search = '';
    if (!shellURLs.has(url.href)) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        if(event.request.mode==='navigate' ||versioned.test(url.pathname)){
            try{const fresh=await fetch(event.request,{cache:'no-cache'});if(fresh.ok)return fresh;}catch{}
        }
        return await cache.match(url.href) || fetch(event.request);
    })());
});

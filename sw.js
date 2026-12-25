const CACHE = 'm-eduworld-cache-v102-site-layout';
const SHELL = [
    './',
    './My-pic.jpeg',
    './account.html',
    './catalogue.html',
    './downloads.html',
    './folio-app.html',
    './gaming-room.html',
    './icon-192.png',
    './icon-512.png',
    './index.html',
    './manifest.json',
    './maruty-account-mark.png',
    './materials.html',
    './math-battle.html',
    './privacy.html',
    './screenshot-desktop.jpg',
    './study-room.html',
    './subject.html',
    './terms.html',
    './assets/aryabhata-illustration.svg',
    './assets/curie-1920.jpg',
    './assets/edu-tablet-liquid-rail-v1.webp',
    './assets/einstein-loc-1947.jpg',
    './assets/meduworld-install-share-card.jpg',
    './assets/newton-kneller-1689.jpg',
    './assets/uniraj-gate.webp',
    './assets/whatsapp-chat-green.svg',
    './assets/home/launch.jpg',
    './assets/home/dashboard/answer-keys.webp',
    './assets/home/dashboard/careers.webp',
    './assets/home/dashboard/digital-wellbeing.svg',
    './assets/home/dashboard/exam-forms.webp',
    './assets/home/dashboard/exams.jpg',
    './assets/home/dashboard/gaming-room.webp',
    './assets/home/dashboard/notice-board.svg',
    './assets/home/dashboard/overview.jpg',
    './assets/home/dashboard/performance.jpg',
    './assets/home/dashboard/results.webp',
    './assets/home/dashboard/study-path.webp',
    './assets/home/dashboard/study-tracker.webp',
    './assets/home/library/books.webp',
    './assets/home/library/competitive-exams.webp',
    './assets/home/library/entrance-exams.webp',
    './assets/home/library/exams-books.jpg',
    './assets/home/library/overview.jpg',
    './assets/home/library/school-boards.webp',
    './assets/home/library/universities.webp',
    './src/account/edu-account-access.mjs',
    './src/account/edu-analytics-client.mjs',
    './src/account/edu-auth-config.js',
    './src/account/edu-auth.css',
    './src/account/edu-auth.js',
    './src/account/edu-notification-preferences.mjs',
    './src/account/edu-profile-editor.mjs',
    './src/account/edu-profile.mjs',
    './src/account/edu-usage-settings.css',
    './src/account/edu-usage-settings.mjs',
    './src/app/edu-app-language.mjs',
    './src/app/edu-classroom-preferences.mjs',
    './src/app/edu-classrooms.mjs',
    './src/app/edu-folio-app.mjs',
    './src/app/edu-folio-data.mjs',
    './src/app/edu-folio-mode.mjs',
    './src/app/edu-folio-navigation.mjs',
    './src/app/edu-folio.css',
    './src/app/edu-partner.mjs',
    './src/app/edu-shared-subjects.mjs',
    './src/app/edu-subscriptions.mjs',
    './src/dashboard/edu-dashboard-exam-panels.css',
    './src/dashboard/edu-dashboard-exam-panels.mjs',
    './src/dashboard/edu-dashboard-pathways.css',
    './src/dashboard/edu-dashboard-pathways.mjs',
    './src/dashboard/edu-folio-wellbeing.css',
    './src/dashboard/edu-folio-wellbeing.mjs',
    './src/home/edu-landing.js',
    './src/home/layout.css',
    './src/home/listing.css',
    './src/home/previews.css',
    './src/home/previews.js',
    './src/legacy/bookshelf.css',
    './src/legacy/data.js',
    './src/legacy/edu-folio-inner.css',
    './src/legacy/edu-folio-inner.js',
    './src/legacy/edu-legacy-art.mjs',
    './src/legacy/script.js',
    './src/library/edu-browse.mjs',
    './src/library/edu-catalogue.css',
    './src/library/edu-content.mjs',
    './src/library/edu-directory.mjs',
    './src/library/edu-government-exams.mjs',
    './src/library/edu-library-explore.mjs',
    './src/library/edu-library-regions.mjs',
    './src/library/edu-national-directory.mjs',
    './src/library/edu-national-programme-data.mjs',
    './src/library/edu-published-books.mjs',
    './src/library/edu-rajasthan-directory.mjs',
    './src/library/edu-regional-programme-data.mjs',
    './src/library/edu-school-boards.mjs',
    './src/library/edu-uor-programme-data.mjs',
    './src/library/edu-uor-programmes.mjs',
    './src/reader/downloads.js',
    './src/reader/edu-download-policy.mjs',
    './src/reader/edu-download-settings.mjs',
    './src/reader/edu-folio-downloads.mjs',
    './src/reader/edu-materials.js',
    './src/reader/edu-reading-preferences.mjs',
    './src/reader/material-reader.css',
    './src/reader/material-reader.js',
    './src/reader/material-sources.js',
    './src/reader/offline-store.js',
    './src/reader/reader-annotations.mjs',
    './src/shared/edu-boot-route.js',
    './src/shared/edu-boot.css',
    './src/shared/edu-entry.js',
    './src/shared/edu-loading.css',
    './src/shared/edu-release-config.mjs',
    './src/shared/edu-share-app.mjs',
    './src/shared/edu-theme.js',
    './src/study/battle.js',
    './src/study/edu-folio-study-room.mjs',
    './src/study/rooms.css',
    './src/study/study.js',
    './vendor/pdfjs-5.6.205/pdf.min.js',
    './vendor/pdfjs-5.6.205/pdf.worker.min.js',
];
const DEPENDENCIES='meduworld-reader-dependencies-v1';
const pdfBase='https://cdn.jsdelivr.net/npm/pdfjs-dist@5.6.205/';
const firebaseBase='https://www.gstatic.com/firebasejs/11.10.0/';
const deps=[firebaseBase+'firebase-app.js',firebaseBase+'firebase-auth.js',firebaseBase+'firebase-firestore.js'];
// Only entries in shellURLs can be served from this cache.
const versioned = /\.(?:css|m?js)$|\/manifest\.json$/;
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
    // A deep link uses the same cached document as its base URL.
    // The browser keeps the fragment and query for client-side routing.
    const networkFirst = event.request.mode === 'navigate' || versioned.test(url.pathname);
    url.hash = '';
    if (networkFirst) url.search = '';
    if (!shellURLs.has(url.href)) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        if (networkFirst){
            try{const fresh=await fetch(event.request,{cache:'no-cache'});if(fresh.ok)return fresh;}catch{}
        }
        return await cache.match(url.href) || fetch(event.request);
    })());
});

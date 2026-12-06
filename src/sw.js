// Service worker: deixa o Wormlands funcionar offline e ser instalável (PWA)
const C='wormlands-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png',
 './fonts/fonts.css','./fonts/black-ops-one-latin-400-normal.woff2','./fonts/black-ops-one-latin-ext-400-normal.woff2',
 './fonts/rajdhani-latin-500-normal.woff2','./fonts/rajdhani-latin-600-normal.woff2','./fonts/rajdhani-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
 // rede primeiro (pega atualização), cai pro cache se estiver offline
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});

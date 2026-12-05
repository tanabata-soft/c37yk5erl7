importScripts('version.js');
const CACHE='books-trial-catalog-v'+self.APP_VERSION.split('.').pop();
const SHELL=['./','index.html','styles.css','app.js','version.js','manifest.webmanifest','catalog.json','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const url=new URL(e.request.url);if(url.origin!==location.origin)return;
 if(url.pathname.endsWith('catalog.json')){ // network-first so 更新 reflects new catalog, cache fallback offline
   e.respondWith(fetch(e.request).then(r=>{const cl=r.clone();caches.open(CACHE).then(c=>c.put('catalog.json',cl));return r}).catch(()=>caches.match('catalog.json')));return;}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cl))}return r})))});

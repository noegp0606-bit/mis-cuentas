// Con conexión sirve siempre la última versión; sin conexión, la copia guardada.
const C='mis-cuentas';
const F=['./','index.html','local.js','fonts.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','f0.woff2','f1.woff2','f2.woff2','f3.woff2','f4.woff2','f5.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});

const C='midia-10',F=['./','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('midia-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Primero la red, para recibir mejoras; sin internet, la copia guardada.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
 if(e.request.url.includes('version.txt'))return;
 e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'?caches.match('./'):Response.error())))});
// Avisos: la señal llega vacía; el texto se busca aquí, en este teléfono.
function pendientes(){return new Promise(ok=>{const q=indexedDB.open('floreciendo',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>ok([]);q.onsuccess=()=>{const t=q.result.transaction('kv','readwrite'),s=t.objectStore('kv'),g=s.get('avisos');let r=[];
 g.onsuccess=()=>{const ya=Date.now(),l=g.result||[];r=l.filter(x=>!x.v&&x.a<=ya+3e4&&x.a>ya-12e5);r.forEach(x=>x.v=1);s.put(l,'avisos')};t.oncomplete=()=>{q.result.close();ok(r)};t.onerror=t.onabort=()=>ok([])}})}
self.addEventListener('push',e=>e.waitUntil(pendientes().catch(()=>[]).then(l=>{const x=[...new Set(l.map(i=>i.x||'Tienes un recordatorio'))];return self.registration.showNotification('Floreciendo',{body:x.join('\n')||'Tienes un recordatorio',icon:'icon-180.png',tag:'aviso-'+Date.now()})})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(c=>c[0]?c[0].focus():self.clients.openWindow('./')))});

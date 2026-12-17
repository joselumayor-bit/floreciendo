const C='midia-13',F=['./','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('midia-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Primero la red, para recibir mejoras; sin internet, o si tarda más de 3 segundos, la copia guardada.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
 if(e.request.url.includes('version.txt'))return;
 const copia=async()=>await caches.match(e.request)||(e.request.mode==='navigate'?await caches.match('./'):undefined);
 const red=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const k=r.clone();await caches.open(C).then(c=>c.put(e.request,k)).catch(()=>{})}return r});
 const lenta=new Promise(ok=>setTimeout(ok,3000)).then(copia).then(r=>r||red);
 e.waitUntil(red.catch(()=>{}));
 e.respondWith(Promise.race([red,lenta]).catch(async()=>await copia()||Response.error()))});
// Avisos: la señal llega vacía; el texto se busca aquí, en este teléfono.
function pendientes(){return new Promise(ok=>{const q=indexedDB.open('floreciendo',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>ok([]);q.onsuccess=()=>{const t=q.result.transaction('kv','readwrite'),s=t.objectStore('kv'),g=s.get('avisos');let r=[];
 g.onsuccess=()=>{const ya=Date.now(),l=g.result||[];r=l.filter(x=>!x.v&&x.a<=ya+3e4&&x.a>ya-12e5);r.forEach(x=>x.v=1);s.put(l,'avisos')};t.oncomplete=()=>{q.result.close();ok(r)};t.onerror=t.onabort=()=>ok([])}})}
// Un aviso lleva su nombre como título; si coinciden varios, se listan sus nombres.
function textoAviso(l){const g='Tienes un recordatorio';if(!l.length)return['Floreciendo',g];if(l.length===1)return l[0].t?[l[0].t,l[0].x]:['Floreciendo',l[0].x||g];
 return['Tienes '+l.length+' recordatorios',[...new Set(l.map(i=>i.t||i.x||'Recordatorio personal'))].join('\n')]}
self.addEventListener('push',e=>e.waitUntil(pendientes().catch(()=>[]).then(l=>{const m=textoAviso(l);return self.registration.showNotification(m[0],{body:m[1],icon:'icon-180.png',tag:'aviso-'+Date.now()})})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(c=>c[0]?c[0].focus():self.clients.openWindow('./')))});

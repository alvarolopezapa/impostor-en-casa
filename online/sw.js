/* Guarda el juego en el móvil para que abra sin cobertura. Con red se usa siempre la última
   versión publicada. La base de datos de la partida no pasa por aquí. */
const C='impostor-1',BASE=['./','manifest.webmanifest','icono-192.png'];
const FUERA=['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('impostor-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const guarda=async(k,r)=>{if(r.ok||r.type==='opaque'){const c=await caches.open(C);await c.put(k,r)}};
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(q.mode==='navigate'){   // red primero; si tarda más de 4 s o no hay, la copia guardada
    const red=fetch(q,{cache:'no-cache'}).then(r=>{e.waitUntil(guarda('./',r.clone()));return r});
    e.waitUntil(red.catch(()=>{}));
    const copia=()=>caches.match('./');
    e.respondWith(Promise.race([red,new Promise((_,no)=>setTimeout(no,4000))]).catch(async()=>await copia()||red));
  }else if(u.origin===location.origin||FUERA.includes(u.hostname)){
    e.respondWith(caches.match(q).then(m=>m||fetch(q).then(r=>{e.waitUntil(guarda(q,r.clone()));return r})));
  }
});

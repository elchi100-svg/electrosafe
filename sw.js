// פתיחה בלי קליטה: מוצג העותק השמור, והעדכון יורד ברקע לפתיחה הבאה.
const C='electrosafe-v1';
const FILES=['./','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('electrosafe-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;
  if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  const key=q.mode==='navigate'?'./':q;
  const net=fetch(q,{cache:'no-cache'}).then(async r=>{if(r.ok&&!r.redirected){const c=await caches.open(C);const o=q.mode==='navigate'?await c.match(key):null;await c.put(key,r.clone());
    if(o){const sig=x=>(x.headers.get('etag')||'')+'|'+(x.headers.get('last-modified')||'')+'|'+(x.headers.get('content-length')||'');if(sig(o)!==sig(r)&&sig(r)!=='||'){r.__upd=true}}}return r});
  const note=net.then(async r=>{if(r&&r.__upd){await new Promise(z=>setTimeout(z,1500));const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});cl.forEach(w=>w.postMessage({type:'new-version'}))}}).catch(()=>{});
  e.waitUntil(note);
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(C).then(c=>c.match(key)).then(h=>h||net));
});

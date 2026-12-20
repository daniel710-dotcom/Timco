/* Offline-Modus der Arbeitszeit-App */
const CACHE='arbeitszeit-v2';
const CORE=['./','index.html','app-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const LIB=/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)\//;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(/github\.com$|githubusercontent\.com$/.test(u.hostname))return; // Sync nie aus dem Cache
 if(LIB.test(r.url)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));return}
 if(u.origin!==location.origin)return;
 // Netzwerk zuerst (für Updates), nach 4 s oder offline aus dem Cache
 e.respondWith(new Promise(resolve=>{let done=false;
  const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):null));
  const t=setTimeout(()=>fromCache().then(m=>{if(m&&!done){done=true;resolve(m)}}),4000);
  fetch(r).then(res=>{clearTimeout(t);if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}if(!done){done=true;resolve(res)}})
   .catch(()=>{clearTimeout(t);fromCache().then(m=>{if(!done){done=true;resolve(m||Response.error())}})})}))});

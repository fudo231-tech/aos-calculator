const CACHE='aos-public-v2';
const shell=['./index.html','./manifest.json','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(shell.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('aos-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  const refresh=fetch(req).then(async response=>{if(response.ok){const cache=await caches.open(CACHE);await cache.put('./index.html',response.clone());}return response;}).catch(()=>null);
  event.waitUntil(refresh.then(()=>{}));
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match('./index.html'))||(await refresh)||Response.error()));
 }else{
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(req))||fetch(req)));
 }
});
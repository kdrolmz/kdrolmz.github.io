const version='ko-v500-shell-private-2';
const assets=["./", "./index.html", "./manifest.json", "./olmez-transfer-icon-512.png", "./app-icon-512.png", "./apple-touch-icon.png", "./icon-192.png", "./olmez-transfer-icon-192.png", "./olmez-transfer-touch-icon.png", "./react.production.min.js", "./react-dom.production.min.js", "./firebase-app-compat.js", "./firebase-firestore-compat.js", "./firebase-auth-compat.js"];
self.addEventListener('install',evt=>evt.waitUntil((async()=>{
 const c=await caches.open(version);
 await c.addAll(assets);await self.skipWaiting();
})()));
self.addEventListener('activate',evt=>evt.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('ko-v500-shell-')&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',evt=>{
 const req=evt.request, url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin)return;
 const root=new URL(self.registration.scope).pathname;
 if(!url.pathname.startsWith(root))return;
 const path='./'+url.pathname.slice(root.length);
 if(!assets.includes(path))return;
 evt.respondWith((async()=>{
   const c=await caches.open(version);
   if(req.mode==='navigate'){
     try{
       const live=await fetch(req,{cache:'no-store'});
       if(live.ok && (live.headers.get('Content-Type')||'').includes('text/html')){
         await c.put('./index.html',live.clone());return live;
       }
     } catch(e){}
     return (await c.match('./index.html'))||Response.error();
   }
   return (await c.match(path))||fetch(req);
 })());
});

const bucket='jjaekkak-demo-22-1';
const base=self.registration.scope;
const resources=['index.html','game.webmanifest','haru192.png','haru512.png'].map(file=>new URL(file,base).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(bucket);
 await c.addAll(resources.map(url=>new Request(url,{cache:'reload',credentials:'omit'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('jjaekkak-demo-')&&name!==bucket)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);u.search='';u.hash='';
 const key=u.href===base?resources[0]:u.href;
 if(!resources.includes(key))return;
 e.respondWith((async()=>{
  const c=await caches.open(bucket);
  try{
   const response=await fetch(req);
   if(response.ok&&!response.redirected&&response.type==='basic'&&(!key.endsWith('.html')||response.headers.get('Content-Type')?.includes('text/html')))await c.put(key,response.clone()).catch(()=>{});
   return response;
  }catch(err){return await c.match(key)||Response.error()}
 })());
});

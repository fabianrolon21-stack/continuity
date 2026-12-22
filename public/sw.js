// Standalone opt-in. Only a generated, credential-free boot document and
// immutable application scripts/styles. Never cache API, auth, or navigation responses.
const CACHE='bison-shell-2026-12-v3'
const staticPath=p=>/^\/assets\/[\w.-]+-[\w-]{6,}\.(css|m?js|woff2)$/.test(p)
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('message',event=>{
 const list=event.data?.files
 if(!Array.isArray(list)||list.length>12||!list.every(staticPath))return
 const entry=list.find(p=>/^\/assets\/index-.*\.js$/.test(p))
 if(!entry)return
 event.waitUntil((async()=>{
  try{
   const c=await caches.open(CACHE)
   const css=list.filter(p=>p.endsWith('.css')).map(p=>'<link rel="stylesheet" href="'+p+'">').join('')
   await c.addAll([...list,'/bison.svg','/manifest.json'])
   const html='<!doctype html><html lang="en"><meta charset="utf-8"><title>Continuity</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+css+'<body><div id="root"></div><script type="module" src="'+entry+'"></script></body></html>'
   await c.put('/__bison_shell',new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}))
   event.ports[0]?.postMessage('Offline shell ready.')
  }catch{event.ports[0]?.postMessage('Shell unavailable. Keep this tab open.')}
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==self.location.origin||u.searchParams.has('access_token')||req.headers.has('Authorization'))return
 if(req.mode==='navigate'&&/^\/(bison|bison-studio|lab|for-you|reflect|settings|vault|forge|twin|commons)?\/?$/.test(u.pathname)){
  event.respondWith(fetch(req).catch(async()=>await caches.match('/__bison_shell',{cacheName:CACHE})||Response.error()))
 }else if(!u.search&&(staticPath(u.pathname)||['/manifest.json','/bison.svg'].includes(u.pathname))){
  event.respondWith(caches.match(req,{cacheName:CACHE}).then(r=>r||fetch(req)))
 }
})

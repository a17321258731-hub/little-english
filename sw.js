importScripts('./assets.js?v=8.0.1')
files.push('assets.js')
const name='english-shell-'+version
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(name)
  await cache.addAll(files.map(file=>new Request(file,{cache:'reload'})))
  if(!(await (await cache.match('assets.js')).text()).includes(version))throw Error('Version mismatch')
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('english-shell-')&&k!==name)await caches.delete(k)
  await clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
  const file=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
  if(files.includes(file))event.respondWith(caches.open(name).then(async c=>(await c.match(file))||fetch(event.request)))
})
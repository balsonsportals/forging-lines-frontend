// The cache namespace belongs only to this GitHub Pages project.
const ROOT = self.registration.scope
const PREFIX = 'balsons-forging-lines-'
const VERSION = '4a3b47e82caa345dd443'
const STORE = PREFIX + VERSION
const assets = ['manifest.webmanifest','icons/balsons-180.png','icons/balsons-192.png','icons/balsons-512.png','icons/maskable-512.png'].map(path=>new URL(path,ROOT).href)
const indexURL = new URL('index.html',ROOT).href

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(STORE)
  try{
    // Revalidate the download already in Chrome's HTTP cache.
    let page=await fetch(ROOT,{cache:'no-cache'})
    if(!page.ok || !page.headers.get('content-type')?.includes('text/html'))throw Error('Portal unavailable')
    const bytes=await page.arrayBuffer()
    if(bytes.byteLength!==22352649)throw Error('Portal version mismatch')
    await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
    await cache.put(ROOT,new Response(bytes,{headers:{'Content-Type':'text/html; charset=utf-8'}}))
    await self.skipWaiting()
  }catch(error){
    await caches.delete(STORE)
    throw error
  }
})()))

self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim()
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==STORE)await caches.delete(key)
})()))

self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const url=new URL(request.url)
  url.hash='';url.search=''
  const page=request.mode==='navigate'&&(url.href===ROOT||url.href===indexURL)
  if(!page&&!assets.includes(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(STORE)
    const key=page?ROOT:url.href
    const saved=await cache.match(key)
    if(saved)return saved
    const response=await fetch(request)
    if(response.ok)await cache.put(key,response.clone()).catch(()=>{})
    return response
  })())
})

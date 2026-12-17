const CACHE = 'louvor-v2'
self.addEventListener('install', e => { self.skipWaiting() })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())) })
self.addEventListener('fetch', e => {
  const url = e.request.url
  const isAudio = url.includes('/louvor-audio/')
  const isAsset = url.includes('/assets/') || url.endsWith('.js') || url.endsWith('.css') || url.endsWith('.png') || url.endsWith('.jpg')
  if (isAudio || isAsset) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(e.request)
      if (hit) return hit
      const res = await fetch(e.request)
      if (res.ok) c.put(e.request, res.clone())
      return res
    }))
    return
  }
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put('index', cp)); return r }).catch(() => caches.open(CACHE).then(c => c.match('index'))))
  }
})

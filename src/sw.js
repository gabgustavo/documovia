// Custom service worker for Documovia.
// The build injects the precache manifest at `self.__WB_MANIFEST`.
const CACHE = 'documovia-shell-v1'

self.addEventListener('install', (event) => {
  // The build strips the `.html` extension from precache entries (clean URLs),
  // so the offline page is emitted as `offline` and would 404. Add it back
  // explicitly with its real URL.
  const urls = (self.__WB_MANIFEST || [])
    .map((entry) => entry.url)
    .filter((url) => url !== 'offline')
  urls.push('/offline.html')
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      // Precache each asset independently so a single failure does not
      // abort the whole install (which would leave the SW unregistered).
      const results = await Promise.allSettled(
        urls.map((url) => cache.add(url)),
      )
      const failed = results.filter((r) => r.status === 'rejected')
      if (failed.length > 0) {
        console.warn(
          `[sw] precache: ${failed.length}/${urls.length} assets failed`,
          urls.filter((_, i) => results[i].status === 'rejected'),
          failed.map((r) => r.reason),
        )
      }
      await self.skipWaiting()
    }),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return

  // Network-first for navigations, falling back to the cached offline shell.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/offline.html')),
    )
    return
  }

  // Cache-first for static assets.
  event.respondWith(
    caches
      .match(event.request)
      .then((cached) => cached || fetch(event.request)),
  )
})

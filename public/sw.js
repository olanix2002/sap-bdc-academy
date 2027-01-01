/**
 * Offline service worker for the production build.
 * Caches the app shell and assets so a reopened tab works without a network.
 */
// Bump VERSION on every content change: activate deletes all other caches,
// and rebuilt asset filenames (hashed) are precached fresh from index.html.
const VERSION = 'v4'
const SHELL = ['/', '/index.html', '/sw.js']

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION)
      await Promise.allSettled(SHELL.map((url) => cache.add(url)))
      // Precache the built JS/CSS bundles referenced by index.html so the first
      // offline reopen works even if the browser did not cache them on load.
      const html = await cache.match('/index.html').then((r) => (r ? r.text() : ''))
      const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
      await Promise.allSettled(assets.map((url) => cache.add(url)))
      await self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  event.respondWith(
    caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone()
          caches.open(VERSION).then((cache) => cache.put(req, copy)).catch(() => undefined)
        }
        return res
      }).catch(() => cached || caches.match('/index.html'))
      return cached || network
    })
  )
})

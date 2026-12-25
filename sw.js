// Service worker. The build fills in VERSION and FILES (see vite.config.ts) and writes it to dist/sw.js.
// Every file is stored on the phone when the app is first opened, so afterwards nothing needs a connection.
const VERSION = '4173588bf8c4'
const FILES = ["./apple-touch-icon.png","./assets/atkinson-hyperlegible-mono-latin-500-normal-CfDLaOZW.woff2","./assets/atkinson-hyperlegible-mono-latin-700-normal-BhOtGXDr.woff2","./assets/atkinson-hyperlegible-mono-latin-ext-500-normal-DE1cvYE7.woff2","./assets/atkinson-hyperlegible-mono-latin-ext-700-normal-Cb4hxZGu.woff2","./assets/atkinson-hyperlegible-next-latin-ext-wght-normal-C6vrW8VD.woff2","./assets/atkinson-hyperlegible-next-latin-wght-normal-BcXVPD7q.woff2","./assets/index-BV-GL-Il.css","./assets/index-CXs_dquN.js","./engine/STOCKFISH-LICENSE.txt","./engine/stockfish-19-lite-single.js","./engine/stockfish-19-lite-single.wasm","./icon-192.png","./icon-512.png","./icon.svg","./","./manifest.webmanifest","./voice/voice.bin","./voice/voice.json"]
const CACHE = 'knightfall-' + VERSION

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))))
})
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('knightfall-') && k !== CACHE) await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  // The whole app is one page, so opening any address in it shows that page.
  const want = e.request.mode === 'navigate' && !/\.txt$/.test(new URL(e.request.url).pathname) ? './' : e.request
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(want, { ignoreSearch: true })) ?? (await caches.match(e.request, { cacheName: 'ear-1' })) ?? fetch(e.request)))
})
// A new version waits until the player says so, so it never replaces the app in the middle of a game.
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting() })

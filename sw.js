// Service worker. The build fills in VERSION and FILES (see vite.config.ts) and writes it to dist/sw.js.
// Every file is stored on the phone when the app is first opened, so afterwards nothing needs a connection.
const VERSION = '59993aa4bc4b'
const FILES = ["./SOUNDS-LICENSE.txt","./apple-touch-icon.png","./assets/gabarito-latin-ext-wght-normal-C-_vgDbo.woff2","./assets/gabarito-latin-wght-normal-ZpvQqcqY.woff2","./assets/index-B6ZOaXwU.js","./assets/index-DpoyYhBO.css","./assets/vazirmatn-arabic-wght-normal-DNu_iU-z.woff2","./assets/vazirmatn-latin-wght-normal-D4RNTda3.woff2","./engine/STOCKFISH-LICENSE.txt","./engine/stockfish-19-lite-single.js","./engine/stockfish-19-lite-single.wasm","./icon-192.png","./icon-512.png","./icon.svg","./","./manifest.webmanifest"]
const CACHE = 'knightfall-' + VERSION
// Each recorded voice has its own store, named after its content, so it is downloaded again only when it changed. The page gets it first, see src/core/voiceFile.ts.
const VOICES = [['voice-8c562528c8', 'voice', /^voice-(?!fa-)/], ['voice-fa-155ac73439', 'fa', /^voice-fa-/]]
const fresh = (f) => new Request(f, { cache: 'reload' })
// Before an update takes over, the voice this phone already uses is brought up to date. A voice it never had is not downloaded.
async function voice() {
  for (const [store, f, mine] of VOICES) {
    const files = [`./voice/${f}.json`, `./voice/${f}.bin`], has = async (k) => { const c = await caches.open(k); return !!(await c.match(files[1])) && !!(await c.match(files[0])) }
    const olds = (await caches.keys()).filter((k) => mine.test(k))
    if (olds.includes(store) && (await has(store))) continue
    for (const k of olds) if (await has(k)) { await (await caches.open(store)).addAll(files.map(fresh)); break }
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil(voice().then(() => caches.open(CACHE)).then((c) => c.addAll(FILES.map(fresh))))
})
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (/^(knightfall|voice)-/.test(k) && k !== CACHE && !VOICES.some(([v]) => v === k)) await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  // The whole app is one page, so opening any address in it shows that page.
  const want = e.request.mode === 'navigate' && !/\.txt$/.test(new URL(e.request.url).pathname) ? './' : e.request
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(want, { ignoreSearch: true })) ?? (await caches.match(e.request, { cacheName: VOICES[0][0] })) ?? (await caches.match(e.request, { cacheName: VOICES[1][0] })) ?? (await caches.match(e.request, { cacheName: 'ear-1' })) ?? fetch(e.request)))
})
// A new version waits until the player says so, so it never replaces the app in the middle of a game.
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting() })

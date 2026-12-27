// Service worker. The build fills in VERSION and FILES (see vite.config.ts) and writes it to dist/sw.js.
// Every file is stored on the phone when the app is first opened, so afterwards nothing needs a connection.
const VERSION = 'a13adf633497'
const FILES = ["./apple-touch-icon.png","./assets/gabarito-latin-ext-wght-normal-C-_vgDbo.woff2","./assets/gabarito-latin-wght-normal-ZpvQqcqY.woff2","./assets/index-CULlGk3y.css","./assets/index-DwQODykt.js","./assets/vazirmatn-arabic-wght-normal-DNu_iU-z.woff2","./assets/vazirmatn-latin-wght-normal-D4RNTda3.woff2","./engine/STOCKFISH-LICENSE.txt","./engine/stockfish-19-lite-single.js","./engine/stockfish-19-lite-single.wasm","./icon-192.png","./icon-512.png","./icon.svg","./","./manifest.webmanifest"]
const CACHE = 'knightfall-' + VERSION
// The recorded voice has its own store, named after its content, so it is downloaded again only when it changed. See src/core/voiceFile.ts.
const VOICE = 'voice-8c562528c8'
const fresh = (f) => new Request(f, { cache: 'reload' })
async function voice() {
  const c = await caches.open(VOICE)
  if (!(await c.match('./voice/voice.bin')) || !(await c.match('./voice/voice.json'))) await c.addAll(['./voice/voice.json', './voice/voice.bin'].map(fresh))
}

self.addEventListener('install', (e) => {
  e.waitUntil(voice().then(() => caches.open(CACHE)).then((c) => c.addAll(FILES.map(fresh))))
})
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (/^(knightfall|voice)-/.test(k) && k !== CACHE && k !== VOICE) await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  // The whole app is one page, so opening any address in it shows that page.
  const want = e.request.mode === 'navigate' && !/\.txt$/.test(new URL(e.request.url).pathname) ? './' : e.request
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(want, { ignoreSearch: true })) ?? (await caches.match(e.request, { cacheName: VOICE })) ?? (await caches.match(e.request, { cacheName: 'ear-1' })) ?? fetch(e.request)))
})
// A new version waits until the player says so, so it never replaces the app in the middle of a game.
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting() })

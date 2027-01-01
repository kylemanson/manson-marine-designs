// Keeps a copy of Seacrafter on the device so it opens with no signal.
// The page: the newest version is used if it arrives within WAIT ms, otherwise the kept copy opens and the new one is kept for next time.
// The other files seldom change, so the kept copy is used at once and renewed behind it. If the page ever needs a new three.min.js
// at the same time, raise the number in CACHE, or give the file a new name here and in the page.
const CACHE = 'seacrafter-offline-1', WAIT = 4000;
const PAGE = './';
const FILES = [PAGE, 'three.min.js', 'offline.js', 'manifest.webmanifest', 'pixelify-sans.woff2', 'rye.woff2', 'icon-192.png', 'icon-512.png'];
const url = f => new URL(f, self.registration.scope).href;

// Fetches the whole file before keeping it, so a dropped connection never leaves half a game behind.
async function refresh(key) {
  const r = await fetch(key, { cache: 'no-cache', signal: AbortSignal.timeout(120000) });
  // a redirect or an error is not the game (an airport or in-flight wifi sign-in page, for one)
  if (!r.ok || r.redirected) throw new Error('not the game: ' + r.status);
  const body = await r.arrayBuffer();
  const type = r.headers.get('Content-Type') || '';
  if (key === url(PAGE) ? !new TextDecoder().decode(body).includes('<title>Seacrafter') : type.includes('text/html')) throw new Error('not the game');
  const make = () => new Response(body.slice(0), { headers: { 'Content-Type': type } });
  await (await caches.open(CACHE)).put(key, make());
  return make();
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(Promise.all(FILES.map(f => refresh(url(f)))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('seacrafter-offline-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  let key = u.origin + u.pathname;
  if (key === url('index.html')) key = url(PAGE);
  if (!FILES.some(f => url(f) === key)) return; // photos and the rest of the site go straight through
  const fresh = refresh(key);
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const kept = await (await caches.open(CACHE)).match(key);
    if (!kept) return fresh.catch(() => fetch(e.request));
    if (key !== url(PAGE)) return kept;
    return Promise.race([fresh, new Promise(r => setTimeout(r, WAIT, kept))]).catch(() => kept);
  })());
});

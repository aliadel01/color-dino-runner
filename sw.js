// Service worker: caches the app shell on install and all game assets in the
// background, so Desert Run can be installed and opened offline.
// Bump CACHE when deploying changes to the shell or to existing asset files.
const CACHE = 'desert-run-v1';
const SHELL = [
  './',
  'index.html',
  'manifest.json',
  'css/style.css',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'js/analytics.js',
  'js/config.js',
  'js/assets.js',
  'js/audio.js',
  'js/dodge.js',
  'js/collect.js',
  'js/achievements.js',
  'js/storm.js',
  'js/volcano.js',
  'js/ostrich.js',
  'js/effects.js',
  'js/stomp.js',
  'js/birdkill.js',
  'js/personality.js',
  'js/tutorial.js',
  'js/world.js',
  'js/market.js',
  'js/escape.js',
  'js/collapse.js',
  'js/reward.js',
  'js/vendor.js',
  'js/crowd.js',
  'js/stampede.js',
  'js/missions.js',
  'js/continue.js',
  'js/game.js',
  'js/render.js',
  'js/main.js',
  'js/pwa.js',
];
// Game sprites, faces and sound. Medals are cached on demand when Awards is opened.
const ASSETS = [
  'assets/run1.png',
  'assets/run2.png',
  'assets/jump.png',
  'assets/duck.png',
  'assets/dead.png',
  'assets/bird0.png',
  'assets/bird1.png',
  'assets/bird_hit.png',
  'assets/bird_wing.png',
  'assets/feather.png',
  'assets/barrel.png',
  'assets/tall.png',
  'assets/cluster.png',
  'assets/sun.png',
  'assets/cloud1.png',
  'assets/cloud2.png',
  'assets/moon.png',
  'assets/ncloud1.png',
  'assets/ncloud2.png',
  'assets/market/far.png',
  'assets/market/near.png',
  'assets/market/ground.png',
  'assets/market/gate.png',
  'assets/market/jar_s.png',
  'assets/market/jar_m.png',
  'assets/market/jar_l.png',
  'assets/market/cracked_s.png',
  'assets/market/cracked_m.png',
  'assets/market/cracked_l.png',
  'assets/market/awning.png',
  'assets/market/chicken.png',
  'assets/market/vendor.png',
  'assets/market/boulder.png',
  'assets/market/cracked_jars.png',
  'assets/market/jar_shards.png',
  'assets/market/people.png',
  'assets/market/fruit.png',
  'assets/market/cage.png',
  'assets/market/cart.png',
  'assets/market/horse_cart.png',
  'assets/market/ground_cracks.png',
  'assets/market/ground_hole.png',
  'assets/market/debris.png',
  'assets/market/clothesline.png',
  'assets/desert/dino_a_run.png',
  'assets/desert/dino_a_roar.png',
  'assets/desert/dino_a_lunge.png',
  'assets/desert/dino_b_run.png',
  'assets/desert/dino_b_crouch.png',
  'assets/desert/dino_b_pounce.png',
  'assets/desert/worm_lunge.png',
  'assets/desert/worm_burst.png',
  'assets/desert/sand_mound.png',
  'assets/desert/scorpion_scuttle.png',
  'assets/desert/scorpion_low.png',
  'assets/desert/scorpion_high.png',
  'assets/far.png',
  'assets/near.png',
  'assets/volcano.png',
  'assets/volcano_hot.png',
  'assets/rock.png',
  'assets/ostrich.png',
  'assets/chili.png',
  'assets/fire.png',
  'assets/smoke.png',
  'assets/flash.png',
  'assets/happy_run1.png',
  'assets/happy_run2.png',
  'assets/squint_run1.png',
  'assets/squint_run2.png',
  'assets/sleep.png',
  'assets/sounds/chicken.mp3',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('desert-run-') && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// The page asks for this once the worker is active, so the first visit is
// enough for offline play even if the images loaded before the worker took over.
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'cache-assets') event.waitUntil(cacheAssets());
});

async function cacheAssets() {
  const cache = await caches.open(CACHE);
  await Promise.all(ASSETS.map(async url => {
    if (await cache.match(url)) return;
    try {
      const res = await fetch(url);
      if (res && res.ok) await cache.put(url, res);
    } catch (e) {}
  }));
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.headers.has('range')) return;

  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req));
    return;
  }

  // Stale-while-revalidate: serve from cache when present, refresh in the background.
  const fresh = fetch(req).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(cache => cache.put(req, copy));
    }
    return res;
  });
  event.waitUntil(fresh.catch(() => {}));
  event.respondWith(
    caches.match(req).then(cached => cached || fresh.catch(() => new Response('', { status: 504 })))
  );
});

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(cache => cache.put(req, copy));
    }
    return res;
  } catch (e) {
    const cache = await caches.open(CACHE);
    return (await cache.match(req)) || (await cache.match('index.html')) || (await cache.match('./')) ||
      new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

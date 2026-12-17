// Network first so updates arrive; cached copy when offline.
const C = 'manor-v8-navigation';
const FILES = ['./','index.html','world.js','nav.js','assets.js','main.js','bike.js','https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js',
  ...'v7_1_roof v7_1_walls v7_1_porch v7_2_roof v7_2_walls v7_2_porch ground ripple coconut banana mango jackfruit bamboo rock boulder bush flower tuft tallgrass railf bridge hero h_roof h_walls h_found h_porch h_stairs h_column h_window h_door i_floor i_wall i_trim i_door bike_base bike_paint bike_riders'.split(' ').map(n => `assets/${n}.png`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('manor-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).then(r => { if (e.request.method === 'GET' && r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request))));

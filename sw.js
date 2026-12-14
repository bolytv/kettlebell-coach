// Service Worker: macht die App offline-fähig.
// Bei jeder Änderung an App-Dateien VERSION erhöhen, damit Handys die neue Fassung laden.
const VERSION = 'kb-coach-v7';
const RUNTIME = 'kb-coach-img';

const APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/store.js',
  './js/coach.js',
  './js/figure.js',
  './js/icons.js',
  './js/workout.js',
  './js/player.js',
  './data/exercises.js',
  './data/poses.js',
  './data/images.js',
  './data/programs.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  // Übungsbilder (siehe data/images.js)
  './img/exercises/deadlift-1.webp',
  './img/exercises/deadlift-2.webp',
  './img/exercises/goblet-squat-1.webp',
  './img/exercises/goblet-squat-2.webp',
  './img/exercises/swing-1.webp',
  './img/exercises/swing-2.webp',
  './img/exercises/one-arm-swing-1.webp',
  './img/exercises/one-arm-swing-2.webp',
  './img/exercises/clean-1.webp',
  './img/exercises/clean-2.webp',
  './img/exercises/press-1.webp',
  './img/exercises/press-2.webp',
  './img/exercises/cat-cow-1.webp',
  './img/exercises/cat-cow-2.webp',
  './img/exercises/floor-press-1.webp',
  './img/exercises/floor-press-2.webp',
  './img/exercises/getup-1.webp',
  './img/exercises/getup-2.webp',
  './img/exercises/getup-3.webp',
  './img/exercises/getup-4.webp',
  './img/exercises/halo-1.webp',
  './img/exercises/halo-2.webp',
  './img/exercises/hip-flexor-stretch-1.webp',
  './img/exercises/hip-flexor-stretch-2.webp',
  './img/exercises/row-1.webp',
  './img/exercises/row-2.webp',
  './img/exercises/suitcase-carry-1.webp',
  './img/exercises/suitcase-carry-2.webp',
  './img/exercises/worlds-greatest-stretch-1.webp',
  './img/exercises/worlds-greatest-stretch-2.webp',
  './img/exercises/armbar-1.webp',
  './img/exercises/armbar-2.webp',
  './img/exercises/front-squat-1.webp',
  './img/exercises/front-squat-2.webp',
  './img/exercises/high-pull-1.webp',
  './img/exercises/high-pull-2.webp',
  './img/exercises/push-press-1.webp',
  './img/exercises/push-press-2.webp',
  './img/exercises/push-press-3.webp',
  './img/exercises/reverse-lunge-1.webp',
  './img/exercises/reverse-lunge-2.webp',
  './img/exercises/single-leg-deadlift-1.webp',
  './img/exercises/single-leg-deadlift-2.webp',
  './img/exercises/snatch-1.webp',
  './img/exercises/snatch-2.webp',
  './img/exercises/thruster-1.webp',
  './img/exercises/thruster-2.webp',
  './img/exercises/windmill-1.webp',
  './img/exercises/windmill-2.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(APP_FILES.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== RUNTIME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Übungsbilder: zur Laufzeit cachen
  if (url.pathname.includes('/img/exercises/')) {
    event.respondWith(
      caches.open(RUNTIME).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  // App-Dateien: Cache zuerst, sonst Netz (und nachcachen)
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    }),
  );
});

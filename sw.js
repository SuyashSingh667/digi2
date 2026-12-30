const CACHE_NAME = 'digilocker-pwa-v22';
const ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/manifest.json',
  '/assets/app-icon-192.png',
  '/assets/app-icon-512.png',
  '/assets/splash.png',
  '/assets/header-brand.jpg',
  '/assets/avatar.jpg',
  '/assets/aadhaar-logo.jpg',
  '/assets/emblem-white.jpg',
  '/assets/wallet-banner.png',
  '/assets/umang-banner.jpg',
  '/assets/icon-auth.png',
  '/assets/icon-drive.png',
  '/assets/icon-vc.png',
  '/assets/emblem-tile.png',
  '/assets/icon-nominee.png',
  '/assets/icon-consent.png',
  '/assets/icon-activity.png',
  '/assets/icon-scanqr.png',
  '/assets/icon-umang.png',
  '/assets/icon-abha.png',
  '/assets/need-itd.png',
  '/assets/need-epfo.png',
  '/assets/need-morth.png',
  '/assets/need-cbse.png',
  '/assets/uk_jal.jpg',
  '/assets/pop_pan.jpg',
  '/assets/pop_uan.jpg',
  '/assets/new-added-deg.jpg',
  '/assets/state-andaman.jpg',
  '/assets/state-arunachal.jpg',
  '/assets/state-bihar.jpg',
  '/assets/state-chhattisgarh.jpg',
  '/assets/apaar.jpg',
  '/assets/cisce.jpg',
  '/assets/bennett.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first (fast timeout) for HTML/JS/CSS so updates apply immediately; cache-first for images
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isCode = url.pathname === '/' || /\.(html|js|css)$/i.test(url.pathname);

  if (isCode) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        Promise.race([
          fetch(event.request).then((res) => {
            if (res && res.status === 200) cache.put(event.request, res.clone());
            return res;
          }),
          new Promise((resolve) =>
            setTimeout(() => cache.match(event.request).then((c) => c && resolve(c)), 800)
          ),
        ]).catch(() => cache.match(event.request))
      )
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((res) => {
            if (res && res.status === 200) {
              cache.put(event.request, res.clone());
            }
            return res;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    )
  );
});

/* Forja — service worker: deixa o app instalável e funcionando offline */
const VERSION = 'forja-v6';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/app.css',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'js/util.js',
  'js/i18n.js',
  'js/i18n-content.js',
  'js/icons.js',
  'js/styles.js',
  'js/images.js',
  'js/niches.js',
  'js/generator.js',
  'js/runtime.js',
  'js/renderer.js',
  'vendor/qrcode.min.js',
  'js/systems.js',
  'js/systems2.js',
  'js/sysruntime.js',
  'js/socialrt.js',
  'js/parts.js',
  'js/commands.js',
  'js/ai.js',
  'js/storage.js',
  'js/seq.js',
  'js/editor.js',
  'js/social-gs.js',
  'js/supa-gs.js',
  'js/firebase.js',
  'js/vendas.js',
  'js/sysui.js',
  'js/pix.js',
  'js/lock.js',
  'js/publish.js',
  'js/backup.js',
  'js/prompts.js',
  'js/fprompt.js',
  'js/ref.js',
  'js/maps.js',
  'js/ask.js',
  'js/app.js',
  'vendor/anthropic-sdk.min.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // arquivos do app: rede primeiro (pega atualizações), cache se estiver offline
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
    return;
  }
  // fontes do Google: cache depois do primeiro uso
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(VERSION + '-fonts').then((c) => c.put(req, copy));
            return res;
          })
      )
    );
  }
});

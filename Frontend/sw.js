/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* Manav A.I. service worker - caches the app shell only, never API traffic. */
const CACHE = 'manav-ai-shell-v3';
const SHELL = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './demo-conversations.js',
    './vendor/prism.js',
    './vendor/light-tunnel.js',
    './vendor/prismjs/prism-core.js',
    './vendor/prismjs/components/prism-markup.js',
    './vendor/prismjs/components/prism-css.js',
    './vendor/prismjs/components/prism-clike.js',
    './vendor/prismjs/components/prism-javascript.js',
    './vendor/prismjs/components/prism-jsx.js',
    './vendor/prismjs/components/prism-json.js',
    './vendor/prismjs/components/prism-python.js',
    './vendor/prismjs/components/prism-bash.js',
    './vendor/prismjs/components/prism-markdown.js',
    './vendor/prismjs/components/prism-sql.js',
    './vendor/prismjs/components/prism-typescript.js',
    './manifest.webmanifest',
    './assets/fonts/inter-latin.woff2',
    './assets/fonts/outfit-latin.woff2',
    './assets/bot-icon-256.png',
    './assets/favicon-64.png',
    './assets/icon-192.png',
    './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE)
            .then((cache) => cache.addAll(SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Never cache API calls or cross-origin requests.
    if (event.request.method !== 'GET' || url.pathname.startsWith('/api/') || url.origin !== self.location.origin) {
        return;
    }

    // Network-first: always get fresh files when online, fall back to the
    // cached shell when offline. Keeps development and updates from going stale.
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                const copy = response.clone();
                caches.open(CACHE).then((cache) => cache.put(event.request, copy));
                return response;
            })
            .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
    );
});

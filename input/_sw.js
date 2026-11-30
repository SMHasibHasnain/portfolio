// The service worker: what lets the site open fast, install on a phone and be read offline.
// src/Pipelines/PwaPipeline.cs fills in the version and the list of files to save on install,
// and writes it to /sw.js. The underscore keeps Statiq from also copying this file as it is.
//
//   Pages         network first: always the newest page when online; the saved copy when offline
//                 or when the network takes too long; the offline page when there is no copy.
//   Files         saved first: stylesheets and scripts carry ?v=<version> in their links, fonts a
//                 version in their path, so a saved copy is never out of date.
//   Not touched   other sites, the CV and other PDFs, feeds and /api: always the network.

const VERSION = '__VERSION__';
const PRECACHE = /*__PRECACHE__*/[];

const SHELL = 'shell-' + VERSION; // saved on install, replaced with each new version
const PAGES = 'pages';            // pages read, kept across versions so they stay readable offline
const FILES = 'files';            // images, fonts, older stylesheets
const MAX_PAGES = 60;
const MAX_FILES = 150;
const NETWORK_WAIT = 4000;        // ms before a slow network gives way to the saved copy

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await Promise.all(PRECACHE.map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) await cache.put(key(url), await clean(res));
      } catch (e) { /* one missing file must not stop the install */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('shell-') && name !== SHELL) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (/\.(pdf|xml|json|webmanifest)$/i.test(url.pathname) || url.pathname.startsWith('/api/') || url.pathname === '/sw.js') return;

  if (req.mode === 'navigate') {
    event.respondWith(page(req, event));
  } else if (['style', 'script', 'font', 'image'].includes(req.destination) || /^\/(css|js|fonts|photos|assets|og)\//.test(url.pathname)) {
    event.respondWith(file(req));
  }
});

// ---- pages ----

async function page(req, event) {
  const k = key(req.url);
  const network = fetch(req).then(async (res) => {
    if (res.ok && res.type === 'basic') {
      const cache = await caches.open(PAGES);
      await cache.put(k, await clean(res.clone()));
      trim(PAGES, MAX_PAGES);
    }
    return res;
  });
  event.waitUntil(network.then(() => {}, () => {}));

  const saved = await caches.match(k);
  try {
    // With a saved copy, wait only so long for the network; without one, wait for it.
    return saved ? await Promise.race([network, timeout(NETWORK_WAIT)]) : await network;
  } catch (e) {
    if (saved) return saved;
    const offline = await caches.match(key(url(req).pathname.startsWith('/bn') ? '/bn/offline' : '/offline'));
    return offline || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

// ---- files ----

async function file(req) {
  const saved = await caches.match(req);
  if (saved) return saved;
  try {
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') {
      const cache = await caches.open(FILES);
      await cache.put(req, res.clone());
      trim(FILES, MAX_FILES);
    }
    return res;
  } catch (e) {
    // Offline, and a page saved under an older version asks for its older stylesheet: any version will do.
    const any = await caches.match(req, { ignoreSearch: true });
    if (any) return any;
    throw e;
  }
}

// ---- helpers ----

function url(req) { return new URL(req.url); }

// One key per page, however it was asked for: "/bn", "/bn/" and "/bn/index.html" are the same page.
function key(href) {
  const u = new URL(href, location.origin);
  let path = u.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (path.length > 1) path = path.replace(/\/$/, '');
  if (/\.[a-z0-9]+$/i.test(path)) return u.origin + u.pathname + u.search; // a file, not a page
  return u.origin + path;
}

// A redirected response can't answer a page request, so save a fresh copy without the redirect.
async function clean(res) {
  if (!res.redirected) return res;
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('slow network')), ms));
}

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

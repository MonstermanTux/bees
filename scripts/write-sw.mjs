import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = join(process.cwd(), 'dist');

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const distFiles = walk(dist)
  .map((file) => ({
    file,
    url: `/bees/${relative(dist, file).replaceAll('\\', '/')}`,
  }))
  .sort((a, b) => a.url.localeCompare(b.url));

const urls = distFiles.map((entry) => entry.url).filter((url) => !url.endsWith('/sw.js'));

if (!urls.includes('/bees/index.html')) {
  throw new Error('dist/index.html missing');
}

const precache = ['/bees/', ...urls];

const hash = createHash('sha256');
for (const { file, url } of distFiles) {
  if (url.endsWith('/sw.js')) continue;
  hash.update(url);
  hash.update('\0');
  hash.update(readFileSync(file));
  hash.update('\0');
}
const cacheName = `pimpama-hive-${hash.digest('hex').slice(0, 16)}`;

const sw = `/* Pimpama Flow Hive offline cache — generated at build */
const CACHE = ${JSON.stringify(cacheName)};
const PRECACHE = ${JSON.stringify(precache, null, 2)};

function isAppShellPath(pathname) {
  return pathname === '/bees' || pathname === '/bees/' || pathname === '/bees/index.html';
}

function isNavigationRequest(req, url) {
  return req.mode === 'navigate' || isAppShellPath(url.pathname);
}

function offlineFallback(req) {
  return caches.match(req).then((cached) => {
    if (cached) return cached;
    return caches.match(req, { ignoreSearch: true }).then((ignored) => {
      if (ignored) return ignored;
      return caches.match('/bees/index.html').then((index) => index || caches.match('/bees/'));
    });
  });
}

function putInCache(req, res) {
  if (!res || !res.ok) return;
  const copy = res.clone();
  caches.open(CACHE).then((cache) => cache.put(req, copy));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname !== '/bees' && !url.pathname.startsWith('/bees/')) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (isNavigationRequest(req, url)) {
    event.respondWith(
      fetch(req.url, { credentials: 'same-origin', cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => {
              cache.put(req, copy.clone());
              cache.put('/bees/index.html', copy.clone());
              cache.put('/bees/', copy);
            });
          }
          return res;
        })
        .catch(() => offlineFallback(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const fetched = fetch(req)
        .then((res) => {
          putInCache(req, res);
          return res;
        })
        .catch(() => cached || caches.match(req, { ignoreSearch: true }));
      return cached || fetched;
    })
  );
});
`;

writeFileSync(join(dist, 'sw.js'), sw);
console.log(`wrote dist/sw.js cache=${cacheName} with ${precache.length} precache URLs`);

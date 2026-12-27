import { readdirSync, statSync, writeFileSync } from 'node:fs';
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

const urls = walk(dist)
  .map((file) => `/bees/${relative(dist, file).replaceAll('\\', '/')}`)
  .filter((url) => !url.endsWith('/sw.js'))
  .sort();

if (!urls.includes('/bees/index.html')) {
  throw new Error('dist/index.html missing');
}

const precache = ['/bees/', ...urls];

const sw = `/* Pimpama Flow Hive offline cache — generated at build */
const CACHE = 'pimpama-hive-v1';
const PRECACHE = ${JSON.stringify(precache, null, 2)};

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
  if (!url.pathname.startsWith('/bees/')) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const fetched = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached || caches.match('/bees/index.html') || caches.match('/bees/'));
      return cached || fetched;
    })
  );
});
`;

writeFileSync(join(dist, 'sw.js'), sw);
console.log(`wrote dist/sw.js with ${precache.length} precache URLs`);

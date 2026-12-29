/* WonderBrain's release version is generated from the complete app and worker.
   Run node scripts/prepare-release.cjs after changing the published app files. */
'use strict';

const VERSION = 'v3.1-978d1f578b4aef4ec5bae096b13bc6514c5fe152e43713851c51836ba537d9a8';
const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = `wonderbrain:${encodeURIComponent(SCOPE.href)}:`;
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;
const INDEX_URL = new URL('./index.html', SCOPE).href;
const ROOT_URL = SCOPE.href;
const NAVIGATION_TIMEOUT_MS = 4000;
const ASSETS = [
  {path: './index.html', kind: 'html'},
  {path: './manifest.webmanifest', kind: 'manifest'},
  {path: './icons/icon-192.png', kind: 'png'},
  {path: './icons/icon-512.png', kind: 'png'},
  {path: './icons/icon-maskable-512.png', kind: 'png'},
  {path: './icons/apple-touch-icon.png', kind: 'png'}
].map(asset => ({...asset, url: new URL(asset.path, SCOPE).href}));
const ASSET_BY_URL = new Map(ASSETS.map(asset => [asset.url, asset]));

function withinScope(url) {
  return url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname);
}

// Validate downloads before putting anything into the offline cache. In
// particular, a hosting provider's HTML error page must never become an icon.
async function usableResponse(response, asset) {
  if (!response || !response.ok || response.type === 'opaque' || response.type === 'opaqueredirect') return false;
  const finalURL = new URL(response.url || asset.url);
  if (!withinScope(finalURL)) return false;
  if (asset.kind === 'png') {
    const bytes = new Uint8Array(await response.clone().arrayBuffer());
    const signature = [137, 80, 78, 71, 13, 10, 26, 10];
    return signature.every((byte, index) => bytes[index] === byte);
  }
  if (asset.kind === 'manifest') {
    try {
      const manifest = await response.clone().json();
      return manifest !== null && typeof manifest === 'object' && !Array.isArray(manifest);
    } catch { return false; }
  }
  const contentType = response.headers.get('content-type') || '';
  if (!/^(text\/html|application\/xhtml\+xml)(?:;|$)/i.test(contentType)) return false;
  const html = await response.clone().text();
  return /<html[\s>]/i.test(html) && /WonderBrain/i.test(html);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cacheAlreadyExisted = (await caches.keys()).includes(CACHE_NAME);
    try {
      const downloads = await Promise.all(ASSETS.map(async asset => {
        const response = await fetch(new Request(asset.url, {
          cache: 'reload', credentials: 'same-origin', redirect: 'error'
        }));
        if (!(await usableResponse(response, asset))) throw new Error(`Cannot cache ${asset.path}`);
        return {asset, response};
      }));
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(downloads.map(({asset, response}) => cache.put(asset.url, response)));
      // Root navigations use INDEX_URL as an alias, avoiding a second copy of
      // the large, self-contained document in Cache Storage.
      await self.skipWaiting();
    } catch (error) {
      if (!cacheAlreadyExisted) await caches.delete(CACHE_NAME);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function readCached(url) {
  try { return await (await caches.open(CACHE_NAME)).match(url); }
  catch { return undefined; }
}

async function remember(url, response) {
  // A full or unavailable disk must not prevent an otherwise valid online load.
  try { await (await caches.open(CACHE_NAME)).put(url, response.clone()); }
  catch { /* Keep serving the successful network response. */ }
}

async function navigate(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), NAVIGATION_TIMEOUT_MS);
  try {
    const response = await fetch(request, {signal: controller.signal, cache: 'no-cache'});
    if (!(await usableResponse(response, ASSETS[0]))) throw new Error('App document unavailable');
    // Keep this worker's complete offline release intact. A newer document
    // enters its own versioned cache only after the next full worker install.
    return response;
  } catch {
    const cached = await readCached(INDEX_URL);
    return cached || new Response('WonderBrain is unavailable. Connect to the internet and reopen the app to prepare its offline copy.', {
      status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}
    });
  } finally { clearTimeout(timeout); }
}

async function appAsset(request, asset) {
  const cached = await readCached(asset.url);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (!response.ok) return response;
    if (!(await usableResponse(response, asset))) {
      return new Response('The requested WonderBrain asset is unavailable.', {
        status: 502, headers: {'Content-Type': 'text/plain; charset=utf-8'}
      });
    }
    await remember(asset.url, response);
    return response;
  } catch { return Response.error(); }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (!withinScope(url)) return;
  url.search = ''; url.hash = '';
  const canonicalURL = url.href;
  if (request.mode === 'navigate') {
    // WonderBrain uses hash links, so only its actual entry documents need a
    // navigation fallback. Unknown paths keep their normal server semantics.
    if (canonicalURL === ROOT_URL || canonicalURL === INDEX_URL) event.respondWith(navigate(request));
    return;
  }
  const asset = ASSET_BY_URL.get(canonicalURL);
  if (asset) event.respondWith(appAsset(request, asset));
});

// Daily fact notifications. The app stores a small fact list and the last
// notified day in this cache; no server or push service is involved.
const DAILY_FACT_CACHE = `wonderbrain-daily-facts:${encodeURIComponent(ROOT_URL)}`;
const DAILY_FACT_TAG = 'wonderbrain-daily-fact';
const DAILY_FACT_SYNC_TAG = 'wonderbrain-daily-fact';
const DAILY_FACTS_URL = new URL('./facts.json', SCOPE).href;
const DAILY_NOTIFIED_URL = new URL('./notified.json', SCOPE).href;

function factDayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
async function readDailyFactJson(url) {
  try {
    const cache = await caches.open(DAILY_FACT_CACHE);
    const response = await cache.match(url);
    return response ? await response.json() : null;
  } catch { return null; }
}
async function writeDailyFactJson(url, value) {
  try {
    const cache = await caches.open(DAILY_FACT_CACHE);
    await cache.put(url, new Response(JSON.stringify(value), {headers: {'Content-Type': 'application/json'}}));
    return true;
  } catch { return false; }
}
function factForDate(facts, date = new Date()) {
  if (!Array.isArray(facts) || !facts.length) return null;
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return facts[((day % facts.length) + facts.length) % facts.length] || null;
}
async function showDailyFactFromWorker() {
  if (typeof Notification !== 'undefined' && Notification.permission === 'denied') return false;
  const facts = await readDailyFactJson(DAILY_FACTS_URL);
  const fact = factForDate(facts);
  if (!fact || typeof fact.id !== 'string' || typeof fact.title !== 'string' || typeof fact.hook !== 'string') return false;
  const date = factDayKey();
  const notified = await readDailyFactJson(DAILY_NOTIFIED_URL);
  if (notified && notified.date === date) return false;
  try {
    await self.registration.showNotification(fact.title, {
      body: fact.hook,
      tag: DAILY_FACT_TAG,
      icon: new URL('./icons/icon-192.png', SCOPE).href,
      badge: new URL('./icons/icon-192.png', SCOPE).href,
      lang: 'en',
      data: {url: ROOT_URL, factId: fact.id, date}
    });
  } catch { return false; }
  await writeDailyFactJson(DAILY_NOTIFIED_URL, {date});
  return true;
}
self.addEventListener('periodicsync', event => {
  if (event.tag === DAILY_FACT_SYNC_TAG) event.waitUntil(showDailyFactFromWorker());
});
self.addEventListener('notificationclick', event => {
  if (!event.notification || event.notification.tag !== DAILY_FACT_TAG) return;
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    const client = windows.find(item => { try { return withinScope(new URL(item.url)); } catch { return false; } });
    if (client) {
      try { await client.focus(); } catch {}
      try { client.postMessage({type: 'wonderbrain-daily-fact'}); } catch {}
      return;
    }
    await self.clients.openWindow(ROOT_URL);
  })());
});

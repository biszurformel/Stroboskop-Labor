/* Offline-Speicher für das Stroboskop-Labor. Bei jeder neuen Fassung VERSION erhöhen. */
var VERSION = 'stroboskop-2';
var DATEIEN = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(DATEIEN); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (alle) {
    return Promise.all(alle.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Erst das Netz fragen (neue Fassung), bei Funkloch die gespeicherte Kopie nehmen.
   Nur fehlerfreie Antworten werden gespeichert. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (antwort) {
    if (antwort && antwort.ok) {
      var kopie = antwort.clone();
      caches.open(VERSION).then(function (c) { c.put(e.request, kopie); });
    }
    return antwort;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (t) { return t || caches.match('index.html'); });
  }));
});

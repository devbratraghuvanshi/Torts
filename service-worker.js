const CACHE_NAME = `ccsu-torts-app-v1`;
const APP_SHELL = [
  `./Law_of_Torts___Consumer_Protection_Act_%E2%80%94_CCSU_LL.B._1st_Se.html`,
  `./manifest.webmanifest`,
  `./icons/app-icon-192.png`,
  `./icons/app-icon-512.png`
];

self.addEventListener(`install`, function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(APP_SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener(`activate`, function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (key) {
          return key !== CACHE_NAME && key.indexOf(`ccsu-torts-app-`) === 0;
        }).map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener(`fetch`, function (event) {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== `GET` || url.origin !== self.location.origin) return;

  if (request.mode === `navigate`) {
    event.respondWith(
      fetch(request).then(function (response) {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            return cache.put(request, copy);
          });
        }
        return response;
      }).catch(function () {
        return caches.match(request).then(function (cached) {
          return cached || caches.match(APP_SHELL[0]);
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(function (cached) {
      return cached || fetch(request);
    })
  );
});

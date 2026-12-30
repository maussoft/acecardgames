// The service worker that lets the game work offline, also when it is installed as an app.
// Pages, scripts and the manifest come from the network first, so a new version shows at once,
// and from the cache when there is no network. Images (the cards) come from the cache first:
// the game loads all cards of its set when it starts, so after one visit they are all kept.
// Change the version when images change, to make every browser load them again.
var CACHE = 'acecardgames-v1';
var CORE = [
    './',
    './manifest.json',
    './js/jquery-3.2.1.min.js',
    './js/jquery-ui.min.js',
    './js/jquery.ui.touch-punch.min.js',
    './js/require.js',
    './js/solitaire.js',
    './img/logo.svg',
    './img/icon-192.png',
    './img/icon-512.png',
    './img/apple-touch-icon.png',
];

self.addEventListener('install', function (event) {
    event.waitUntil(caches.open(CACHE).then(function (cache) {
        return cache.addAll(CORE);
    }).then(function () {
        return self.skipWaiting();
    }));
});

self.addEventListener('activate', function (event) {
    event.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (key) {
            return key != CACHE;
        }).map(function (key) {
            return caches.delete(key);
        }));
    }).then(function () {
        return self.clients.claim();
    }));
});

function keep(request, response) {
    if (response.ok && response.type == 'basic') {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
    }
    return response;
}

self.addEventListener('fetch', function (event) {
    var request = event.request;
    var url = new URL(request.url);
    if (request.method != 'GET' || url.origin != self.location.origin) return;
    if (url.pathname.indexOf('/img/') >= 0) {
        event.respondWith(caches.match(request).then(function (cached) {
            return cached || fetch(request).then(function (response) { return keep(request, response); });
        }));
        return;
    }
    event.respondWith(fetch(request).then(function (response) {
        return keep(request, response);
    }).catch(function () {
        // the game is at ./ and at ./index.html; any other page that was not visited gets the game
        return caches.match(request, { ignoreSearch: true }).then(function (cached) {
            if (cached) return cached;
            if (request.mode == 'navigate') return caches.match('./');
            return Response.error();
        });
    }));
});

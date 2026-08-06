/* LicenseSHE&En — service worker แบบเบาที่สุด
 * หน้าที่: ทำให้ Chrome ยอมให้ "ติดตั้งแอป" + เปิดค้างไว้ได้ตอนเน็ตหลุด
 * นโยบาย: ต่อเน็ตได้ = ใช้ของใหม่เสมอ (network-first) จะได้ไม่ติดหน้าเก่า
 */
var CACHE = 'licenseshe-v1';
var SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(SHELL).catch(function () { /* ไฟล์ไหนโหลดไม่ได้ก็ข้ามไป */ });
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return k === CACHE ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var url = e.request.url;

  // ห้าม cache การเรียก Apps Script เด็ดขาด ข้อมูลต้องสดเสมอ
  if (url.indexOf('script.google.com') > -1 || url.indexOf('api.telegram.org') > -1) return;
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (hit) {
        return hit || caches.match('./index.html');
      });
    })
  );
});

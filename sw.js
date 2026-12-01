// Офлайн-режим приложения (PWA). При установке кладёт в кэш всё, что нужно редактору:
// страницу, код, стили, шрифты, библиотеки, примеры. Дальше файлы отдаются из кэша, страница —
// сначала из сети (свежая версия), без сети — из кэша. Версия и список файлов подставляются
// при сборке (tools/package.py): вышла новая версия — новый кэш, старый удаляется.
const VERSION = 'ee3e8cce';
const FILES = [
 "/editor.html",
 "/manifest.webmanifest",
 "/favicon.svg",
 "/favicon-32.png",
 "/apple-touch-icon.png",
 "/fonts/fonts.json",
 "/img/icon-192.png",
 "/img/icon-512.png",
 "/img/icon-maskable-512.png",
 "/css/app.css?v=ee3e8cce",
 "/js/analytics.js?v=ee3e8cce",
 "/js/bullets.js?v=ee3e8cce",
 "/js/editions.js?v=ee3e8cce",
 "/js/flow.js?v=ee3e8cce",
 "/js/fonts.js?v=ee3e8cce",
 "/js/i18n-en.js?v=ee3e8cce",
 "/js/i18n.js?v=ee3e8cce",
 "/js/images.js?v=ee3e8cce",
 "/js/inline.js?v=ee3e8cce",
 "/js/layout.js?v=ee3e8cce",
 "/js/main.js?v=ee3e8cce",
 "/js/md.js?v=ee3e8cce",
 "/js/model.js?v=ee3e8cce",
 "/js/page-caret.js?v=ee3e8cce",
 "/js/palette.js?v=ee3e8cce",
 "/js/pdf.js?v=ee3e8cce",
 "/js/qr.js?v=ee3e8cce",
 "/js/raster.js?v=ee3e8cce",
 "/js/render.js?v=ee3e8cce",
 "/js/share.js?v=ee3e8cce",
 "/js/showcase.js?v=ee3e8cce",
 "/js/store.js?v=ee3e8cce",
 "/js/zip.js?v=ee3e8cce",
 "/vendor/fontkit.umd.min.js",
 "/vendor/pdf-lib.min.js",
 "/vendor/qrcode.js",
 "/fonts/amatic-sc-b.ttf?r=2",
 "/fonts/amatic-sc-r.ttf?r=2",
 "/fonts/arimo-b.ttf?r=2",
 "/fonts/arimo-bi.ttf?r=2",
 "/fonts/arimo-i.ttf?r=2",
 "/fonts/arimo-r.ttf?r=2",
 "/fonts/caveat-b.ttf?r=2",
 "/fonts/caveat-r.ttf?r=2",
 "/fonts/cormorant-garamond-b.ttf?r=2",
 "/fonts/cormorant-garamond-bi.ttf?r=2",
 "/fonts/cormorant-garamond-i.ttf?r=2",
 "/fonts/cormorant-garamond-r.ttf?r=2",
 "/fonts/dela-gothic-one-r.ttf?r=2",
 "/fonts/golos-text-b.ttf?r=2",
 "/fonts/golos-text-r.ttf?r=2",
 "/fonts/ibm-plex-mono-b.ttf?r=2",
 "/fonts/ibm-plex-mono-bi.ttf?r=2",
 "/fonts/ibm-plex-mono-i.ttf?r=2",
 "/fonts/ibm-plex-mono-r.ttf?r=2",
 "/fonts/ibm-plex-sans-b.ttf?r=2",
 "/fonts/ibm-plex-sans-bi.ttf?r=2",
 "/fonts/ibm-plex-sans-i.ttf?r=2",
 "/fonts/ibm-plex-sans-r.ttf?r=2",
 "/fonts/ibm-plex-serif-b.ttf?r=2",
 "/fonts/ibm-plex-serif-bi.ttf?r=2",
 "/fonts/ibm-plex-serif-i.ttf?r=2",
 "/fonts/ibm-plex-serif-r.ttf?r=2",
 "/fonts/inter-b.ttf?r=2",
 "/fonts/inter-bi.ttf?r=2",
 "/fonts/inter-i.ttf?r=2",
 "/fonts/inter-r.ttf?r=2",
 "/fonts/jetbrains-mono-b.ttf?r=2",
 "/fonts/jetbrains-mono-bi.ttf?r=2",
 "/fonts/jetbrains-mono-i.ttf?r=2",
 "/fonts/jetbrains-mono-r.ttf?r=2",
 "/fonts/jost-b.ttf?r=2",
 "/fonts/jost-bi.ttf?r=2",
 "/fonts/jost-i.ttf?r=2",
 "/fonts/jost-r.ttf?r=2",
 "/fonts/lora-b.ttf?r=2",
 "/fonts/lora-bi.ttf?r=2",
 "/fonts/lora-i.ttf?r=2",
 "/fonts/lora-r.ttf?r=2",
 "/fonts/manrope-b.ttf?r=2",
 "/fonts/manrope-r.ttf?r=2",
 "/fonts/montserrat-b.ttf?r=2",
 "/fonts/montserrat-bi.ttf?r=2",
 "/fonts/montserrat-i.ttf?r=2",
 "/fonts/montserrat-r.ttf?r=2",
 "/fonts/nunito-b.ttf?r=2",
 "/fonts/nunito-bi.ttf?r=2",
 "/fonts/nunito-i.ttf?r=2",
 "/fonts/nunito-r.ttf?r=2",
 "/fonts/onest-b.ttf?r=2",
 "/fonts/onest-r.ttf?r=2",
 "/fonts/oswald-b.ttf?r=2",
 "/fonts/oswald-r.ttf?r=2",
 "/fonts/pixelify-sans-b.ttf?r=2",
 "/fonts/pixelify-sans-r.ttf?r=2",
 "/fonts/playfair-display-b.ttf?r=2",
 "/fonts/playfair-display-bi.ttf?r=2",
 "/fonts/playfair-display-i.ttf?r=2",
 "/fonts/playfair-display-r.ttf?r=2",
 "/fonts/press-start-r.ttf?r=2",
 "/fonts/pt-serif-b.ttf?r=2",
 "/fonts/pt-serif-bi.ttf?r=2",
 "/fonts/pt-serif-i.ttf?r=2",
 "/fonts/pt-serif-r.ttf?r=2",
 "/fonts/roboto-b.ttf?r=2",
 "/fonts/roboto-bi.ttf?r=2",
 "/fonts/roboto-i.ttf?r=2",
 "/fonts/roboto-r.ttf?r=2",
 "/fonts/rubik-b.ttf?r=2",
 "/fonts/rubik-bi.ttf?r=2",
 "/fonts/rubik-i.ttf?r=2",
 "/fonts/rubik-mono-one-r.ttf?r=2",
 "/fonts/rubik-r.ttf?r=2",
 "/fonts/russo-one-r.ttf?r=2",
 "/fonts/unbounded-b.ttf?r=2",
 "/fonts/unbounded-r.ttf?r=2",
 "/fonts/zine-scriptorium-r.ttf?r=2",
 "/samples/en.zine",
 "/samples/ru.zine"
];
const CACHE = 'zine-' + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('zine-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; // счётчик и прочее чужое — мимо
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).catch(() =>
      caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match('/editor.html'))));
    return;
  }
  e.respondWith(caches.match(r).then((m) => m || fetch(r)));
});

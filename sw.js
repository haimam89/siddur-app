// App files: always ask the server first (bypassing the browser's 10-minute cache), offline copy as fallback.
// Fonts, pictures and Sefaria texts: kept offline after the first time they are opened.
const V = "neshama-v5";
const KEEP = "neshama-data-v1";
const SHELL = ["./", "./index.html", "./css/app.css", "./js/app.js", "./js/util.js", "./js/data.js", "./js/sefaria.js", "./js/screens.js", "./js/extras.js", "./js/onboarding.js", "./js/notify.js", "./js/widgets.js", "./js/widget-draw.js", "./manifest.webmanifest", "./icons/icon-192.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map((u) => fetch(u, { cache: "no-cache" }).then((r) => r.ok && c.put(u, r)).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== KEEP).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.hostname === "generativelanguage.googleapis.com") return; // AI chat: never cached
  const keep = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || u.hostname === "www.sefaria.org" || (u.origin === location.origin && /\/(img|icons)\//.test(u.pathname));
  if (keep) {
    // texts: network first (fresh), pictures/fonts: cache first
    const netFirst = u.hostname === "www.sefaria.org" && /calendars/.test(u.pathname);
    e.respondWith(netFirst
      ? fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(KEEP).then((c) => c.put(r, cp)); } return res; }).catch(() => caches.match(r))
      : caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok || res.type === "opaque") { const cp = res.clone(); caches.open(KEEP).then((c) => c.put(r, cp)); } return res; })));
  } else if (u.origin === location.origin) {
    e.respondWith(fetch(r.url, { cache: "no-cache", credentials: "same-origin" })
      .then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then((h) => h || caches.match("./index.html"))));
  }
});
self.addEventListener("notificationclick", (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then((cs) => (cs[0] ? cs[0].focus() : self.clients.openWindow("./")))); });

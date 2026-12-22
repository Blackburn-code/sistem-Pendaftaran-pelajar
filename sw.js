// Simpan fail sistem supaya boleh dibuka tanpa internet. Data murid TIDAK disentuh di sini.
const SIMPANAN = "tadika-v1";
const FAIL = ["./", "./index.html", "./manifest.json", "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png"];
const isi = () => caches.open(SIMPANAN).then(c => c.addAll(FAIL));

self.addEventListener("install", e => e.waitUntil(isi().then(() => self.skipWaiting())));
// Buang simpanan lama sistem tadika sahaja, bukan simpanan sistem lain di alamat yang sama
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith("tadika-") && n !== SIMPANAN).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const simpanan = r => caches.open(SIMPANAN).then(c => c.match(r));
  if (e.request.mode === "navigate") {
    // Halaman: ambil versi terkini dahulu, guna simpanan jika tiada internet
    e.respondWith(fetch(e.request.url, { cache: "no-cache" }).then(r => {
      if (!r.ok) throw new Error(r.status);
      e.waitUntil(isi().catch(() => {}));   // segarkan simpanan, juga jika ia pernah terbuang
      return r;
    }).catch(async ralat => (await simpanan("./index.html")) || Promise.reject(ralat)));
    return;
  }
  e.respondWith(simpanan(e.request).then(r => r || fetch(e.request)));
});

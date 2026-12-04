const SCOPE = self.registration.scope;
const ENTRY = new URL("index.html", SCOPE).href;
const CACHE_PREFIX = "previon:" + SCOPE + ":";
const CACHE = CACHE_PREFIX + VERSION;
const ENTRIES = new Map(Object.entries(FILES).map(([name, hash]) => [new URL(name, SCOPE).href, hash]));

async function precache() {
  // Cache only a complete, matching release. A failed update leaves the running release in place.
  const responses = await Promise.all([...ENTRIES].map(async ([url, expected]) => {
    const response = await fetch(url, { cache: "reload", redirect: "error" });
    if (!response.ok) throw new Error("No se pudo guardar " + new URL(url).pathname);
    const digest = await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer());
    const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    if (actual !== expected) throw new Error("El recurso no corresponde a esta versión: " + new URL(url).pathname);
    return [url, response];
  }));
  const cache = await caches.open(CACHE);
  try {
    for (const [url, response] of responses) await cache.put(url, response);
  } catch (error) {
    await caches.delete(CACHE);
    throw error;
  }
}

self.addEventListener("install", event => event.waitUntil(precache()));

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const target = new URL(request.url);
  target.search = "";
  target.hash = "";
  const key = target.href === SCOPE ? ENTRY : target.href;
  if (!ENTRIES.has(key) || (request.mode === "navigate" && key !== ENTRY)) return;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(key)).catch(() => undefined)
    .then(cached => cached || fetch(request)));
});

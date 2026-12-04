"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { runInNewContext } = require("node:vm");

const worker = readFileSync(path.join(__dirname, "..", "tools", "sw-runtime.js"), "utf8");
const hash = content => createHash("sha256").update(content).digest("hex");
const site = "https://example.test/";
const scope = site + "previon/";
const resources = { "index.html": "<h1>Previón</h1>", "app.js": "'use strict';" };
const checksum = Object.fromEntries(Object.entries(resources).map(([name, text]) => [name, hash(text)]));
const cacheName = "previon:" + scope + ":v2";

function workerFixture() {
  const listeners = new Map();
  const storage = new Map();
  let claimed = false;
  const fixture = { online: true, wrongVersion: false, claimed: () => claimed, storage };
  const context = {
    URL, Response, crypto, Uint8Array, VERSION: "v2", FILES: checksum,
    self: {
      registration: { scope },
      addEventListener: (name, handler) => listeners.set(name, handler),
      clients: { async claim() { claimed = true; } }
    },
    caches: {
      async keys() { return [...storage.keys()]; },
      async delete(name) { return storage.delete(name); },
      async open(name) {
        if (!storage.has(name)) storage.set(name, new Map());
        const cache = storage.get(name);
        return {
          async put(url, response) { cache.set(url, response); },
          async match(url) { return cache.get(url)?.clone(); }
        };
      }
    },
    async fetch(input) {
      if (!fixture.online) throw new Error("offline");
      const name = (typeof input === "string" ? input : input.url).slice(scope.length);
      if (!Object.hasOwn(resources, name)) return new Response("missing", { status: 404 });
      return new Response(fixture.wrongVersion && name === "app.js" ? "'otra versión';" : resources[name]);
    }
  };
  runInNewContext(worker, context);
  fixture.dispatch = (name, request) => {
    let finished;
    const track = promise => { finished = promise; };
    listeners.get(name)({ request, waitUntil: track, respondWith: track });
    return finished;
  };
  return fixture;
}

test("la PWA sirve su entrada y sus recursos sin red sólo dentro de su alcance", async () => {
  const fixture = workerFixture();
  await fixture.dispatch("install");
  assert.equal(fixture.claimed(), false);
  await fixture.dispatch("activate");
  assert.equal(fixture.claimed(), true);
  fixture.online = false;
  for (const url of [scope, scope + "index.html?origen=instalada"]) {
    const response = await fixture.dispatch("fetch", { url, method: "GET", mode: "navigate" });
    assert.match(await response.text(), /Previón/);
  }
  const script = await fixture.dispatch("fetch", { url: scope + "app.js", method: "GET", mode: "cors" });
  assert.equal(await script.text(), resources["app.js"]);
  assert.equal(fixture.dispatch("fetch", { url: scope + "otro", method: "GET", mode: "navigate" }), undefined);
  assert.equal(fixture.dispatch("fetch", { url: site + "app.js", method: "GET", mode: "cors" }), undefined);
  assert.equal(fixture.dispatch("fetch", { url: scope, method: "POST", mode: "navigate" }), undefined);
});

test("una publicación inconsistente no reemplaza la versión anterior", async () => {
  const fixture = workerFixture();
  const old = "previon:" + scope + ":v1";
  fixture.storage.set(old, new Map());
  fixture.wrongVersion = true;
  await assert.rejects(fixture.dispatch("install"), /no corresponde a esta versión/);
  assert.deepEqual([...fixture.storage.keys()], [old]);
  assert.equal(fixture.claimed(), false);
});

test("activar una PWA elimina únicamente versiones viejas de su mismo alcance", async () => {
  const fixture = workerFixture();
  const old = "previon:" + scope + ":v1";
  const other = "previon:" + site + ":v1";
  const thirdParty = "otro-producto";
  for (const name of [old, other, thirdParty]) fixture.storage.set(name, new Map());
  await fixture.dispatch("install");
  await fixture.dispatch("activate");
  assert.deepEqual([...fixture.storage.keys()], [other, thirdParty, cacheName]);
});

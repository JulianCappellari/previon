"use strict";
/* Prueba de punta a punta de la interfaz de sala con jsdom y una red simulada en memoria. Se omite si jsdom no está instalado. */
const test = require("node:test");
const { after } = test;
const assert = require("node:assert/strict");
const path = require("node:path");

let JSDOM;
try { ({ JSDOM } = require("jsdom")); } catch { /* sin jsdom */ }
const root = path.join(__dirname, "..");
const opened = [];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

class Conn {
  constructor() { this.h = {}; this.open = false; }
  on(name, fn) { this.h[name] = fn; }
  send(message) { const copy = JSON.parse(JSON.stringify(message)); setTimeout(() => this.other.h.data?.(copy), 1); }
  close() { this.open = false; setTimeout(() => this.other.h.close?.(), 1); }
}

function network() {
  const registry = new Map();
  class Peer {
    constructor(id) { this.id = typeof id === "string" ? id : "g" + Math.random().toString(36).slice(2, 8); this.h = {}; registry.set(this.id, this); setTimeout(() => this.h.open?.(this.id), 1); }
    on(name, fn) { this.h[name] = fn; }
    destroy() { if (registry.get(this.id) === this) registry.delete(this.id); }
    reconnect() {}
    connect(target) {
      const remote = registry.get(target), a = new Conn(), b = new Conn();
      a.other = b; b.other = a; a.peer = target; b.peer = this.id;
      if (!remote) { setTimeout(() => this.h.error?.({ type: "peer-unavailable" }), 1); return a; }
      setTimeout(() => { remote.h.connection?.(b); a.open = b.open = true; a.h.open?.(); b.h.open?.(); }, 1);
      return a;
    }
  }
  return { Peer, registry };
}

async function boot(net, errors, name) {
  const dom = await JSDOM.fromFile(path.join(root, "index.html"), {
    runScripts: "dangerously", resources: "usable", pretendToBeVisual: true,
    beforeParse(w) {
      w.Peer = net.Peer;
      w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
      w.HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); this.dispatchEvent(new w.Event("close")); };
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = () => {};
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    }
  });
  await new Promise(resolve => dom.window.addEventListener("load", resolve));
  opened.push(dom);
  dom.window.addEventListener("error", event => errors.push(name + ": " + event.message));
  await sleep(100);
  return dom;
}

const view = dom => dom.window.document.getElementById("game-view").textContent.replace(/\s+/g, " ").trim();
const click = (dom, selector) => { const el = dom.window.document.querySelector(selector); assert.ok(el, "falta " + selector); el.click(); };
const fill = (dom, selector, value) => { dom.window.document.querySelector(selector).value = value; };
async function submitWord(dom) {
  for (const word of ["abrigo", "brillo", "camino", "orilla", "espejo", "puente", "siesta", "umbral"]) {
    const form = dom.window.document.querySelector("#game-view form[data-g]");
    if (!form) return;
    form.querySelector("input").value = word;
    form.dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
    await sleep(15);
    if (!dom.window.document.querySelector("#game-view form[data-g]")) return;
  }
}

test("sala de punta a punta: crear, unirse, jugar en paralelo y retomar", { skip: !JSDOM && "jsdom no está instalado" }, async () => {
  const net = network(), errors = [];
  const host = await boot(net, errors, "host"), one = await boot(net, errors, "uno"), two = await boot(net, errors, "dos");
  click(host, '[data-room="open"]'); fill(host, "#room-name", "Ana"); click(host, '[data-room="create"]');
  await sleep(60);
  const code = host.window.document.querySelector(".room-code").textContent;
  assert.match(code, /^[A-Z]{4}$/);
  for (const [dom, name] of [[one, "Beto"], [two, "Cami"]]) {
    click(dom, '[data-room="open"]'); fill(dom, "#room-name", name); fill(dom, "#room-code", code); click(dom, '[data-room="join"]');
  }
  await sleep(80);
  assert.match(view(host), /Beto/); assert.match(view(host), /Cami/);
  assert.match(view(one), /Esperando/);

  host.window.document.getElementById("room-game").value = "telepatia";
  host.window.document.getElementById("room-game").dispatchEvent(new host.window.Event("change", { bubbles: true }));
  await sleep(30);
  assert.match(view(one), /Telepatía/);
  click(host, '[data-room="start"]');
  await sleep(50);
  for (const dom of [host, one, two]) assert.ok(dom.window.document.querySelector("#game-view form[data-g]"), "todos ven su formulario a la vez");
  assert.match(view(one), /Beto/);
  assert.doesNotMatch(view(one), /Cami|Ana:/);

  await submitWord(one);
  await sleep(30);
  assert.match(view(one), /Respuesta enviada/);
  assert.ok(host.window.document.querySelector("#game-view form[data-g]"), "el resto sigue respondiendo");
  await submitWord(host); await submitWord(two);
  await sleep(50);
  for (const dom of [host, one, two]) assert.match(view(dom), /Ronda 1/);

  // un invitado se cae y vuelve con el mismo lugar
  one.window.document.querySelector("#game-view");
  click(one, '[data-action="leave"]'); await sleep(10);
  click(one, '[data-room="leave"]'); await sleep(40);
  assert.match(view(host), /Sin conexión: Beto/);
  assert.deepEqual(errors, []);
});

test("el HTML recibido de otro celu se limpia antes de mostrarse", { skip: !JSDOM && "jsdom no está instalado" }, async () => {
  const net = network(), errors = [];
  const guest = await boot(net, errors, "guest");
  const registered = [];
  guest.window.Peer = class {
    constructor() { this.h = {}; setTimeout(() => this.h.open?.(), 1); }
    on(name, fn) { this.h[name] = fn; }
    destroy() {}
    connect() {
      const conn = new Conn(); conn.other = { h: {} }; conn.open = true; conn.send = message => registered.push(message);
      setTimeout(() => {
        conn.h.open?.();
        conn.h.data?.({ t: "view", seat: 0, gameId: "telepatia", roster: [{ name: "A" }], view: { kind: "public", title: "T", body: '<img src=x onerror="window.hacked=1"><script>window.hacked=2</script><a href="javascript:alert(1)" data-action="home">x</a><button data-g="ok">ok</button>' } });
      }, 5);
      return conn;
    }
  };
  click(guest, '[data-room="open"]'); fill(guest, "#room-name", "Zeta"); fill(guest, "#room-code", "ABCD"); click(guest, '[data-room="join"]');
  await sleep(60);
  const html = guest.window.document.getElementById("game-view").innerHTML;
  assert.doesNotMatch(html, /onerror|<script|javascript:|data-action="home"/);
  assert.match(html, /data-g="ok"/);
  assert.equal(guest.window.hacked, undefined);
});

after(() => { for (const dom of opened) dom.window.close(); });

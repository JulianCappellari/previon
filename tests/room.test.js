"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

global.CATALOG = [];
global.Kit = require("../kit.js");
const dir = path.join(__dirname, "..", "games");
for (const file of fs.readdirSync(dir).filter(name => name.endsWith(".js")).sort()) {
  new Function("Kit", "CATALOG", fs.readFileSync(path.join(dir, file), "utf8"))(Kit, CATALOG);
}
const Room = require("../room.js");

function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clone = value => JSON.parse(JSON.stringify(value));

function table(count) {
  const sent = [];
  const host = Room.createHost({ games: Kit.games, Kit, sendTo: (token, msg) => sent.push([token, msg]), seedFor: () => 12345 });
  for (let i = 0; i < count; i++) assert.ok(host.join("t" + i, "Jugador " + (i + 1)).seat === i);
  return { host, sent };
}

/* Acción automática del juego para un asiento: busca la posición del cursor que le corresponde. */
function autoFor(def, state, seat, r) {
  if (def.view(state).private === seat || def.view(state).private == null) return def.auto(clone(state), r);
  for (let c = 0; c < state.players.length; c++) {
    const probe = clone(state);
    probe.cursor = c;
    if (def.view(probe).private === seat) return def.auto(probe, r);
  }
  return def.auto(clone(state), r);
}

/* Una palabra válida para Telepatía (la consigna de letras cambia según el sorteo). */
function say(host, token, skip = []) {
  for (const word of ["abrigo", "brillo", "camino", "orilla", "espejo", "puente", "siesta", "umbral", "anhelo", "parque"].filter(w => !skip.includes(w))) {
    const error = host.act(token, "word", { w: word });
    if (!error) return word;
  }
  throw new Error("ninguna palabra valió");
}

function playThrough(id, count, seed, shuffled) {
  const { host } = table(count);
  const def = Kit.games[id];
  assert.equal(host.start(id, {}), "", id);
  const r = rng(seed);
  let steps = 0;
  while (!host.room.state.done) {
    assert.ok(steps++ < 6000, id + " no termina en sala");
    const s = host.room.state;
    const views = s.players.map((_, seat) => host.viewFor(seat));
    for (const v of views) assert.ok(!/undefined|NaN|\[object/.test(v.title + v.body), id + " vista inválida: " + v.title);
    const actors = views.map((v, seat) => [v, seat]).filter(([v]) => v.kind === "mine" || (v.kind === "public"));
    assert.ok(actors.length, id + " se trabó: nadie puede actuar (" + views.map(v => v.kind).join(",") + ")");
    // Sólo una persona privada por vez en modo secuencial; en paralelo, todas las que tengan «mine».
    const mine = actors.filter(([v]) => v.kind === "mine");
    const pool = mine.length ? mine : [actors[0]];
    const order = shuffled ? pool.map(item => [r(), item]).sort((a, b) => a[0] - b[0]).map(item => item[1]) : pool;
    const [, seat] = order[0];
    const [name, value] = autoFor(def, host.room.state, seat, r);
    if (name === "boom") host.room.state.boomAt = Date.now() - 1000; // el reloj del anfitrión vence la bomba
    const error = host.act("t" + seat, name, value);
    assert.equal(error, "", id + " rechazó " + name + ": " + error);
    host.room.state = JSON.parse(JSON.stringify(host.room.state));
  }
  assert.ok(host.room.state.scores.every(Number.isFinite), id + " puntajes inválidos");
  return host.room.state;
}

test("cada juego llega al final jugando desde varios celus (modo genérico)", () => {
  for (const id of Object.keys(Kit.games)) {
    const def = Kit.games[id];
    if (!def.create || !def.min) continue;
    const count = Math.max(def.min, Math.min(4, def.max || 8));
    playThrough(id, count, 7, false);
  }
});

test("las fases paralelas terminan con respuestas en cualquier orden", () => {
  const parallel = Object.keys(Kit.games).filter(id => typeof Kit.games[id].parallel === "function");
  assert.ok(parallel.length >= 4, "faltan juegos paralelos: " + parallel.join(","));
  for (const id of parallel) {
    const def = Kit.games[id];
    for (const count of [def.min, Math.min(5, def.max || 8)]) {
      for (const seed of [3, 11]) playThrough(id, Math.max(def.min, count), seed, true);
    }
  }
});

test("en una fase paralela cada celu ve su propia pantalla y nadie ve la de otro", () => {
  const { host } = table(4);
  host.start("telepatia", {});
  const views = [0, 1, 2, 3].map(seat => host.viewFor(seat));
  assert.ok(views.every(v => v.kind === "mine"));
  assert.ok(views.every(v => v.title === host.room.state.players[views.indexOf(v)]));
  say(host, "t2");
  assert.equal(host.viewFor(2).kind, "wait");
  assert.match(host.viewFor(2).body, /Jugador 1|Jugador 2|Jugador 4/);
  assert.equal(host.act("t2", "word", { w: "otra" }), "Ya enviaste tu respuesta.");
  assert.equal(host.viewFor(0).kind, "mine");
});

test("un error de validación vuelve sólo a quien lo causó y no consume su turno", () => {
  const { host } = table(3);
  host.start("telepatia", {});
  assert.match(host.act("t0", "word", { w: "dos palabras" }), /una sola palabra/);
  assert.equal(host.viewFor(0).kind, "mine");
});

test("el modo secuencial reparte lo privado: sólo el dueño actúa y el resto espera", () => {
  const { host } = table(4);
  host.start("trunfo-ciegas", {});
  const kinds = [0, 1, 2, 3].map(seat => host.viewFor(seat).kind);
  assert.ok(kinds.includes("wait") || kinds.every(kind => kind === "public"), kinds.join());
});

test("reconexión: el mismo token recupera su asiento y un desconocido no entra a mitad de partida", () => {
  const { host } = table(3);
  host.start("telepatia", {});
  host.disconnect("t1");
  assert.equal(host.roster()[1].connected, false);
  assert.ok(host.join("intruso", "Otra persona").error);
  assert.equal(host.join("t1", "Jugador 2").seat, 1);
  assert.equal(host.roster()[1].connected, true);
});

test("el anfitrión puede jugar por una persona desconectada", () => {
  const { host } = table(3);
  host.start("telepatia", {});
  host.disconnect("t2");
  assert.equal(host.takeOver(2, "t0"), true);
  assert.deepEqual(host.controlled("t0"), [0, 2]);
  say(host, "t0"); say(host, "t0"); say(host, "t1");
  assert.equal(host.room.state.phase, "reveal");
});

test("nombres repetidos se distinguen y la sala se llena en 12", () => {
  const host = Room.createHost({ games: Kit.games, Kit, sendTo() {}, seedFor: () => 1 });
  host.join("a", "Ana"); host.join("b", "ana");
  assert.deepEqual(host.roster().map(p => p.name), ["Ana", "ana 2"]);
  for (let i = 0; i < 10; i++) host.join("x" + i, "P" + i);
  assert.ok(host.join("late", "Tarde").error);
});

test("no se puede empezar con una cantidad de personas que el juego no admite", () => {
  const { host } = table(2);
  assert.match(host.start("censo", {}), /se juega con/);
});

test("jugar en paralelo da el mismo resultado final que jugar por turnos con las mismas acciones", () => {
  const run = (id, count, seed, parallel) => {
    Kit.useDrawStorage(null);
    const def = Kit.games[id];
    const saved = def.parallel;
    if (!parallel) def.parallel = undefined;
    try { return playEquivalent(id, def, count, seed, parallel); } finally { def.parallel = saved; }
  };
  const playEquivalent = (id, def, count, seed, parallel) => {
    const host = Room.createHost({ games: Kit.games, Kit, sendTo() {}, seedFor: () => seed * 7 + 1 });
    for (let i = 0; i < count; i++) host.join("t" + i, "J" + i);
    assert.equal(host.start(id, {}), "");
    const counts = {};
    let steps = 0;
    while (!host.room.state.done) {
      assert.ok(steps++ < 4000, id + " no termina");
      const views = host.room.state.players.map((_, seat) => [host.viewFor(seat), seat]);
      let actors = views.filter(([v]) => v.kind === "mine");
      if (!actors.length) actors = views.filter(([v]) => v.kind === "public").slice(0, 1);
      assert.ok(actors.length, id + " se trabó");
      if (!parallel) actors = actors.slice(0, 1);
      for (const [, seat] of actors) {
        counts[seat] = (counts[seat] || 0) + 1;
        const [name, value] = autoFor(def, host.room.state, seat, rng(seed * 1000 + seat * 37 + counts[seat]));
        if (name === "boom") host.room.state.boomAt = Date.now() - 1000;
        assert.equal(host.act("t" + seat, name, value), "", id);
      }
    }
    const state = clone(host.room.state);
    delete state.step; delete state.clocks; // los relojes dependen de la hora real
    return JSON.stringify(state);
  };
  for (const id of Object.keys(Kit.games).filter(key => typeof Kit.games[key].parallel === "function")) {
    const def = Kit.games[id];
    const count = Math.max(def.min, Math.min(4, def.max || 8));
    const turns = run(id, count, 2, false);
    const sim = run(id, count, 2, true);
    assert.equal(sim, turns, id + ": el modo paralelo cambió el resultado");
  }
});

test("la sala se exporta y se retoma sin perder la partida", () => {
  const { host } = table(3);
  host.start("telepatia", {});
  say(host, "t1");
  const saved = JSON.parse(JSON.stringify(host.exportRoom()));
  const other = Room.createHost({ games: Kit.games, Kit, sendTo() {}, seedFor: () => 1 });
  assert.equal(other.restoreRoom(saved), true);
  assert.equal(other.roster().every(p => !p.connected), true);
  assert.equal(other.join("t1", "Jugador 2").seat, 1);
  assert.equal(other.viewFor(1).kind, "wait");
  assert.equal(other.viewFor(0).kind, "mine");
  assert.equal(other.restoreRoom({ players: [] }), false);
});

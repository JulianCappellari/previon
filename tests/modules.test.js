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

function bot(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function verifyGame(def, opts) {
  const sizes = [...new Set([def.min, Math.min(def.min + 2, def.max || 8), def.max || 8])];
  for (const count of sizes) {
    for (let seed = 1; seed <= 12; seed++) {
      const names = Array.from({ length: count }, (_, i) => "J" + (i + 1));
      let state = def.create(names, opts, seed * 7919);
      const r = bot(seed * 31 + count);
      let steps = 0;
      while (!state.done) {
        assert.ok(steps++ < 4000, def.id + " no termina (" + count + " jug., semilla " + seed + ")");
        const view = def.view(state);
        assert.equal(typeof view.title, "string");
        assert.equal(typeof view.body, "string");
        assert.ok(!/undefined|NaN|\[object/.test(view.body + view.title), def.id + " muestra un valor inválido: " + view.title);
        if (view.private != null) assert.ok(view.private >= 0 && view.private < count);
        const [name, value] = def.auto(state, r);
        const error = def.act(state, name, value);
        assert.equal(error, "", def.id + " rechazó su acción automática " + name + ": " + error);
        delete state.stay;
        state = JSON.parse(JSON.stringify(state));
      }
      assert.ok(state.scores.every(Number.isFinite), def.id + " dejó un puntaje inválido");
      assert.equal(typeof (def.final ? def.final(state) : ""), "string");
    }
  }
}

const additionalFormats = new Set(["once-raro", "minoria-ruidosa", "retos-negociados", "mesa-senala", "frente-alto", "cadena-pinchada", "mayor-menor-escalada"]);
for (const def of Object.values(Kit.games)) {
  const options = def.options || [];
  const defaults = Object.fromEntries(options.map(option => [option.name, option.default]));
  test(def.id + " se juega de punta a punta con distintas mesas", () => verifyGame(def, defaults));
  for (const option of options.filter(option => option.name === "edition" || additionalFormats.has(def.id))) {
    for (const { label, value } of option.choices.filter(choice => choice.value !== option.default)) {
      test(def.id + " · " + label + " se juega de punta a punta", () => verifyGame(def, { ...defaults, [option.name]: value }));
    }
  }
}

test("los 252 dilemas siguen disponibles y el debate toma el mismo banco", () => {
  const bank = Kit.dilemmaOptions();
  assert.equal(bank.length, 252);
  const debate = Kit.games["minoria-ruidosa"].create(["Ana", "Beto", "Cris"], {}, 42);
  assert.ok(debate.deck.every(card => bank.some(pair => pair.join("\n") === card.join("\n"))));
});

test("el prode rechaza totales incorrectos y duplica solamente el acierto único", () => {
  const def = Kit.games["prode-banda"];
  const state = def.create(["Ana", "Beto"], {}, 1);
  const play = answers => def.act(state, "form", answers);
  assert.equal(play({ m0: "A – B", m1: "C – D", m2: "E – F", m3: "G – H" }), "");
  const first = { p0: 0, p1: 1, p2: 2, p3: 0, w0: 4, w1: 3, w2: 2, w3: 1 };
  assert.match(play({ ...first, w0: 3 }), /sumar 10/);
  assert.equal(state.cursor, 0);
  assert.equal(play(first), "");
  assert.equal(play({ ...first, p2: 0 }), "");
  assert.equal(state.phase, "waiting");
  assert.equal(play({ r0: 0, r1: 0, r2: 2, r3: 2 }), "");
  assert.deepEqual(state.scores, [8, 4]);
  assert.equal(state.done, true);
});

test("la primera defensa de la minoría cobra solamente por votos que se cambian", () => {
  const def = Kit.games["minoria-ruidosa"];
  const state = def.create(["Ana", "Beto", "Cris", "Dani", "Eli"], {}, 3);
  [0, 0, 0, 1, 1].forEach(vote => assert.equal(def.act(state, "form", { vote }), ""));
  assert.equal(state.phase, "debate");
  assert.equal(def.act(state, "pick", 0), "");
  [1, 1, 0, 1, 0].forEach(vote => assert.equal(def.act(state, "form", { vote }), ""));
  assert.deepEqual(state.scores, [0, 0, 0, 2, 0]);
});

test("el Once largo permite completar todos los puestos con el cupo por selección", () => {
  const def = Kit.games["once-raro"];
  const state = def.create(["Ana", "Beto"], { length: 11 }, 1);
  assert.equal(def.act(state, "pick", 0), "");
  const names = ["Alisson", "Benzema", "Son", "Rüdiger", "Cocu", "Casillas", "Coentrão", "Messi", "Tevez", "Buffon", "Kumagai"];
  const answers = Object.fromEntries(names.map((name, i) => ["p" + i, name]));
  assert.equal(def.act(state, "form", answers), "");
  assert.equal(def.act(state, "form", answers), "");
  assert.deepEqual(state.scores, [11, 11]);
});

test("la Copa reparte 20 puntos por área y permite un 100 perfecto", () => {
  const def = Kit.games["copa-saber-futbol"];
  const state = def.create(["Ana", "Beto"], {}, 1);
  while (!state.done) {
    if (state.phase !== "answer") { assert.equal(def.act(state, "pick", 0), ""); continue; }
    if (state.card.probes && state.probes[(state.round + state.cursor) % state.players.length] === undefined) {
      assert.equal(def.act(state, "pick", state.card.probes.findIndex(probe => probe.useful)), "");
      continue;
    }
    assert.equal(def.act(state, "form", Object.fromEntries(state.card.parts.map(({ correct }, index) => ["p" + index, correct]))), "");
  }
  assert.deepEqual(state.scores, [100, 100]);
  assert.deepEqual(state.byArea.map(scores => scores[0]), state.maxima);
});

test("el Escudo continúa después de un fallo y luego anula una embocada sin puntos ni carta", () => {
  const def = Kit.games["pong-poderes"];
  const state = def.create(["Ana", "Beto", "Cris", "Dani"], {}, 1);
  state.storage = [0, 1];
  assert.equal(def.act(state, "pick", 2), ""); // Doble de Ana.
  assert.equal(def.act(state, "pick", 2), ""); // Escudo de Beto.
  assert.equal(def.act(state, "pick", 1), ""); // Ana falla.
  assert.equal(def.act(state, "pick", 1), ""); // Beto falla.
  assert.equal(def.act(state, "pick", 0), ""); // Cris emboca.
  assert.deepEqual(state.points, [0, 0]);
  assert.deepEqual(state.storage, [-1, -1]);
  assert.deepEqual(state.queued, [null, null]);
});

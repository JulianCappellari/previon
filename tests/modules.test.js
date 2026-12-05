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

test("cada ficha del catálogo tiene una portada WebP propia", () => {
  const { CATALOG: original } = require("../data.js");
  const images = new Set();
  for (const entry of [...original, ...CATALOG]) {
    assert.match(entry.image, /^(covers\/)?[a-z0-9-]+\.webp$/, entry.id);
    assert.ok(!images.has(entry.image), entry.id + " comparte portada con otro juego");
    images.add(entry.image);
    const file = fs.readFileSync(path.join(__dirname, "..", "assets", entry.image));
    assert.equal(file.toString("ascii", 0, 4), "RIFF", entry.id);
    assert.equal(file.toString("ascii", 8, 12), "WEBP", entry.id);
  }
});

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

test("las fichas modulares cambian la situación de juego con la semilla", () => {
  for (const def of Object.values(Kit.games)) {
    const opts = Object.fromEntries((def.options || []).map(option => [option.name, option.default]));
    const count = Math.max(def.min, Math.min(def.max || 8, 6));
    const players = Array.from({ length: count }, (_, i) => "J" + (i + 1));
    const situations = new Set();
    for (let seed = 1; seed <= 12 && situations.size < 2; seed++) {
      const { seed: runtimeSeed, initialSeed, contentSeen, contentSeries, plannedDraws, watch, until, ...situation } =
        def.create(players, opts, seed * 7919);
      situations.add(JSON.stringify(situation));
    }
    assert.ok(situations.size > 1, def.id);
  }
});

test("los bancos numéricos nuevos tienen resultados alcanzables y enunciados únicos", () => {
  for (const id of ["allIn", "interval", "stocks"]) {
    const questions = Kit.numericalCases(id);
    const prompts = new Set();
    for (const entry of questions) {
      const [text, value] = Array.isArray(entry) ? entry : [entry.q, entry.a];
      assert.ok(!prompts.has(text), text);
      prompts.add(text);
      assert.ok(Number.isFinite(value) && value >= 0, text);
      if (id === "allIn") assert.ok(Number.isInteger(value) && value >= entry.lo && value <= entry.hi, text);
      if (id === "stocks") assert.ok(Number.isFinite(entry.tol) && entry.tol > 0, text);
    }
    assert.ok(prompts.size >= 650, id);
  }
});

test("clasificación de terceros y conversión por sede se corrigen desde los datos publicados", () => {
  const read = ({ options, correct }) => options[correct];
  const teams = ["A", "B", "C", "D"];
  const thirdPlace = Kit.footballExpansion("tabla-cuadro").filter(card => card.title.startsWith("Mejores terceros"));
  assert.ok(thirdPlace.length >= 300);
  const precedes = (a, b) => a[1] > b[1] ||
    a[1] === b[1] && (a[2] > b[2] || a[2] === b[2] && (a[3] > b[3] ||
      a[3] === b[3] && (a[4] < b[4] || a[4] === b[4] && a[0] < b[0])));
  const positions = rows => rows.map(row => [row[0], rows.filter(other => precedes(other, row)).length]);
  const qualified = ranks => teams.filter(team => ranks.some(([name, pos]) => name === team && pos < 2)).join(" y ");
  for (const card of thirdPlace) {
    const rows = card.table.slice(1).map(([name, ...data]) => [name, ...data.map(Number)]);
    const original = positions(rows);
    const [winner] = original.find(([, pos]) => pos === 0);
    const penalty = card.parts[2].label.match(/a ([A-D]) le quitan (\d+)/);
    assert.ok(penalty, card.title);
    assert.equal(penalty[1], winner, card.title);
    const revised = positions(rows.map(([name, pts, ...data]) =>
      [name, pts - (name === penalty[1] ? Number(penalty[2]) : 0), ...data]));
    assert.deepEqual(card.parts.map(read), [winner, qualified(original), qualified(revised)], card.title);
    assert.notEqual(qualified(original), qualified(revised), card.title);
  }

  const venue = Kit.footballExpansion("laboratorio-numeros").filter(card => card.title.startsWith("Local, visitante y total"));
  assert.ok(venue.length >= 500);
  const winnerOf = (a, b) => a === b ? "Empate" : a > b ? "A" : "B";
  for (const card of venue) {
    const [[ah, at], [av, avT], [bh, bt], [bv, bvT]] = card.table.slice(1).map(row => row.slice(2).map(Number));
    const home = winnerOf(ah * bt, bh * at);
    const away = winnerOf(av * bvT, bv * avT);
    const total = winnerOf((ah + av) * (bt + bvT), (bh + bv) * (at + avT));
    const weighted = winnerOf((ah * avT + av * at) * bt * bvT, (bh * bvT + bv * bt) * at * avT);
    assert.deepEqual(card.parts.map(read), [home, away, total, weighted], card.title);
    assert.notEqual(total, weighted, card.title);
  }
});

test("Sobreviviente alterna familias, conserva el duelo guardado y no confunde un negativo con la respuesta", () => {
  const id = "sobreviviente", game = Kit.games[id];
  const roster = ["Ana", "Beto", "Cami", "Dani", "Eva"];
  const history = new Map();
  const storage = { read: key => history.get(key), write: (key, value) => history.set(key, value) };
  const families = new Set();
  const texts = new Set();
  try {
    for (let i = 0; i < 48; i++) {
      Kit.useDrawStorage(storage);
      const state = game.create(roster, {}, Kit.nextSeed(id, () => 79));
      const [text, options, correct] = state.question;
      assert.equal(new Set(options).size, 7);
      assert.ok(options[correct]);
      assert.ok(!texts.has(text), text);
      texts.add(text);
      families.add(text.includes("va inmediatamente") ? "orden" : text.includes("Buscá una ficha") ? "rasgos" : "cálculo");
    }
    assert.equal(families.size, 3);
  } finally {
    Kit.useDrawStorage(null);
  }
  const state = game.create(roster, {}, 32);
  Object.assign(state, { phase: "duelq", out: [false, false, true, true, true], duel: { n: 0, ans: {} }, duelQ: 0, cursor: 0 });
  const saved = JSON.parse(JSON.stringify(state));
  assert.match(game.view(saved).body, /capital de Australia/);
  assert.equal(game.act(saved, "duelans", { a: "Canberra" }), "");
  assert.equal(game.act(saved, "duelans", { a: "Otro" }), "");
  assert.deepEqual(saved.winners, [0]);

  const duel = game.create(roster, {}, 31);
  Object.assign(duel, { phase: "duelq", out: [false, false, true, true, true], duel: { n: 0, ans: {} }, duelQ: 6, cursor: 0 });
  assert.equal(game.act(duel, "duelans", { a: "-4" }), "");
  assert.equal(game.act(duel, "duelans", { a: "4" }), "");
  assert.deepEqual(duel.winners, [1]);
});

for (const def of Object.values(Kit.games)) {
  const options = def.options || [];
  const defaults = Object.fromEntries(options.map(option => [option.name, option.default]));
  test(def.id + " se juega de punta a punta con distintas mesas", () => verifyGame(def, defaults));
  for (const option of options) {
    for (const { label, value } of option.choices.filter(choice => choice.value !== option.default)) {
      test(def.id + " · " + label + " se juega de punta a punta", () => verifyGame(def, { ...defaults, [option.name]: value }));
    }
  }
}

test("el historial del navegador evita repetir preguntas al volver a armar la mesa", () => {
  const browserData = new Map();
  const storage = {
    read: key => browserData.has(key) ? JSON.parse(browserData.get(key)) : null,
    write: (key, value) => browserData.set(key, JSON.stringify(value))
  };
  const def = Kit.games["tribunas-gemelas"];
  const players = ["Ana", "Beto"];
  try {
    const seen = new Set();
    for (let replay = 0; replay < 4; replay++) {
      Kit.useDrawStorage(storage);
      const roundSeed = Kit.nextSeed(def.id, () => 42);
      const state = def.create(players, {}, roundSeed);
      assert.equal(state.initialSeed, roundSeed);
      state.deck.forEach((card, i) => {
        assert.ok(!seen.has(card.title), card.title + " se repitió con preguntas inéditas disponibles");
        seen.add(card.title);
        Kit.showDraw(state, "tarjetas", i);
      });
    }
    assert.equal(seen.size, 12);
    assert.notEqual(Kit.nextSeed(def.id, () => 42), 42);
    assert.equal(Kit.nextSeed("otra-ficha", () => 42), 42);
  } finally {
    Kit.useDrawStorage(undefined);
  }
});

test("abandonar una partida deja inéditas las cartas reservadas y no mostradas", () => {
  const values = new Map();
  const storage = { read: key => values.get(key), write: (key, value) => values.set(key, value) };
  const pool = ["A", "B", "C", "D"];
  try {
    Kit.useDrawStorage(storage);
    const state = { id: "reserva", seed: 5 };
    const first = Kit.planDraw(state, "turno", pool, 3);
    Kit.showDraw(state, "turno", 0);
    Kit.useDrawStorage(storage);
    Kit.showDraw(JSON.parse(JSON.stringify(state)), "turno", 0);
    assert.equal(values.get("reserva/turno").length, 1);
    const second = Kit.planDraw({ id: "reserva", seed: 7 }, "turno", pool, 3);
    assert.ok(first.slice(1).every(card => second.includes(card)));
    assert.ok(!second.includes(first[0]));
  } finally {
    Kit.useDrawStorage(undefined);
  }
});

test("un mazo agotado vuelve a usar lo menos reciente y conserva el historial al serializar", () => {
  const state = { id: "prueba", seed: 15 };
  const pool = ["A", "B", "C", "D", "E"];
  const first = Kit.draw(state, "cartas", pool, 3);
  const resumed = JSON.parse(JSON.stringify(state));
  const second = Kit.draw(resumed, "cartas", pool, 3);
  assert.deepEqual(new Set(first.concat(second)), new Set(pool));
  assert.equal(second[2], first[0]);
  assert.ok(second[0] !== first.at(-1));
});

test("una serie procedural recorre todo su espacio y reproduce la secuencia con su semilla", () => {
  const axes = [[1, 2, 3, 4], ["a", "b", "c"], ["I", "II"]];
  const stream = seed => {
    const state = { id: "prueba", seed };
    return Array.from({ length: 25 }, () => Kit.scenario(state, "baraja", axes).join(""));
  };
  const values = stream(21);
  assert.equal(new Set(values.slice(0, 24)).size, 24);
  assert.equal(values[0], values[24]);
  assert.deepEqual(values, stream(21));
});

test("el banco experto de fútbol conserva alternativas únicas y soluciones completas", () => {
  const all = Kit.footballPool();
  assert.ok(all.length >= 900);
  assert.equal(new Set(all.map(card => card.title)).size, all.length);
  for (const card of all) {
    for (const part of card.parts) {
      assert.ok(part.options.length >= 2, card.title);
      assert.equal(new Set(part.options.map(Kit.norm)).size, part.options.length, card.title);
      assert.ok(Number.isInteger(part.correct) && part.options[part.correct], card.title);
    }
    const shuffled = Kit.variedFootballCard(card, { seed: 218 });
    const answer = Object.fromEntries(shuffled.parts.map((part, i) => ["p" + i, part.correct]));
    const probe = shuffled.probes?.findIndex(row => row.useful);
    assert.equal(Kit.footballScore(shuffled, answer, probe), Kit.footballMaximum(shuffled), card.title);
  }
  const boca = all.find(card => card.title === "Tribunas de Boca Juniors");
  assert.ok(boca.parts[0].options.length >= 8);
  assert.equal(boca.parts[0].options[boca.parts[0].correct], "River Plate");
  const seen = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const played = Kit.variedFootballCard(boca, { seed });
    assert.equal(played.parts[0].options.length, 8);
    assert.equal(played.parts[0].options[played.parts[0].correct], "River Plate");
    played.parts[0].options.forEach(option => seen.add(option));
  }
  assert.ok(seen.size > 8, "las alternativas cambian entre partidas");
});

test("las tarjetas escritas a mano suben a ocho opciones con alternativas del mismo dominio", () => {
  const card = Kit.footballPool().find(item => item.title === "Glasgow, El Cairo y Uruguay");
  assert.ok(card);
  for (let seed = 1; seed <= 20; seed++) {
    const played = Kit.variedFootballCard(card, { seed });
    for (const part of played.parts) assert.equal(part.options.length, 8, part.label);
    const rival = played.parts[0];
    assert.equal(rival.options[rival.correct], "Rangers");
    assert.equal(played.parts[1].options[played.parts[1].correct], "Zamalek");
    assert.ok(!rival.options.includes("Hearts"), "no entra un rival alternativo de Celtic");
  }
});

test("las rutas nuevas respetan el bloqueo y tienen el menor costo de su tabla", () => {
  const pool = Kit.footballPool().filter(card => card.title.startsWith("Presión y cobertura"));
  assert.ok(pool.length >= 20);
  for (const card of pool) {
    const edges = card.table.slice(1).map(([edge, cost]) => [...edge.split(" → "), Number(cost)]);
    const walk = (current, path, cost) => current === "Extremo" ? [{ path, cost }] :
      edges.filter(([from, next]) => from === current && !path.includes(next))
        .flatMap(([, next, value]) => walk(next, path.concat(next), cost + value));
    const ranked = walk("Central", ["Central"], 0).sort((a, b) => a.cost - b.cost);
    const best = ranked[0];
    const free = ranked.filter(route => route.path[1] !== best.path[1])[0];
    assert.deepEqual(card.parts.map(({ options, correct }) => options[correct]),
      [best.path.join(" → "), String(best.cost), free.path.join(" → "), String(free.cost - best.cost)]);
  }
});

test("el nivel se adapta y sigue sacando primero las tarjetas inéditas", () => {
  const history = new Map();
  const storage = { read: key => history.get(key), write: (key, value) => history.set(key, value) };
  const def = Kit.games["mapa-futbolero"];
  try {
    Kit.useDrawStorage(storage);
    const seed = { id: "calibracion", seed: 42 };
    assert.equal(Kit.skillTier(seed, "futbol/0"), 2);
    for (let i = 0; i < 3; i++) Kit.recordSkill(seed, "futbol/0", 10, 10);
    assert.equal(Kit.skillTier(seed, "futbol/0"), 3);
    const strong = def.create(["Ana", "Beto"], {}, 31);
    assert.ok(strong.deck.every(card => card.level === 3 || card.parts.length >= 5));
    assert.equal(strong.card.focus.links.length, 3);
    const choice = Kit.planDraw(seed, "test", [1, 2, 3], 1, n => n, n => n);
    assert.deepEqual(choice, [3]);
    Kit.showDraw(seed, "test", 0);
    assert.deepEqual(Kit.planDraw(seed, "test", [1, 2, 3], 1, n => n, n => n), [2]);
    for (let i = 0; i < 12; i++) Kit.recordSkill(seed, "futbol/0", 0, 10);
    Kit.useDrawStorage(storage);
    assert.equal(Kit.skillTier({ id: "otra-ficha" }, "futbol/0"), 1);
    assert.equal(Kit.skillTier(seed, "futbol/4"), 2);
  } finally {
    Kit.useDrawStorage(undefined);
  }
});

test("el grafo exige pruebas para cada cruce y deja una única respuesta válida", () => {
  const { of } = Kit.footballGraph();
  const { nationOf, cups } = Kit.footballGraphData;
  const bank = Kit.footballInferences("conexiones-plantel").filter(card => card.title.startsWith("Trayectoria y camiseta"));
  assert.ok(bank.length >= 20);
  for (const { title, parts: [part] } of bank) {
    const [club, nation] = title.replace("Trayectoria y camiseta · ", "").split(" / ");
    assert.equal(part.options.filter(name => of.get(name).has(club) && nationOf[name] === nation).length, 1, title);
    assert.ok(part.options.some(name => of.get(name).has(club) && nationOf[name] !== nation), title);
    assert.ok(part.options.some(name => !of.get(name).has(club) && nationOf[name] === nation), title);
    assert.equal(nationOf[part.options[part.correct]], nation);
    assert.ok(of.get(part.options[part.correct]).has(club));
  }
  for (const id of ["archivo-selecciones", "un-caso-alcanza"]) {
    const cards = Kit.footballInferences(id);
    assert.ok(cards.length >= 40);
    for (const { title, parts } of cards) {
      const [year, club, stage] = title.split(" · ")[1].split(" / ");
      const nation = cups.find(row => row[0] === Number(year))[stage === "campeón" ? 2 : 3];
      const person = id === "archivo-selecciones" ? parts[1] : parts[0];
      const proof = id === "archivo-selecciones" ? parts[0] : parts[1];
      assert.equal(proof.options[proof.correct], nation, title);
      const candidates = person.options.filter(name => nationOf[name] === nation && of.get(name).has(club));
      assert.deepEqual(candidates, [person.options[person.correct]], title);
    }
  }
});

test("el recorrido distingue caminos mínimos empatados y respeta vetos y nodos quemados", () => {
  const adjacency = {
    A: [{ to: "B", via: "uno" }, { to: "B", via: "otro" }, { to: "C", via: "dos" }],
    B: [{ to: "D", via: "tres" }], C: [{ to: "D", via: "cuatro" }, { to: "E", via: "cinco" }]
  };
  const neighbors = node => adjacency[node] || [];
  const tied = Kit.routesFrom(neighbors, "A").routeTo("D");
  assert.equal(tied.distance, 2);
  assert.equal(tied.unique, false);
  const limited = Kit.routesFrom(neighbors, "A", { blocked: new Set(["C"]), prohibited: new Set(["uno"]) });
  assert.deepEqual(limited.routeTo("D"), { distance: 2, unique: true,
    steps: [{ from: "A", to: "B", via: "otro" }, { from: "B", to: "D", via: "tres" }] });
  assert.equal(limited.distanceTo("E"), Infinity);
});

test("Hilo Rojo actualiza el atajo y permite salir si se cierran todas las rutas", () => {
  const def = Kit.games["hilo-rojo"];
  const s = def.create(["Ana", "Beto", "Carla"], {}, 113);
  Object.assign(s, { origin: "Totti", dest: "Batistuta", chain: ["Totti"], burned: ["Totti"],
    closedNode: null, optimal: 1, vetoes: [{ via: "Roma", left: 1 }] });
  assert.match(def.act(s, "hint", ""), /no queda una ruta abierta/);
  assert.equal(s.cards[0].hint, 1);
  assert.match(def.view(s).body, /Pasar turno/);
  assert.equal(def.act(s, "wait", ""), "");
  assert.equal(def.act(s, "hint", ""), "");
  assert.match(s.hintText, /Batistuta por Roma \(1 paso\)/);
  assert.equal(def.act(s, "link", { name: "Batistuta" }), "");
  assert.match(def.view(s).body, /Totti — Roma — Batistuta/);
  Object.assign(s, { dest: "Mbappé", chain: ["Totti"], burned: ["Totti", "Batistuta"], phase: "play", vetoes: [] });
  assert.equal(def.act(s, "abandon-chain", ""), "");
  assert.equal(def.view(s).title, "Cadena agotada");
});

test("las rutas de Conexiones tienen una solución mínima y un desvío certificado", () => {
  const { of } = Kit.footballGraph();
  const players = [...of];
  const byClub = new Map();
  for (const [name, clubs] of players) for (const club of clubs) {
    if (!byClub.has(club)) byClub.set(club, []);
    byClub.get(club).push(name);
  }
  function distance(from, to, blocked) {
    const seen = new Set([from, blocked]);
    let layer = [from], hops = 0;
    while (layer.length && !layer.includes(to)) {
      layer = [...new Set(layer.flatMap(club => byClub.get(club).flatMap(name => [...of.get(name)])))].filter(club => !seen.has(club));
      layer.forEach(club => seen.add(club));
      hops++;
    }
    return layer.length ? hops : Infinity;
  }
  const cards = Kit.footballInferences("conexiones-plantel").filter(card => card.routeEvidence);
  assert.ok(cards.length >= 60);
  for (const { routeEvidence: { from, to, bridge, first, second, detour }, parts } of cards) {
    const left = byClub.get(from), right = byClub.get(to);
    assert.ok(!left.some(person => right.includes(person)));
    const possible = left.flatMap(a => right.flatMap(b => [...of.get(a)].filter(club => of.get(b).has(club))
      .map(club => [a, club, b])));
    assert.deepEqual(possible, [[first, bridge, second]]);
    assert.equal(detour, distance(from, to, bridge));
    assert.deepEqual(parts.map(part => part.options[part.correct]), [bridge, first, String(detour)]);
  }
  const edition = Kit.games["conexiones-plantel"].create(["Ana", "Beto"], { edition: 2 }, 21);
  assert.equal(edition.variant, "rutas-desvios");
  assert.ok(edition.deck.every(card => card.routeEvidence));
});

test("el planificador exacto conserva dependencias, considera esperas y detecta ciclos", () => {
  const tasks = [1, 2, 6, 5, 5, 3].map((minutes, index) => ({
    minutes, needs: index === 3 || index === 4 ? [1] : index === 5 ? [3, 4] : []
  }));
  const schedule = Kit.solveSchedule(tasks, 2);
  assert.equal(schedule.total, 13);
  assert.equal(schedule.critical, 10);
  assert.equal(schedule.plan.length, tasks.length);
  const byTask = new Map(schedule.plan.map(job => [job.index, job]));
  for (const job of schedule.plan) {
    assert.equal(job.end - job.start, tasks[job.index].minutes);
    assert.ok(tasks[job.index].needs.every(index => byTask.get(index).end <= job.start));
  }
  for (let time = 0; time < schedule.total; time++) {
    assert.ok(schedule.plan.filter(job => job.start <= time && time < job.end).length <= 2);
  }
  assert.equal(Kit.solveSchedule([{ minutes: 2, needs: [1] }, { minutes: 1, needs: [0] }], 2), null);
});

test("Ensayo contrarreloj descarta empates y conserva las rondas inéditas al abandonar", () => {
  const bank = Kit.rehearsalCases();
  assert.ok(bank.length >= 180);
  assert.equal(new Set(bank.map(card => card.id)).size, bank.length);
  for (const card of bank) {
    const best = card.options[card.winner].result.total;
    assert.ok(best < card.baseline.total);
    assert.ok(card.options.every(option => option.index === card.winner || option.result.total > best));
  }
  const storage = new Map();
  Kit.useDrawStorage({ read: key => storage.get(key), write: (key, value) => storage.set(key, value) });
  try {
    const def = Kit.games["ensayo-contrarreloj"];
    const s = def.create(["Ana", "Beto"], {}, 521);
    const next = def.create(["Ana", "Beto"], {}, 521);
    assert.notEqual(s.deck[0].id, next.deck[0].id);
    assert.equal(storage.get("ensayo-contrarreloj/ensayos").length, 2);
  } finally { Kit.useDrawStorage(undefined); }
});

test("Ensayo ajusta el próximo caso sin revelar los aciertos privados antes del cierre", () => {
  const def = Kit.games["ensayo-contrarreloj"];
  const storage = new Map();
  Kit.useDrawStorage({ read: key => storage.get(key), write: (key, value) => storage.set(key, value) });
  try {
    const strong = def.create(["Ana", "Beto"], {}, 71);
    assert.equal(strong.deck[0].level, 2);
    assert.equal(strong.deck.length, 1);
    assert.equal(def.act(strong, "pick", 0), "");
    const { winner, options } = strong.deck[0];
    const answer = { area: winner, finish: options[winner].result.total };
    assert.equal(def.act(strong, "form", answer), "");
    assert.doesNotMatch(def.view(strong).body, /La mesa acertó/);
    assert.equal(def.act(strong, "form", answer), "");
    assert.match(def.view(strong).body, /La mesa acertó el refuerzo en 2 de 2/);
    assert.deepEqual(strong.scores, [3, 3]);
    const resumed = JSON.parse(JSON.stringify(strong));
    assert.equal(def.act(resumed, "pick", 0), "");
    assert.equal(resumed.deck[1].level, 3);
    assert.notEqual(resumed.deck[1].id, resumed.deck[0].id);
    assert.equal(storage.get("ensayo-contrarreloj/ensayos").length, 2);

    const weak = def.create(["Ana", "Beto"], {}, 71);
    const other = weak.deck[0].options.find(option => option.index !== weak.deck[0].winner);
    assert.equal(def.act(weak, "pick", 0), "");
    for (let seat = 0; seat < 2; seat++) assert.equal(def.act(weak, "form", { area: other.index, finish: other.result.total }), "");
    assert.deepEqual(weak.feedback, { choices: 0, estimates: 2 });
    assert.equal(def.act(weak, "pick", 0), "");
    assert.equal(weak.deck[1].level, 1);
  } finally { Kit.useDrawStorage(undefined); }
});

test("una partida anterior de Ensayo conserva el caso que ya tenía reservado", () => {
  const def = Kit.games["ensayo-contrarreloj"];
  const s = def.create(["Ana", "Beto"], {}, 19);
  delete s.adaptive;
  delete s.feedback;
  s.deck = Kit.rehearsalCases().slice(0, 3);
  s.phase = "result";
  const reserved = s.deck[1].id;
  assert.equal(def.act(s, "pick", 0), "");
  assert.equal(s.deck[s.round].id, reserved);
  assert.equal(def.act(s, "pick", 0), "");
  const { winner, options } = s.deck[s.round];
  assert.equal(def.act(s, "form", { area: winner, finish: options[winner].result.total }), "");
});

test("el motor de reparto reasigna roles y comprueba que sólo una capacitación arregla el grupo", () => {
  assert.deepEqual(Kit.maximumMatching([["A", "B"], ["A"]]), [{ person: 0, role: "B" }, { person: 1, role: "A" }]);
  const sizes = new Set();
  for (let seed = 0; seed < 40; seed++) {
    const puzzle = Kit.rehearsalCast(seed);
    sizes.add(puzzle.cast.length);
    assert.equal(puzzle.before.length, puzzle.cast.length - 1);
    const winner = puzzle.fixes[puzzle.correct];
    for (const fix of puzzle.fixes) {
      assert.equal(fix === winner, fix.matching.length === puzzle.cast.length);
      assert.equal(new Set(fix.matching.map(({ role }) => role)).size, fix.matching.length);
      assert.ok(fix.matching.every(({ person, role }) => puzzle.choices[person].includes(role) || person === fix.person && role === fix.role));
    }
  }
  assert.deepEqual([...sizes].sort(), [5, 6]);
});

test("los casos de reparto certifican el cuello de botella y la única capacitación", () => {
  for (const size of [5, 6, 7]) {
    const cards = Kit.repartoCases(size);
    assert.ok(cards.length >= 60);
    assert.equal(new Set(cards.map(card => card.id)).size, cards.length);
    for (const card of cards) {
      assert.equal(card.cast.length, size);
      assert.equal(card.before.length, size - 1);
      assert.equal(card.fixes.length, 5);
      assert.ok(card.bottleneck.people.length > card.bottleneck.roles.length);
      assert.deepEqual(new Set(card.bottleneck.roles), new Set(card.bottleneck.people.flatMap(person => card.choices[person])));
      assert.equal(card.fixes.filter(fix => fix.matching.length === size).length, 1);
      assert.equal(card.fixes[card.correct].matching.length, size);
      assert.ok(card.fixes.every(({ person, role }) => !card.choices[person].includes(role)));
    }
  }
});

test("Reparto rechaza roles duplicados, puntúa cualquier reparto válido y escala la segunda ronda", () => {
  const def = Kit.games["reparto-emergencia"];
  const s = def.create(["Ana", "Beto"], {}, 19);
  assert.equal(def.act(s, "pick", 0), "");
  const card = s.card;
  const duplicate = Object.fromEntries(card.cast.map((_, index) => ["role" + index, 0]));
  assert.match(def.act(s, "form", { training: card.correct, ...duplicate }), /rol distinto/);
  assert.equal(s.cursor, 0);
  const fix = card.fixes[card.correct];
  const fields = Object.fromEntries(fix.matching.map(({ person, role }) => ["role" + person, card.roleNames.indexOf(role)]));
  assert.equal(def.act(s, "form", { training: card.correct, ...fields }), "");
  assert.doesNotMatch(def.view(s).body, /Ver un reparto posible/);
  assert.equal(def.act(s, "form", { training: card.correct, ...fields }), "");
  assert.deepEqual(s.scores, [5, 5]);
  assert.match(def.view(s).body, /Ver un reparto posible/);
  assert.equal(def.act(s, "pick", 0), "");
  assert.equal(s.card.cast.length, 7);
});

test("la Copa completa los recorridos para todas las mesas y ritmos compatibles", () => {
  const byId = new Map(CATALOG.map(entry => [entry.id, entry]));
  for (let size = 3; size <= 12; size++) {
    for (const count of [3, 5, 7]) {
      for (const pace of ["variado", "agil", "estrategico"]) {
        const plan = Kit.planCup(CATALOG, { size, count, seed: 273, pace });
        assert.equal(new Set(plan.games).size, count);
        assert.ok(plan.families.length >= Math.min(count, 4));
        assert.equal(plan.unfamiliar, count);
        let min = 0, max = 0;
        for (const id of plan.games) {
          const { min: lower, max: upper, category, time, device } = byId.get(id);
          const { coop, unranked } = Kit.games[id];
          assert.ok(size >= lower && size <= upper);
          assert.ok(!coop && !unranked && category !== "Cooperación");
          assert.match(device, /^1 celu\b/);
          const match = /^(\d+)(?:–(\d+))? min$/.exec(time);
          min += Number(match[1]);
          max += Number(match[2] || match[1]);
        }
        assert.deepEqual([plan.minMinutes, plan.maxMinutes], [min, max]);
      }
    }
  }
  assert.equal(Kit.planCup([], { size: 3, count: 7, seed: 273 }), null);
});

test("la Copa reproduce una ruta por semilla y prioriza juegos que la mesa no acaba de jugar", () => {
  const options = { size: 6, count: 5, seed: 454, pace: "variado" };
  const first = Kit.planCup(CATALOG, options);
  assert.deepEqual(first, Kit.planCup([...CATALOG].reverse(), options));
  const next = Kit.planCup(CATALOG, { ...options, history: first.games });
  assert.equal(next.unfamiliar, options.count);
  const alternative = Kit.planCup(CATALOG, { ...options, previous: first.games });
  assert.ok(alternative.games.every(id => !first.games.includes(id)));
  const quick = Kit.planCup(CATALOG, { ...options, pace: "agil" });
  assert.ok(quick.minMinutes + quick.maxMinutes <= first.minMinutes + first.maxMinutes);
});

test("el límite de Copa acepta el mínimo viable y rechaza cualquier máximo inferior", () => {
  for (let size = 3; size <= 12; size++) {
    for (const count of [3, 5, 7]) {
      const upper = CATALOG.filter(entry => {
        const def = Kit.games[entry.id];
        return !def.coop && !def.unranked && entry.category !== "Cooperación" && size >= entry.min && size <= entry.max &&
          /^1 celu\b/.test(entry.device) && /min$/.test(entry.time);
      }).map(entry => Number(entry.time.match(/(\d+) min$/)[1])).sort((a, b) => a - b);
      const minimum = upper.slice(0, count).reduce((total, max) => total + max, 0);
      assert.equal(Kit.minimumCupTime(CATALOG, size, count), minimum);
      const context = { size, count, pace: "estrategico", seed: 60 };
      assert.equal(Kit.planCup(CATALOG, { ...context, limit: minimum - 1 }), null);
      const route = Kit.planCup(CATALOG, { ...context, limit: minimum });
      assert.equal(route.maxMinutes, minimum);
      assert.equal(new Set(route.games).size, count);
    }
  }
});

test("la Copa se inclina por las preferencias de la mesa dentro del tope de tiempo", () => {
  const ids = ["bomba-reglas", "censo", "el-oraculo", "coartada"];
  const catalog = CATALOG.filter(entry => ids.includes(entry.id))
    .map(entry => ({ ...entry, category: "Lógica", time: "5 min" }));
  const favorite = "censo";
  const opinions = Array.from({ length: 24 }, () => ({ id: favorite, rating: 1 }));
  let neutral = 0;
  let learned = 0;
  for (let seed = 0; seed < 30; seed++) {
    const options = { size: 6, count: 3, seed, limit: 15 };
    if (Kit.planCup(catalog, options).games.includes(favorite)) neutral++;
    const result = Kit.planCup(catalog, { ...options, opinions });
    if (result.games.includes(favorite)) {
      learned++;
      assert.equal(result.favorites[favorite], "game");
    }
    const longFavorite = new Map([[favorite, { min: 10, max: 10 }]]);
    const constrained = Kit.planCup(catalog, { ...options, opinions, estimates: longFavorite });
    assert.ok(!constrained.games.includes(favorite));
    assert.equal(constrained.maxMinutes, 15);
  }
  assert.ok(learned > neutral, JSON.stringify({ learned, neutral }));
});

test("Hipótesis guía pruebas distintas que reducen las reglas compatibles al publicarse", () => {
  const def = Kit.games.hipotesis;
  const s = def.create(["Ana", "Beto", "Carla"], {}, 113);
  const preview = Kit.hypothesisExperiment(s.board, Kit.rng({ seed: 12 }));
  assert.ok(preview.pass > 0 && preview.pass < preview.total);
  assert.ok(s.board.every(row => JSON.stringify(row.t) !== JSON.stringify(preview.t)));
  assert.notEqual(JSON.stringify(Kit.hypothesisExperiment(s.board, Kit.rng({ seed: 12 }), [preview.t]).t), JSON.stringify(preview.t));
  const original = JSON.stringify(s.board);
  const budget = s.credits[0];
  assert.match(def.act(s, "turn", { a: "hyp", h: 1.5 }), /Elegí una hipótesis/);
  assert.equal(def.act(s, "guide", ""), "");
  assert.equal(def.act(s, "guide", ""), "");
  assert.equal(JSON.stringify(s.board), original);
  assert.notDeepEqual(s.acts[0].t, s.acts[1].t);
  assert.equal(s.credits[0], budget - 1);
  assert.equal(def.act(s, "turn", { a: "pass" }), "");
  assert.equal(s.phase, "result");
  assert.equal(s.res.inference.before, preview.total);
  assert.ok(s.res.inference.after < preview.total);
  assert.equal(s.board.filter(row => row.tag.startsWith("guía de")).length, 2);
  assert.match(def.view(s).body, /Reglas compatibles al inicio y al cierre/);
});

test("los aciertos de Hipótesis se registran como proporción anónima de la ronda", () => {
  const def = Kit.games.hipotesis;
  const s = def.create(["Ana", "Beto", "Carla"], {}, 89);
  assert.equal(def.act(s, "turn", { a: "hyp", h: s.rule }), "");
  assert.equal(def.act(s, "turn", { a: "pass" }), "");
  assert.equal(def.act(s, "turn", { a: "pass" }), "");
  assert.deepEqual(s.skill["logica/hipotesis"], [1]);
  assert.ok(s.scores[0] > 0);
});

test("Practicar exige evidencia y conserva compatibilidad, tiempo, filtro y rotación", () => {
  const original = require("../data.js").CATALOG;
  const catalog = [...original, ...CATALOG];
  const storage = new Map();
  Kit.useDrawStorage({ read: key => storage.get(key), write: (key, value) => storage.set(key, value) });
  try {
    const state = {};
    for (let i = 0; i < 3; i++) {
      Kit.recordSkill(state, "logica/hipotesis", 0, 10);
      Kit.recordSkill(state, "logica/codigo", 5, 10);
      Kit.recordSkill(state, "futbol/4/tablas", 10, 10);
    }
    Kit.recordSkill(state, "ensayo/refuerzos", 0, 10);
    const practice = Kit.practiceGoals();
    assert.deepEqual(new Set(practice.keys()), new Set(["hipotesis", "codigo"]));
    assert.deepEqual(practice.get("hipotesis"), { label: "deducir reglas", accuracy: 0, samples: 3 });
    const options = { size: 3, seed: 88, practice };
    const pick = Kit.recommendGame(catalog, options);
    assert.equal(pick.id, "hipotesis");
    assert.deepEqual(pick.training, practice.get("hipotesis"));
    assert.equal(Kit.recommendGame(catalog, { ...options, shown: [pick.id] }).id, "codigo");
    assert.equal(Kit.recommendGame(catalog, { ...options, limit: 15 }).id, "codigo");
    assert.equal(Kit.recommendGame(catalog, { ...options, size: 2 }).id, "codigo");
    assert.equal(Kit.recommendGame(catalog, { ...options, allowed: new Set(["reparto-emergencia"]) }), null);
  } finally { Kit.useDrawStorage(undefined); }
});

test("Sorprendeme respeta mesa, filtro y máximo de minutos incluso con un favorito incompatible", () => {
  const allowed = new Set(["el-oraculo", "bomba-reglas", "codigo-bunker", "prode-banda", "pong-poderes"]);
  const history = Array.from({ length: 12 }, () => ({ id: "codigo-bunker", rating: 1 }));
  const options = { size: 12, limit: 6, allowed, history };
  for (let seed = 0; seed < 24; seed++) {
    const result = Kit.recommendGame(CATALOG, { ...options, seed });
    assert.ok(["el-oraculo", "bomba-reglas"].includes(result.id));
  }
  assert.equal(Kit.recommendGame(CATALOG, { ...options, limit: 4 }), null);
  assert.equal(Kit.recommendGame(CATALOG, { ...options, allowed: new Set(["prode-banda", "pong-poderes"]) }), null);
});

test("Sorprendeme recorre las opciones antes de repetir y deja fuera los juegos recientes si puede", () => {
  const ids = ["el-oraculo", "bomba-reglas", "interruptor"];
  const history = ids.slice(0, 2).map(id => ({ id }));
  const options = { size: 6, seed: 42, allowed: new Set(ids), history };
  const first = Kit.recommendGame(CATALOG, options);
  assert.equal(first.id, "interruptor");
  assert.deepEqual(first, Kit.recommendGame([...CATALOG].reverse(), options));
  const shown = [];
  for (const _ of ids) {
    const result = Kit.recommendGame(CATALOG, { ...options, shown });
    assert.equal(result.restart, false);
    assert.ok(!shown.includes(result.id));
    shown.push(result.id);
  }
  const recycled = Kit.recommendGame(CATALOG, { ...options, shown });
  assert.ok(recycled.restart);
  assert.notEqual(recycled.id, shown.at(-1));
});

test("Sorprendeme transfiere preferencias a la misma familia y usa solo opiniones explícitas", () => {
  const allowed = new Set(["bomba-reglas", "el-oraculo"]);
  const train = rating => Array.from({ length: 6 }, (_, i) => ({ id: "interruptor", seed: i, rating }));
  for (let seed = 1; seed <= 16; seed++) {
    const options = { size: 6, seed, allowed };
    const positive = Kit.recommendGame(CATALOG, { ...options, history: train(1) });
    const negative = Kit.recommendGame(CATALOG, { ...options, history: train(-1) });
    const invalid = Kit.recommendGame(CATALOG, { ...options, history: train(99) });
    assert.deepEqual([positive.id, positive.favorite], ["bomba-reglas", "family"]);
    assert.equal(negative.id, "el-oraculo");
    assert.equal(invalid.favorite, null);
  }
});

test("los tiempos registrados se limitan al modo estándar y a intervalos plausibles", () => {
  const config = CATALOG.find(entry => entry.id === "interruptor");
  const state = { id: config.id, mod: true, opts: {}, players: ["A", "B", "C", "D"], activeMs: 0 };
  assert.ok(Kit.trackDuration(config, state));
  assert.equal(Kit.trackDuration(config, { ...state, opts: { [config.options[0].name]: "otra-edicion" } }), false);
  assert.deepEqual(Kit.measuredPlay(config, state), {});
  Kit.bumpPlayTime(state, -1);
  Kit.bumpPlayTime(state, 6 * 60_000);
  assert.deepEqual(Kit.measuredPlay(config, state), { size: 4, activeMs: 360_000 });
  Kit.bumpPlayTime(state, 60 * 60_000);
  assert.equal(state.activeMs, 21 * 60_000);
  assert.deepEqual(Kit.measuredPlay(config, { ...state, activeMs: 61 * 60_000 }), {});
});

test("la estimación robusta requiere tres muestras de la misma mesa y resiste un tiempo extremo", () => {
  const config = CATALOG.find(entry => entry.id === "el-oraculo");
  const samples = [6, 7, 6, 20].map((minutes, index) => ({ id: config.id, seed: index, size: 6, activeMs: 60_000 * minutes }));
  const mixed = [samples[0], { ...samples[1], size: 12 }, { ...samples[2], activeMs: 3 }, samples[3]];
  assert.equal(Kit.playTimeEstimates(CATALOG, 6, mixed).size, 0);
  const estimate = Kit.playTimeEstimates(CATALOG, 6, samples).get(config.id);
  assert.deepEqual(estimate, { min: 4, max: 7, samples: 4 });
  assert.equal(Kit.playTimeEstimates(CATALOG, 12, samples).size, 0);
});

test("el recomendador y la Copa usan el mismo rango estimado para tiempo disponible y ruta", () => {
  const ids = ["el-oraculo", "bomba-reglas", "interruptor"];
  const options = { allowed: new Set(ids.slice(0, 1)), size: 6, limit: 10, seed: 26 };
  assert.equal(Kit.recommendGame(CATALOG, options).id, ids[0]);
  const history = [16, 17, 17, 18, 18, 19].map(minutes => ({ id: ids[0], size: 6, activeMs: minutes * 60_000 }));
  const estimates = Kit.playTimeEstimates(CATALOG, options.size, history);
  assert.equal(Kit.recommendGame(CATALOG, { ...options, estimates }), null);
  const catalog = CATALOG.filter(entry => ids.includes(entry.id));
  const cupOptions = { size: options.size, seed: options.seed, count: 3 };
  const baseline = Kit.planCup(catalog, cupOptions);
  const local = Kit.planCup(catalog, { ...cupOptions, estimates });
  const time = estimates.get(ids[0]);
  assert.deepEqual([local.minMinutes, local.maxMinutes], [baseline.minMinutes - 3 + time.min, baseline.maxMinutes - 5 + time.max]);
  assert.equal(Kit.planCup(catalog, { ...cupOptions, estimates, limit: baseline.maxMinutes }), null);
});

test("el diagnóstico de fútbol distingue pruebas, vínculos y posiciones que pierden puntos", () => {
  const parts = [0, 1, 2, 3].map(correct => ({ correct }));
  const linked = { parts, pairs: 2, focus: { kind: "pair", links: [0, 1, 3] } };
  const report = Kit.footballGrade(linked, { p0: 1, p1: 1, p2: 2, p3: 3 });
  assert.deepEqual([report.raw, report.points, report.linkedLoss, report.focusLoss], [2, 0, 1, 2]);
  assert.equal(Kit.footballFocusedScore(linked, { p0: 0, p1: 1, p2: 2, p3: 3 }), 4);
  const order = { parts, order: true, focus: { kind: "order", position: 0 } };
  const ordered = Kit.footballGrade(order, { p0: 1, p1: 0, p2: 2, p3: 3 });
  assert.deepEqual([ordered.points, ordered.missedPairs, ordered.focusLoss], [3, 1, 2]);
  assert.equal(Kit.footballGrade(order, { p0: 1, p1: 1, p2: 2, p3: 3 }), null);
  const probe = { parts: parts.slice(0, 1), probes: [{ useful: false }, { useful: true }], focus: { kind: "probe" } };
  assert.equal(Kit.footballGrade(probe, { p0: 0 }, 0).focusLoss, 1);
  assert.equal(Kit.footballFocusedScore(probe, { p0: 0 }, 1), 2);
});

test("All In no muestra la explicación antes del cierre y las pistas admiten la respuesta", () => {
  const def = Kit.games["all-in"];
  const state = def.create(["Ana", "Beto", "Cris"], {}, 11);
  const { a, src } = state.q;
  assert.ok(!def.view(state).body.includes(src));
  const [lower, upper] = state.pub[0].match(/\d+/g).map(Number);
  const [divisor, rest] = state.pub[1].match(/\d+/g).map(Number);
  assert.ok(a >= lower && a <= upper);
  assert.equal(a % divisor, rest);
  assert.equal([...String(a)].reduce((sum, digit) => sum + Number(digit), 0) % 4, Number(state.pub[2].match(/resto (\d+)/)[1]));
});

test("los dilemas están disponibles y el debate toma el mismo banco", () => {
  const bank = Kit.dilemmaOptions();
  assert.ok(bank.length >= 284);
  const debate = Kit.games["minoria-ruidosa"].create(["Ana", "Beto", "Cris"], {}, 42);
  assert.ok(debate.deck.every(card => bank.some(pair => pair.join("\n") === card.join("\n"))));
});

test("el pronóstico de mesa descuenta el voto propio y el de quien protagoniza", () => {
  const def = Kit.games["que-preferis"];
  const state = def.create(["Ana", "Beto", "Cris", "Dani"], {}, 42);
  const play = values => def.act(state, "pick", values);
  assert.equal(play({ a: 0 }), "");
  assert.match(play({ a: 0, p: 0, group: 3 }), /pronóstico/);
  assert.equal(play({ a: 0, p: 0, group: 1, stake: 1 }), "");
  assert.equal(play({ a: 1, p: 0, group: 1 }), "");
  assert.equal(play({ a: 0, p: 1, group: -1, stake: 2 }), "");
  const { groupWin: win, groupLoss: loss } = state;
  assert.deepEqual(state.scores, [1, 2 + win, 1 - loss, -2]);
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

test("el prode exacto usa los goles para determinar el desenlace y pagar el premio extra", () => {
  const def = Kit.games["prode-banda"];
  const state = def.create(["Ana", "Beto"], { mode: 1 }, 4);
  const play = values => def.act(state, "form", values);
  assert.match(play({ m0: "A – B", m1: "B vs A", m2: "C – D", m3: "E – F" }), /distintos/);
  assert.equal(play({ m0: "A – B", m1: "C – D", m2: "E – F", m3: "G – H" }), "");
  const scores = { home0: 2, away0: 0, home1: 0, away1: 1, home2: 2, away2: 2, home3: 1, away3: 1 };
  const wagers = { w0: 4, w1: 3, w2: 2, w3: 1 };
  assert.equal(play({ ...scores, ...wagers }), "");
  assert.equal(play({ ...scores, ...wagers, home0: 1, home2: 1 }), "");
  assert.equal(play(scores), "");
  assert.deepEqual(state.scores, [20, 12]);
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
  const slots = state.deck[0];
  const solve = (i, names, nations) => {
    if (i === slots.length) return names;
    for (const [name, nation, ...rest] of Kit.rareRoles[slots[i]][1]) {
      if (names.includes(name) || nations.filter(item => item === nation).length >= 2) continue;
      const found = solve(i + 1, names.concat(name), nations.concat(nation));
      if (found) return found;
    }
    return null;
  };
  const names = solve(0, [], []);
  assert.ok(names, "existe al menos un once válido para la tarjeta");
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

test("el grafo de fútbol genera tarjetas de respuesta única y sin opciones repetidas", () => {
  const { of, clubs } = Kit.footballGraph();
  const cards = Kit.footballGraphMake();
  assert.ok(cards.length >= 800);
  assert.equal(new Set(cards.map(card => card.title)).size, cards.length);
  for (const card of cards) {
    for (const part of card.parts) {
      assert.equal(new Set(part.options).size, part.options.length, card.title);
      assert.equal(part.correct, 0);
    }
    const [first, second] = card.parts;
    if (card.title.startsWith("Intruso")) {
      const player = first.label.replace("¿Qué club NO integra la carrera de ", "").replace("?", "");
      assert.ok(!of.get(player).has(first.options[0]), card.title);
      assert.ok(first.options.slice(1).every(club => of.get(player).has(club)), card.title);
      assert.ok(clubs.get(first.options[0]).has(second.options[0]), card.title);
      assert.ok(second.options.slice(1).every(name => !of.get(name).has(first.options[0])), card.title);
    } else if (card.title.startsWith("Eslabón")) {
      const [a, b] = card.title.replace("Eslabón · ", "").split(" y ");
      const both = [...of.keys()].filter(name => of.get(name).has(a) && of.get(name).has(b));
      assert.deepEqual(both, [first.options[0]], card.title);
      assert.ok(first.options.slice(1).every(name => !(of.get(name).has(a) && of.get(name).has(b))), card.title);
    } else {
      const answer = first.options[0];
      const [x, y] = card.title.replace("Club en común · ", "").split(" y ");
      assert.ok(of.get(x).has(answer) && of.get(y).has(answer), card.title);
      assert.ok(first.options.slice(1).every(club => !(of.get(x).has(club) && of.get(y).has(club))), card.title);
    }
  }
});

test("el grafo de selecciones y Mundiales no repite opciones ni contradice sus tablas", () => {
  const { nationOf, cups } = Kit.footballGraphData;
  const confederations = Kit.footballConfederations;
  const plant = Kit.footballGraphCards("conexiones-plantel").filter(card => /^(Camiseta de|Selección y club|Cinco camisetas|Una de otra)/.test(card.title));
  assert.ok(plant.length >= 200);
  for (const card of plant) {
    for (const part of card.parts) assert.equal(new Set(part.options).size, part.options.length, card.title + " · " + part.label);
    const [first, second] = card.parts;
    if (card.title.startsWith("Camiseta de")) {
      const nation = /mayor de (.+)\?$/.exec(first.label)[1];
      assert.equal(nationOf[first.options[0]], nation, card.title);
      assert.ok(first.options.slice(1).every(name => nationOf[name] !== nation), card.title);
      const subject = /pertenece (.+)\?$/.exec(second.label)[1];
      assert.equal(second.options[0], nationOf[subject], card.title);
    } else if (card.title.startsWith("Cinco camisetas")) {
      const nation = /para (.+)\?$/.exec(first.label)[1];
      assert.notEqual(nationOf[first.options[0]], nation, card.title);
      assert.ok(first.options.slice(1).every(name => nationOf[name] === nation), card.title);
    } else if (card.title.startsWith("Una de otra")) {
      const conf = /la (.+)\?$/.exec(first.label)[1];
      assert.notEqual(confederations[first.options[0]], conf, card.title);
      assert.ok(first.options.slice(1).every(country => confederations[country] === conf), card.title);
      assert.equal(confederations[first.options[0]], second.options[0], card.title);
    }
  }
  const editions = Kit.footballGraphCards("archivo-selecciones").filter(card => /^Mundial /.test(card.title));
  assert.equal(editions.length, cups.length);
  for (const card of editions) {
    const row = cups.find(item => "Mundial " + item[0] === card.title);
    assert.deepEqual(card.parts.map(part => part.options[0]), [row[2], row[3], row[1]]);
    card.parts.forEach(part => assert.equal(new Set(part.options).size, part.options.length, card.title));
  }
  for (const card of Kit.footballGraphCards("archivo-selecciones").filter(item => /^Final de/.test(item.title))) {
    const [champion, runner] = card.title.replace("Final de ", "").split(" y ");
    const hits = cups.filter(item => item[2] === champion && item[3] === runner);
    assert.equal(hits.length, 1, card.title);
    assert.equal(card.parts[0].options[0], String(hits[0][0]));
  }
  for (const card of Kit.footballGraphCards("el-orden")) {
    const years = card.parts.map(part => cups.filter(item => item[2] === part.options[part.correct]).at(-1)[0]);
    assert.deepEqual(years, years.slice().sort((a, b) => a - b), card.title);
  }
});

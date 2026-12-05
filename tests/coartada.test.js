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
const game = Kit.games.coartada;
const { cases, bank, KINDS, PATTERNS } = game.tools;
const clone = value => JSON.parse(JSON.stringify(value));
const plain = html => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const names = ["Ana", "Beto", "Cami", "Darío"];
const INVALID = /undefined|NaN|\[object|null/;
/* Frases que dan por hechos sucesos no establecidos, apuestan a una hora arbitraria o son ambiguas. */
const BANNED = /en punto|medianoche|intervalo|\.\.\.|por qué esa y no otra|un momento clave|si lo hubo|si es que|si alguien lo|si lo notaron|\balgo\?$|cosa\?$/i;

test("hay un banco propio por escenario, con 15 a 25 preguntas y todos los ejes", () => {
  assert.ok(cases.length >= 26);
  const ids = new Set();
  for (const c of cases) {
    assert.ok(!ids.has(c.id), "id repetido " + c.id); ids.add(c.id);
    for (const key of ["acusacion", "cuando", "dicen", "donde", "franja", "lugar", "hecho"]) assert.ok(typeof c[key] === "string" && c[key].length > 5, c.id + " sin " + key);
    assert.equal(c.ejes.length, 5, c.id + " necesita cinco ejes");
    const all = bank(c);
    let total = 0;
    for (const kind of KINDS) {
      assert.ok(all[kind].length >= 3, c.id + " pocas preguntas de " + kind);
      for (const level of [1, 2, 3]) assert.ok(all[kind].some(item => item[0] === level), c.id + " " + kind + " sin nivel " + level);
      total += all[kind].length;
    }
    assert.ok(total >= 15 && total <= 25, c.id + " tiene " + total + " preguntas");
    const texts = KINDS.flatMap(kind => all[kind].map(item => item[1]));
    assert.equal(new Set(texts).size, texts.length, c.id + " repite preguntas");
  }
});

test("ninguna acusación, ficha o pregunta trae texto de borrador, hora arbitraria o presupuestos", () => {
  for (const c of cases) {
    const fields = [c.acusacion, c.cuando, c.dicen, c.donde, c.franja, c.lugar, c.hecho, ...c.ejes];
    for (const text of [...fields, ...KINDS.flatMap(kind => bank(c)[kind].map(item => item[1]))]) {
      assert.ok(!INVALID.test(text), c.id + ": valor inválido en «" + text + "»");
      assert.ok(!BANNED.test(text), c.id + ": frase no permitida en «" + text + "»");
    }
    for (const kind of KINDS) for (const [, text] of bank(c)[kind]) {
      assert.match(text, /[?.]$/, c.id + ": «" + text + "» no cierra");
      assert.ok(!/a las \d/.test(text.replace(c.franja, "").replace(c.cuando, "")), c.id + ": hora arbitraria en «" + text + "»");
    }
  }
});

test("cada escenario le da a los sospechosos lo necesario para armar la coartada", () => {
  for (const c of cases) {
    assert.match(c.ejes[0], /^Horarios:/, c.id);
    assert.match(c.ejes[0], /cuándo/i, c.id + " el eje de horarios no habla de cuándo");
    assert.match(c.dicen, /dicen|aseguran|sostienen|juran|afirman|cuentan|Aseguran|Dicen|Juran/, c.id + " la coartada no está declarada");
    assert.match(c.franja, /^de las? \d/, c.id + " franja");
    assert.match(c.cuando, /\d/, c.id + " la ventana del hecho no tiene hora");
    for (const eje of c.ejes) assert.ok(eje.length > 20, c.id + " eje corto");
  }
});

test("las preguntas no nombran lugares ni elementos de otro escenario", () => {
  const key = c => [c.donde, c.lugar, c.hecho].join(" ").toLowerCase().match(/[a-záéíóúñ]{6,}/g) || [];
  const stop = new Set(["desaparición", "aparición", "ocurrió", "barrio", "reunión", "entrada", "evento", "fiesta", "festejo", "salón", "esquina"]);
  for (const c of cases) {
    const own = new Set(cases.filter(x => x.id === c.id).flatMap(key).concat((c.acusacion + " " + c.dicen + " " + c.ejes.join(" ")).toLowerCase().match(/[a-záéíóúñ]{6,}/g) || []));
    const texts = KINDS.flatMap(kind => bank(c)[kind].map(item => item[1].toLowerCase()));
    for (const other of cases.filter(x => x.id !== c.id)) {
      for (const word of key(other)) {
        if (stop.has(word) || own.has(word) || word.length < 7) continue;
        if (!(other.donde.toLowerCase().includes(word))) continue;
        const hit = texts.find(text => text.includes(word));
        assert.ok(!hit, c.id + " menciona «" + word + "» de " + other.id + ": " + hit);
      }
    }
  }
});

function setCase(index, nivel, seed) {
  const s = game.create(names, { nivel }, seed);
  s.caso = index; s.seenQ = [];
  const picked = game.tools.pickQuestions(s, cases[index]);
  s.qs = picked.map(item => item.text); s.qk = picked.map(item => item.kind); s.ql = picked.map(item => item.level);
  return { s, picked };
}

test("cada ronda toma una pregunta de cada eje, sin repetir, con el nivel que pide la dificultad", () => {
  for (const nivel of Object.keys(PATTERNS)) {
    for (let index = 0; index < cases.length; index++) {
      for (const seed of [1, 2, 3]) {
        const { s, picked } = setCase(index, nivel, seed * 31 + index);
        assert.deepEqual([...picked.map(p => p.kind)].sort(), [...KINDS].sort(), cases[index].id);
        assert.equal(new Set(s.qs).size, 5);
        const all = bank(cases[index]);
        picked.forEach(p => assert.ok(all[p.kind].some(item => item[1] === p.text && item[0] === p.level), cases[index].id + " pregunta ajena"));
        const sum = picked.reduce((n, p) => n + p.level, 0), want = PATTERNS[nivel].reduce((n, l) => n + l, 0);
        assert.equal(sum, want, cases[index].id + " " + nivel + " mezcla de niveles");
      }
    }
  }
});

test("en una partida no se repiten las preguntas de un mismo escenario mientras hay otras", () => {
  const s = game.create(names, { nivel: "mixto" }, 99);
  s.caso = 0;
  const seen = new Set();
  for (let i = 0; i < 3; i++) for (const p of game.tools.pickQuestions(s, cases[0])) { assert.ok(!seen.has(p.text), "repitió " + p.text); seen.add(p.text); }
});

test("todas las combinaciones de caso, consigna de mesa y fase se muestran sin valores inválidos", () => {
  const card = Kit.tableConstraints;
  assert.ok(card.ids.includes("coartada"));
  for (let index = 0; index < cases.length; index++) {
    for (let k = 0; k < 4; k++) {
      const { s } = setCase(index, "mixto", index + 5);
      s.round = k;
      const prep = game.view(s);
      assert.ok(!INVALID.test(prep.title + prep.body), cases[index].id + " prep");
      assert.ok(plain(prep.body).includes(cases[index].acusacion), "la acusación se ve en la preparación");
      assert.ok(plain(prep.body).includes(cases[index].franja), "la franja se ve en la preparación");
      for (const phase of ["ansA", "ansB", "judge"]) {
        s.phase = phase; s.ansA = s.qs.map((_, i) => "a" + i); s.ansB = s.qs.map((_, i) => "b" + i);
        const view = game.view(s);
        assert.ok(!INVALID.test(view.title + view.body), cases[index].id + " " + phase);
        if (phase !== "judge") assert.ok(plain(view.body).includes("Estuvieron " + cases[index].franja));
      }
    }
  }
});

test("las consignas de mesa de Coartada sirven en cualquier escenario", () => {
  const { s } = setCase(0, "mixto", 1);
  const texts = s.tableConstraint;
  assert.equal(texts.length, 4);
  for (const text of texts) {
    assert.ok(!/llegada|salida|escena|mismo detalle|cuenta primero/i.test(text), "consigna con presupuestos: " + text);
    assert.ok(!INVALID.test(text));
  }
});

test("la partida se juega completa en todos los escenarios y niveles con las reglas de puntos de siempre", () => {
  for (const nivel of ["suave", "mixto", "exigente"]) {
    for (let index = 0; index < cases.length; index++) {
      const { s } = setCase(index, nivel, 7 + index);
      let steps = 0;
      const rng = (() => { let a = index + 1; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
      while (!s.done) {
        assert.ok(steps++ < 80, "no termina");
        const [name, value] = game.auto(clone(s), rng);
        assert.equal(game.act(s, name, value), "", cases[index].id + " " + s.phase);
        Object.assign(s, clone(s));
      }
      assert.ok(s.scores.every(Number.isFinite));
    }
  }
});

test("una partida guardada con el formato viejo se recupera sin perder puntos", () => {
  const s = game.create(names, {}, 4);
  s.scores = [3, 0, -1, 2];
  delete s.sch; delete s.caso; s.crime = 3; s.qs = [0, 1, 2, 3, 4];
  const page = game.view(s);
  assert.match(plain(page.body), /formato viejo/);
  assert.equal(game.act(s, "go", ""), "Ese paso no está disponible.");
  assert.equal(game.act(s, "reset", ""), "");
  assert.deepEqual(s.scores, [3, 0, -1, 2]);
  assert.equal(s.qs.length, 5);
  assert.equal(s.phase, "prep");
});

test("las coincidencias de la fiscalía siguen puntuando como antes", () => {
  const { s } = setCase(2, "mixto", 3);
  game.act(s, "go", "");
  const answers = Object.fromEntries(s.qs.map((_, i) => ["q" + i, "x"]));
  game.act(s, "ansA", answers); game.act(s, "ansB", answers);
  game.act(s, "choose", { c: "bank" }); game.act(s, "choose", { c: "bank" });
  assert.equal(game.act(s, "judge", { m: ["0", "1", "2", "3", "4"] }), "");
  assert.equal(s.delta[s.a], 2); assert.equal(s.delta[s.b], 2);
  assert.ok(s.delta.filter((_, i) => i !== s.a && i !== s.b).every(v => v === -2));
});

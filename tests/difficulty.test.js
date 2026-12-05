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

const levelOf = card => card.level ?? (card.probes || card.order || card.parts.length >= 5 ? 3 : card.parts.length <= 2 && !card.pairs ? 1 : 2);

test("el área de clubes ofrece escalones de dificultad, no sólo tarjetas de seis respuestas", () => {
  const cards = Kit.footballPool().filter(card => card.area === 0);
  const count = level => cards.filter(card => levelOf(card) === level).length;
  assert.ok(count(1) >= 30, "faltan tarjetas fáciles en clubes: " + count(1));
  assert.ok(count(2) >= 150, "faltan tarjetas medias en clubes: " + count(2));
  for (const card of cards.filter(card => card.level && card.title.startsWith("Mesa de clásicos"))) {
    const expected = card.level === 1 ? 2 : card.level === 2 ? 4 : 6;
    assert.equal(card.parts.length, expected, card.title);
  }
});

test("Telepatía: en mesas grandes alcanza con que coincida casi toda la mesa", () => {
  const def = Kit.games.telepatia;
  const names = Array.from({ length: 8 }, (_, i) => "J" + (i + 1));
  const state = def.create(names, {}, 4242);
  const agreed = otherValid(def, state, "");
  for (let seat = 0; seat < 8; seat++) {
    const error = def.act(state, "word", { w: seat < 6 ? agreed : otherValid(def, state, agreed) });
    assert.equal(error, "", "asiento " + seat);
  }
  assert.equal(state.converged, true, "6 de 8 deben alcanzar");
  assert.equal(state.complete, false);
  def.act(state, "next", "");
  assert.equal(state.done, true);
  assert.ok(state.scores.every(score => score >= 1));
});

function otherValid(def, state, avoid) {
  for (const word of ["brillo", "camino", "orilla", "espejo", "puente", "siesta", "umbral", "anhelo", "parque", "abrigo"]) {
    if (word === avoid) continue;
    const probe = JSON.parse(JSON.stringify(state));
    if (def.act(probe, "word", { w: word }) === "") return word;
  }
  throw new Error("sin palabra válida");
}

test("Telepatía: con cuatro o menos personas se sigue pidiendo unanimidad", () => {
  const def = Kit.games.telepatia;
  const state = def.create(["A", "B", "C", "D"], {}, 99);
  const first = otherValid(def, state, "");
  const second = otherValid(def, state, first);
  for (const word of [first, first, first, second]) assert.equal(def.act(state, "word", { w: word }), "");
  assert.equal(state.converged, false);
});

test("Código de Mesa: el contador de códigos posibles es coherente con las pistas", () => {
  const { BANK, codeCandidates } = require("../data.js");
  let listable = 0;
  for (const card of BANK.codigo) {
    assert.deepEqual(codeCandidates(card, 3), [card.answer], card.answer);
    for (const clues of [1, 2, 3]) assert.ok(codeCandidates(card, clues).includes(card.answer), card.answer);
    assert.ok(codeCandidates(card, 1).length >= codeCandidates(card, 2).length);
    if (codeCandidates(card, 2).length <= 10) listable++;
  }
  assert.ok(listable / BANK.codigo.length > 0.6, "con dos pistas la mayoría debe poder listarse");
});

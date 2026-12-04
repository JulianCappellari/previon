"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { CATALOG, BANK, CODE_CLUE_RULES } = require("../data");
const engine = require("../engine");
const Kit = require("../kit");

const names = ["Ana", "Bruno", "Cami", "Dani", "Eva", "Fran", "Gabi", "Hugo"];

function makeGame(id, count, rounds = 3) {
  return engine.create(CATALOG.find(game => game.id === id), names.slice(0, count), rounds, BANK, () => 0);
}

function submitRound(game, answerForTurn) {
  const card = engine.getCard(game, BANK);
  engine.startRound(game);
  while (game.stage === "pass") {
    engine.reveal(game);
    const seat = engine.activePlayer(game);
    const answer = answerForTurn(game, seat, card);
    assert.equal(engine.submit(game, answer, card), "");
  }
  assert.equal(game.stage, "result");
  return game.result;
}

test("la mesa valida tamaño y nombres incluso si cambia la escritura", () => {
  assert.ok(engine.validatePlayers(["Ana", "  ánA "]));
  assert.ok(engine.validatePlayers(["Ana", ""]));
  assert.ok(engine.validatePlayers(["Ana", "Bruno"], 3));
  assert.ok(engine.validatePlayers([...names, "Isa"]));
  assert.ok(engine.validatePlayers(["Ana", "x".repeat(25)]));
  assert.equal(engine.validatePlayers(names), "");
});

test("todos los códigos tienen una solución y la tercera pista reduce las posibilidades", () => {
  const pool = Array.from({ length: 1000 }, (_, index) => String(index).padStart(3, "0"))
    .filter(code => new Set(code).size === 3);

  for (const { answer, kind, rules } of BANK.codigo) {
    const [a, b, c] = [...answer].map(Number);
    const constraints = rules ? rules.map(name => (...code) =>
      CODE_CLUE_RULES[name].value(a, b, c) === CODE_CLUE_RULES[name].value(...code)) : {
      offset: [(x, y, z) => a + b + c === x + y + z, (x, y) => b - a === y - x, (_, y, z) => c - b === z - y],
      product: [(x, y, z) => a + b + c === x + y + z, (x, _, z) => a * c === x * z, (x, _, z) => (a < c) === (x < z)],
      weighted: [(x, y, z) => 2 * a + b + 2 * c === 2 * x + y + 2 * z, (x, y, z) => a + b + c === x + y + z, (x, _, z) => a - c === x - z],
      pairs: [(x, y) => a + b === x + y, (_, y, z) => b + c === y + z, (x, _, z) => a + c === x + z]
    }[kind];
    const candidates = pool.filter(code => constraints.slice(0, 2).every(rule => rule(...[...code].map(Number))));
    assert.ok(candidates.length >= (rules ? 3 : 2), answer);
    assert.deepEqual(candidates.filter(code => constraints[2](...[...code].map(Number))), [answer]);
  }
});

test("el código cobra pistas por persona y rechaza pasos fuera del turno", () => {
  const game = makeGame("codigo", 4);
  const card = engine.getCard(game, BANK);
  assert.ok(engine.submit(game, card.answer, card));
  engine.nextRound(game);
  assert.equal(game.round, 0);
  const result = submitRound(game, (state, seat) => {
    assert.equal(state.clueCount, 1);
    assert.ok(engine.submit(state, "000", card));
    for (let i = 0; i < seat; i++) engine.askClue(state, card);
    assert.equal(state.clueCount, Math.min(seat + 1, 3));
    return seat === 3 ? null : card.answer;
  });
  assert.deepEqual(result.deltas, [3, 2, 1, 0]);
  assert.ok(engine.submit(game, card.answer, card));
  assert.deepEqual(game.scores, [3, 2, 1, 0]);
});

test("la subasta paga los bordes y aplica las tres pérdidas", () => {
  const game = makeGame("subasta", 6);
  const result = submitRound(game, (_, seat, card) => {
    const risk = seat % 3;
    return { guess: card.answer + card.margins[risk] + Number(seat > 2), risk };
  });
  assert.deepEqual(result.deltas, [5, 3, 1, -2, -1, 0]);
});

test("el pacto diferencia unanimidad, mitad y mayoría", () => {
  for (const [answers, expected] of [
    [[0, 0, 0, 0], [2, 2, 2, 2]],
    [[1, 0, 1, 0], [3, 0, 3, 0]],
    [[1, 1, 1, 0], [-1, -1, -1, 1]],
    [[1, 0], [3, 0]],
    [[1, 1], [-1, -1]]
  ]) {
    assert.deepEqual(submitRound(makeGame("pacto", answers.length), (_, seat) => answers[seat]).deltas, expected);
  }
});

test("un penal y una atajada por persona y una sola ficha doble", () => {
  const game = makeGame("futbol", 3);
  const result = submitRound(game, (_, seat) => [
    { shot: 0, save: 2, boost: "shot" },
    { shot: 1, save: 2, boost: "none" },
    { shot: 2, save: 1, boost: "save" }
  ][seat]);
  assert.deepEqual(result.deltas, [4, 0, 4]);
  assert.deepEqual(game.boosts, [false, true, false]);
  engine.nextRound(game);
  submitRound(game, (state, seat) => {
    const { keeper } = engine.opponents(state, seat);
    assert.notEqual(keeper, seat);
    assert.notEqual(keeper, (seat + 1) % state.players.length);
    if (seat === 0) assert.ok(engine.submit(state, { shot: 0, save: 0, boost: "shot" }));
    return { shot: 0, save: 0, boost: "none" };
  });
});

test("Efecto Dominó reparte el protagonismo y evita el voto propio", () => {
  const game = makeGame("domino", 8);
  const roles = names.map(() => 0);
  while (game.stage !== "final") {
    const { deltas } = submitRound(game, (state, seat) => {
      if (state.segment === "story") {
        roles[seat]++;
        return true;
      }
      assert.ok(engine.submit(state, seat, engine.getCard(state, BANK)));
      return engine.storytellers(state).find(person => person !== seat);
    });
    assert.equal(deltas.reduce((total, value) => total + value, 0), names.length);
    engine.nextRound(game);
  }
  assert.deepEqual(roles, names.map(() => 3));
});

test("Minuto 90 conserva sus condiciones y aplica el premio de la fecha tras recargar", () => {
  const config = CATALOG.find(game => game.id === "futbol");
  const game = JSON.parse(JSON.stringify(engine.create(config, names.slice(0, 3), 5, BANK, Math.random, { kit: Kit, seed: 827 })));
  assert.equal(new Set(game.penalties.map(profile => JSON.stringify(profile))).size, 5);
  assert.equal(game.penalties.length, 5);
  const profile = engine.penaltyProfile(game);
  const { detail } = submitRound(game, (_, seat) => ({ shot: seat === 1 ? 0 : 2, save: 0, boost: seat === 0 ? "shot" : "none" }));
  assert.deepEqual(detail.map(row => row.reward), [profile.goals[2] * 2, profile.save, profile.goals[2]]);
});

test("Doble Lectura controla longitud, tildes y el premio al autor", () => {
  for (const [guesses, expected] of [
    [[0, 1], [3, 2, 0]],
    [[0, 0], [1, 2, 2]],
    [[1, 2], [0, 0, 0]]
  ]) {
    const game = makeGame("lectura", 3);
    const { deltas } = submitRound(game, (state, seat, card) => {
      if (state.segment === "guess") return guesses[seat - 1];
      assert.ok(engine.submit(state, "demasiado corta", card));
      assert.ok(engine.submit(state, card.banned[0].normalize("NFD").toUpperCase() + " más estas cinco palabras suaves", card));
      return "Podemos quedarnos por un ratito más.";
    });
    assert.deepEqual(deltas, expected);
  }
});

test("los seis modos terminan en todas las mesas que admiten", () => {
  for (const config of CATALOG) {
    for (let count = config.min; count <= 8; count++) {
      for (const roundChoice of [3, 5]) {
        const game = makeGame(config.id, count, roundChoice);
        assert.equal(new Set(game.deck).size, game.deck.length);
        for (let round = 0; round < game.rounds; round++) {
          const result = submitRound(game, (state, seat, card) => {
            if (state.segment === "story") return true;
            if (state.segment === "vote") return engine.storytellers(state).find(person => person !== seat);
            if (state.segment === "write") return "Podemos quedarnos por un ratito más.";
            if (state.segment === "guess") return state.secrets[state.round];
            return {
              codigo: () => card.answer, subasta: () => ({ guess: card.answer, risk: 0 }),
              pacto: () => 0, futbol: () => ({ shot: 0, save: 1, boost: "none" })
            }[state.id]();
          });
          assert.equal(result.deltas.length, count);
          engine.nextRound(game);
        }
        assert.equal(game.stage, "final");
        const prior = game.scores.slice();
        engine.nextRound(game);
        assert.deepEqual(game.scores, prior);
        assert.equal(engine.standings(game).length, count);
      }
    }
  }
});

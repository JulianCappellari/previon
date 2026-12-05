"use strict";
// Regresiones de la auditoría de juegos (PREVION-021). Cada prueba fija un caso que antes fallaba.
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
const names = n => Array.from({ length: n }, (_, i) => "J" + (i + 1));
const make = (id, n, opts = {}, seed = 7) => Kit.games[id].create(names(n), opts, seed);
const act = (id, s, name, v = "") => { const e = Kit.games[id].act(s, name, v); assert.equal(e, "", id + " " + name + ": " + e); };
const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

test("los turnos privados con rol secreto usan un texto de pase neutro", () => {
  for (const [id, n] of [["contrabando-datos", 5], ["tribunal-medianoche", 5], ["golpe-banco", 5], ["ultimo-vuelo", 5], ["sobreviviente", 5]]) {
    const def = Kit.games[id];
    const s = def.create(names(n), Object.fromEntries((def.options || []).map(o => [o.name, o.default])), 11);
    let seen = 0;
    for (let i = 0; i < 600 && !s.done; i++) {
      const v = def.view(s);
      if (v.private != null && /^(Tu rol|Maldecido)|reconocimiento|^(El|La) /.test(v.tag || "")) { seen++; assert.equal(v.coverTag, "Turno privado", id + " filtra «" + v.tag + "»"); }
      const [name, value] = def.auto(s, Math.random);
      def.act(s, name, value);
    }
    if (id !== "sobreviviente") assert.ok(seen > 0, id + " no ejercitó ningún turno con rol");
  }
  assert.match(app, /view\.coverTag \|\| view\.tag/);
});

test("Diccionario: ambos equipos juegan los mismos turnos y el reloj no se reinicia al acertar", () => {
  const id = "diccionario-extincion";
  for (const n of [4, 5, 7, 9, 12]) {
    const s = make(id, n);
    const turns = [0, 0];
    while (!s.done) {
      if (s.phase === "ready") turns[s.turn % 2]++;
      if (s.phase === "play") {
        const until = s.watch.until;
        act(id, s, "hit");
        assert.equal(s.watch.until, until, "acertar no debe tocar el vencimiento");
        act(id, s, "pass");
        assert.equal(s.watch.until, until);
        assert.equal(s.watch.expire, "end");
      }
      const [name, value] = Kit.games[id].auto(s, () => 0.9);
      Kit.games[id].act(s, name, value);
    }
    assert.equal(turns[0], turns[1], "mesa de " + n);
  }
});

test("Diccionario: al vencer el reloj el turno pasa a enterrar palabras y no queda reloj vivo", () => {
  const id = "diccionario-extincion", s = make(id, 4);
  act(id, s, "start");
  assert.ok(s.watch && s.watch.until > Date.now());
  act(id, s, "end");
  assert.equal(s.phase, "grave");
  assert.equal(s.watch, null);
});

test("Contrabando: una palabra sin usar no cobra y solo se decomisa lo declarado en el turno", () => {
  const id = "contrabando", s = make(id, 4);
  for (let i = 0; i < 4; i++) act(id, s, "ack");
  act(id, s, "told");
  act(id, s, "declare", {});
  assert.equal(s.phase, "check");
  // Acusar una palabra real del narrador que no declaró no la decomisa y le cuesta un punto a quien acusa.
  const word = Kit.games[id].final(s).match(/<small>([^<·(]+?) \(/)[1].trim();
  act(id, s, "check", { kind: "smug", who: "1", word });
  assert.equal(s.seized[0][0], false);
  assert.equal(s.scores[1], -1);
  let guard = 0;
  while (!s.done && guard++ < 200) {
    if (s.phase === "tell") act(id, s, "told");
    else if (s.phase === "declare") act(id, s, "declare", {});
    else if (s.phase === "check") act(id, s, "check", { kind: "none" });
    else if (s.phase === "audit") act(id, s, "audit", {});
  }
  assert.ok(s.done);
  assert.ok(s.scores.every(v => v <= 0), "sin palabras usadas nadie suma: " + s.scores);
});

test("Contrabando: una palabra declarada que escapa cobra y la mesa puede objetarla", () => {
  const id = "contrabando";
  const play = objection => {
    const s = make(id, 4, {}, 3);
    for (let i = 0; i < 4; i++) act(id, s, "ack");
    let first = true;
    while (!s.done) {
      if (s.phase === "tell") act(id, s, "told");
      else if (s.phase === "declare") { act(id, s, "declare", first && s.turn === 0 ? { w: ["0"] } : {}); first = false; }
      else if (s.phase === "check") act(id, s, "check", { kind: "none" });
      else if (s.phase === "audit") act(id, s, "audit", objection ? { o: ["0"] } : {});
    }
    return s;
  };
  const kept = play(false), objected = play(true);
  assert.ok(kept.scores[0] >= 3);
  assert.equal(objected.scores[0], 0);
});

test("Frente en Alto: en Original con ocho personas cada asiento adivina una vez", () => {
  const id = "frente-alto", def = Kit.games[id];
  for (const n of [3, 5, 8]) {
    const s = make(id, n);
    const actors = new Set();
    let guard = 0;
    while (!s.done && guard++ < 3000) {
      actors.add(s.actor);
      const [name, value] = def.auto(s, () => 0.5);
      def.act(s, name, value);
    }
    assert.equal(actors.size, n, "mesa de " + n);
  }
});

test("Cadena Pinchada: con tres personas hay dos sospechosos posibles y el último nunca sabotea", () => {
  const id = "cadena-pinchada", def = Kit.games[id];
  const spies = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const s = make(id, 3, { mode: 0 }, seed * 17);
    assert.notEqual(s.spy, s.order.at(-1));
    spies.add(s.order.indexOf(s.spy));
  }
  assert.deepEqual([...spies].sort(), [0, 1]);
  const s = make(id, 3, { mode: 0 }, 5);
  s.phase = "vote"; s.cursor = 0; s.logs = ["a", "b", "c"]; s.heard = ["a", "b", "c"];
  const view = def.view(s);
  assert.equal((view.body.match(/<option|type="radio"/g) || []).length >= 2, true);
});

test("Sobreviviente: el tiempo corre desde que se revela el turno y vence una sola vez", () => {
  const id = "sobreviviente", def = Kit.games[id];
  let s = make(id, 5, {}, 9);
  assert.equal(s.phase, "answer");
  assert.equal(s.watch.until, 0, "sin revelar no corre el reloj");
  assert.equal(s.watch.ms, 10000);
  assert.equal(s.watch.expire, "late");
  const first = s.cursor;
  s.watch.until = Date.now() - 1; // el reloj de la app dispara «late»
  act(id, s, "late");
  assert.deepEqual(s.wrong, [first]);
  assert.notEqual(s.cursor, first);
  assert.equal(s.watch.until, 0, "el próximo turno arranca sin reloj hasta revelar");
  assert.match(app, /game\.watch\.ms && !game\.watch\.until/);
  assert.match(app, /game\.watch && game\.watch\.until && !game\.done/);
  // Maldición «reloj»: 6 s.
  s = make(id, 5, {}, 9);
  s.curses[s.cursor].push("reloj");
  def.act(s, "ans", String(s.question[2]));
  assert.equal(s.watch.ms, s.curses[s.cursor].includes("reloj") ? 6000 : 10000);
});

test("Expedición y Telepatía registran victoria o derrota del equipo en la Liga", () => {
  assert.equal(Kit.games["expedicion-antartica"].coop, true);
  assert.equal(Kit.games["telepatia"].coop, true);
  const id = "telepatia", def = Kit.games[id];
  let wins = 0, losses = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const s = make(id, 4, {}, seed * 31);
    let k = seed, guard = 0;
    while (!s.done && guard++ < 400) {
      const [name, value] = def.auto(s, () => (k = (k * 16807) % 2147483647) / 2147483647);
      act(id, s, name, value);
    }
    assert.equal(s.won, Boolean(s.converged), "seed " + seed);
    if (s.won) wins++; else { losses++; assert.ok(s.scores.every(v => v === 0)); }
  }
  assert.ok(losses > 0 && wins >= 0);
});

test("Doblaje de Emergencia: todos actúan una vez y el invitado no suma puntos", () => {
  const id = "doblaje-emergencia", def = Kit.games[id];
  for (const n of [4, 5, 7, 9, 10]) {
    const s = make(id, n);
    const stage = new Map();
    let guard = 0;
    while (!s.done && guard++ < 2000) {
      if (s.phase === "brief") s.pair.forEach((seat, k) => stage.set(seat, (stage.get(seat) || 0) + (k === s.guest ? 0 : 1)));
      if (s.phase === "judge") { act(id, s, "judge", { ma: "1", mb: "1", rate: "5" }); continue; }
      const [name, value] = def.auto(s, () => 0.5);
      act(id, s, name, value);
    }
    for (let i = 0; i < n; i++) assert.equal(stage.get(i), 1, "mesa de " + n + ", asiento " + i);
    if (n % 2) assert.equal(Math.min(...s.scores), 180);
    assert.ok(s.scores.every(v => v === 180 || v === 180), "mesa de " + n + ": " + s.scores);
  }
});

test("Lo Saco en 3: la app valida el nombre y acepta apellido o un error de tipeo", () => {
  const id = "lo-saco-en-3", def = Kit.games[id];
  const play = guess => {
    const s = make(id, 3, {}, 21);
    for (let i = 0; i < 3; i++) act(id, s, "bid", { b: "2" });
    assert.equal(s.phase, "guess");
    const answer = Kit.footballCareers[s.card][0];
    const g = typeof guess === "function" ? guess(answer) : guess;
    act(id, s, "say", { g });
    return { s, answer };
  };
  assert.equal(play(a => a).s.phase, "reveal");
  assert.equal(play(a => a.split(" ").at(-1).toUpperCase()).s.phase, "reveal");
  assert.equal(play(a => a.slice(0, -1) + "z").s.phase, "reveal");
  const wrong = play("Nadie Conocido");
  assert.equal(wrong.s.phase, "guess");
  assert.equal(wrong.s.scores[wrong.s.attempts[0]], -1);
  assert.equal(def.act(wrong.s, "say", { g: "  " }) === "", false);
  assert.equal(def.act(wrong.s, "ok", ""), "Ese paso no está disponible.");
});

test("Último Vuelo: el inspector cobra más quedándose en tierra que embarcando", () => {
  const src = fs.readFileSync(path.join(dir, "ultimo-vuelo.js"), "utf8");
  const m = src.match(/v \+= boarded\[i\] \? (\d+) : (\d+)/);
  const boardedTotal = 200 + Number(m[1]), groundTotal = Number(m[2]);
  assert.ok(groundTotal > boardedTotal, boardedTotal + " vs " + groundTotal);
  assert.match(src, /\+250 si te quedás en tierra, solo \+25/);
});

test("Abogado del Diablo: una palabra no integrada paga a quien la disparó", () => {
  const id = "abogado-diablo-sa", s = make(id, 4, { passes: 1 }, 5);
  const seat = s.order[0], other = (seat + 1) % 4;
  act(id, s, "start");
  act(id, s, "inject", String(other));
  assert.equal(s.tokens[other], 1);
  act(id, s, "end");
  assert.equal(s.phase, "judge");
  act(id, s, "judge", { w0: "0" });
  assert.equal(s.scores[other], 10, "sabotaje logrado");
  assert.deepEqual(s.sabotaged, [other]);
  act(id, s, "invest", Object.fromEntries(s.players.map((_, i) => ["a" + i, "0"])));
  assert.equal(s.scores[seat], 0, "no integró: no cobra el premio por la palabra");
  // Si la integra, suma quien vende y quien disparó no cobra.
  const t = make(id, 4, { passes: 1 }, 5), tSeat = t.order[0], tOther = (tSeat + 1) % 4;
  act(id, t, "start"); act(id, t, "inject", String(tOther)); act(id, t, "end");
  act(id, t, "judge", { w0: "1" });
  assert.equal(t.scores[tOther], 0);
  act(id, t, "invest", Object.fromEntries(t.players.map((_, i) => ["a" + i, "0"])));
  assert.equal(t.scores[tSeat], 15);
});

test("Rueda de Reconocimiento: la rueda final usa un sospechoso que no apareció antes", () => {
  const id = "rueda-reconocimiento", def = Kit.games[id];
  for (let seed = 1; seed <= 12; seed++) {
    const s = make(id, 4, {}, seed * 101);
    const seen = new Set();
    let guard = 0;
    while (!s.done && guard++ < 500) {
      if (s.phase === "expo") seen.add(JSON.stringify(s.cur.ring[s.cur.real]));
      if (s.phase === "fexpo") {
        assert.ok(!seen.has(JSON.stringify(s.final.ring[s.final.real])), "el sospechoso final ya se había visto");
        assert.equal(s.final.ring.length >= 8, true);
      }
      const [name, value] = def.auto(s, () => 0.3);
      act(id, s, name, value);
    }
    assert.ok(s.done);
  }
});

test("Coartada: una coartada sólida que ambos bancan premia a los sospechosos y castiga a la fiscalía", () => {
  const id = "coartada", s = make(id, 4, {}, 3);
  act(id, s, "go");
  const fill = () => Object.fromEntries(s.qs.map((_, i) => ["q" + i, "igual"]));
  act(id, s, "ansA", fill()); act(id, s, "ansB", fill());
  act(id, s, "choose", { c: "bank" }); act(id, s, "choose", { c: "bank" });
  act(id, s, "judge", { m: s.qs.map((_, i) => String(i)) });
  assert.equal(s.delta[s.a], 2);
  assert.equal(s.delta[s.b], 2);
  s.players.forEach((_, i) => { if (i !== s.a && i !== s.b) assert.equal(s.delta[i], -2); });
});

test("la Liga no da victoria cuando toda la mesa empata", () => {
  assert.match(app, /everyoneTied/);
  assert.match(app, /!everyoneTied && game\.scores\[i\] === top/);
});

test("El Prófugo: el rol se sortea, la revancha lo invierte y todos puntúan una vez como prófugo", () => {
  const id = "el-profugo", def = Kit.games[id];
  const fugitives = new Set();
  for (let seed = 1; seed <= 40; seed++) fugitives.add(make(id, 5, { rematch: 1 }, seed * 97).fug);
  assert.ok(fugitives.size >= 3, "el prófugo debe variar con la semilla");
  const s = make(id, 4, { rematch: 2 }, 12);
  const first = s.fug, seen = [];
  let guard = 0;
  while (!s.done && guard++ < 3000) {
    if (s.phase === "hide") seen.push(s.fug);
    const v = def.view(s);
    if (s.phase === "hide") assert.equal(v.private, s.fug);
    const [name, value] = def.auto(s, Math.random);
    act(id, s, name, value);
  }
  assert.ok(s.done);
  assert.equal(s.leg, 2);
  assert.deepEqual([...new Set(seen)], [first, (first + 1) % 4]);
  assert.equal(s.cs.includes(s.fug), false);
});

test("Golpe al Banco: las últimas salas piden dos personas y cada herramienta tiene solo dos cargas", () => {
  const id = "golpe-banco", def = Kit.games[id], s = make(id, 5, {}, 4);
  for (let i = 0; i < 5; i++) act(id, s, "ack");
  assert.deepEqual(s.req, [1, 1, 2, 2]);
  s.room = 2; s.phase = "pick"; s.cursor = 0; s.picks = [];
  const need = s.needs[2];
  s.tools.forEach(list => { if (!list.includes(need)) list.push(need); });
  // Una sola persona usa la herramienta pedida: la sala no cede.
  for (let i = 0; i < 5; i++) act(id, s, "pick", { t: String(i === 0 ? need : -1) });
  assert.equal(s.roomLog.present, false);
  assert.equal(s.charges[0][need], 1);
  assert.equal(s.charges[1][need], 2, "no usar nada no gasta cargas");
  // Sin cargas no se puede repetir.
  s.phase = "pick"; s.cursor = 0; s.picks = []; s.charges[0][need] = 0;
  assert.match(def.act(s, "pick", { t: String(need) }), /cargas/);
  assert.ok(!def.view(s).body.includes('value="' + need + '"'));
});

test("Sala de Espejos: acusar a alguien con la pantalla real resta y la revelación muestra las respuestas", () => {
  const id = "sala-espejos", def = Kit.games[id], s = make(id, 5, {}, 8);
  for (let i = 0; i < 5; i++) act(id, s, "seen");
  act(id, s, "vote");
  const innocent = [0, 1, 2, 3, 4].find(i => !s.warped.includes(i) && i !== 0) ?? 1;
  const accuser = [0, 1, 2, 3, 4].find(i => i !== innocent);
  for (let i = 0; i < 5; i++) act(id, s, "ballot", { answer: String(s.puzzle.answer), suspect: String(i === accuser ? innocent : (i === innocent ? accuser : innocent)) });
  assert.ok(s.result.deltas[accuser] <= 80 - 30 + 0 || s.warped.includes(accuser));
  assert.equal(s.result.answers.length, 5);
  assert.match(def.view(s).body, /Respuestas:/);
});

test("Subasta del Tiempo: cada lote anuncia hasta cuántos segundos conviene esperar", () => {
  const id = "subasta-tiempo", def = Kit.games[id], s = make(id, 4, {}, 6);
  const lot = s.lots[s.lot], cost = lot.base ?? lot.stars * 4;
  assert.match(def.view(s).body, new RegExp("más de " + Math.max(0, lot.stars * 30 - cost) + " s"));
  act(id, s, "open");
  assert.match(def.view(s).body, /reserva \d+ pts/);
});

test("Telepatía tolera un valor que no es texto y Cártel no habla de un pacto inexistente", () => {
  const s = make("telepatia", 3, {}, 2);
  assert.doesNotThrow(() => Kit.games.telepatia.act(s, "word", { w: [] }));
  assert.ok(!/por debajo del pacto/.test(fs.readFileSync(path.join(dir, "cartel-medianoche.js"), "utf8")));
});

test("el grafo suma Eurocopa, Copa América y Mundial femenino con una respuesta correcta consistente", () => {
  const cards = Kit.footballGraphCards("archivo-selecciones");
  const byTitle = title => cards.find(card => card.title === title);
  const winner = (title) => { const part = byTitle(title).parts[0]; return part.options[part.correct]; };
  assert.equal(winner("Eurocopa 2008"), "España");
  assert.equal(winner("Eurocopa 2004"), "Grecia");
  assert.equal(winner("Copa América 2021"), "Argentina");
  assert.equal(winner("Copa Mundial Femenina 2023"), "España");
  assert.equal(byTitle("Eurocopa 2020").parts.length, 2, "una edición con muchas sedes no pregunta por la sede");
  for (const card of cards) for (const part of card.parts) {
    assert.equal(new Set(part.options.map(item => String(item).toLowerCase())).size, part.options.length, card.title);
    assert.ok(part.options.length >= 4, card.title);
  }
  assert.ok(cards.length >= 100);
});

test("la portada ofrece búsqueda, favoritos, cancelar partida y reglas con negrita", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="game-search"/);
  for (const piece of [/data-action="fav"/, /data-action="discard"/, /case "discard-yes"/, /function ruleHtml/, /category: "Favoritos"/, /previon\.favs\.v1/]) assert.match(app, piece);
  assert.match(app, /saveCup\(\);\s*saveGame\(true\);\s*showHome\(false\)/);
});

"use strict";

/*
 * La Sala de Espejos: todos ven el mismo acertijo… menos 1 o 2 personas, a quienes la app les altera la pantalla.
 * Con un solo celu, cada persona mira su versión en privado, se debate sin mostrar nada y se vota.
 */
(() => {
  const ROUNDS = 6;
  const ARROWS = { N: "⬆️", S: "⬇️", E: "➡️", O: "⬅️" };
  const SWAP = { N: "S", S: "N", E: "O", O: "E" };
  const SHAPES = ["🔴", "🔵", "🟢", "🟡"];
  const WORDS = ["pera", "mesa", "cielo", "tren", "lupa", "nube", "piso", "radio", "sillón", "tinta", "vaso", "puerta", "lápiz", "gato", "isla", "huevo", "dado", "campo", "zorro", "ancla"];

  const distinct = (answer, candidates, r) => {
    const seen = [answer];
    candidates = candidates.filter(c => typeof c !== "number" || c >= 0);
    for (const candidate of candidates) if (!seen.includes(candidate)) seen.push(candidate);
    const options = Kit.shuffle(seen.slice(0, 6), r);
    return { options, answer: options.indexOf(answer) };
  };

  const GENERATORS = [
    // Secuencia numérica
    r => {
      const a = 2 + Kit.int(r, 8), d = 2 + Kit.int(r, 6);
      const increase = 1 + Kit.int(r, 3);
      const seq = Array.from({ length: 5 }, (_, i) => a + d * i + increase * i * (i - 1) / 2);
      const answer = a + 5 * d + 10 * increase;
      const bad = Kit.int(r, seq.length);
      const alt = seq.slice();
      alt[bad] += (r() < 0.5 ? -1 : 1) * (1 + Kit.int(r, 3));
      const o = distinct(answer, [answer + d, answer - d, answer + 2 * d, answer - 2 * d, answer + 1], r);
      return {
        ask: "La diferencia entre pasos crece siempre en la misma cantidad. ¿Qué número sigue?", real: seq.join(", ") + ", ?", fake: alt.join(", ") + ", ?",
        note: "En una posición cambió el " + (bad + 1) + "º número (" + seq[bad] + " → " + alt[bad] + ").", ...o
      };
    },
    // Camino en una grilla
    r => {
      let col = 1 + Kit.int(r, 2), row = 1 + Kit.int(r, 2);
      const start = [col, row];
      const moves = [];
      while (moves.length < 5) {
        const dir = Kit.pick(["N", "S", "E", "O"], r);
        const next = [col + (dir === "E" ? 1 : dir === "O" ? -1 : 0), row + (dir === "S" ? 1 : dir === "N" ? -1 : 0)];
        if (next[0] < 0 || next[0] > 3 || next[1] < 0 || next[1] > 3) continue;
        moves.push(dir);
        [col, row] = next;
      }
      const label = (c, rr) => "ABCD"[c] + (rr + 1);
      const end = label(col, row);
      const bad = Kit.int(r, 5);
      const altMoves = moves.slice();
      altMoves[bad] = SWAP[altMoves[bad]];
      const others = Kit.shuffle(Array.from({ length: 16 }, (_, i) => label(i % 4, Math.floor(i / 4))), r);
      const o = distinct(end, others, r);
      return {
        ask: "En una grilla de A1 a D4 (columna y fila), ¿en qué casillero terminás?",
        real: "Salís de " + label(start[0], start[1]) + ": " + moves.map(m => ARROWS[m]).join(" "),
        fake: "Salís de " + label(start[0], start[1]) + ": " + altMoves.map(m => ARROWS[m]).join(" "),
        note: "En el paso " + (bad + 1) + " tu flecha estaba al revés (" + ARROWS[moves[bad]] + " → " + ARROWS[altMoves[bad]] + ").", ...o
      };
    },
    // Contar figuras
    r => {
      const len = 9;
      const row = Array.from({ length: len }, () => Kit.pick(SHAPES, r));
      const target = Kit.pick(SHAPES, r);
      const answer = row.filter(x => x === target).length;
      const alt = row.slice();
      let idx = alt.findIndex(x => x === target);
      let note;
      if (idx < 0) { idx = Kit.int(r, len); alt[idx] = target; note = "Una figura estaba cambiada a " + target + "."; }
      else { const was = alt[idx]; alt[idx] = SHAPES.find(x => x !== target); note = "Un " + was + " apareció como " + alt[idx] + "."; }
      const o = distinct(answer, [answer + 1, answer - 1, answer + 2, answer > 1 ? answer - 2 : answer + 3], r);
      return { ask: "¿Cuántos " + target + " hay en la fila?", real: row.join(" "), fake: alt.join(" "), note, ...o };
    },
    // Cuenta
    r => {
      const a = 3 + Kit.int(r, 7), b = 2 + Kit.int(r, 7), c = 2 + Kit.int(r, 4), d = 1 + Kit.int(r, 9);
      const answer = (a + b) * c - d;
      const o = distinct(answer, [answer + c, answer - c, answer + 2, answer - 2, answer + 10], r);
      const altB = b + (r() < 0.5 ? 1 : -1) * (1 + Kit.int(r, 2));
      return {
        ask: "¿Cuánto da la cuenta?", real: `(${a} + ${b}) × ${c} − ${d}`, fake: `(${a} + ${altB}) × ${c} − ${d}`,
        note: "El segundo número era " + altB + " en vez de " + b + ".", ...o
      };
    },
    // Orden alfabético
    r => {
      const words = Kit.sample(WORDS, 5, r);
      const sorted = words.slice().sort((x, y) => x.localeCompare(y, "es"));
      const answer = sorted[2];
      const alt = words.slice();
      const bad = alt.indexOf(answer);
      const replacement = WORDS.filter(w => !words.includes(w) && w.localeCompare(answer, "es") < 0)[0] || WORDS.find(w => !words.includes(w));
      alt[bad] = replacement;
      const o = distinct(answer, sorted.filter(w => w !== answer).concat(WORDS), r);
      return {
        ask: "Ordenadas alfabéticamente, ¿cuál queda en el 3.º lugar?", real: words.join(" · "), fake: alt.join(" · "),
        note: "Donde decía «" + answer + "» tu pantalla decía «" + replacement + "».", ...o
      };
    },
    r => {
      const people = 6 + Kit.int(r, 9), each = 3 + Kit.int(r, 6), missing = 2 + Kit.int(r, 6);
      const realTotal = people * each - missing;
      const fakeTotal = (people + 1) * each - missing;
      return {
        ask: "¿Cuántas fichas quedan después del descarte?",
        real: people + " cajas con " + each + " fichas cada una. Se tiran " + missing + " fichas.",
        fake: (people + 1) + " cajas con " + each + " fichas cada una. Se tiran " + missing + " fichas.",
        note: "La pantalla alterada tenía una caja más.",
        ...distinct(realTotal, [fakeTotal, realTotal - each, realTotal + missing, realTotal - 1, realTotal + 1], r)
      };
    },
    r => {
      const start = 6 + Kit.int(r, 14), step = 2 + Kit.int(r, 5), sub = 2 + Kit.int(r, 4);
      const count = 3 + Kit.int(r, 5), actual = start + count * (step - sub);
      return {
        ask: "¿Cuál es el total final?",
        real: "Inicio " + start + ". Repetí " + count + " veces: sumá " + step + " y después restá " + sub + ".",
        fake: "Inicio " + (start + 4) + ". Repetí " + count + " veces: sumá " + step + " y después restá " + sub + ".",
        note: "La pantalla alterada partía cuatro unidades arriba.",
        ...distinct(actual, [actual + 4, actual + step, actual + sub, actual + 2, actual + 3], r)
      };
    }
  ];

  function startRound(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    const gen = GENERATORS[s.order[s.round % s.order.length]];
    Kit.showDraw(s, "familias-de-acertijos", s.round);
    s.puzzle = gen(r);
    const count = n >= 6 && r() < 0.5 ? 2 : 1;
    s.warped = Kit.sample(Array.from({ length: n }, (_, i) => i), count, r);
    s.phase = "look";
    s.cursor = 0;
    s.votes = [];
    s.peek = null;
    s.result = null;
  }

  function screen(s, seat) {
    const p = s.puzzle;
    const shown = s.warped.includes(seat) ? p.fake : p.real;
    return `<p class="big-word">${Kit.esc(shown)}</p>${Kit.callout("Pregunta", p.ask)}
      <p class="helper">Opciones: ${p.options.map((o, i) => "<strong>" + "ABCDEF"[i] + "</strong> " + Kit.esc(o)).join(" · ")}</p>`;
  }

  Kit.register({
    id: "sala-espejos", parallel: s => ["look", "ballot"].includes(s.phase), title: "La Sala de Espejos", category: "Experimental", color: "#f4cce1", glyph: "🪞",
    min: 4, max: 10, time: "12–15 min", device: "1 celu",
    summary: "Todos miran el mismo acertijo… pero a una o dos personas la app les cambió la pantalla sin avisar.",
    rules: [
      "Miren el acertijo de a uno, en privado. A una o más personas les puede aparecer un pequeño cambio. Cada persona parte de la versión que recibió.",
      "Usen el minuto de debate para describir lo que vieron y detectar discrepancias. Pueden volver a consultar su pantalla y comparar de palabra.",
      "Después respondé por separado el acertijo y elegí quién creés que vio una versión distinta. Son dos aciertos que puntúan por separado. Acusar a alguien con la pantalla real resta 30.",
      "También puede sumar quien recibió la versión cambiada si pasa desapercibido. Cuando todos votan, la app compara las pantallas y cuenta los aciertos."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.order = Kit.planIndexes(s, "familias-de-acertijos", GENERATORS.map((_, i) => i), ROUNDS);
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      if (s.phase === "look") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu pantalla del acertijo", progress, private: seat,
          body: `${screen(s, seat)}${Kit.helper("Memorizá lo que ves. No lo muestres ni lo leas textual en voz alta si podés evitarlo.")}<div>${Kit.btn("Listo, ocultar", "seen")}</div>`
        };
      }
      if (s.phase === "peek") {
        return {
          title: s.players[s.peek], tag: "Volver a mirar", progress, private: s.peek,
          body: `${screen(s, s.peek)}<div>${Kit.btn("Volver al debate", "back")}</div>`
        };
      }
      if (s.phase === "debate") {
        return {
          title: "Debate sin mostrar pantallas", tag: "60 segundos", progress,
          body: `${Kit.callout("Pregunta", s.puzzle.ask)}<p class="helper">Opciones: ${s.puzzle.options.map((o, i) => "<strong>" + "ABCDEF"[i] + "</strong> " + Kit.esc(o)).join(" · ")}</p>
            ${Kit.timer(60, "Iniciar debate")}
            <div class="dialog-actions">${s.players.map((name, seat) => Kit.btn("Mirar de nuevo · " + name, "peek", seat, "outline")).join("")}</div>
            <div>${Kit.btn("Pasar a votar", "vote")}</div>`
        };
      }
      if (s.phase === "ballot") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu voto", progress, private: seat,
          body: Kit.form("ballot", `${Kit.callout("Pregunta", s.puzzle.ask)}
            ${Kit.choices("answer", "¿Cuál es la respuesta?", s.puzzle.options.map((o, i) => ({ value: i, label: "ABCDEF"[i] + " · " + o })))}
            ${Kit.choices("suspect", "¿Quién tenía la pantalla alterada?", s.players.map((name, i) => ({ value: i, label: name })))}`, "Confirmar voto")
        };
      }
      const res = s.result;
      return {
        title: "Así eran las pantallas", tag: "Revelación", progress,
        body: `${Kit.callout("Respuesta correcta", "ABCDEF"[s.puzzle.answer] + " · " + s.puzzle.options[s.puzzle.answer])}
          <p class="helper">Pantalla alterada: <strong>${s.warped.map(x => Kit.esc(s.players[x])).join(" y ")}</strong>. ${Kit.esc(s.puzzle.note)}</p>
          <table class="mini-table"><tbody><tr><th>Pantalla real</th><td>${Kit.esc(s.puzzle.real)}</td></tr><tr><th>Pantalla alterada</th><td>${Kit.esc(s.puzzle.fake)}</td></tr></tbody></table>
          <p class="helper">Respuestas: ${s.players.map((name, i) => Kit.esc(name) + " " + "ABCDEF"[res.answers[i]] + (s.warped.includes(i) ? " (alterado)" : "")).join(" · ")}. Si una respuesta distinta del resto sale de una pantalla alterada, esa persona resolvió otro problema.</p>
          ${Kit.scoreList(s.players, res.deltas, v => (v > 0 ? "+" : "") + v, res.notes)}
          <div>${Kit.btn(s.round + 1 === ROUNDS ? "Ver resultado final" : "Siguiente ronda", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "seen" && s.phase === "look") {
        s.cursor++;
        if (s.cursor >= n) s.phase = "debate";
      } else if (name === "peek" && s.phase === "debate") {
        const seat = Number(value);
        if (!(seat >= 0 && seat < n)) return "Elegí a alguien de la mesa.";
        s.peek = seat;
        s.phase = "peek";
      } else if (name === "back" && s.phase === "peek") s.phase = "debate";
      else if (name === "vote" && s.phase === "debate") {
        s.phase = "ballot";
        s.cursor = 0;
      } else if (name === "ballot" && s.phase === "ballot") {
        const answer = Number(value.answer), suspect = Number(value.suspect);
        if (!Number.isInteger(answer) || answer < 0 || answer >= s.puzzle.options.length || !Number.isInteger(suspect) || suspect < 0 || suspect >= n) return "Elegí una respuesta y a una persona.";
        s.votes[s.cursor] = { answer, suspect };
        s.cursor++;
        if (s.cursor >= n) {
          const deltas = s.players.map(() => 0);
          const notes = s.players.map(() => "");
          s.votes.forEach((vote, seat) => {
            if (vote.answer === s.puzzle.answer) { deltas[seat] += 80; notes[seat] = "Acertó el acertijo"; }
            if (s.warped.includes(vote.suspect) && vote.suspect !== seat) { deltas[seat] += 60; notes[seat] += (notes[seat] ? " · " : "") + "Detectó al alterado"; }
            else if (vote.suspect !== seat && !s.warped.includes(vote.suspect)) { deltas[seat] -= 30; notes[seat] += (notes[seat] ? " · " : "") + "Acusó a alguien con la pantalla real (−30)"; }
          });
          const needed = Math.ceil(0.4 * (n - 1));
          s.warped.forEach(seat => {
            const accusers = s.votes.filter((vote, other) => other !== seat && vote.suspect === seat).length;
            if (accusers < needed) { deltas[seat] += 140; notes[seat] += (notes[seat] ? " · " : "") + "Camuflaje perfecto"; }
            else notes[seat] += (notes[seat] ? " · " : "") + "Lo descubrieron";
          });
          deltas.forEach((delta, seat) => { s.scores[seat] += delta; });
          s.result = { deltas, notes, answers: s.votes.map(vote => vote.answer) };
          s.phase = "result";
        }
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === ROUNDS) s.done = true;
        else {
          s.round++;
          startRound(s);
        }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Seis acertijos, seis distorsiones. Ojo: a veces el que insiste con más seguridad es el alterado."); },

    auto(s, r) {
      if (s.phase === "look") return ["seen", ""];
      if (s.phase === "peek") return ["back", ""];
      if (s.phase === "debate") return r() < 0.2 ? ["peek", String(Kit.int(r, s.players.length))] : ["vote", ""];
      if (s.phase === "ballot") return ["ballot", { answer: String(Kit.int(r, s.puzzle.options.length)), suspect: String(Kit.int(r, s.players.length)) }];
      return ["next", ""];
    }
  });
})();

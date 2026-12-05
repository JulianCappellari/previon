"use strict";

/* Hipótesis: hay una regla oculta sobre tríos de cartas. La información tiene precio: experimentos públicos, privados (se puede mentir) e hipótesis. */
(() => {
  const SH = ["○", "△", "□"], CO = ["🔴", "🔵", "🟢", "🟡"], CON = ["rojas", "azules", "verdes", "amarillas"];
  const cardTxt = c => CO[c[1]] + SH[c[0]] + c[2];
  const trioTxt = t => t.map(cardTxt).join("  ");
  const ROUNDS = 8, RULES = 3;

  let TPL = null, SAMPLE = null;
  function templates() {
    if (TPL) return TPL;
    const T = [];
    const add = (lvl, text, f) => T.push({ lvl, text, f });
    CO.forEach((c, i) => add(1, "hay al menos una carta " + c, t => t.some(x => x[1] === i)));
    SH.forEach((c, i) => add(1, "hay al menos un " + c, t => t.some(x => x[0] === i)));
    [1, 2, 3, 4, 5].forEach(n => add(1, "hay al menos un número " + n, t => t.some(x => x[2] === n)));
    add(1, "no hay dos cartas del mismo color", t => new Set(t.map(x => x[1])).size === 3);
    add(1, "hay dos cartas de la misma forma", t => new Set(t.map(x => x[0])).size < 3);
    add(2, "la suma de los números es par", t => t.reduce((a, x) => a + x[2], 0) % 2 === 0);
    add(2, "la suma de los números es impar", t => t.reduce((a, x) => a + x[2], 0) % 2 === 1);
    add(2, "la suma de los números es mayor que 8", t => t.reduce((a, x) => a + x[2], 0) > 8);
    add(2, "la suma de los números es menor que 9", t => t.reduce((a, x) => a + x[2], 0) < 9);
    add(2, "hay más círculos que triángulos", t => t.filter(x => x[0] === 0).length > t.filter(x => x[0] === 1).length);
    add(2, "hay más cartas rojas que azules", t => t.filter(x => x[1] === 0).length > t.filter(x => x[1] === 1).length);
    add(2, "todos los números son distintos", t => new Set(t.map(x => x[2])).size === 3);
    add(2, "hay dos números iguales", t => new Set(t.map(x => x[2])).size < 3);
    add(2, "hay más cartas con número par que impar", t => t.filter(x => x[2] % 2 === 0).length >= 2);
    add(3, "la carta del centro tiene el número más alto (o empata)", t => t[1][2] >= t[0][2] && t[1][2] >= t[2][2]);
    add(3, "los números crecen de izquierda a derecha o se repiten", t => t[0][2] <= t[1][2] && t[1][2] <= t[2][2]);
    add(3, "la carta del centro no es azul y la de la izquierda es de número impar", t => t[1][1] !== 1 && t[0][2] % 2 === 1);
    add(3, "la primera carta es un círculo o la última es un cuadrado", t => t[0][0] === 0 || t[2][0] === 2);
    add(3, "no hay ninguna carta roja y la suma es par", t => t.every(x => x[1] !== 0) && t.reduce((a, x) => a + x[2], 0) % 2 === 0);
    add(3, "la carta de la derecha es mayor que la de la izquierda", t => t[2][2] > t[0][2]);
    for (const [i, direction] of [[0, "izquierda"], [1, "centro"], [2, "derecha"]]) {
      const place = i === 1 ? "del centro" : "de la " + direction;
      add(2, "la carta " + place + " coincide en color o en número con otra", t =>
        t.some((card, k) => k !== i && (card[1] === t[i][1] || card[2] === t[i][2])));
      for (let j = 0; j < CON.length; j++) {
        add(1, "la carta " + place + " no pertenece al color de las cartas " + CON[j], t => t[i][1] !== j);
        add(3, "se cumple una sola condición: la carta " + place + " tiene número impar o hay al menos una carta del color de las " + CON[j], t =>
          (t[i][2] % 2 === 1) !== t.some(card => card[1] === j));
      }
    }
    for (const [min, max] of [[6, 8], [7, 9], [8, 11], [9, 12]]) {
      add(2, "la suma de los números cae entre " + min + " y " + max + " inclusive", t => {
        const sum = t.reduce((total, card) => total + card[2], 0);
        return sum >= min && sum <= max;
      });
    }
    // Reglas añadidas al final para conservar los índices que ya guardan los historiales.
    const sumOf = t => t.reduce((total, card) => total + card[2], 0);
    const spread = t => Math.max(...t.map(x => x[2])) - Math.min(...t.map(x => x[2]));
    [3, 4].forEach(n => add(2, "la suma de los números es múltiplo de " + n, t => sumOf(t) % n === 0));
    add(2, "hay exactamente dos cartas del mismo color", t => new Set(t.map(x => x[1])).size === 2);
    add(2, "los tres números son consecutivos en algún orden", t => spread(t) === 2 && new Set(t.map(x => x[2])).size === 3);
    [2, 3, 4].forEach(n => add(2, "la diferencia entre el número mayor y el menor es al menos " + n, t => spread(t) >= n));
    SH.forEach((c, i) => add(2, "hay exactamente un " + c, t => t.filter(x => x[0] === i).length === 1));
    CO.forEach((c, i) => add(2, "hay al menos dos cartas " + c, t => t.filter(x => x[1] === i).length >= 2));
    add(3, "las tres formas son distintas y la suma es impar", t => new Set(t.map(x => x[0])).size === 3 && sumOf(t) % 2 === 1);
    add(3, "la paridad de los números alterna de carta a carta", t => t[0][2] % 2 !== t[1][2] % 2 && t[1][2] % 2 !== t[2][2] % 2);
    add(3, "la forma de la carta del centro es distinta de la de las dos de los lados", t => t[1][0] !== t[0][0] && t[1][0] !== t[2][0]);
    add(3, "hay un número y su doble entre las tres cartas", t => t.some(a => t.some(b => b[2] === a[2] * 2)));
    add(3, "las cartas rojas o azules suman más que las demás", t => {
      const own = t.filter(x => x[1] < 2).reduce((total, x) => total + x[2], 0);
      return own > sumOf(t) - own;
    });
    [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => {
      const name = i => i === 0 ? "izquierda" : i === 1 ? "centro" : "derecha";
      add(3, "la carta de la " + name(a) + " tiene un número mayor y una forma distinta que la de la " + name(b), t => t[a][2] > t[b][2] && t[a][0] !== t[b][0]);
      add(3, "las cartas de la " + name(a) + " y de la " + name(b) + " tienen distinto color y distinta paridad", t => t[a][1] !== t[b][1] && t[a][2] % 2 !== t[b][2] % 2);
    });
    SH.forEach((c, i) => {
      add(3, "la primera carta es un " + c + " y la suma es par", t => t[0][0] === i && sumOf(t) % 2 === 0);
      add(3, "la última carta es un " + c + " o la suma es mayor que 10", t => t[2][0] === i || sumOf(t) > 10);
    });
    [8, 9, 10, 11].forEach(n => add(3, "la suma supera " + n + " y no hay ningún cuadrado", t => sumOf(t) > n && t.every(x => x[0] !== 2)));
    CO.forEach((c, i) => add(3, "hay una carta " + c + " con número mayor que el de todas las demás", t => {
      const top = Math.max(...t.map(x => x[2]));
      return t.filter(x => x[2] === top).length === 1 && t.find(x => x[2] === top)[1] === i;
    }));
    TPL = T;
    return T;
  }

  function sample() {
    if (SAMPLE) return SAMPLE;
    let x = 12345;
    const rnd = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; };
    const card = () => [Math.floor(rnd() * 3), Math.floor(rnd() * 4), 1 + Math.floor(rnd() * 5)];
    SAMPLE = Array.from({ length: 1500 }, () => [card(), card(), card()]);
    return SAMPLE;
  }

  const ratio = f => sample().filter(f).length / sample().length;
  const rnd3 = r => Array.from({ length: 3 }, () => [Kit.int(r, 3), Kit.int(r, 4), 1 + Kit.int(r, 5)]);
  const cards = SH.flatMap((_, shape) => CO.flatMap((__, color) => Array.from({ length: 5 }, (___, i) => [shape, color, i + 1])));
  const proven = new Map();

  function distinguish(a, b) {
    if (a === b) return null;
    const key = Math.min(a, b) + "/" + Math.max(a, b);
    if (proven.has(key)) return proven.get(key);
    const first = templates()[a].f, second = templates()[b].f;
    const stored = sample().find(trio => first(trio) !== second(trio));
    if (stored) { proven.set(key, stored); return stored; }
    for (const x of cards) for (const y of cards) for (const z of cards) {
      const trio = [x, y, z];
      if (first(trio) !== second(trio)) { proven.set(key, trio); return trio; }
    }
    proven.set(key, null);
    return null;
  }

  function compatible(board) {
    return templates().flatMap((item, index) => board.every(row => item.f(row.t) === row.ok) ? [index] : []);
  }

  const trioKey = t => t.flat().join("");

  function informative(board, r, pending = []) {
    const pool = compatible(board);
    if (pool.length < 2) return null;
    const rules = templates();
    const excluded = new Set(board.map(row => trioKey(row.t)).concat(pending.map(trioKey)));
    let best = null;
    const target = Math.floor(pool.length / 2);
    function inspect(t) {
      if (excluded.has(trioKey(t))) return false;
      const pass = pool.reduce((count, index) => count + Number(rules[index].f(t)), 0);
      const split = Math.min(pass, pool.length - pass);
      if (split > (best?.split || 0)) best = { t, total: pool.length, pass, split };
      return split === target;
    }
    for (let i = 0; i < 96; i++) if (inspect(rnd3(r))) return best;
    for (const t of sample()) if (inspect(t)) return best;
    if (best) return best;
    // A split can be rare. Prove a difference before falling back to no guidance.
    for (const index of pool.slice(1)) {
      const witness = distinguish(pool[0], index);
      if (!witness) continue;
      inspect(witness);
      if (best) return best;
      for (const x of cards) for (const y of cards) for (const z of cards) {
        const trio = [x, y, z];
        if (rules[pool[0]].f(trio) !== rules[index].f(trio)) {
          inspect(trio);
          if (best) return best;
        }
      }
    }
    return null;
  }

  function newRule(s, r) {
    const T = templates();
    const lvl = Math.min(3, s.ruleNo + 1);
    const pool = T.map((t, i) => ({ t, i })).filter(({ t }) => t.lvl === lvl && ratio(t.f) >= 0.25 && ratio(t.f) <= 0.75);
    s.rule = Kit.take(s, "reglas", pool, candidate => candidate.i).i;
    const f = T[s.rule].f;
    let pass = null, fail = null;
    for (let k = 0; k < 400 && !(pass && fail); k++) { const t = rnd3(r); if (f(t)) pass = pass || t; else fail = fail || t; }
    s.board = [{ t: pass || rnd3(r), ok: true, tag: "ejemplo" }, { t: fail || rnd3(r), ok: false, tag: "ejemplo" }];
    const budget = Kit.take(s, "creditos-por-regla", [7, 8, 9, 10]);
    s.credits = s.players.map((_, i) => budget + (s.ruleNo > 0 && i === s.lastSeat ? 2 : 0));
    s.blocked = s.players.map(() => false);
    s.priv = s.players.map(() => []);
    s.round = 1;
    s.acts = [];
    s.cursor = 0;
    s.phase = "turn";
  }

  function nextRuleOrEnd(s, r) {
    s.ruleNo++;
    if (s.ruleNo >= RULES) { s.done = true; return; }
    let lo = 0;
    s.scores.forEach((v, i) => { if (v < s.scores[lo]) lo = i; });
    s.lastSeat = lo;
    newRule(s, r);
  }

  function resolveRound(s) {
    const r = Kit.rng(s);
    const T = templates(), f = T[s.rule].f;
    let any = false;
    const before = compatible(s.board).length;
    s.acts.forEach(a => { if (a.kind === "pub") { any = true; s.board.push({
      t: a.t, ok: f(a.t), tag: a.guided ? "guía de " + s.players[a.seat] : s.players[a.seat]
    }); } });
    const winners = [];
    let hypotheses = 0;
    s.acts.forEach(a => {
      if (a.kind === "priv") any = true;
      if (a.kind === "hyp") {
        any = true;
        hypotheses++;
        const counterexample = distinguish(a.h, s.rule);
        if (!counterexample) winners.push(a.seat);
        else {
          s.credits[a.seat] = Math.max(0, s.credits[a.seat] - 2);
          s.blocked[a.seat] = true;
          s.board.push({ t: counterexample, ok: f(counterexample), tag: "contraejemplo de " + s.players[a.seat] });
        }
      }
    });
    if (hypotheses) Kit.recordSkill(s, "logica/hipotesis", winners.length, hypotheses);
    s.acts.forEach(a => { if (a.kind === "blocked") s.blocked[a.seat] = false; });
    if (winners.length) {
      winners.forEach(i => { s.scores[i] += 10 + s.credits[i]; });
      s.res = { text: "Descubrieron la regla: «" + T[s.rule].text + "». Sumaron: " + winners.map(i => s.players[i] + " (+" + (10 + s.credits[i]) + ")").join(", ") + ".", end: true };
      s.phase = "result";
      return;
    }
    if (!any) {
      const experiment = informative(s.board, r);
      if (experiment) {
        s.board.push({ t: experiment.t, ok: f(experiment.t), tag: "prueba del laboratorio" });
        s.credits = s.credits.map(c => Math.max(0, c - 1));
        s.res = { text: "Todos pasaron. El laboratorio publicó una prueba que separa reglas y descontó 1 crédito por persona.", end: false };
      } else s.res = { text: "Las pruebas públicas ya no separan más reglas. Podés publicar una hipótesis en la próxima ronda.", end: false };
    } else s.res = { text: "", end: false };
    if (s.round >= ROUNDS) {
      s.res = { text: "Nadie la descubrió. La regla era: «" + T[s.rule].text + "». Nadie suma.", end: true };
    }
    s.res.inference = { before, after: compatible(s.board).length };
    s.phase = "result";
  }

  const sel = (name, label, opts) => `<label class="field">${Kit.esc(label)}<select name="${name}">${opts.map(([v, t]) => `<option value="${v}">${Kit.esc(t)}</option>`).join("")}</select></label>`;
  const cardFields = k => `<fieldset><legend>Carta ${k + 1}</legend>
    ${sel("c" + k + "s", "Forma", SH.map((x, i) => [i, x]))}${sel("c" + k + "c", "Color", CO.map((x, i) => [i, x + " " + CON[i]]))}${sel("c" + k + "n", "Número", [1, 2, 3, 4, 5].map(n => [n, n]))}</fieldset>`;

  function parseTrio(v) {
    const t = [0, 1, 2].map(k => [Number(v["c" + k + "s"]), Number(v["c" + k + "c"]), Number(v["c" + k + "n"])]);
    const ok = t.every(c => c.every(Number.isInteger) && c[0] >= 0 && c[0] < 3 && c[1] >= 0 && c[1] < 4 && c[2] >= 1 && c[2] <= 5);
    return ok ? t : null;
  }

  const boardHtml = s => `<ul class="result-list">${s.board.map(b => `<li><span><strong>${b.ok ? "✅" : "❌"} ${Kit.esc(trioTxt(b.t))}</strong><small>${Kit.esc(b.tag)}</small></span></li>`).join("")}</ul>`;

  Kit.hypothesisExperiment = informative;
  Kit.register({
    id: "hipotesis", title: "Hipótesis", category: "Lógica", color: "#cfe8ff", glyph: "🔬",
    min: 3, max: 8, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Una regla oculta decide qué tríos de cartas pasan. Experimentar cuesta créditos, y los créditos que sobran son puntos.",
    rules: [
      "En Original, una regla decide qué tríos de cartas pasan según su forma, color y número. El tablero arranca con un caso de cada resultado. Mirá qué reglas siguen encajando con esos ejemplos.",
      "En tu turno podés pasar, poner a prueba un trío o publicar una hipótesis. Una prueba pública cuesta un crédito y aparece al cierre de la ronda. Una privada cuesta tres y solo la ves vos.",
      "Si no sabés qué caso probar, el Experimento guiado cuesta un crédito y elige un trío que ayuda a distinguir reglas usando el tablero público.",
      "Una hipótesis tiene que dar el resultado correcto para todos los tríos. Si falla, la app publica un contraejemplo y perdés dos créditos y el siguiente turno. Quienes aciertan cobran diez puntos más sus créditos sobrantes.",
      "En Patovica, probá palabras para deducir cuáles entran y clasificá tres casos nuevos. Acertar los tres da tres puntos.",
      "En Diván, hacé preguntas en voz alta a los testigos. Sumás por descubrir la regla que sigue el grupo y por detectar quién está contestando con otra."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.ruleNo = 0; s.lastSeat = 0;
      newRule(s, Kit.rng(s));
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.ruleNo + 1, total: RULES, label: "Regla" };
      if (s.phase === "result") {
        return {
          title: s.res.end ? "Fin de la regla" : "Fin de la ronda " + s.round, tag: "Ronda " + s.round + " de " + ROUNDS, progress,
          body: `${s.res.text ? Kit.helper(s.res.text) : ""}<h2>Tablero público</h2>
            ${s.res.inference ? Kit.helper("Reglas compatibles al inicio y al cierre · " + s.res.inference.before + " → " + s.res.inference.after) : ""}${boardHtml(s)}
            ${Kit.scoreList(s.players, s.credits, v => v + " créditos")}<div>${Kit.btn(s.res.end ? "Siguiente" : "Siguiente ronda", "next")}</div>`
        };
      }
      const seat = s.cursor;
      if (s.phase === "privres") {
        return {
          title: s.players[seat], tag: "Resultado privado", progress, private: seat,
          body: `${Kit.callout("Tu experimento", trioTxt(s.last.t) + (s.last.ok ? "  → ✅ pasa" : "  → ❌ no pasa"))}${Kit.helper("Solo lo ves vos. Podés contarlo como quieras (o mentir).")}<div>${Kit.btn("Anotado", "ack")}</div>`
        };
      }
      const T = templates();
      const menu = T.map((t, i) => [i, t.text]);
      const mine = s.priv[seat].map(p => `${p.ok ? "✅" : "❌"} ${trioTxt(p.t)}`).join(" · ") || "ninguno";
      const blocked = s.blocked[seat];
      return {
        title: s.players[seat], tag: "Ronda " + s.round + " · " + s.credits[seat] + " créditos", progress, private: seat,
        body: blocked
          ? `${Kit.helper("Estás bloqueado esta ronda por una hipótesis fallida.")}<div>${Kit.btn("Pasar", "blocked")}</div>`
          : `<h2>Tablero</h2>${boardHtml(s)}${Kit.helper("Tus experimentos privados: " + mine)}
            ${s.credits[seat] > 0 ? `<div>${Kit.btn("Experimento guiado · 1 crédito", "guide", "", "outline")}</div>` : ""}
            ${Kit.form("turn",
              Kit.choices("a", "Acción", [{ value: "pass", label: "Pasar" }, { value: "pub", label: "Experimento público (1)" },
                { value: "priv", label: "Experimento privado (3)" }, { value: "hyp", label: "Publicar hipótesis" }], "pass", false) +
              cardFields(0) + cardFields(1) + cardFields(2) + sel("h", "Hipótesis (si elegiste publicar)", menu), "Confirmar")}`
      };
    },

    act(s, name, v) {
      const n = s.players.length, seat = s.cursor;
      const advance = () => { s.cursor++; if (s.cursor >= n) resolveRound(s); };
      if (s.phase === "turn" && name === "blocked") { s.acts.push({ kind: "blocked", seat }); advance(); return ""; }
      if (s.phase === "turn" && (name === "turn" || name === "guide")) {
        if (s.blocked[seat]) return "Estás bloqueado.";
        const a = name === "guide" ? "guide" : v.a;
        if (a === "pass") { advance(); return ""; }
        if (a === "guide") {
          if (s.credits[seat] < 1) return "No te alcanzan los créditos.";
          const pending = s.acts.filter(row => row.kind === "pub").map(row => row.t);
          const experiment = informative(s.board, Kit.rng(s), pending);
          if (!experiment) return "No queda una prueba nueva que separe las reglas del tablero.";
          s.credits[seat]--;
          s.acts.push({ kind: "pub", t: experiment.t, seat, guided: true });
          advance();
          return "";
        }
        if (a === "pub" || a === "priv") {
          const cost = a === "pub" ? 1 : 3;
          if (s.credits[seat] < cost) return "No te alcanzan los créditos.";
          const t = parseTrio(v);
          if (!t) return "Armá las tres cartas.";
          s.credits[seat] -= cost;
          const ok = templates()[s.rule].f(t);
          if (a === "pub") { s.acts.push({ kind: "pub", seat, t }); advance(); return ""; }
          s.acts.push({ kind: "priv", seat });
          s.priv[seat].push({ t, ok });
          s.last = { t, ok };
          s.phase = "privres";
          return "";
        }
        if (a === "hyp") {
          const h = Number(v.h);
          if (!(Number.isInteger(h) && h >= 0 && h < templates().length)) return "Elegí una hipótesis.";
          s.acts.push({ kind: "hyp", seat, h });
          advance();
          return "";
        }
        return "Elegí una acción.";
      }
      if (s.phase === "privres" && name === "ack") { s.phase = "turn"; advance(); return ""; }
      if (s.phase === "result" && name === "next") {
        const r = Kit.rng(s);
        if (s.res.end) { nextRuleOrEnd(s, r); return ""; }
        s.round++; s.acts = []; s.cursor = 0; s.phase = "turn";
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) {
      return Kit.helper("Los créditos que sobraban en cada regla fueron puntos. Los datos del juego son una propuesta de balance.");
    },

    auto(s, r) {
      if (s.phase === "result") return ["next", ""];
      if (s.phase === "privres") return ["ack", ""];
      if (s.blocked[s.cursor]) return ["blocked", ""];
      const roll = r(), t = rnd3(r);
      const form = { c0s: t[0][0], c0c: t[0][1], c0n: t[0][2], c1s: t[1][0], c1c: t[1][1], c1n: t[1][2], c2s: t[2][0], c2c: t[2][1], c2n: t[2][2] };
      const T = templates();
      const cr = s.credits[s.cursor];
      if (roll < 0.3) return ["turn", { a: "pass" }];
      if (roll < 0.6) return cr >= 1 ? ["turn", { ...form, a: "pub" }] : ["turn", { a: "pass" }];
      if (roll < 0.8) return cr >= 3 ? ["turn", { ...form, a: "priv" }] : ["turn", { a: "pass" }];
      const correct = Kit.int(r, 3) === 0;
      return ["turn", { a: "hyp", h: correct ? s.rule : Kit.int(r, T.length) }];
    }
  });
})();

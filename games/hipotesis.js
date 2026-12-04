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
  const eqv = (a, b) => sample().every(t => a(t) === b(t));
  const rnd3 = r => Array.from({ length: 3 }, () => [Kit.int(r, 3), Kit.int(r, 4), 1 + Kit.int(r, 5)]);

  function newRule(s, r) {
    const T = templates();
    const lvl = Math.min(3, s.ruleNo + 1);
    const pool = T.map((t, i) => ({ t, i })).filter(({ t }) => t.lvl === lvl && ratio(t.f) >= 0.25 && ratio(t.f) <= 0.75);
    s.rule = Kit.pick(pool, r).i;
    const f = T[s.rule].f;
    let pass = null, fail = null;
    for (let k = 0; k < 400 && !(pass && fail); k++) { const t = rnd3(r); if (f(t)) pass = pass || t; else fail = fail || t; }
    s.board = [{ t: pass || rnd3(r), ok: true, tag: "ejemplo" }, { t: fail || rnd3(r), ok: false, tag: "ejemplo" }];
    s.credits = s.players.map((_, i) => (s.ruleNo > 0 && i === s.lastSeat ? 12 : 10));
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

  function counterexample(s, hyp, r) {
    const f = templates()[s.rule].f;
    const diff = sample().filter(t => hyp(t) !== f(t));
    return diff.length ? Kit.pick(diff, r) : null;
  }

  function resolveRound(s) {
    const r = Kit.rng(s);
    const T = templates(), f = T[s.rule].f;
    let any = false;
    s.acts.forEach(a => { if (a.kind === "pub") { any = true; s.board.push({ t: a.t, ok: f(a.t), tag: s.players[a.seat] }); } });
    const winners = [];
    s.acts.forEach(a => {
      if (a.kind === "priv") any = true;
      if (a.kind === "hyp") {
        any = true;
        if (eqv(T[a.h].f, f)) winners.push(a.seat);
        else {
          s.credits[a.seat] = Math.max(0, s.credits[a.seat] - 2);
          s.blocked[a.seat] = true;
          const c = counterexample(s, T[a.h].f, r);
          if (c) s.board.push({ t: c, ok: f(c), tag: "contraejemplo de " + s.players[a.seat] });
        }
      }
    });
    s.acts.forEach(a => { if (a.kind === "blocked") s.blocked[a.seat] = false; });
    if (winners.length) {
      winners.forEach(i => { s.scores[i] += 10 + s.credits[i]; });
      s.res = { text: "Descubrieron la regla: «" + T[s.rule].text + "». Sumaron: " + winners.map(i => s.players[i] + " (+" + (10 + s.credits[i]) + ")").join(", ") + ".", end: true };
      s.phase = "result";
      return;
    }
    if (!any) {
      s.board.push({ t: rnd3(r), ok: null, tag: "gratis" });
      const t = s.board[s.board.length - 1];
      t.ok = f(t.t);
      s.credits = s.credits.map(c => Math.max(0, c - 1));
      s.res = { text: "Nadie hizo nada: se publica un trío gratis y todos pierden 1 crédito.", end: false };
    } else s.res = { text: "Siguiente ronda.", end: false };
    if (s.round >= ROUNDS) {
      s.res = { text: "Nadie la descubrió. La regla era: «" + T[s.rule].text + "». Nadie suma.", end: true };
    }
    s.phase = "result";
  }

  const sel = (name, label, opts) => `<label class="field">${Kit.esc(label)}<select name="${name}">${opts.map(([v, t]) => `<option value="${v}">${Kit.esc(t)}</option>`).join("")}</select></label>`;
  const cardFields = k => `<fieldset><legend>Carta ${k + 1}</legend>
    ${sel("c" + k + "s", "Forma", SH.map((x, i) => [i, x]))}${sel("c" + k + "c", "Color", CO.map((x, i) => [i, x + " " + CON[i]]))}${sel("c" + k + "n", "Número", [1, 2, 3, 4, 5].map(n => [n, n]))}</fieldset>`;

  function parseTrio(v) {
    const t = [0, 1, 2].map(k => [Number(v["c" + k + "s"]), Number(v["c" + k + "c"]), Number(v["c" + k + "n"])]);
    const ok = t.every(c => c[0] >= 0 && c[0] < 3 && c[1] >= 0 && c[1] < 4 && c[2] >= 1 && c[2] <= 5);
    return ok ? t : null;
  }

  const boardHtml = s => `<ul class="result-list">${s.board.map(b => `<li><span><strong>${b.ok ? "✅" : "❌"} ${Kit.esc(trioTxt(b.t))}</strong><small>${Kit.esc(b.tag)}</small></span></li>`).join("")}</ul>`;

  Kit.register({
    id: "hipotesis", title: "Hipótesis", category: "Lógica", color: "#cfe8ff", glyph: "🔬",
    min: 3, max: 8, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Una regla oculta decide qué tríos de cartas pasan. Experimentar cuesta créditos, y los créditos que sobran son puntos.",
    rules: [
      "La app esconde una regla sobre tríos de cartas (forma ○△□, color y número 1 a 5). Hay un ejemplo que pasa ✅ y uno que no ❌. Hay 3 reglas, cada una más difícil. Todos empiezan con 10 créditos.",
      "En cada ronda cada persona elige en secreto una acción: experimento público (1 crédito, el resultado va al tablero), privado (3 créditos, solo lo ves vos y podés mentir sobre él), publicar hipótesis o pasar.",
      "La hipótesis se elige de una lista y se valida por comportamiento. Si es correcta ganás 10 + los créditos que te quedan. Si falla perdés 2 créditos, una ronda bloqueado, y se publica un contraejemplo. Máximo 8 rondas por regla."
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
          body: `${Kit.helper(s.res.text)}<h2>Tablero público</h2>${boardHtml(s)}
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
            ${Kit.form("turn",
              Kit.choices("a", "Acción", [{ value: "pass", label: "Pasar" }, { value: "pub", label: "Experimento público (1)" }, { value: "priv", label: "Experimento privado (3)" }, { value: "hyp", label: "Publicar hipótesis" }], "pass", false) +
              cardFields(0) + cardFields(1) + cardFields(2) + sel("h", "Hipótesis (si elegiste publicar)", menu), "Confirmar")}`
      };
    },

    act(s, name, v) {
      const n = s.players.length, seat = s.cursor;
      const advance = () => { s.cursor++; if (s.cursor >= n) resolveRound(s); };
      if (s.phase === "turn" && name === "blocked") { s.acts.push({ kind: "blocked", seat }); advance(); return ""; }
      if (s.phase === "turn" && name === "turn") {
        if (s.blocked[seat]) return "Estás bloqueado.";
        const a = v.a;
        if (a === "pass") { advance(); return ""; }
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
          if (!(h >= 0 && h < templates().length)) return "Elegí una hipótesis.";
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

"use strict";

/* Código Búnker: deducción de una clave de 5 dígitos con reglas fragmentadas, subasta de escaneos y negociación. */
(() => {
  const ROUNDS = 6;
  const CODE_LEN = 5;
  let PERMS = null;

  function perms() {
    if (PERMS) return PERMS;
    PERMS = [];
    const build = (cur, used) => {
      if (cur.length === CODE_LEN) { PERMS.push(cur.slice()); return; }
      for (let d = 0; d < 10; d++) {
        if (!((used >> d) & 1)) { cur.push(d); build(cur, used | (1 << d)); cur.pop(); }
      }
    };
    build([], 0);
    return PERMS;
  }

  function holds(rule, code) {
    switch (rule.t) {
      case "not": return !code.includes(rule.d);
      case "has": return code.includes(rule.d);
      case "par": return (code[rule.i] % 2 === 0) === rule.even;
      case "gt": return code[rule.i] > code[rule.j];
      case "sum": return code[rule.i] + code[rule.j] === rule.v;
      case "gv": return code[rule.i] > rule.v;
      case "difference": return Math.abs(code[rule.i] - code[rule.j]) === rule.v;
      case "rest": return (code[rule.i] + 2 * code[rule.j]) % 5 === rule.v;
      case "outside": return code[rule.i] < code[rule.j] && code[rule.j] < code[rule.k];
      case "exact": return code[rule.i] === rule.v;
      default: return true;
    }
  }

  const textOf = rule => ({
    not: "El dígito " + rule.d + " no está en la clave.",
    has: "El dígito " + rule.d + " está en la clave.",
    par: "El dígito de la posición " + (rule.i + 1) + " es " + (rule.even ? "par" : "impar") + ".",
    gt: "El dígito de la posición " + (rule.i + 1) + " es mayor que el de la posición " + (rule.j + 1) + ".",
    sum: "Los dígitos de las posiciones " + (rule.i + 1) + " y " + (rule.j + 1) + " suman " + rule.v + ".",
    gv: "El dígito de la posición " + (rule.i + 1) + " es mayor que " + rule.v + ".",
    difference: "La distancia entre los dígitos de las posiciones " + (rule.i + 1) + " y " + (rule.j + 1) + " es " + rule.v + ".",
    rest: "La posición " + (rule.i + 1) + " más el doble de la posición " + (rule.j + 1) + " deja resto " + rule.v + " al dividir la suma por 5.",
    outside: "Los dígitos en las posiciones " + [rule.i + 1, rule.j + 1, rule.k + 1].join(" → ") + " están de menor a mayor.",
    exact: "El dígito de la posición " + (rule.i + 1) + " es " + rule.v + "."
  })[rule.t];

  function makeRule(code, r) {
    const kind = Kit.int(r, 9);
    const i = Kit.int(r, CODE_LEN);
    let j = Kit.int(r, CODE_LEN - 1);
    if (j >= i) j++;
    if (kind === 0) { const out = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => !code.includes(d)); return { t: "not", d: Kit.pick(out, r) }; }
    if (kind === 1) return { t: "has", d: Kit.pick(code, r) };
    if (kind === 2) return { t: "par", i, even: code[i] % 2 === 0 };
    if (kind === 3) return code[i] > code[j] ? { t: "gt", i, j } : { t: "gt", i: j, j: i };
    if (kind === 4) return { t: "sum", i: Math.min(i, j), j: Math.max(i, j), v: code[i] + code[j] };
    if (kind === 6) return { t: "difference", i: Math.min(i, j), j: Math.max(i, j), v: Math.abs(code[i] - code[j]) };
    if (kind === 7) return { t: "rest", i, j, v: (code[i] + 2 * code[j]) % 5 };
    if (kind === 8) {
      const k = Kit.pick(code.flatMap((_, index) => index === i || index === j ? [] : [index]), r);
      const [left, mid, right] = [i, j, k].sort((x, y) => code[x] - code[y]);
      return { t: "outside", i: left, j: mid, k: right };
    }
    if (code[i] === 0) return { t: "par", i, even: true };
    return { t: "gv", i, v: Math.max(0, code[i] - 1 - Kit.int(r, Math.min(3, code[i]))) };
  }

  function makeRules(code, n, r) {
    const rules = [];
    const seen = new Set();
    let cand = perms();
    let guard = 0;
    while ((cand.length > 1 || rules.length < 2 * n) && guard++ < 300) {
      let best = null;
      let bestLen = Infinity;
      const tries = cand.length > 1 ? 6 : 1;
      for (let k = 0; k < tries; k++) {
        const rule = makeRule(code, r);
        if (seen.has(textOf(rule))) continue;
        const len = cand.filter(c => holds(rule, c)).length;
        if (len < bestLen) { best = rule; bestLen = len; }
      }
      if (!best) continue;
      seen.add(textOf(best));
      rules.push(best);
      cand = cand.filter(c => holds(best, c));
    }
    if (cand.length > 1) {
      code.forEach((v, i) => {
        if (cand.length > 1 && cand.some(item => item[i] !== v)) {
          rules.push({ t: "exact", i, v });
          cand = cand.filter(item => item[i] === v);
        }
      });
    }
    return rules;
  }

  function makeQueries(code, r) {
    const pool = [{ t: "even" }, { t: "max" }, { t: "sum" }, { t: "pos", k: Kit.int(r, CODE_LEN) }, { t: "pos", k: Kit.int(r, CODE_LEN) }, { t: "has", d: Kit.int(r, 10) }, { t: "has", d: Kit.int(r, 10) }];
    const out = [];
    for (const q of Kit.shuffle(pool, r)) {
      if (!out.some(x => qText(x) === qText(q))) out.push(q);
      if (out.length === 2) break;
    }
    return out;
  }

  const qText = q => ({
    even: "¿Cuántos dígitos pares tiene la clave?", max: "¿En qué posición está el dígito más alto?", sum: "¿Cuánto suman todos los dígitos de la clave?",
    pos: "¿Qué dígito está en la posición " + ((q.k ?? 0) + 1) + "?", has: "¿Está el dígito " + q.d + " en la clave?"
  })[q.t];

  function qAnswer(q, code) {
    switch (q.t) {
      case "even": return String(code.filter(d => d % 2 === 0).length);
      case "max": return "Posición " + (code.indexOf(Math.max(...code)) + 1);
      case "sum": return String(code.reduce((a, b) => a + b, 0));
      case "pos": return String(code[q.k]);
      default: return code.includes(q.d) ? "Sí" : "No";
    }
  }

  const exactOf = (code, guess) => guess.reduce((n, d, i) => n + (d === code[i] ? 1 : 0), 0);
  const nearOf = (code, guess) => guess.reduce((n, d, i) => n + (d !== code[i] && code.includes(d) ? 1 : 0), 0);

  function parseGuess(text) {
    const str = String(text ?? "").replace(/\s|-/g, "");
    if (!/^\d{5}$/.test(str)) return null;
    const digits = str.split("").map(Number);
    return new Set(digits).size === CODE_LEN ? digits : null;
  }

  const nextBidder = (s, from) => {
    let seat = from;
    while (seat < s.players.length && s.blocked[seat] === s.round) seat++;
    return seat;
  };

  function startRound(s) {
    s.queries = makeQueries(s.code, Kit.rng(s));
    s.bids = s.players.map(() => [0, 0]);
    s.phase = "bid";
    s.cursor = nextBidder(s, 0);
    if (s.cursor >= s.players.length) resolveBids(s);
  }

  function resolveBids(s) {
    const r = Kit.rng(s);
    s.won = [];
    s.queries.forEach((q, qi) => {
      const top = Math.max(...s.bids.map(b => b[qi]));
      if (top <= 0) return;
      const tied = s.bids.map((b, seat) => (b[qi] === top ? seat : -1)).filter(seat => seat >= 0);
      const seat = Kit.pick(tied, r);
      s.cc[seat] -= top;
      s.won.push({ seat, q: qi, answer: qAnswer(q, s.code) });
    });
    s.wq = [...new Set(s.won.map(w => w.seat))];
    s.wi = 0;
    s.phase = s.wq.length ? "won" : "talk";
  }

  function finalize(s, guesses) {
    s.done = true;
    s.scores = s.players.map((_, seat) => exactOf(s.code, guesses[seat]) * 80 + nearOf(s.code, guesses[seat]) * 30 - 40 * s.fails[seat] + s.cc[seat]);
  }

  Kit.register({
    id: "codigo-bunker", title: "Código Búnker", category: "Lógica", color: "#c9d9ff", glyph: "🔐",
    min: 3, max: 10, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Una clave de 5 dígitos distintos y reglas repartidas entre todos. Compren escaneos, negocien y abran el búnker antes que nadie.",
    rules: [
      "La clave tiene 5 dígitos del 0 al 9, sin repetir. Cada persona recibe en privado reglas lógicas: entre todas alcanzan para deducir la clave, pero ninguna mano alcanza sola. Todos arrancan con 100 créditos de cómputo y un token de intento.",
      "Cada ronda hay 2 consultas de diagnóstico. Se puja en secreto: gana quien ofrece más, paga su oferta y ve la respuesta en privado. Después hay negociación libre (se puede mentir) y cualquiera puede ingresar la clave.",
      "Si falla, pierde su token, queda sin pujar la ronda siguiente y se anuncia públicamente cuántos dígitos acertó en su posición. Recuperar el token cuesta 60 créditos. Abrir el búnker da 500 puntos más los créditos sobrantes. Si nadie abre en la ronda 6, puntúa la mejor estimación: +80 por dígito exacto, +30 por dígito mal ubicado, −40 por cada fallo."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      s.code = Kit.codeFromSeries(s, CODE_LEN);
      const rules = Kit.shuffle(makeRules(s.code, n, r), r);
      s.rules = players.map(() => []);
      rules.forEach((rule, index) => s.rules[index % n].push(textOf(rule)));
      s.cc = players.map(() => 100);
      s.tokens = players.map(() => 1);
      s.blocked = players.map(() => -1);
      s.fails = players.map(() => 0);
      s.log = [];
      s.round = 0;
      s.phase = "read";
      s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const logHtml = s.log.length ? `<ul class="panel-lines">${s.log.map(e => `<li>${Kit.esc(s.players[e.who])}: ${e.exact} de 5 en posición exacta</li>`).join("")}</ul>` : "";
      if (s.phase === "read") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tus reglas privadas", private: seat,
          body: `<ul class="panel-lines">${s.rules[seat].map(t => `<li>${Kit.esc(t)}</li>`).join("")}</ul>${Kit.helper("Tenés " + s.cc[seat] + " créditos y 1 token de intento. La clave tiene 5 dígitos distintos.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "bid") {
        const seat = s.cursor;
        const max = s.cc[seat];
        return {
          title: s.players[seat], tag: "Puja secreta", progress, private: seat,
          body: Kit.form("bid", `${s.queries.map((q, i) => Kit.field("b" + i, "Oferta por: " + qText(q), `type="number" inputmode="numeric" min="0" max="${max}" value="0" required`)).join("")}`, "Confirmar ofertas") + Kit.helper("Tenés " + max + " créditos. Si ganás, pagás lo que ofreciste.")
        };
      }
      if (s.phase === "won") {
        const seat = s.wq[s.wi];
        return {
          title: s.players[seat], tag: "Escaneo ganado", progress, private: seat,
          body: `${s.won.filter(w => w.seat === seat).map(w => Kit.callout(qText(s.queries[w.q]), w.answer)).join("")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "talk") {
        return {
          title: "Negociación", tag: "Ronda " + (s.round + 1), progress,
          body: `${Kit.callout("Mercado abierto", "Intercambien pistas (verdaderas o no). Cualquiera puede ingresar la clave.")}${Kit.timer(60, "Negociar")}${logHtml}
            <details><summary>INGRESAR CLAVE</summary>${Kit.form("guess", `${Kit.choices("who", "Quién intenta", s.players.map((name, i) => ({ value: i, label: name, hint: s.tokens[i] ? "" : "Sin token (60 créditos)" })))}${Kit.field("code", "Clave de 5 dígitos distintos", 'type="password" inputmode="numeric" maxlength="5" autocomplete="off" required')}`, "Probar clave")}</details>
            <div>${Kit.btn(s.round + 1 === ROUNDS ? "Cierre: estimaciones finales" : "Siguiente ronda", "endround")}</div>${Kit.helper("Créditos: " + s.players.map((name, i) => name + " " + s.cc[i]).join(" · "))}`
        };
      }
      const seat = s.cursor;
      return {
        title: s.players[seat], tag: "Tu mejor estimación final", progress, private: seat,
        body: Kit.form("final", Kit.field("code", "Clave de 5 dígitos distintos", 'type="password" inputmode="numeric" maxlength="5" autocomplete="off" required'), "Confirmar estimación")
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "read") {
        s.cursor++;
        if (s.cursor >= n) startRound(s);
      } else if (name === "bid" && s.phase === "bid") {
        const seat = s.cursor;
        const b = s.queries.map((_, i) => Math.floor(Number(value["b" + i] || 0)));
        if (b.some(x => !Number.isFinite(x) || x < 0)) return "Las ofertas deben ser números positivos.";
        if (b.reduce((a, c) => a + c, 0) > s.cc[seat]) return "No tenés créditos para tanto.";
        s.bids[seat] = b;
        s.cursor = nextBidder(s, seat + 1);
        if (s.cursor >= n) resolveBids(s);
      } else if (name === "ack" && s.phase === "won") {
        s.wi++;
        if (s.wi >= s.wq.length) s.phase = "talk";
      } else if (name === "guess" && s.phase === "talk") {
        const who = Number(value.who);
        const guess = parseGuess(value.code);
        if (!(who >= 0 && who < n)) return "Elegí quién intenta.";
        if (!guess) return "La clave tiene 5 dígitos distintos.";
        if (!s.tokens[who]) {
          if (s.cc[who] < 60) return "Sin token ni créditos para otro intento.";
          s.cc[who] -= 60;
        } else s.tokens[who]--;
        const exact = exactOf(s.code, guess);
        if (exact === CODE_LEN) {
          s.done = true;
          s.winner = who;
          s.scores = s.players.map((_, seat) => (seat === who ? 500 + s.cc[seat] : 0));
        } else {
          s.fails[who]++;
          s.blocked[who] = s.round + 1;
          s.log.push({ who, exact });
        }
      } else if (name === "endround" && s.phase === "talk") {
        if (s.round + 1 === ROUNDS) { s.phase = "final"; s.cursor = 0; s.finals = []; }
        else { s.round++; startRound(s); }
      } else if (name === "final" && s.phase === "final") {
        const guess = parseGuess(value.code);
        if (!guess) return "La clave tiene 5 dígitos distintos.";
        s.finals[s.cursor] = guess;
        s.cursor++;
        if (s.cursor >= n) finalize(s, s.finals);
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      const head = s.winner != null ? s.players[s.winner] + " abrió el búnker." : "Nadie abrió el búnker: puntúan las estimaciones.";
      return `${Kit.helper(head)}${Kit.callout("La clave era", s.code.join(" · "))}`;
    },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "read" || s.phase === "won") return ["ack", ""];
      if (s.phase === "bid") {
        const cc = s.cc[s.cursor];
        const b0 = Kit.int(r, Math.floor(cc / 3) + 1);
        const b1 = Kit.int(r, Math.floor(cc / 3) + 1);
        return ["bid", { b0: String(b0), b1: String(b1) }];
      }
      if (s.phase === "talk") {
        const able = s.players.map((_, i) => i).filter(i => s.tokens[i] || s.cc[i] >= 60);
        if (able.length && r() < 0.18) {
          const who = Kit.pick(able, r);
          const code = r() < 0.3 ? s.code : Kit.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], r).slice(0, 5);
          return ["guess", { who: String(who), code: code.join("") }];
        }
        return ["endround", ""];
      }
      return ["final", { code: (r() < 0.5 ? s.code : Kit.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], r).slice(0, 5)).join("") }];
    }
  });
})();

"use strict";

/* La Pizarra del DT: liga corta de duelos tácticos con entretiempo y gran final. Los planteles son abstractos (sin datos reales). */
(() => {
  const STYLES = ["Presión alta", "Posesión", "Bloque bajo", "Contraataque"];
  const SCHEMES = [
    { id: "433", label: "4-3-3 ofensivo", w: [1.3, 1.0, 0.7] },
    { id: "442", label: "4-4-2 equilibrado", w: [1.0, 1.0, 1.0] },
    { id: "541", label: "5-4-1 defensivo", w: [0.7, 1.0, 1.3] },
    { id: "352", label: "3-5-2 domina el medio", w: [0.9, 1.35, 0.75] },
    { id: "4231", label: "4-2-3-1 protege el eje", w: [0.85, 1.2, 0.95] },
    { id: "343", label: "3-4-3 arriesga atrás", w: [1.2, 1.15, 0.65] }
  ];
  const beats = (a, b) => (a + 1) % 4 === b;
  const leagueRounds = n => Math.min(3, n % 2 ? n : n - 1);
  const clampP = v => Math.max(0.05, Math.min(0.7, v));

  function makeSquad(r) {
    for (;;) {
      const att = 6 + Kit.int(r, 4), def = 6 + Kit.int(r, 4), mid = 21 - att - def;
      if (mid >= 5 && mid <= 9) return { att, mid, def };
    }
  }

  function pairings(n, round) {
    const list = Array.from({ length: n }, (_, i) => i);
    if (n % 2) list.push(-1);
    const m = list.length;
    const rest = list.slice(1);
    for (let k = 0; k < round; k++) rest.unshift(rest.pop());
    const arr = [list[0], ...rest];
    const out = [];
    for (let i = 0; i < m / 2; i++) if (arr[i] !== -1 && arr[m - 1 - i] !== -1) out.push([arr[i], arr[m - 1 - i]]);
    return out;
  }

  function rating(s, seat, tac) {
    const q = s.squad[seat];
    const w = SCHEMES.find(x => x.id === tac.esq).w;
    return q.att * w[0] + q.mid * w[1] + q.def * w[2];
  }

  function half(s, match, second) {
    const r = Kit.rng(s);
    const { a, b } = match;
    const ta = second ? match.stA : match.tA, tb = second ? match.stB : match.tB;
    let edge = (rating(s, a, ta) - rating(s, b, tb)) / 6;
    if (beats(ta.sty, tb.sty)) edge += 0.8;
    if (beats(tb.sty, ta.sty)) edge -= 0.8;
    const [favorite, intensity, fatigue] = s.pitch || [null, 0, 0.6];
    if (ta.sty === favorite) edge += intensity;
    if (tb.sty === favorite) edge -= intensity;
    if (!second) {
      if (s.last[a] === ta.sty) edge -= fatigue;
      if (s.last[b] === tb.sty) edge += fatigue;
    } else {
      if (ta.charla) edge += 0.8;
      if (tb.charla) edge -= 0.8;
    }
    let pa = 0.3 + 0.07 * edge, pb = 0.3 - 0.07 * edge;
    if (second) {
      if (ta.sub === "att") { pa += 0.04; pb += 0.03; } else if (ta.sub === "def") { pa -= 0.03; pb -= 0.04; }
      if (tb.sub === "att") { pb += 0.04; pa += 0.03; } else if (tb.sub === "def") { pb -= 0.03; pa -= 0.04; }
    }
    let ga = 0, gb = 0;
    for (let i = 0; i < 4; i++) { if (r() < clampP(pa)) ga++; if (r() < clampP(pb)) gb++; }
    return [ga, gb];
  }

  function startMatches(s, list, isFinal) {
    s.pitch = Kit.scenario(s, "plan-de-cada-fecha", [[0, 1, 2, 3], [0.4, 0.6, 0.9], [0.6, 0.9, 1.2]]);
    s.matches = list.map(([a, b]) => ({ a, b, tA: null, tB: null, stA: null, stB: null, g1: null, g2: null, pen: null }));
    s.queue = list.flat();
    s.cursor = 0;
    s.phase = "pt";
    s.isFinal = isFinal;
  }

  function settle(s) {
    s.matches.forEach(m => {
      const ga = m.g1[0] + m.g2[0], gb = m.g1[1] + m.g2[1];
      m.total = [ga, gb];
      if (s.isFinal) {
        if (ga === gb) {
          const r = Kit.rng(s);
          let pa = 0, pb = 0;
          for (let i = 0; i < 5; i++) { if (r() < 0.75) pa++; if (r() < 0.75) pb++; }
          let guard = 0;
          while (pa === pb && guard++ < 20) { if (r() < 0.75) pa++; if (r() < 0.75) pb++; }
          if (pa === pb) pa++;
          m.pen = [pa, pb];
          m.champion = pa > pb ? m.a : m.b;
        } else m.champion = ga > gb ? m.a : m.b;
        return;
      }
      s.gf[m.a] += ga; s.ga[m.a] += gb; s.gf[m.b] += gb; s.ga[m.b] += ga;
      if (ga > gb) s.pts[m.a] += 3; else if (gb > ga) s.pts[m.b] += 3; else { s.pts[m.a]++; s.pts[m.b]++; }
      s.last[m.a] = m.tA.sty;
      s.last[m.b] = m.tB.sty;
    });
    s.phase = "final-sim";
  }

  const matchOf = (s, seat) => s.matches.find(m => m.a === seat || m.b === seat);
  const myTac = (m, seat, second) => (seat === m.a ? (second ? m.stA : m.tA) : (second ? m.stB : m.tB));
  const table = s => s.players.map((name, i) => ({ i, name })).sort((x, y) => s.pts[y.i] - s.pts[x.i] || (s.gf[y.i] - s.ga[y.i]) - (s.gf[x.i] - s.ga[x.i]) || s.gf[y.i] - s.gf[x.i]);

  Kit.register({
    id: "pizarra-dt", parallel: s => ["pt", "st"].includes(s.phase), title: "La Pizarra del DT", category: "Fútbol", color: "#b7e3a5", glyph: "📋",
    min: 4, max: 12, time: "20–25 min", device: "1 celu que se pasa",
    summary: "Dirigí tu plantel en duelos tácticos: elegí esquema y estilo, mirá el primer tiempo y da vuelta el partido en el entretiempo.",
    rules: [
      "Dirigís un plantel con ataque, medio y defensa. Antes de cada partido, elegí en privado una formación y un estilo de juego.",
      "Consultá qué estilos tienen ventaja sobre otros. La fecha anuncia cuál recibe impulso extra y qué cuesta repetir tu estilo de la fecha anterior.",
      "Después del primer tiempo ves cómo salió el cruce y qué hizo el rival. Podés sostener tu planteo o cambiarlo para el segundo tiempo.",
      "En la liga, ganar da tres puntos y empatar da uno. Los dos mejores juegan la final, con penales si empatan. El título suma seis puntos."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      s.squad = players.map(() => makeSquad(r));
      s.subs = players.map(() => 3);
      s.talks = players.map(() => 3);
      s.pts = players.map(() => 0);
      s.gf = players.map(() => 0);
      s.ga = players.map(() => 0);
      s.last = players.map(() => -1);
      s.fixture = 0;
      startMatches(s, pairings(n, 0), false);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const total = leagueRounds(n) + 1;
      const progress = { cur: Math.min(s.isFinal ? total : s.fixture + 1, total), total, label: s.isFinal ? "Gran Final" : "Fecha" };
      const scoreLine = (m, g) => `${Kit.esc(s.players[m.a])} ${g[0]} - ${g[1]} ${Kit.esc(s.players[m.b])}`;
      const pitch = s.pitch ? Kit.helper("Ventaja de la fecha · " + STYLES[s.pitch[0]] + " +" + s.pitch[1] + ". Fatiga por repetir · −" + s.pitch[2] + ".") : "";
      if (s.phase === "pt") {
        const seat = s.queue[s.cursor];
        const q = s.squad[seat];
        const m = matchOf(s, seat);
        const rival = seat === m.a ? m.b : m.a;
        return {
          title: s.players[seat], tag: "Planteo del primer tiempo", progress, private: seat,
          body: `${Kit.callout("Tu plantel", "Ataque " + q.att + " · Medio " + q.mid + " · Defensa " + q.def)}${pitch}${Kit.helper("Rival: " + s.players[rival] + (s.last[seat] >= 0 ? " · tu último estilo fue " + STYLES[s.last[seat]] + " (repetirlo cansa)." : ""))}
            ${Kit.form("pt", `${Kit.choices("esq", "Esquema", SCHEMES.map(x => ({ value: x.id, label: x.label })))}${Kit.choices("sty", "Estilo", STYLES.map((name, i) => ({ value: i, label: name })))}`, "Confirmar planteo")}`
        };
      }
      if (s.phase === "half") {
        return {
          title: "Entretiempo", tag: s.isFinal ? "Gran Final" : "Fecha " + (s.fixture + 1), progress,
          body: `<ul class="result-list">${s.matches.map(m => `<li><span><strong>${scoreLine(m, m.g1)}</strong><small>${Kit.esc(s.players[m.a])}: ${SCHEMES.find(x => x.id === m.tA.esq).label}, ${STYLES[m.tA.sty]} · ${Kit.esc(s.players[m.b])}: ${SCHEMES.find(x => x.id === m.tB.esq).label}, ${STYLES[m.tB.sty]}</small></span></li>`).join("")}</ul>
            ${Kit.helper("Cada DT ajusta en privado el segundo tiempo.")}<div>${Kit.btn("Hacer los cambios", "to-st")}</div>`
        };
      }
      if (s.phase === "st") {
        const seat = s.queue[s.cursor];
        const m = matchOf(s, seat);
        const rivalTac = seat === m.a ? m.tB : m.tA;
        const rival = seat === m.a ? m.b : m.a;
        return {
          title: s.players[seat], tag: "Entretiempo", progress, private: seat,
          body: `${Kit.callout("Cómo juega " + s.players[rival], SCHEMES.find(x => x.id === rivalTac.esq).label + " · " + STYLES[rivalTac.sty])}${Kit.helper("Cambios disponibles: " + s.subs[seat] + " · Charlas técnicas: " + s.talks[seat])}
            ${Kit.form("st", `${Kit.choices("sty", "Estilo del segundo tiempo", STYLES.map((name, i) => ({ value: i, label: name })))}${Kit.choices("sub", "Cambio", [{ value: "none", label: "Sin cambios" }, { value: "att", label: "Cambio ofensivo", hint: "+ ataque, − defensa" }, { value: "def", label: "Cambio defensivo", hint: "+ defensa, − ataque" }])}
              ${s.talks[seat] > 0 ? Kit.checks("charla", "Charla técnica", [{ value: 1, label: "Usar una (+ ánimo)" }]) : ""}`, "Confirmar")}`
        };
      }
      if (s.phase === "final-sim") {
        const rows = s.matches.map(m => `<li><span><strong>${scoreLine(m, m.total)}</strong><small>Primer tiempo ${m.g1[0]}-${m.g1[1]}${m.pen ? " · penales " + m.pen[0] + "-" + m.pen[1] : ""}</small></span></li>`).join("");
        const t = table(s);
        return {
          title: s.isFinal ? "Campeón: " + s.players[s.matches[0].champion] : "Resultados de la fecha " + (s.fixture + 1), tag: s.isFinal ? "Gran Final" : "Tabla", progress,
          body: `<ul class="result-list">${rows}</ul>${s.isFinal ? "" : `<ol class="result-list">${t.map(x => `<li><span><strong>${Kit.esc(x.name)}</strong><small>GD ${s.gf[x.i] - s.ga[x.i]}</small></span><span class="points">${s.pts[x.i]}</span></li>`).join("")}</ol>`}
            <div>${Kit.btn(s.isFinal ? "Ver resultado final" : s.fixture + 1 >= leagueRounds(n) ? "Ir a la Gran Final" : "Siguiente fecha", "next")}</div>`
        };
      }
      return { title: "", tag: "", body: "" };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "pt" && s.phase === "pt") {
        const seat = s.queue[s.cursor];
        const esq = value.esq, sty = Number(value.sty);
        if (!SCHEMES.some(x => x.id === esq) || !(sty >= 0 && sty < 4)) return "Elegí esquema y estilo.";
        const m = matchOf(s, seat);
        const tac = { esq, sty };
        if (seat === m.a) m.tA = tac; else m.tB = tac;
        s.cursor++;
        if (s.cursor >= s.queue.length) {
          s.matches.forEach(mm => { mm.g1 = half(s, mm, false); });
          s.phase = "half";
        }
      } else if (name === "to-st" && s.phase === "half") { s.phase = "st"; s.cursor = 0; }
      else if (name === "st" && s.phase === "st") {
        const seat = s.queue[s.cursor];
        const sty = Number(value.sty), sub = value.sub;
        if (!(sty >= 0 && sty < 4) || !["none", "att", "def"].includes(sub)) return "Completá las opciones.";
        const m = matchOf(s, seat);
        const base = seat === m.a ? m.tA : m.tB;
        const tac = { esq: base.esq, sty, sub: "none", charla: false };
        if (sub !== "none") { if (s.subs[seat] <= 0) return "Ya no te quedan cambios."; s.subs[seat]--; tac.sub = sub; }
        if (value.charla && s.talks[seat] > 0) { s.talks[seat]--; tac.charla = true; }
        if (seat === m.a) m.stA = tac; else m.stB = tac;
        s.cursor++;
        if (s.cursor >= s.queue.length) {
          s.matches.forEach(mm => { mm.g2 = half(s, mm, true); });
          settle(s);
        }
      } else if (name === "next" && s.phase === "final-sim") {
        if (s.isFinal) {
          const champion = s.matches[0].champion;
          s.scores = s.pts.map((v, i) => v + (i === champion ? 6 : 0));
          s.champion = champion;
          s.done = true;
        } else if (s.fixture + 1 >= leagueRounds(n)) {
          const top = table(s).slice(0, 2).map(x => x.i);
          startMatches(s, [[top[0], top[1]]], true);
        } else {
          s.fixture++;
          startMatches(s, pairings(n, s.fixture), false);
        }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) { return Kit.helper("Campeón: " + s.players[s.champion] + ". Los puntos incluyen la liga y el bono del campeón."); },

    auto(s, r) {
      if (s.phase === "pt") return ["pt", { esq: Kit.pick(SCHEMES, r).id, sty: String(Kit.int(r, 4)) }];
      if (s.phase === "half") return ["to-st", ""];
      if (s.phase === "st") {
        const seat = s.queue[s.cursor];
        const v = { sty: String(Kit.int(r, 4)), sub: s.subs[seat] > 0 ? Kit.pick(["none", "att", "def"], r) : "none" };
        if (s.talks[seat] > 0 && r() < 0.3) v.charla = "1";
        return ["st", v];
      }
      return ["next", ""];
    }
  });
})();

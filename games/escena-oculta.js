"use strict";

/* Escena Oculta: dos actores improvisan con un objetivo secreto cada uno y el público apuesta a descubrirlo. */
(() => {
  const SITUATIONS = ["Una entrevista de trabajo", "Dos vecinos en el ascensor", "Un mozo y un cliente", "Una consulta en la farmacia", "Dos hinchas esperando el colectivo", "Un casting para una publicidad"];
  const GOALS = [
    "Lograr que la otra persona te pida un favor", "Conseguir que la otra persona te felicite", "Hacer que la otra persona diga «imposible»",
    "Que la otra persona te cuente un secreto inventado", "Que la otra persona te pida disculpas", "Conseguir que la otra persona se ría",
    "Que la otra persona te dé un consejo", "Que la otra persona te pregunte la hora", "Que la otra persona te invite a algo",
    "Que la otra persona te diga que tenés razón", "Que la otra persona hable de su infancia", "Que la otra persona te haga una pregunta personal"
  ];

  function startRound(s) {
    const r = Kit.rng(s), n = s.players.length;
    s.a = s.round % n; s.b = (s.round + 1) % n;
    s.sit = Kit.pick(SITUATIONS, r);
    const pick = Kit.sample([...Array(GOALS.length).keys()], 8, r);
    s.goals = [pick[0], pick[1]];
    s.opts = [Kit.shuffle([pick[0], pick[2], pick[3], pick[4]], r), Kit.shuffle([pick[1], pick[5], pick[6], pick[7]], r)];
    s.aud = s.players.map((_, i) => i).filter(i => i !== s.a && i !== s.b);
    s.guess = {}; s.cursor = 0; s.phase = "goal"; s.stage = 0;
  }

  Kit.register({
    id: "escena-oculta", title: "Escena Oculta", category: "Creatividad", color: "#ffe1e1", glyph: "🎬",
    min: 4, max: 12, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Dos actores improvisan una escena, cada uno con un objetivo secreto, y el público apuesta a descubrir cuál era.",
    rules: [
      "Cada ronda dos personas son actores: reciben en privado un objetivo secreto (conseguir algo de la otra persona sin decirlo) y una situación para improvisar durante 90 segundos. El resto es público.",
      "Después el público elige en secreto, para cada actor, su objetivo entre cuatro opciones (una es la verdadera). El público suma 2 por cada objetivo acertado.",
      "Cada actor suma 1 por cada persona del público que no acertó su objetivo y 2 si consiguió cumplirlo (lo decide el grupo). Cada persona actúa al menos una vez."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.round = 0; startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.round + 1, total: n, label: "Escena" };
      const A = s.players[s.a], B = s.players[s.b];
      if (s.phase === "goal") {
        const seat = s.stage === 0 ? s.a : s.b, g = s.goals[s.stage];
        return {
          title: s.players[seat], tag: "Tu objetivo secreto", progress, private: seat,
          body: `${Kit.callout("Situación", s.sit)}${Kit.callout("Objetivo", GOALS[g])}${Kit.helper("Lográ que ocurra sin decirlo de forma directa.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "play") {
        return { title: "¡Acción!", tag: A + " y " + B + " improvisan", progress, body: `${Kit.callout("Situación", s.sit)}${Kit.timer(90, "Improvisar")}<div>${Kit.btn("Fin de la escena", "ack")}</div>` };
      }
      if (s.phase === "guess") {
        const seat = s.aud[s.cursor];
        const sel = (actor, k) => `<label class="field">${Kit.esc("Objetivo de " + actor)}<select name="g${k}">${s.opts[k].map(g => `<option value="${g}">${Kit.esc(GOALS[g])}</option>`).join("")}</select></label>`;
        return { title: s.players[seat], tag: "Tu apuesta", progress, private: seat, body: Kit.form("guess", sel(A, 0) + sel(B, 1), "Apostar") };
      }
      return {
        title: "¿Cumplieron su objetivo?", tag: "Resultado de la escena", progress,
        body: `${Kit.helper(A + " tenía: " + GOALS[s.goals[0]] + ". " + B + " tenía: " + GOALS[s.goals[1]] + ".")}${Kit.form("done", Kit.checks("c", "Marquen quién lo cumplió", [{ value: "0", label: A }, { value: "1", label: B }]), "Cerrar escena")}`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "goal" && name === "ack") { if (s.stage === 0) s.stage = 1; else s.phase = "play"; return ""; }
      if (s.phase === "play" && name === "ack") { s.phase = "guess"; s.cursor = 0; return ""; }
      if (s.phase === "guess" && name === "guess") {
        const g = [Number(v.g0), Number(v.g1)];
        if (!s.opts[0].includes(g[0]) || !s.opts[1].includes(g[1])) return "Elegí una opción para cada actor.";
        s.guess[s.aud[s.cursor]] = g; s.cursor++;
        if (s.cursor >= s.aud.length) s.phase = "done";
        return "";
      }
      if (s.phase === "done" && name === "done") {
        const c = (Array.isArray(v.c) ? v.c : v.c ? [v.c] : []).map(Number);
        const actors = [s.a, s.b];
        s.aud.forEach(i => { [0, 1].forEach(k => { if (s.guess[i][k] === s.goals[k]) s.scores[i] += 2; else s.scores[actors[k]] += 1; }); });
        c.forEach(k => { if (k === 0 || k === 1) s.scores[actors[k]] += 2; });
        s.round++;
        if (s.round >= n) { s.done = true; return ""; }
        startRound(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Los objetivos son inofensivos a propósito: ninguna escena obliga a nada físico ni personal."); },

    auto(s, r) {
      if (s.phase === "goal" || s.phase === "play") return ["ack", ""];
      if (s.phase === "guess") return ["guess", { g0: String(Kit.pick(s.opts[0], r)), g1: String(Kit.pick(s.opts[1], r)) }];
      return ["done", { c: r() < 0.5 ? ["0"] : ["0", "1"] }];
    }
  });
})();

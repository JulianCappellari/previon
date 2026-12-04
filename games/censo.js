"use strict";

/* El Censo: encuesta anónima de sí o no con respuesta aleatorizada (negación plausible) y estimación de cuántos dijeron que sí. */
(() => {
  const QS = [
    "¿Alguna vez te quedaste dormido/a en el cine?", "¿Alguna vez cantaste a los gritos en el auto sin que te importara quién te veía?",
    "¿Alguna vez dijiste que leíste un libro sin haberlo leído?", "¿Alguna vez llegaste tarde a algo importante por quedarte mirando series?",
    "¿Alguna vez le pusiste nombre a tu auto, bici o celular?", "¿Alguna vez comiste algo del piso («regla de los 5 segundos»)?",
    "¿Alguna vez te perdiste yendo a un lugar que ya conocías?", "¿Alguna vez fingiste no ver un mensaje a propósito?"
  ];
  const ROUNDS = 4, FORCE = 0.18;

  function startRound(s) {
    const r = Kit.rng(s), n = s.players.length;
    s.q = s.order[s.round];
    s.forced = s.players.map(() => r() < FORCE);
    s.yes = []; s.est = []; s.cursor = 0; s.phase = "answer";
  }

  Kit.register({
    id: "censo", title: "El Censo", category: "Psicología", color: "#e2f2ff", glyph: "📊",
    min: 4, max: 20, time: "5–10 min", device: "1 celu que se pasa",
    summary: "Encuesta anónima: todos responden en secreto y después estiman cuántos dijeron que sí. La app fuerza algunos «sí» para que nadie pueda ser señalado.",
    rules: [
      "Hay una pregunta de sí o no sobre el grupo. Todos responden en secreto. En cada ronda la app fuerza en secreto un «sí» en cerca del 18 % de los celulares (respuesta aleatorizada): nadie puede probar nada de nadie.",
      "Después todos apuestan en secreto cuántas personas dijeron que sí (de 0 a N). La app revela solo el número, nunca quién.",
      "Exacto suma 3, a uno de distancia suma 1, y quien más se equivocó (si erró por 2 o más) resta 1. Confesión voluntaria: quien quiera cuenta su historia y suma 1; siempre se puede pasar sin ninguna penalidad."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.order = Kit.shuffle([...Array(QS.length).keys()], Kit.rng(s));
      s.round = 0; startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.round + 1, total: ROUNDS, label: "Pregunta" };
      const q = Kit.callout("Pregunta", QS[s.q]);
      const maxForced = Math.ceil(n * 0.2);
      if (s.phase === "answer") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu respuesta (secreta)", progress, private: seat,
          body: `${q}${Kit.helper("En esta ronda pudo haber hasta " + maxForced + " respuestas forzadas a «sí». Nadie puede probar tu respuesta.")}<div>${Kit.btn("Sí", "yes", "1", "dark")}</div><div>${Kit.btn("No", "yes", "0", "outline")}</div>`
        };
      }
      if (s.phase === "estimate") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu estimación", progress, private: seat,
          body: `${q}${Kit.form("est", Kit.field("n", "¿Cuántas personas dijeron «sí»? (0 a " + n + ")", `type="number" min="0" max="${n}" inputmode="numeric" required`), "Apostar")}`
        };
      }
      if (s.phase === "reveal") {
        return {
          title: s.total + " dijeron «sí»", tag: "Resultado", progress,
          body: `${q}${Kit.helper("Incluye respuestas forzadas por la app. Estimaciones: " + s.players.map((p, i) => p + " " + s.est[i]).join(" · "))}
            ${Kit.form("confess", Kit.checks("c", "Quién cuenta su historia (voluntario, +1)", s.players.map((p, i) => ({ value: i, label: p }))), s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente")}`
        };
      }
      return {};
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "answer" && name === "yes") {
        s.yes[s.cursor] = s.forced[s.cursor] ? 1 : (v === "1" ? 1 : 0); s.cursor++;
        if (s.cursor >= n) { s.phase = "estimate"; s.cursor = 0; }
        return "";
      }
      if (s.phase === "estimate" && name === "est") {
        const x = Number(v.n);
        if (v.n === "" || !Number.isInteger(x) || x < 0 || x > n) return "Poné un número entre 0 y " + n + ".";
        s.est[s.cursor] = x; s.cursor++;
        if (s.cursor >= n) {
          s.total = s.yes.reduce((a, b) => a + b, 0);
          const err = s.est.map(e => Math.abs(e - s.total));
          const worst = Math.max(...err);
          err.forEach((e, i) => { if (e === 0) s.scores[i] += 3; else if (e === 1) s.scores[i] += 1; else if (e === worst) s.scores[i] -= 1; });
          s.phase = "reveal";
        }
        return "";
      }
      if (s.phase === "reveal" && name === "confess") {
        const c = Array.isArray(v.c) ? v.c : v.c ? [v.c] : [];
        c.map(Number).filter(i => i >= 0 && i < n).forEach(i => { s.scores[i] += 1; });
        s.round++;
        if (s.round >= ROUNDS) { s.done = true; return ""; }
        startRound(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Ninguna respuesta individual se guardó: solo el total de cada ronda."); },

    auto(s, r) {
      if (s.phase === "answer") return ["yes", r() < 0.5 ? "1" : "0"];
      if (s.phase === "estimate") return ["est", { n: String(Kit.int(r, s.players.length + 1)) }];
      return ["confess", { c: r() < 0.5 ? ["0"] : [] }];
    }
  });
})();

"use strict";

/* El Censo: encuesta anónima de sí o no con respuesta aleatorizada (negación plausible) y estimación de cuántos dijeron que sí. */
(() => {
  const QS = [
    "¿Alguna vez te quedaste dormido/a en el cine?", "¿Alguna vez cantaste a los gritos en el auto sin que te importara quién te veía?",
    "¿Alguna vez dijiste que leíste un libro sin haberlo leído?", "¿Alguna vez llegaste tarde a algo importante por quedarte mirando series?",
    "¿Alguna vez le pusiste nombre a tu auto, bici o celular?", "¿Alguna vez comiste algo del piso («regla de los 5 segundos»)?",
    "¿Alguna vez te perdiste yendo a un lugar que ya conocías?", "¿Alguna vez fingiste no ver un mensaje a propósito?",
    "¿Alguna vez viajaste una parada de más por estar conversando?", "¿Alguna vez volviste a tu casa para buscar algo que tenías encima?",
    "¿Alguna vez le mandaste un audio a la persona equivocada?", "¿Alguna vez te hiciste fan de una canción después de haberla criticado?",
    "¿Alguna vez reservaste dos planes para la misma noche?", "¿Alguna vez equivocaste el día de un festejo?",
    "¿Alguna vez llevaste alguna prenda del revés todo un día?", "¿Alguna vez te enteraste tarde de que llevabas años pronunciando mal un nombre?",
    "¿Alguna vez te hiciste el dormido/a para no hablar con alguien?",
    "¿Alguna vez comiste el último pedazo de algo sin preguntar?",
    "¿Alguna vez llegaste a un lugar y te diste cuenta de que era otro día?",
    "¿Alguna vez le mandaste un mensaje a la persona equivocada?",
    "¿Alguna vez te reíste en un momento solemne?",
    "¿Alguna vez miraste el final de una serie antes de verla?",
    "¿Alguna vez fingiste no ver a alguien en la calle?",
    "¿Alguna vez guardaste un secreto que te pesaba?",
    "¿Alguna vez te perdiste yendo a un lugar que conocías?",
    "¿Alguna vez te quedaste sin batería en un momento clave?",
    "¿Alguna vez inventaste una excusa para no ir a una juntada?",
    "¿Alguna vez lloraste con una publicidad?",
    "¿Alguna vez pediste perdón sin saber bien por qué?",
    "¿Alguna vez usaste el celular durante una conversación importante?",
    "¿Alguna vez te dijeron que hablabas dormido/a?",
    "¿Alguna vez saludaste a alguien que no te estaba saludando a vos?",
    "¿Alguna vez te saltaste una fila?",
    "¿Alguna vez compraste algo que nunca usaste?",
    "¿Alguna vez cambiaste de opinión en medio de una discusión?",
    "¿Alguna vez te copiaste en un examen?"
  ];
  const ROUNDS = 4, FORCE = 0.18;

  function startRound(s) {
    const r = Kit.rng(s), n = s.players.length;
    s.q = s.order[s.round];
    Kit.showDraw(s, "preguntas", s.round);
    [s.force, s.penalty] = Kit.scenario(s, "ruido-y-riesgo", [[0.12, FORCE, 0.24, 0.3], [1, 2, 3]]);
    s.forced = s.players.map(() => r() < s.force);
    s.yes = []; s.est = []; s.cursor = 0; s.phase = "answer";
  }

  Kit.register({
    id: "censo", title: "El Censo", category: "Psicología", color: "#e2f2ff", glyph: "📊",
    min: 4, max: 20, time: "5–10 min", device: "1 celu que se pasa",
    summary: "Encuesta anónima: todos responden en secreto y después estiman cuántos dijeron que sí. La app fuerza algunos «sí» para que nadie pueda ser señalado.",
    rules: [
      "En Original, la mesa responde en privado a una pregunta de sí o no. La app anuncia qué probabilidad tiene de convertir cada respuesta en un «sí». Hace un sorteo independiente para cada persona.",
      "Antes de conocer el resultado, adiviná el total de «sí» que quedó registrado. Cuando se revela, un exacto vale tres puntos y quedar a uno vale uno. La ronda indica la penalidad para el peor error si es de dos o más.",
      "Se muestra el total sin identificar los votos. Si querés contar por qué respondiste lo que respondiste, es voluntario.",
      "En Al Blanco, alguien recibe un objetivo secreto de respuestas afirmativas y escribe su pregunta. El resto vota y estima el total real. La persona que escribió suma por acercarse a su objetivo y quienes votaron, por acertar el total."
    ],
    fmt: v => v + " pts",
    parallel: s => s.phase === "answer" || s.phase === "estimate",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.order = Kit.planIndexes(s, "preguntas", QS, ROUNDS);
      s.round = 0; startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.round + 1, total: ROUNDS, label: "Pregunta" };
      const q = Kit.callout("Pregunta", QS[s.q]);
      const condition = Kit.helper("Probabilidad de «sí» automático por persona · " + Math.round((s.force ?? FORCE) * 100) + " %. Peor error · −" + (s.penalty ?? 1) + " puntos.");
      if (s.phase === "answer") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu respuesta (secreta)", progress, private: seat,
          body: `${q}${condition}<div>${Kit.btn("Sí", "yes", "1", "dark")}</div><div>${Kit.btn("No", "yes", "0", "outline")}</div>`
        };
      }
      if (s.phase === "estimate") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu estimación", progress, private: seat,
          body: `${q}${condition}${Kit.form("est", Kit.field("n", "¿Cuántas personas dijeron «sí»? (0 a " + n + ")", `type="number" min="0" max="${n}" inputmode="numeric" required`), "Apostar")}`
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
          err.forEach((e, i) => { if (e === 0) s.scores[i] += 3; else if (e === 1) s.scores[i] += 1; else if (e === worst) s.scores[i] -= s.penalty ?? 1; });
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

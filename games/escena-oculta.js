"use strict";

/* Escena Oculta: dos actores improvisan con un objetivo secreto cada uno y el público apuesta a descubrirlo. */
(() => {
  const SITUATIONS = ["Una entrevista de trabajo", "Dos vecinos en el ascensor", "Un mozo y un cliente", "Una consulta en la farmacia", "Dos hinchas esperando el colectivo", "Un casting para una publicidad",
    "Dos pasajeros que recibieron el mismo asiento", "Una persona pasa a buscar una torta que le hicieron con la inscripción equivocada",
    "Dos integrantes del jurado desempatan un concurso sin ver a los concursantes", "Una guía turística descubre que un visitante conoce mejor el barrio",
    "Dos personas reciben el mismo regalo y deciden intercambiarlo", "Una empleada quiere cerrar el negocio justo cuando entra un cliente de siempre",
    "Una restauradora muestra dos fotos casi idénticas al dueño de una casa", "Dos amigos prueban por primera vez un juego que ninguno quiere admitir que no entiende", "Dos compañeros de trabajo descubren que ambos reservaron la misma sala", "Un técnico llega a arreglar algo que ya funciona", "Una pareja elige un restaurante después de que cierren la cocina", "Dos pasajeros discuten de quién es la maleta en la cinta", "Un cliente intenta devolver algo sin ticket", "Una abuela le pide ayuda a un desconocido con el celular", "Dos hermanos negocian quién maneja el viaje largo", "Un vendedor ambulante entra a un lugar donde no puede vender", "Dos vecinos se ponen de acuerdo para hacer una sorpresa", "Un entrenador le explica un cambio a un jugador que no quiere salir", "Una persona llega a una cita y no reconoce a quien la espera", "Dos músicos descubren que tocan la misma canción distinto", "Un invitado llega a una fiesta de disfraces sin disfraz", "Una turista pide indicaciones a alguien que también es turista"];
  const GOALS = [
    "Lograr que la otra persona te pida un favor", "Conseguir que la otra persona te felicite", "Hacer que la otra persona diga «imposible»",
    "Que la otra persona te cuente un secreto inventado", "Que la otra persona te pida disculpas", "Conseguir que la otra persona se ría",
    "Que la otra persona te dé un consejo", "Que la otra persona te pregunte la hora", "Que la otra persona te invite a algo",
    "Que la otra persona te diga que tenés razón", "Que la otra persona hable de su infancia", "Que la otra persona te haga una pregunta personal"
  ];
  const motives = [
    ["Que te ofrezca un plan B", "Que te pida que elijas entre dos planes", "Que te pregunte qué harías en su lugar", "Que te sugiera probar algo primero", "Que proponga anotar lo acordado", "Que sugiera posponer una decisión"],
    ["Que se disculpe por haber llegado tarde", "Que reconozca que se confundió de persona", "Que diga que necesita más tiempo", "Que te pida que repitas una explicación", "Que admita que cambió de opinión", "Que diga qué dato le faltaba"],
    ["Que te pregunte dónde aprendiste algo", "Que cuente cuándo aprendió algo parecido", "Que te recomiende con quién hablar", "Que te proponga practicar juntos", "Que te pida una demostración", "Que te dé un ejemplo propio"]
  ].map(group => group.map(goal => GOALS.push(goal) - 1));

  function startRound(s) {
    const r = Kit.rng(s), n = s.players.length;
    s.a = s.round % n; s.b = (s.round + 1) % n;
    s.sit = Kit.take(s, "escenas", SITUATIONS);
    const family = Kit.take(s, "familias-de-motivos", [0, 1, 2]);
    const pick = Kit.drawIndexes(s, "motivos", GOALS, 2, motives[family]);
    s.goals = pick;
    s.opts = pick.map(goal => Kit.shuffle([goal, ...Kit.sample(motives[family].filter(id => id !== goal), 4, r)], r));
    s.aud = s.players.map((_, i) => i).filter(i => i !== s.a && i !== s.b);
    s.guess = {}; s.cursor = 0; s.phase = "goal"; s.stage = 0;
  }

  Kit.register({
    id: "escena-oculta", title: "Escena Oculta", category: "Creatividad", color: "#ffe1e1", glyph: "🎬",
    min: 4, max: 12, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Dos actores improvisan una escena, cada uno con un objetivo secreto, y el público apuesta a descubrir cuál era.",
    rules: [
      "Cada ronda elige a dos actores. Lean la situación común y, por separado, miren qué quieren conseguir del otro sin revelar su objetivo.",
      "Improvisen durante 90 segundos. Traten de conseguir lo que les tocó dentro de la escena. El resto observa y se fija en lo que hizo cada actor.",
      "Después, el público elige en privado el objetivo probable de cada persona entre opciones parecidas. Cada acierto da dos puntos a quien adivina.",
      "Los actores suman por cada persona que no descubrió su objetivo y por conseguirlo, según decida la mesa. Los papeles rotan hasta que todos actúen."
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

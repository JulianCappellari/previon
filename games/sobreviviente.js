"use strict";

/* Sobreviviente: trivia con eliminación donde los eliminados vuelven como Fantasmas y maldicen a los que siguen vivos. */
(() => {
  // Preguntas de cultura general estable; conviene verificarlas con fuente antes de publicar.
  const MC = [
    ["¿Cuál es el océano más grande?", ["Atlántico", "Índico", "Pacífico", "Ártico"], 2],
    ["¿Cuántos lados tiene un hexágono?", ["5", "6", "7", "8"], 1],
    ["¿Qué selección ganó el Mundial de 2022?", ["Francia", "Argentina", "Croacia", "Brasil"], 1],
    ["¿Cuál es el símbolo químico del sodio?", ["So", "Na", "Sd", "S"], 1],
    ["¿En qué continente está la mayor parte de Egipto?", ["Asia", "África", "Europa", "Oceanía"], 1],
    ["¿Quién pintó la Mona Lisa?", ["Miguel Ángel", "Rafael", "Leonardo da Vinci", "Botticelli"], 2],
    ["¿Cuál es la capital de Canadá?", ["Toronto", "Vancouver", "Ottawa", "Montreal"], 2],
    ["¿Qué gas es el más abundante en el aire?", ["Oxígeno", "Nitrógeno", "Dióxido de carbono", "Helio"], 1],
    ["¿Cuál es el país más grande por superficie?", ["Canadá", "China", "Rusia", "Estados Unidos"], 2],
    ["¿Qué planeta se conoce como el planeta rojo?", ["Venus", "Marte", "Mercurio", "Saturno"], 1],
    ["¿Quién escribió «Martín Fierro»?", ["Sarmiento", "José Hernández", "Borges", "Cortázar"], 1],
    ["¿Cuál es el hueso más largo del cuerpo humano?", ["Tibia", "Húmero", "Fémur", "Peroné"], 2],
    ["¿Cuántas Copas del Mundo ganó Argentina hasta 2022?", ["2", "3", "4", "5"], 1],
    ["¿Cuántos jugadores tiene cada equipo en cancha en un partido de fútbol (con arquero)?", ["9", "10", "11", "12"], 2]
  ];
  const OPEN = [
    ["¿Cuál es la capital de Australia?", ["canberra"]],
    ["¿Quién escribió «Rayuela»?", ["cortazar", "julio cortazar"]],
    ["¿Cuál es el río más largo de Sudamérica?", ["amazonas", "rio amazonas"]],
    ["¿Quién escribió «Don Quijote de la Mancha»?", ["cervantes", "miguel de cervantes"]],
    ["¿Cuál es el planeta más grande del Sistema Solar?", ["jupiter"]],
    ["¿Qué director técnico ganó el Mundial 1986 con Argentina?", ["bilardo", "carlos bilardo"]]
  ];
  // Keep the original indexes for saved duels. Each family rotates independently.
  const openFamilies = [OPEN.map((_, i) => i), [], [], [], []];
  function addOpen(family, text, answer) {
    openFamilies[family].push(OPEN.length);
    OPEN.push([text, [String(answer)]]);
  }
  for (const size of [4, 5, 6, 7, 8, 9]) {
    for (const count of [4, 5, 6, 7, 8, 9, 10, 11]) {
      for (const extra of [1, 2, 3]) {
        const total = size * count + extra;
        addOpen(1, "Con " + total + " personas y cupo de " + size + " por mesa, ¿cuántas mesas quedan completas?", count);
        addOpen(3, "Un reloj gana " + extra + " minutos por hora. Después de " + (size + count * 6) +
          " horas reales, ¿cuántos minutos se adelantó?", extra * (size + count * 6));
        addOpen(4, "La suma de " + count + " resultados es " + total + ". Si sacás el resultado " +
          (size + extra) + ", ¿qué promedio tienen los demás?", size);
      }
    }
  }
  for (const count of [4, 5, 6, 7, 8, 9, 10, 11]) {
    for (const extra of [1, 2, 3]) {
      addOpen(2, count + " equipos se enfrentan " + extra + " veces por pareja. ¿Cuántos partidos hay en total?",
        extra * count * (count - 1) / 2);
    }
  }
  const optionsOf = (text, actual, candidates, s) => {
    const chosen = Kit.sample([...new Set(candidates)].filter(value => value !== actual), s.round >= 4 ? 7 : 6, Kit.rng(s));
    const answers = Kit.shuffle([actual, ...chosen], Kit.rng(s));
    return [text, answers, answers.indexOf(actual)];
  };
  const scenes = [
    ["Luces", "Audio", "Telón", "Cámara"], ["Olla", "Horno", "Tabla", "Bandeja"],
    ["Campera", "Bufanda", "Gorro", "Botas"], ["Guitarra", "Bajo", "Piano", "Batería"],
    ["Rojo", "Azul", "Verde", "Violeta"], ["Norte", "Sur", "Este", "Oeste"],
    ["Llave", "Mapa", "Vaso", "Reloj"], ["Tren", "Subte", "Barco", "Micro"]
  ];
  const arrangements = values => values.length === 1 ? [values] :
    values.flatMap(value => arrangements(values.filter(other => other !== value)).map(tail => [value, ...tail]));
  const orders = arrangements([0, 1, 2, 3]);
  function orderedQuestion(s) {
    const [items, order] = Kit.scenario(s, "orden-de-las-fichas", [scenes, orders]);
    const [a, b, c, d] = order.map(i => items[i]);
    const text = b + " va inmediatamente antes de " + c + ". " + a + " va antes de " + b +
      " y " + d + " va después de " + c + ". ¿En qué orden van?";
    const label = indexes => indexes.map(i => items[i]).join(" → ");
    return optionsOf(text, label(order), orders.map(label), s);
  }
  const tones = [["Roja", "Azul"], ["Verde", "Violeta"], ["Naranja", "Blanca"], ["Negra", "Gris"]];
  const symbols = [["círculo", "triángulo"], ["estrella", "rombo"], ["cuadrado", "cruz"], ["luna", "sol"]];
  const marks = [["un punto", "dos puntos"], ["una raya", "dos rayas"], ["borde liso", "borde doble"], ["un sello", "dos sellos"]];
  function filterQuestion(s) {
    const [tone, symbol, mark, a, b, c] = Kit.scenario(s, "tres-rasgos", [tones, symbols, marks, [0, 1], [0, 1], [0, 1]]);
    const label = (x, y, z) => tone[x] + " · " + symbol[y] + " · " + mark[z];
    const candidates = [0, 1].flatMap(x => [0, 1].flatMap(y => [0, 1].map(z => label(x, y, z))));
    const text = "Buscá una ficha que no sea " + tone[1 - a].toLowerCase() + ", tenga " + symbol[b] +
      " y no tenga " + mark[1 - c] + ". ¿Cuál es?";
    return optionsOf(text, label(a, b, c), candidates, s);
  }
  const CURSES = [
    { v: "niebla", n: "Niebla", d: "La pregunta aparece 3 segundos tarde" },
    { v: "temblor", n: "Temblor", d: "Las opciones tiemblan" },
    { v: "reloj", n: "Reloj", d: "Solo 6 segundos para responder en vez de 10" },
    { v: "espejo", n: "Espejo", d: "El texto aparece invertido" }
  ];
  const MAX_ROUNDS = 14, RESURRECT_AFTER = 3;

  const alive = s => s.players.map((_, i) => i).filter(i => !s.out[i]);
  const ghosts = s => s.players.map((_, i) => i).filter(i => s.out[i]);
  const ok = (given, accepted) => {
    const answer = Kit.norm(given);
    if (accepted.length === 1 && /^\d+$/.test(accepted[0])) {
      return /^\+?\d+$/.test(answer) && Number(answer) === Number(accepted[0]);
    }
    return accepted.includes(answer.replace(/[^a-z0-9 ]/g, ""));
  };
  const questionFor = s => s.question || MC[s.q];
  const trials = [
    (all, per, first) => [
      "El fondo entrega " + per + " fichas a cada una de " + all + " personas. Después, " + (all - 1) +
        " personas aportan " + first + " fichas cada una desde sus reservas. ¿Cuánto da entregadas menos recibidas?",
      all * per - (all - 1) * first
    ],
    (all, per, first) => [
      "Hay " + all + " minutos para una ronda. Usan " + first + " minutos para leer las reglas. Cada partida tarda " + per +
        " minutos. Sólo necesitan una pausa de un minuto entre dos partidas. ¿Cuántas partidas completas entran?",
      Math.floor((all - first + 1) / (per + 1))
    ],
    (all, per, first) => [
      "Arrancás con " + all + " fichas. Gastás un tercio de lo que tenés, redondeado hacia abajo. Después ganás " + per +
        " fichas y gastás " + first + ". ¿Cuántas quedan?",
      all - Math.floor(all / 3) + per - first
    ],
    (all, per, first) => [
      "Un torneo tiene " + all + " participantes. En cada tanda completa entran " + per +
        ". Se suman " + first + " suplentes nuevos y se anotan los que quedaron afuera de las tandas originales. ¿Cuántas personas pasan a la tanda extra?",
      all % per + first
    ],
    (all, per, first) => [
      "Se imprimen " + all + " tarjetas por equipo para " + per + " equipos. Se anulan " + first +
        " por equipo y se imprimen " + first + " de reemplazo para toda la mesa. ¿Cuántas quedan?",
      (all - first) * per + first
    ],
    (all, per, first) => [
      "Dos turnos de " + all + " minutos se superponen durante " + first +
        " minutos. Después de los dos turnos hay una pausa de " + per + " minutos. ¿Cuánto transcurre en total?",
      2 * all - first + per
    ]
  ];

  // El vencimiento corre desde que la persona toca «Ver mi turno» (lo fija la app con `ms`).
  const limitFor = (s, seat) => (s.curses[seat].includes("reloj") ? 6 : 10) * 1000;
  function armClock(s) { s.watch = s.phase === "answer" ? { ms: limitFor(s, s.cursor), until: 0, expire: "late" } : null; }

  function numericalQuestion(s) {
    const [kind, all, per, first] = Kit.scenario(s, "problemas", [
      trials.map((_, i) => i), Array.from({ length: 24 }, (_, i) => 12 + i), [3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6],
    ]);
    const [prompt, actual] = trials[kind](all, per, first);
    const candidates = kind === 0 ? [actual, actual - first, actual + first, actual - per, actual + per, actual + all, actual - all, actual - 1, actual + 1] :
      [actual, actual + 1, Math.max(0, actual - 1), actual + 2, Math.max(0, actual - 2), actual + 3, actual + 4, actual + 5];
    return optionsOf(prompt, String(actual), candidates.concat(actual + 6, actual + 7).map(String), s);
  }

  function nextQuestion(s) {
    const family = Kit.take(s, "familias-de-pregunta", ["cálculo", "orden", "rasgos"]);
    s.question = family === "orden" ? orderedQuestion(s) :
      family === "rasgos" ? filterQuestion(s) : numericalQuestion(s);
    s.curses = s.players.map(() => []);
    s.curseBy = s.players.map(() => null);
    s.wrong = [];
    s.answered = {};
  }

  function nextRound(s) {
    s.round++;
    const A = alive(s);
    if (A.length <= 1) return finish(s, A);
    if (s.round > MAX_ROUNDS) return finish(s, A);
    if (A.length === 2 && s.round > 1) { s.phase = "duelq"; s.duel = { n: 0, ans: {} }; s.duelQ = pickOpen(s); s.cursor = 0; return; }
    if (s.round === RESURRECT_AFTER + 1 && !s.resurrected && ghosts(s).length) { s.resurrected = true; s.phase = "res"; s.resQ = pickOpen(s); s.cursor = 0; s.resWho = []; return; }
    nextQuestion(s);
    s.gcursor = 0; s.cursor = 0;
    s.phase = ghosts(s).length ? "curse" : "answer";
    if (s.phase === "answer") s.cursor = alive(s)[0];
    armClock(s);
  }

  function pickOpen(s) {
    const family = Kit.take(s, "tipos-de-pregunta-abierta", [0, 1, 2, 3, 4]);
    return Kit.drawIndexes(s, "resurreccion", OPEN, 1, openFamilies[family])[0];
  }

  function finish(s, A) {
    A.forEach(i => { s.scores[i] += 5; });
    s.winners = A;
    s.done = true;
    s.watch = null;
  }

  function resolve(s) {
    const A = alive(s);
    const wrong = s.wrong.slice();
    if (wrong.length === A.length) { s.info = "Todos se equivocaron: nadie queda eliminado."; wrong.length = 0; }
    else s.info = wrong.length ? "Eliminados: " + wrong.map(i => s.players[i]).join(", ") + "." : "Nadie se equivocó.";
    wrong.forEach(i => {
      s.out[i] = true;
      s.curseBy[i] && s.curseBy[i].forEach(g => { s.scores[g]++; });
    });
    A.filter(i => !wrong.includes(i)).forEach(i => { s.scores[i]++; });
    s.phase = "result";
    s.watch = null;
  }

  const optStyle = c => {
    const t = c.includes("reloj") ? 6 : 10;
    const mirror = c.includes("espejo") ? "transform:scaleX(-1);" : "";
    const shake = c.includes("temblor") ? ",pvshake .25s linear infinite" : "";
    return `style="animation:pvout .1s ${t}s forwards${shake};${mirror}" ${c.includes("temblor") ? "data-pv-shake" : ""}`;
  };

  Kit.register({
    id: "sobreviviente", parallel: s => s.phase === "answer", title: "Sobreviviente", category: "Conocimiento", color: "#d6f5d0", glyph: "👻",
    min: 5, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Trivia con eliminación: quien se equivoca queda fuera pero vuelve como Fantasma y maldice a los que siguen vivos.",
    rules: [
      "Cada ronda trae una misma pregunta para quienes siguen en juego. Respondé rápido y en privado. Si errás o se acaba tu tiempo, salís. Si fallan todos, no se elimina a nadie.",
      "Quienes salen se convierten en Fantasmas. En las rondas siguientes pueden aplicar una maldición a alguien que sigue en juego. Mirá qué hace cada una y elegí antes de la pregunta.",
      "El Fantasma suma un punto si cae la persona que marcó. Después de la tercera ronda, un Fantasma puede volver si acierta la pregunta de resurrección.",
      "Cuando quedan dos, se enfrentan en un duelo de respuesta abierta. Se suma por rondas sobrevividas y hay cinco puntos extra por ganar."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.out = players.map(() => false);
      s.round = 0; s.resurrected = false;
      nextRound(s);
      return s;
    },

    view(s) {
      const progress = { cur: Math.min(s.round, MAX_ROUNDS), total: MAX_ROUNDS, label: "Ronda" };
      const status = `${Kit.helper("Vivos: " + alive(s).map(i => s.players[i]).join(", "))}${ghosts(s).length ? Kit.helper("Fantasmas: " + ghosts(s).map(i => s.players[i]).join(", ")) : ""}`;
      if (s.phase === "curse") {
        const g = ghosts(s)[s.gcursor];
        const A = alive(s);
        return {
          title: s.players[g] + " 👻", tag: "Tu maldición", progress,
          body: `${status}${Kit.form("curse", Kit.choices("c", "Maldición", CURSES.map(c => ({ value: c.v, label: c.n, hint: c.d })), "niebla", false) +
            `<label class="field">Sobre quién<select name="t">${A.map(i => `<option value="${i}">${Kit.esc(s.players[i])}</option>`).join("")}</select></label>`, "Lanzar")}`
        };
      }
      if (s.phase === "answer") {
        const seat = s.cursor, c = s.curses[seat];
        const q = questionFor(s);
        const txt = `<div style="${c.includes("espejo") ? "transform:scaleX(-1);" : ""}${c.includes("niebla") ? "opacity:0;animation:pvin .1s 3s forwards;" : ""}">${Kit.callout("Pregunta", q[0])}</div>`;
        const opts = q[1].map((o, i) => `<div>${Kit.btn(o, "ans", i, "outline")}</div>`).join("");
        return {
          title: s.players[seat], tag: c.length ? "Maldecido: " + c.map(x => CURSES.find(k => k.v === x).n).join(", ") : "Respondé", progress, coverTag: "Turno privado", private: seat,
          body: `${txt}<div ${optStyle(c)}>${opts}</div>${s.watch && s.watch.until ? `<p class="helper">Tiempo: <span data-until="${s.watch.until}"></span></p>` : ""}<div>${Kit.btn("Se me acabó el tiempo", "late", "", "clear")}</div>`
        };
      }
      if (s.phase === "result") {
        return {
          title: "Fin de la ronda " + s.round, tag: "Respuesta: " + questionFor(s)[1][questionFor(s)[2]], progress,
          body: `${Kit.helper(s.info)}${status}<div>${Kit.btn("Siguiente", "next")}</div>`
        };
      }
      if (s.phase === "res") {
        const g = ghosts(s)[s.cursor];
        return {
          title: s.players[g] + " 👻", tag: "Resurrección", progress, private: g,
          body: Kit.form("resans", Kit.callout("Pregunta abierta", OPEN[s.resQ][0]) + Kit.field("a", "Tu respuesta"), "Responder")
        };
      }
      const A = alive(s);
      const seat = A[s.cursor];
      return {
        title: s.players[seat], tag: "Duelo final", progress, private: seat,
        body: Kit.form("duelans", Kit.callout("Pregunta abierta", OPEN[s.duelQ][0]) + Kit.field("a", "Tu respuesta"), "Responder")
      };
    },

    act(s, name, v) {
      if (s.phase === "curse" && name === "curse") {
        const g = ghosts(s)[s.gcursor], t = Number(v.t);
        if (!CURSES.some(c => c.v === v.c)) return "Elegí una maldición.";
        if (!alive(s).includes(t)) return "Elegí a alguien que siga vivo.";
        s.curses[t].push(v.c);
        (s.curseBy[t] = s.curseBy[t] || []).push(g);
        s.gcursor++;
        if (s.gcursor >= ghosts(s).length) { s.phase = "answer"; s.cursor = alive(s)[0]; }
        armClock(s);
        return "";
      }
      if (s.phase === "answer" && (name === "ans" || name === "late")) {
        const seat = s.cursor;
        const right = name === "ans" && Number(v) === questionFor(s)[2];
        if (!right) s.wrong.push(seat);
        const A = alive(s);
        const nxt = A[A.indexOf(seat) + 1];
        if (nxt === undefined) resolve(s); else { s.cursor = nxt; armClock(s); }
        return "";
      }
      if (s.phase === "result" && name === "next") { nextRound(s); return ""; }
      if (s.phase === "res" && name === "resans") {
        const g = ghosts(s)[s.cursor];
        if (ok(v.a || "", OPEN[s.resQ][1])) s.resWho.push(g);
        s.cursor++;
        if (s.cursor >= ghosts(s).length) {
          if (s.resWho.length) { const back = s.resWho[Kit.int(Kit.rng(s), s.resWho.length)]; s.out[back] = false; s.info = "Volvió a la vida: " + s.players[back] + "."; }
          else s.info = "Nadie acertó: no vuelve nadie.";
          nextQuestion(s); s.gcursor = 0; s.cursor = 0;
          s.phase = ghosts(s).length ? "curse" : "answer";
          if (s.phase === "answer") s.cursor = alive(s)[0];
          armClock(s);
        }
        return "";
      }
      if (s.phase === "duelq" && name === "duelans") {
        const A = alive(s), seat = A[s.cursor];
        s.duel.ans[seat] = ok(v.a || "", OPEN[s.duelQ][1]);
        s.cursor++;
        if (s.cursor >= 2) {
          const [a, b] = A;
          if (s.duel.ans[a] !== s.duel.ans[b]) { s.out[s.duel.ans[a] ? b : a] = true; finish(s, alive(s)); }
          else if (++s.duel.n >= 3) finish(s, A);
          else { s.duelQ = pickOpen(s); s.duel.ans = {}; s.cursor = 0; }
        }
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) {
      return Kit.helper("Ganan: " + s.winners.map(i => s.players[i]).join(", ") + ". Los Fantasmas puntúan cuando sus malditos caen.");
    },

    auto(s, r) {
      if (s.phase === "curse") return ["curse", { c: Kit.pick(CURSES, r).v, t: String(Kit.pick(alive(s), r)) }];
      if (s.phase === "answer") return r() < 0.1 ? ["late", ""] : ["ans", Kit.int(r, questionFor(s)[1].length)];
      if (s.phase === "result") return ["next", ""];
      if (s.phase === "res") return ["resans", { a: r() < 0.3 ? OPEN[s.resQ][1][0] : "no se" }];
      return ["duelans", { a: r() < 0.5 ? OPEN[s.duelQ][1][0] : "no se" }];
    }
  });
})();

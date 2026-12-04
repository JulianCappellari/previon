"use strict";

/* Sobreviviente: trivia con eliminación donde los eliminados vuelven como Fantasmas y maldicen a los que siguen vivos. */
(() => {
  // Preguntas de cultura general estable; conviene verificarlas con fuente antes de publicar.
  const MC = [
    ["¿Cuál es el océano más grande?", ["Atlántico", "Índico", "Pacífico", "Ártico"], 2],
    ["¿Cuántos lados tiene un hexágono?", ["5", "6", "7", "8"], 1],
    ["¿Qué selección ganó el Mundial de 2022?", ["Francia", "Argentina", "Croacia", "Brasil"], 1],
    ["¿Cuál es el símbolo químico del sodio?", ["So", "Na", "Sd", "S"], 1],
    ["¿En qué continente está Egipto?", ["Asia", "África", "Europa", "Oceanía"], 1],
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
  const CURSES = [
    { v: "niebla", n: "Niebla", d: "La pregunta aparece 3 segundos tarde" },
    { v: "temblor", n: "Temblor", d: "Las opciones tiemblan" },
    { v: "reloj", n: "Reloj", d: "Solo 6 segundos para responder en vez de 10" },
    { v: "espejo", n: "Espejo", d: "El texto aparece invertido" }
  ];
  const MAX_ROUNDS = 14, RESURRECT_AFTER = 3;

  const alive = s => s.players.map((_, i) => i).filter(i => !s.out[i]);
  const ghosts = s => s.players.map((_, i) => i).filter(i => s.out[i]);
  const ok = (given, accepted) => accepted.includes(Kit.norm(given).replace(/[^a-z0-9 ]/g, ""));

  function nextQuestion(s) {
    const r = Kit.rng(s);
    if (s.deck.length === 0) s.deck = Kit.shuffle([...Array(MC.length).keys()], r);
    s.q = s.deck.shift();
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
  }

  function pickOpen(s) {
    const r = Kit.rng(s);
    return Kit.int(r, OPEN.length);
  }

  function finish(s, A) {
    A.forEach(i => { s.scores[i] += 5; });
    s.winners = A;
    s.done = true;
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
  }

  const optStyle = c => {
    const t = c.includes("reloj") ? 6 : 10;
    const mirror = c.includes("espejo") ? "transform:scaleX(-1);" : "";
    const shake = c.includes("temblor") ? ",pvshake .25s linear infinite" : "";
    return `style="animation:pvout .1s ${t}s forwards${shake};${mirror}" ${c.includes("temblor") ? "data-pv-shake" : ""}`;
  };

  Kit.register({
    id: "sobreviviente", title: "Sobreviviente", category: "Conocimiento", color: "#d6f5d0", glyph: "👻",
    min: 5, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Trivia con eliminación: quien se equivoca queda fuera pero vuelve como Fantasma y maldice a los que siguen vivos.",
    rules: [
      "Cada ronda todas las personas vivas responden la misma pregunta de opción múltiple, una por una en privado, con 10 segundos (las opciones desaparecen). Quien se equivoca o se queda sin tiempo queda eliminado; si todos fallan, nadie sale.",
      "Los eliminados son Fantasmas. En cada ronda cada Fantasma maldice a un sobreviviente: Niebla (la pregunta aparece tarde), Temblor (las opciones tiemblan), Reloj (6 segundos) o Espejo (texto invertido). El Fantasma suma 1 punto si su maldito cae.",
      "Después de la ronda 3 hay una Resurrección: una pregunta abierta para los Fantasmas, y vuelve uno de los que acierten. Cuando quedan dos, hay un duelo con pregunta abierta. Cada ronda sobrevivida suma 1 y ganar suma 5."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.deck = Kit.shuffle([...Array(MC.length).keys()], r);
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
        const q = MC[s.q];
        const txt = `<div style="${c.includes("espejo") ? "transform:scaleX(-1);" : ""}${c.includes("niebla") ? "opacity:0;animation:pvin .1s 3s forwards;" : ""}">${Kit.callout("Pregunta", q[0])}</div>`;
        const opts = q[1].map((o, i) => `<div>${Kit.btn(o, "ans", i, "outline")}</div>`).join("");
        return {
          title: s.players[seat], tag: c.length ? "Maldecido: " + c.map(x => CURSES.find(k => k.v === x).n).join(", ") : "Respondé", progress, private: seat,
          body: `${txt}<div ${optStyle(c)}>${opts}</div><div>${Kit.btn("Se me acabó el tiempo", "late", "", "clear")}</div>`
        };
      }
      if (s.phase === "result") {
        return {
          title: "Fin de la ronda " + s.round, tag: "Respuesta: " + MC[s.q][1][MC[s.q][2]], progress,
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
        return "";
      }
      if (s.phase === "answer" && (name === "ans" || name === "late")) {
        const seat = s.cursor;
        const right = name === "ans" && Number(v) === MC[s.q][2];
        if (!right) s.wrong.push(seat);
        const A = alive(s);
        const nxt = A[A.indexOf(seat) + 1];
        if (nxt === undefined) resolve(s); else s.cursor = nxt;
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
          else { s.duelQ = (s.duelQ + 1) % OPEN.length; s.duel.ans = {}; s.cursor = 0; }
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
      if (s.phase === "answer") return r() < 0.1 ? ["late", ""] : ["ans", Kit.int(r, 4)];
      if (s.phase === "result") return ["next", ""];
      if (s.phase === "res") return ["resans", { a: r() < 0.3 ? OPEN[s.resQ][1][0] : "no se" }];
      return ["duelans", { a: r() < 0.5 ? OPEN[s.duelQ][1][0] : "no se" }];
    }
  });
})();

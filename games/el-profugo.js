"use strict";

/* El Prófugo: persecución con movimiento oculto sobre un mapa generado. Un prófugo contra la policía, con postales e interrogatorios de trivia. */
(() => {
  const N = 30, TURNS = 15;
  const BARRIOS = ["Centro", "Puerto", "Parque", "Estación", "Mercado", "Costanera"];
  const TRIVIA = [
    ["¿Cuántos lados tiene un hexágono?", ["5", "6", "7", "8"], 1], ["¿Cuál es el océano más grande?", ["Atlántico", "Índico", "Pacífico", "Ártico"], 2],
    ["¿Qué planeta es el planeta rojo?", ["Venus", "Marte", "Mercurio", "Saturno"], 1], ["¿Quién escribió «Martín Fierro»?", ["Sarmiento", "José Hernández", "Borges", "Cortázar"], 1],
    ["¿En qué continente está la mayor parte de Egipto?", ["Asia", "África", "Europa", "Oceanía"], 1], ["¿Cuántas Copas del Mundo ganó Argentina hasta 2022?", ["2", "3", "4", "5"], 1],
    ["¿Cuál es el hueso más largo del cuerpo?", ["Tibia", "Húmero", "Fémur", "Peroné"], 2], ["¿Cuál es la capital de Canadá?", ["Toronto", "Vancouver", "Ottawa", "Montreal"], 2]
  ];

  function buildGraph(r, density, reach) {
    const adj = Array.from({ length: N }, () => new Set());
    const link = (a, b) => { if (a !== b) { adj[a].add(b); adj[b].add(a); } };
    for (let i = 0; i < N; i++) link(i, (i + 1) % N);
    for (let i = 0; i < N; i++) if (r() < density) link(i, (i + 2 + Kit.int(r, reach)) % N);
    return adj.map(s => [...s].sort((a, b) => a - b));
  }
  function bfs(adj, from) {
    const d = Array(N).fill(Infinity); d[from] = 0; const q = [from];
    while (q.length) { const x = q.shift(); adj[x].forEach(y => { if (d[y] === Infinity) { d[y] = d[x] + 1; q.push(y); } }); }
    return d;
  }

  function facts(s, node, r) {
    const f = ["Estoy en el barrio " + BARRIOS[s.barrio[node]], "El número de mi punto es " + (node % 2 === 0 ? "par" : "impar"), s.subte[node] >= 0 ? "Estoy en una estación de subte" : "No estoy en una estación de subte", "Mi punto tiene " + s.adj[node].length + " conexiones"];
    return Kit.sample(f, 3, r);
  }

  function interrogation(s) {
    const [first, later, turns, type] = Kit.scenario(s, "interrogatorios-v2",
      [Array.from({ length: 14 }, (_, i) => 8 + i), [2, 3, 4, 5, 6, 7, 8], [3, 4, 5, 6, 7], ["suma", "mitad", "ida-vuelta"]]);
    const total = turns * (2 * first + (turns - 1) * later) / 2;
    const actual = type === "mitad" ? total - Math.floor(total / 2) : type === "ida-vuelta" ? total + (turns - 1) * first : total;
    const options = Kit.shuffle([actual, actual - later, actual + later, actual - first, actual + first, actual + turns * later]
      .filter((value, i, values) => values.indexOf(value) === i).map(String), Kit.rng(s));
    const question = type === "mitad" ? " Al final tachó la mitad del total, redondeada hacia abajo. ¿Cuántos dejó anotados?" :
      type === "ida-vuelta" ? " Después volvió por " + (turns - 1) + " tramos de " + first + " pasos. ¿Cuántos contó en total?" : " ¿Cuántos pasos contó?";
    return ["Un vecino anotó " + first + " pasos en la primera de " + turns + " vueltas y " + later + " más en cada vuelta que en la anterior." + question,
      options, options.indexOf(String(actual))];
  }

  // Arma el mapa y las posiciones de una partida. El prófugo es la persona `s.fug`; el resto, la policía en orden de asiento.
  function setup(s) {
    const r = Kit.rng(s);
    const [density, reach, postalEvery, hotDistance] = Kit.scenario(s, "tipos-de-mapa", [[0.27, 0.38, 0.46, 0.54], [4, 6, 8, 10], [3, 4], [1, 2]]);
    s.adj = buildGraph(r, density, reach);
    s.mapRule = { postalEvery, hotDistance };
    s.barrio = Array.from({ length: N }, (_, i) => Math.floor(i / 5));
    s.subte = Array.from({ length: N }, (_, i) => (i % 5 === 0 ? (i / 5) % 3 : -1));
    s.cs = s.players.map((_, i) => i).filter(i => i !== s.fug);
    s.f = Kit.int(r, N);
    const d = bfs(s.adj, s.f);
    const starts = Kit.shuffle([...Array(N).keys()].filter(i => i !== s.f), r);
    s.cops = starts.sort((a, b) => Math.min(d[b], 4) - Math.min(d[a], 4)).slice(0, s.cs.length);
    s.tickets = { bus: 3, sub: 3 };
    s.turn = 1; s.phase = "hide"; s.cop = 0; s.postal = null; s.hot = null; s.log = []; s.interrogation = null;
    s.caught = false; s.hidden = false;
  }

  Kit.register({
    id: "el-profugo", title: "El Prófugo", category: "Estrategia", color: "#dcd9d0", glyph: "🚨",
    min: 3, max: 7, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Una persona se escapa en secreto por un mapa de 30 puntos y la policía intenta atraparla antes del turno 15.",
    rules: [
      "Se sortea quién juega como prófuga (con revancha, después le toca a la persona siguiente). Mirá tu posición en privado y elegí si caminás a un vecino, usás un pasaje de colectivo para saltar dos tramos o tomás el subte a otra estación de la misma línea.",
      "El resto es la policía. Su posición es pública y cada policía se mueve de a un tramo. Las conexiones del mapa indican qué movimientos son posibles.",
      "El tablero anuncia qué turnos traen una postal. Un policía también puede resolver una deducción en lugar de moverse para saber si está cerca.",
      "Si un policía cae en el punto del prófugo, gana la policía. Si nadie lo alcanza antes del límite de quince turnos, gana el prófugo."
    ],
    fmt: v => v + " pts",

    options: [{ name: "rematch", legend: "Partidas", default: 1, choices: [{ value: 1, label: "Una partida" }, { value: 2, label: "Con revancha (roles invertidos)" }] }],

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.legs = opts.rematch === 2 ? 2 : 1; s.leg = 0;
      s.fug = Kit.int(Kit.rng(s), players.length);
      setup(s);
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: Math.min(s.turn, TURNS), total: TURNS, label: "Turno" };
      const node = i => `${i} · ${BARRIOS[s.barrio[i]]}${s.subte[i] >= 0 ? " · 🚇" + String.fromCharCode(65 + s.subte[i]) : ""}`;
      const copsHtml = `<ul>${s.cops.map((c, i) => `<li>${Kit.esc(s.players[s.cs[i]])}: punto ${Kit.esc(node(c))} · vecinos ${s.adj[c].join(", ")}</li>`).join("")}</ul>`;
      const pub = `${Kit.helper("Postal cada " + (s.mapRule?.postalEvery ?? 3) + " turnos · Caliente hasta " + (s.mapRule?.hotDistance ?? 2) + " conexiones.")}${s.postal ? Kit.helper("Postal del prófugo: «" + s.postal + "»") : ""}${s.hot ? Kit.helper(s.hot) : ""}`;
      if (s.phase === "between") {
        const L = s.lastLeg;
        return { title: "Fin de la primera partida", tag: "Revancha con roles invertidos", progress, body: `${Kit.helper(L.caught ? "La policía atrapó a " + s.players[L.fug] + " en el punto " + L.at + "." : s.players[L.fug] + " escapó.")}${Kit.helper("Ahora " + s.players[(s.fug + 1) % s.players.length] + " es el prófugo.")}${Kit.ranking(s.players, s.scores, v => v + " pts")}<div>${Kit.btn("Empezar la revancha", "rematch")}</div>` };
      }
      if (s.phase === "hide") {
        return { title: s.players[s.fug], tag: "Prófugo: elegí tu escondite y cómo moverte", progress, private: s.fug, body: `${s.turn === 1 ? Kit.helper("Estás en el punto " + s.f + ". La policía no lo sabe.") : Kit.helper("Estás en " + node(s.f))}${Kit.callout("Vecinos", s.adj[s.f].join(", "))}${Kit.helper("Pasajes: colectivo " + s.tickets.bus + ", subte " + s.tickets.sub)}<div>${Kit.btn("Continuar", "ack")}</div>` };
      }
      if (s.phase === "move") {
        const bus = [...Array(N).keys()].filter(i => bfs(s.adj, s.f)[i] === 2);
        const sub = s.subte[s.f] >= 0 ? [...Array(N).keys()].filter(i => i !== s.f && s.subte[i] === s.subte[s.f]) : [];
        const opts = [...s.adj[s.f].map(i => ({ value: "w" + i, label: "Caminar a " + i })), ...(s.tickets.bus ? bus.map(i => ({ value: "b" + i, label: "Colectivo a " + i })) : []), ...(s.tickets.sub ? sub.map(i => ({ value: "s" + i, label: "Subte a " + i })) : [])];
        return { title: s.players[s.fug], tag: "Tu movimiento · turno " + s.turn, progress, private: s.fug, body: `${Kit.helper("Estás en " + node(s.f) + ".")}${Kit.form("move", Kit.choices("m", "Moverme a…", opts, undefined, true), "Moverme")}` };
      }
      if (s.phase === "postal") {
        return { title: s.players[s.fug], tag: "Postal", progress, private: s.fug, body: Kit.form("postal", Kit.choices("p", "Elegí qué dato revelar (los tres son verdaderos)", s.opts.map((t, i) => ({ value: i, label: t })), undefined, false), "Enviar postal") };
      }
      if (s.phase === "cop") {
        const i = s.cop;
        const around = s.adj[s.cops[i]];
        return { title: s.players[s.cs[i]], tag: "Policía · turno " + s.turn, progress, body: `${pub}${copsHtml}${Kit.form("cop", Kit.choices("a", "Tu acción", [...around.map(x => ({ value: "w" + x, label: "Moverme a " + x })), { value: "q", label: "Interrogar al barrio (trivia)" }], undefined, true), "Confirmar")}` };
      }
      const q = s.interrogation || TRIVIA[s.tq];
      return { title: s.players[s.cs[s.cop]], tag: "Interrogatorio", progress, body: `${Kit.callout("Pregunta", q[0])}${Kit.form("trivia", Kit.choices("o", "Respuesta", q[1].map((o, k) => ({ value: k, label: o })), undefined, false), "Responder")}` };
    },

    act(s, name, v) {
      const n = s.players.length;
      const finish = (caught) => {
        s.caught = caught;
        s.players.forEach((_, i) => { s.scores[i] += i === s.fug ? (caught ? 0 : 8) : (caught ? 4 : 0); });
        s.lastLeg = { fug: s.fug, caught, at: s.f };
        s.leg++;
        if (s.leg >= s.legs) { s.done = true; return; }
        s.phase = "between";
      };
      const copTurnEnd = () => {
        s.cop++;
        if (s.cop >= s.cops.length) { s.turn++; if (s.turn > TURNS) { finish(false); return; } s.phase = "hide"; s.cop = 0; }
        else s.phase = "cop";
      };
      if (s.phase === "between" && name === "rematch") { s.fug = (s.fug + 1) % n; setup(s); return ""; }
      if (s.phase === "hide" && name === "ack") { s.phase = "move"; return ""; }
      if (s.phase === "move" && name === "move") {
        const t = Number(String(v.m).slice(1)), k = String(v.m)[0];
        const d = bfs(s.adj, s.f);
        if (k === "w" && s.adj[s.f].includes(t)) s.f = t;
        else if (k === "b" && s.tickets.bus && d[t] === 2) { s.f = t; s.tickets.bus--; }
        else if (k === "s" && s.tickets.sub && s.subte[t] >= 0 && s.subte[t] === s.subte[s.f] && t !== s.f) { s.f = t; s.tickets.sub--; }
        else return "Movimiento inválido.";
        if (s.cops.includes(s.f)) { finish(true); return ""; }
        if (s.turn % (s.mapRule?.postalEvery ?? 3) === 0) { s.opts = facts(s, s.f, Kit.rng(s)); s.phase = "postal"; }
        else { s.postal = s.postal; s.phase = "cop"; s.cop = 0; }
        s.hot = null;
        return "";
      }
      if (s.phase === "postal" && name === "postal") {
        const p = Number(v.p);
        if (!(p >= 0 && p < s.opts.length)) return "Elegí un dato.";
        s.postal = "Turno " + s.turn + ": " + s.opts[p]; s.phase = "cop"; s.cop = 0;
        return "";
      }
      if (s.phase === "cop" && name === "cop") {
        const a = String(v.a), i = s.cop;
        if (a === "q") { s.interrogation = interrogation(s); s.phase = "trivia"; return ""; }
        const t = Number(a.slice(1));
        if (a[0] !== "w" || !s.adj[s.cops[i]].includes(t)) return "Movimiento inválido.";
        s.cops[i] = t;
        if (t === s.f) { finish(true); return ""; }
        copTurnEnd();
        return "";
      }
      if (s.phase === "trivia" && name === "trivia") {
        const o = Number(v.o), question = s.interrogation || TRIVIA[s.tq];
        if (!Number.isInteger(o) || o < 0 || o >= question[1].length) return "Elegí una opción.";
        if (o === question[2]) { const d = bfs(s.adj, s.cops[s.cop])[s.f]; s.hot = (d <= (s.mapRule?.hotDistance ?? 2) ? "Caliente" : "Frío") + " (turno " + s.turn + ", respuesta de " + s.players[s.cs[s.cop]] + ")"; }
        else s.hot = "El interrogatorio de " + s.players[s.cs[s.cop]] + " no dio resultado.";
        copTurnEnd();
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper(s.caught ? "La policía atrapó al prófugo en el punto " + s.f + "." : "El prófugo escapó: terminó en el punto " + s.f + "."); },

    auto(s, r) {
      if (s.phase === "between") return ["rematch", ""];
      if (s.phase === "hide") return ["ack", ""];
      if (s.phase === "move") return ["move", { m: "w" + Kit.pick(s.adj[s.f], r) }];
      if (s.phase === "postal") return ["postal", { p: String(Kit.int(r, 3)) }];
      if (s.phase === "cop") return r() < 0.3 ? ["cop", { a: "q" }] : ["cop", { a: "w" + Kit.pick(s.adj[s.cops[s.cop]], r) }];
      return ["trivia", { o: String(Kit.int(r, (s.interrogation || TRIVIA[s.tq])[1].length)) }];
    }
  });
})();

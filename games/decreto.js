"use strict";

/* Decreto: microjuegos de 5 segundos donde el último en cada ronda dicta una ley para el resto de la noche. */
(() => {
  const MICRO = [
    { t: "Reloj Interno", d: "Todos cierran los ojos y levantan la mano cuando creen que pasaron 7 segundos (sin contar en voz alta). Gana quien más se acerque.", kind: "first" },
    { t: "Duelo del Oeste", d: "Mano sobre la mesa. Apenas alguien diga «¡YA!» (el que está a la izquierda del celu), gana el primero en tocarse la nariz.", kind: "first" },
    { t: "El Mozo", d: "Cada uno sostiene un vaso imaginario. Al grito de «¡Servir!», pierde el último en ponerse de pie sin derramar nada.", kind: "last" },
    { t: "Marca Rápida", d: "Gana el primero en decir una marca de gaseosa que nadie haya dicho.", kind: "first" },
    { t: "Piso", d: "Al grito de «¡Piso!», pierde el último en tocar el piso con una mano.", kind: "last" },
    { t: "Número Libre", d: "Todos gritan un número del 1 al 30 al mismo tiempo. Gana el número más bajo que dijo una sola persona.", kind: "first" }
  ];
  const ROUNDS = 6, MAX_LAWS = 4;

  Kit.register({
    id: "decreto", title: "Decreto", category: "Caos", color: "#ffd9d0", glyph: "📜",
    min: 3, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Microjuegos de unos segundos: el último en cada ronda tiene que dictar una ley que rige el resto de la noche.",
    rules: [
      "Cada ronda la app propone un microjuego de 5 segundos (Reloj Interno, Duelo del Oeste, El Mozo y más). La mesa decide quién ganó y quién perdió y lo anota en el celu.",
      "El ganador suma 2 puntos. El perdedor dicta una ley simple e inofensiva que rige desde ese momento (por ejemplo «nadie puede decir el nombre del que está a su derecha»). Rigen como máximo 4 leyes: la más vieja se deroga.",
      "Al final de cada ronda alguien puede denunciar a quien rompió una ley: pierde 1 punto (el castigo es configurable). Las leyes nunca pueden obligar a revelar nada personal ni a nada físico incómodo, y siempre se puede pasar. Son 6 rondas."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.order = Kit.shuffle([...Array(MICRO.length).keys()], Kit.rng(s));
      s.round = 0; s.laws = []; s.phase = "play";
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const m = MICRO[s.order[s.round % MICRO.length]];
      const laws = s.laws.length ? `<h2>Leyes vigentes</h2><ol>${s.laws.map(l => `<li>${Kit.esc(l)}</li>`).join("")}</ol>` : Kit.helper("Todavía no hay leyes.");
      const players = s.players.map((p, i) => [i, p]);
      const sel = (name, label, extra = []) => `<label class="field">${Kit.esc(label)}<select name="${name}">${[...extra, ...players].map(([v, t]) => `<option value="${v}">${Kit.esc(t)}</option>`).join("")}</select></label>`;
      if (s.phase === "play") {
        return {
          title: m.t, tag: "Microjuego de 5 segundos", progress,
          body: `${laws}${Kit.callout("Reglas", m.d)}${Kit.timer(5, "¡Ya!")}${Kit.form("result", sel("w", "Ganó") + sel("l", "Perdió (dicta la ley)"), "Anotar")}`
        };
      }
      if (s.phase === "law") {
        return {
          title: s.players[s.loser] + " dicta una ley", tag: "Decreto", progress,
          body: `${laws}${Kit.form("law", Kit.field("t", "La ley (simple e inofensiva; vacío = pasar)"), "Decretar")}`
        };
      }
      return {
        title: "¿Alguien rompió una ley?", tag: "Denuncias", progress,
        body: `${laws}${Kit.form("report", sel("b", "Quién rompió una ley", [["-1", "Nadie"]]), s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente ronda")}`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "play" && name === "result") {
        const w = Number(v.w), l = Number(v.l);
        if (!(w >= 0 && w < n && l >= 0 && l < n) || w === l) return "El ganador y el perdedor deben ser personas distintas.";
        s.scores[w] += 2; s.loser = l; s.phase = "law";
        return "";
      }
      if (s.phase === "law" && name === "law") {
        const t = (v.t || "").trim();
        if (t) { s.laws.push(t); if (s.laws.length > MAX_LAWS) s.laws.shift(); }
        s.phase = "report";
        return "";
      }
      if (s.phase === "report" && name === "report") {
        const b = Number(v.b);
        if (!(b === -1 || (b >= 0 && b < n))) return "Elegí una opción.";
        if (b >= 0) s.scores[b] -= 1;
        s.round++;
        if (s.round >= ROUNDS) { s.done = true; return ""; }
        s.phase = "play";
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper(s.laws.length ? "Leyes que quedaron vigentes: " + s.laws.join(" · ") : "No quedó ninguna ley vigente."); },

    auto(s, r) {
      if (s.phase === "play") { const w = Kit.int(r, s.players.length); return ["result", { w: String(w), l: String((w + 1) % s.players.length) }]; }
      if (s.phase === "law") return ["law", { t: r() < 0.5 ? "Ley " + Kit.int(r, 99) : "" }];
      return ["report", { b: String(r() < 0.5 ? -1 : Kit.int(r, s.players.length)) }];
    }
  });
})();

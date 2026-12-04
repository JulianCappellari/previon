"use strict";

/* Lo Saco en 3: se subasta con cuántos clubes de una trayectoria se anima cada uno a adivinar al futbolista. */
(() => {
  // Trayectorias ampliamente documentadas (clubes principales, orden cronológico). Verificar con fuente antes de publicar.
  const CARDS = [
    ["Lionel Messi", ["Newell's Old Boys", "FC Barcelona", "Paris Saint-Germain", "Inter Miami"]],
    ["Juan Román Riquelme", ["Boca Juniors", "FC Barcelona", "Villarreal", "Boca Juniors", "Argentinos Juniors"]],
    ["Gabriel Batistuta", ["Newell's Old Boys", "River Plate", "Boca Juniors", "Fiorentina", "Roma", "Inter", "Al-Arabi"]],
    ["Carlos Tevez", ["Boca Juniors", "Corinthians", "West Ham", "Manchester United", "Manchester City", "Juventus", "Boca Juniors"]],
    ["Ángel Di María", ["Rosario Central", "Benfica", "Real Madrid", "Manchester United", "Paris Saint-Germain", "Juventus", "Benfica", "Rosario Central"]],
    ["Cristiano Ronaldo", ["Sporting CP", "Manchester United", "Real Madrid", "Juventus", "Manchester United", "Al-Nassr"]],
    ["Zlatan Ibrahimović", ["Malmö FF", "Ajax", "Juventus", "Inter", "FC Barcelona", "Milan", "Paris Saint-Germain", "Manchester United", "LA Galaxy", "Milan"]],
    ["Neymar", ["Santos", "FC Barcelona", "Paris Saint-Germain", "Al-Hilal", "Santos"]],
    ["Javier Mascherano", ["River Plate", "Corinthians", "West Ham", "Liverpool", "FC Barcelona", "Hebei China Fortune", "Estudiantes de La Plata"]],
    ["Sergio Agüero", ["Independiente", "Atlético de Madrid", "Manchester City", "FC Barcelona"]]
  ];
  const ROUNDS = 5;

  function startRound(s) {
    const r = Kit.rng(s);
    s.card = s.order[s.round];
    s.bids = []; s.cursor = 0; s.phase = "bid"; s.attempts = [];
  }

  Kit.register({
    id: "lo-saco-en-3", title: "Lo Saco en 3", category: "Fútbol", color: "#d8f0e4", glyph: "⚽",
    min: 3, max: 10, time: "5–10 min", device: "1 celu que se pasa",
    summary: "Subastás con cuántos clubes de la trayectoria de un futbolista necesitás ver para adivinar quién es.",
    rules: [
      "En cada ronda hay un futbolista misterioso. Cada persona apuesta en secreto con cuántos clubes (de su trayectoria, en orden) se anima a adivinarlo: menos clubes = más puntos.",
      "Quien apostó menos clubes tiene que decir el nombre viendo solo esa cantidad. Si acierta suma (cantidad total de clubes − su apuesta + 1) puntos. Si falla, resta 1 y le toca a la siguiente apuesta más baja.",
      "Si nadie acierta se revela la trayectoria completa y no suma nadie. Son 5 rondas. Los clubes son una selección de la carrera de cada jugador y deben verificarse con una fuente."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.order = Kit.shuffle([...Array(CARDS.length).keys()], Kit.rng(s));
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const [name, clubs] = CARDS[s.card];
      if (s.phase === "bid") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu apuesta", progress, private: seat,
          body: `${Kit.helper("La trayectoria tiene " + clubs.length + " clubes. ¿Con cuántos te animás?")}${Kit.form("bid", Kit.choices("b", "Clubes que necesito ver", clubs.map((_, i) => ({ value: i + 1, label: String(i + 1) })), undefined, true), "Apostar")}`
        };
      }
      if (s.phase === "guess") {
        const seat = s.bidder, b = s.bids[seat];
        return {
          title: s.players[seat], tag: "Apostaste " + b + " club" + (b > 1 ? "es" : ""), progress,
          body: `${Kit.callout("Trayectoria visible", clubs.slice(0, b).join(" → "))}${Kit.helper("Decí el nombre en voz alta y que el grupo decida si lo dijiste bien.")}
            <div>${Kit.btn("Lo dijo bien", "ok", "", "dark")}</div><div>${Kit.btn("Se equivocó", "no", "", "outline")}</div>`
        };
      }
      return {
        title: "Era " + name, tag: "Fin de la ronda", progress,
        body: `${Kit.callout("Trayectoria completa", clubs.join(" → "))}${Kit.helper(s.msg)}<div>${Kit.btn(s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente", "next")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length, clubs = CARDS[s.card][1];
      if (s.phase === "bid" && name === "bid") {
        const b = Number(v.b);
        if (!(b >= 1 && b <= clubs.length)) return "Elegí una cantidad.";
        s.bids[s.cursor] = b; s.cursor++;
        if (s.cursor >= n) { s.phase = "guess"; pickBidder(s); }
        return "";
      }
      if (s.phase === "guess" && (name === "ok" || name === "no")) {
        const seat = s.bidder, b = s.bids[seat];
        if (name === "ok") { const g = clubs.length - b + 1; s.scores[seat] += g; s.msg = s.players[seat] + " acertó con " + b + " club(es): +" + g + "."; s.phase = "reveal"; }
        else { s.scores[seat] -= 1; s.attempts.push(seat); if (!pickBidder(s)) { s.msg = "Nadie acertó."; s.phase = "reveal"; } }
        return "";
      }
      if (s.phase === "reveal" && name === "next") {
        s.round++;
        if (s.round >= ROUNDS) { s.done = true; return ""; }
        startRound(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Las trayectorias muestran una selección de clubes; confirmalas con una fuente antes de usarlas en serio."); },

    auto(s, r) {
      if (s.phase === "bid") return ["bid", { b: String(1 + Kit.int(r, CARDS[s.card][1].length)) }];
      if (s.phase === "guess") return [r() < 0.5 ? "ok" : "no", ""];
      return ["next", ""];
    }
  });

  function pickBidder(s) {
    const left = s.players.map((_, i) => i).filter(i => !s.attempts.includes(i));
    if (!left.length) return false;
    left.sort((a, b) => s.bids[a] - s.bids[b] || a - b);
    s.bidder = left[0];
    return true;
  }
})();

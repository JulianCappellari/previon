"use strict";

/* Partido Arreglado: un plantel juega una final y uno de los jugadores está comprado. */
(() => {
  const TACT = ["Ataque", "Defensa", "Contraataque"];
  // El rival juega una táctica; se la vence con la táctica que la supera.
  const BEATS = { 0: 1, 1: 2, 2: 0 }; // Ataque lo supera Defensa, Defensa lo supera Contraataque, Contraataque lo supera Ataque.
  const ROUNDS = 5, NEED = 3;

  function startRound(s) {
    const r = Kit.rng(s);
    s.rival = Kit.int(r, 3);
    // Pista de cada honesto: «el rival NO va a jugar X» (verdadera). El traidor dice «NO va a jugar <la real>» (falsa).
    s.hints = s.players.map((_, i) => {
      if (i === s.traitor) return s.rival;
      const options = [0, 1, 2].filter(t => t !== s.rival);
      return Kit.pick(options, r);
    });
    s.cursor = 0; s.phase = "hint"; s.votes = [];
  }

  function resolve(s) {
    const c = [0, 0, 0];
    s.votes.forEach(v => { c[v]++; });
    const top = Math.max(...c);
    const choice = [0, 1, 2].find(t => c[t] === top);
    s.choice = choice;
    s.won = BEATS[s.rival] === choice;
    if (s.won) s.wins++; else s.losses++;
    s.phase = "result";
  }

  Kit.register({
    id: "partido-arreglado", title: "Partido Arreglado", category: "Fútbol", color: "#ffe0c4", glyph: "💸",
    min: 5, max: 10, time: "25–30 min", device: "1 celu que se pasa",
    summary: "El plantel juega una final de cinco jugadas, pero uno de los jugadores está comprado y quiere perderla.",
    rules: [
      "Todo el plantel juega una final contra un rival que cada jugada elige una táctica en secreto: Ataque, Defensa o Contraataque. Defensa vence a Ataque, Contraataque vence a Defensa y Ataque vence a Contraataque. Hay 5 jugadas y el plantel necesita ganar 3.",
      "En cada jugada, cada persona recibe en privado una pista «el rival NO va a jugar tal táctica». Las pistas honestas son verdaderas, pero hay un comprado en secreto que conoce la táctica del rival y dice lo contrario de la verdad. Hablan y después cada uno vota en secreto qué táctica jugar (la mayoría decide).",
      "Si el plantel gana 3 jugadas gana la final; si pierde 3, gana el comprado. Al final votan quién estaba comprado: si lo descubren suman todos los honestos, si no suma el comprado."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.traitor = Kit.int(r, players.length);
      s.wins = 0; s.losses = 0; s.round = 0; s.log = [];
      s.phase = "role"; s.cursor = 0;
      startRound(s);
      s.phase = "role";
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: Math.min(s.round + 1, ROUNDS), total: ROUNDS, label: "Jugada" };
      const score = Kit.helper("Plantel: " + s.wins + " · Rival: " + s.losses + " (se necesitan " + NEED + ")");
      if (s.phase === "role") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu rol", private: seat,
          body: `${Kit.callout(seat === s.traitor ? "Estás comprado" : "Sos del plantel", seat === s.traitor ? "Querés que el plantel pierda 3 jugadas. Vas a conocer la táctica real del rival: mentí con cuidado." : "Querés ganar la final y descubrir al comprado.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "hint") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu pista de la jugada " + (s.round + 1), progress, private: seat,
          body: `${Kit.callout("Pista", "El rival NO va a jugar: " + TACT[s.hints[seat]])}${seat === s.traitor ? Kit.helper("Es falsa: el rival SÍ va a jugar " + TACT[s.rival] + ".") : ""}<div>${Kit.btn("Anotado", "ack")}</div>`
        };
      }
      if (s.phase === "talk") {
        return { title: "Charla del plantel", tag: "Jugada " + (s.round + 1), progress, body: `${score}${Kit.callout("Hablen", "Cuenten sus pistas en voz alta. Alguien puede estar mintiendo.")}${Kit.timer(45, "Debatir")}<div>${Kit.btn("A votar", "ack")}</div>` };
      }
      if (s.phase === "vote") {
        const seat = s.cursor;
        return { title: s.players[seat], tag: "Tu voto de táctica", progress, private: seat, body: Kit.form("vote", Kit.choices("t", "Táctica", TACT.map((t, i) => ({ value: i, label: t })), undefined, false), "Votar") };
      }
      if (s.phase === "result") {
        return {
          title: s.won ? "¡Jugada ganada!" : "Jugada perdida", tag: "Rival: " + TACT[s.rival] + " · Plantel: " + TACT[s.choice], progress,
          body: `${score}<div>${Kit.btn(s.wins >= NEED || s.losses >= NEED ? "A la votación final" : "Siguiente jugada", "next")}</div>`
        };
      }
      const seat = s.cursor;
      return {
        title: s.players[seat], tag: "¿Quién estaba comprado?", progress, private: seat,
        body: Kit.form("accuse", Kit.choices("p", "Tu acusación", s.players.map((p, i) => ({ value: i, label: p })).filter(o => o.value !== seat), undefined, false), "Acusar")
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "role" && name === "ack") { s.cursor++; if (s.cursor >= n) { s.phase = "hint"; s.cursor = 0; } return ""; }
      if (s.phase === "hint" && name === "ack") { s.cursor++; if (s.cursor >= n) s.phase = "talk"; return ""; }
      if (s.phase === "talk" && name === "ack") { s.phase = "vote"; s.cursor = 0; s.votes = []; return ""; }
      if (s.phase === "vote" && name === "vote") {
        const t = Number(v.t);
        if (!(t >= 0 && t < 3)) return "Elegí una táctica.";
        s.votes.push(t); s.cursor++;
        if (s.cursor >= n) resolve(s);
        return "";
      }
      if (s.phase === "result" && name === "next") {
        if (s.wins >= NEED || s.losses >= NEED) { s.phase = "accuse"; s.cursor = 0; s.acc = []; return ""; }
        s.round++; startRound(s); return "";
      }
      if (s.phase === "accuse" && name === "accuse") {
        const p = Number(v.p);
        if (!(p >= 0 && p < n && p !== s.cursor)) return "Elegí a alguien.";
        s.acc.push(p); s.cursor++;
        if (s.cursor >= n) {
          const hits = s.acc.filter(a => a === s.traitor).length;
          s.caught = hits > (n - 1) / 2;
          const win = s.wins >= NEED;
          s.players.forEach((_, i) => {
            if (i === s.traitor) s.scores[i] = (win ? 0 : 4) + (s.caught ? 0 : 3);
            else s.scores[i] = (win ? 2 : 0) + (s.caught ? 3 : 0);
          });
          s.finalWin = win;
          s.done = true;
        }
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) {
      return `${Kit.helper((s.finalWin ? "El plantel ganó la final" : "Ganó el rival") + " (" + s.wins + " a " + s.losses + "). El comprado era " + s.players[s.traitor] + (s.caught ? " y lo descubrieron." : " y se salió con la suya."))}`;
    },

    auto(s, r) {
      if (["role", "hint", "talk"].includes(s.phase)) return ["ack", ""];
      if (s.phase === "vote") return ["vote", { t: String(Kit.int(r, 3)) }];
      if (s.phase === "result") return ["next", ""];
      return ["accuse", { p: String(Kit.pick(Kit.others(s.players.length, s.cursor), r)) }];
    }
  });
})();

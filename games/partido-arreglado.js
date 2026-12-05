"use strict";

/* Partido Arreglado: un plantel juega una final y uno de los jugadores está comprado. */
(() => {
  const TACT = ["Ataque", "Defensa", "Contraataque"];
  // El rival juega una táctica; se la vence con la táctica que la supera.
  const BEATS = { 0: 1, 1: 2, 2: 0 }; // Ataque lo supera Defensa, Defensa lo supera Contraataque, Contraataque lo supera Ataque.
  const tacticalPlan = ["Presión alta", "Salida corta", "Juego directo", "Bloque medio", "Ataque por bandas"];
  const tactics = s => s.expert ? tacticalPlan : TACT;
  const counters = (s, rival) => s.expert ? (s.fixtureCounters || [1, 2]).map(offset => (rival + offset) % 5) : [BEATS[rival]];
  const ROUNDS = 5, NEED = 3;

  function startRound(s) {
    const r = Kit.rng(s);
    s.rival = Kit.drawIndexes(s, "tacticas", tactics(s), 1)[0];
    // Pista de cada honesto: «el rival NO va a jugar X» (verdadera). El traidor dice «NO va a jugar <la real>» (falsa).
    s.hints = s.players.map((_, i) => {
      if (i === s.traitor) return s.rival;
      const options = tactics(s).flatMap((_, t) => t === s.rival ? [] : [t]);
      return Kit.pick(options, r);
    });
    s.cursor = 0; s.phase = "hint"; s.votes = [];
  }

  function resolve(s) {
    const c = tactics(s).map(() => 0);
    s.votes.forEach(v => { c[v]++; });
    const top = Math.max(...c);
    const choice = Kit.pick(c.flatMap((count, i) => count === top ? [i] : []), Kit.rng(s));
    s.choice = choice;
    s.won = counters(s, s.rival).includes(choice);
    if (s.won) s.wins++; else s.losses++;
    s.phase = "result";
  }

  Kit.register({
    id: "partido-arreglado", parallel: s => ["role", "vote", "accuse"].includes(s.phase), title: "Partido Arreglado", category: "Fútbol", color: "#ffe0c4", glyph: "💸",
    min: 5, max: 10, time: "25–30 min", device: "1 celu que se pasa",
    summary: "El plantel juega una final de cinco jugadas, pero uno de los jugadores está comprado y quiere perderla.",
    rules: [
      "El plantel necesita ganar tres jugadas. El rival tiene cinco tácticas que no repite. Usen la tabla para ver con qué jugadas puede responder el plantel a cada una.",
      "Antes de votar, cada persona recibe una pista privada sobre qué no usará el rival. Entre ustedes hay una persona comprada y su pista contradice lo que realmente va a pasar.",
      "Compartan lo que vieron si quieren. Después voten la respuesta en privado. La app compara la más votada con la táctica del rival y dice si ganaron la jugada.",
      "La final se decide al llegar a tres victorias o tres derrotas. Voten también quién estaba comprado: descubrirlo da un premio aparte al plantel."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.expert = true;
      s.fixtureCounters = Kit.take(s, "matrices-de-respuesta", [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]);
      s.traitor = Kit.int(r, players.length);
      s.wins = 0; s.losses = 0; s.round = 0; s.log = [];
      s.phase = "role"; s.cursor = 0;
      startRound(s);
      s.phase = "role";
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: Math.min(s.round + 1, ROUNDS), total: ROUNDS, label: "Jugada" };
      const plans = tactics(s);
      const matrix = Kit.list(plans.map((label, i) => label + " se contrarresta con " + counters(s, i).map(move => plans[move]).join(" o ")));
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
          body: `${Kit.callout("Pista", "El rival NO va a jugar: " + plans[s.hints[seat]])}${seat === s.traitor ? Kit.helper("Es falsa: el rival SÍ va a jugar " + plans[s.rival] + ".") : ""}<div>${Kit.btn("Anotado", "ack")}</div>`
        };
      }
      if (s.phase === "talk") {
        return { title: "Charla del plantel", tag: "Jugada " + (s.round + 1), progress, body: `${score}${Kit.callout("Hablen", "Cuenten sus pistas en voz alta y comparen las respuestas tácticas. Alguien puede estar mintiendo.")}${matrix}${Kit.timer(45, "Debatir")}<div>${Kit.btn("A votar", "ack")}</div>` };
      }
      if (s.phase === "vote") {
        const seat = s.cursor;
        return { title: s.players[seat], tag: "Tu voto de táctica", progress, private: seat, body: matrix + Kit.form("vote", Kit.choices("t", "Táctica", plans.map((t, i) => ({ value: i, label: t })), undefined, false), "Votar") };
      }
      if (s.phase === "result") {
        return {
          title: s.won ? "¡Jugada ganada!" : "Jugada perdida", tag: "Rival: " + plans[s.rival] + " · Plantel: " + plans[s.choice], progress,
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
        if (!Number.isInteger(t) || t < 0 || t >= tactics(s).length) return "Elegí una táctica.";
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
      if (s.phase === "vote") return ["vote", { t: String(Kit.int(r, tactics(s).length)) }];
      if (s.phase === "result") return ["next", ""];
      return ["accuse", { p: String(Kit.pick(Kit.others(s.players.length, s.cursor), r)) }];
    }
  });
})();

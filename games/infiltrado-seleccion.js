"use strict";

/* El Infiltrado de la Selección: todos reciben un futbolista, salvo uno que recibe otro muy parecido. */
(() => {
  /* Fichas básicas (nacionalidad y puesto) de figuras históricas muy conocidas. Datos estables; verificar antes de publicar. */
  const PAIRS = [
    [["Diego Maradona", "Argentina, enganche"], ["Pelé", "Brasil, delantero"]], [["Lionel Messi", "Argentina, delantero"], ["Cristiano Ronaldo", "Portugal, delantero"]],
    [["Xavi", "España, mediocampista"], ["Andrés Iniesta", "España, mediocampista"]], [["Ronaldo Nazário", "Brasil, delantero"], ["Ronaldinho", "Brasil, mediapunta"]],
    [["Gabriel Batistuta", "Argentina, delantero"], ["Hernán Crespo", "Argentina, delantero"]], [["Cafú", "Brasil, lateral derecho"], ["Roberto Carlos", "Brasil, lateral izquierdo"]],
    [["Gianluigi Buffon", "Italia, arquero"], ["Iker Casillas", "España, arquero"]], [["Javier Zanetti", "Argentina, lateral y mediocampista"], ["Esteban Cambiasso", "Argentina, mediocampista"]],
    [["Romário", "Brasil, delantero"], ["Bebeto", "Brasil, delantero"]], [["Mario Kempes", "Argentina, delantero"], ["Daniel Passarella", "Argentina, defensor"]],
    [["Zinedine Zidane", "Francia, mediocampista"], ["Michel Platini", "Francia, mediocampista"]], [["Paolo Maldini", "Italia, defensor"], ["Franco Baresi", "Italia, defensor"]],
    [["Juan Román Riquelme", "Argentina, enganche"], ["Pablo Aimar", "Argentina, mediocampista"]], [["Thierry Henry", "Francia, delantero"], ["David Trezeguet", "Francia, delantero"]],
    [["Zinedine Zidane", "Francia, mediocampista"], ["Michel Platini", "Francia, mediocampista"]], [["Thierry Henry", "Francia, delantero"], ["David Trezeguet", "Francia, delantero"]], [["Paolo Maldini", "Italia, defensor"], ["Franco Baresi", "Italia, defensor"]], [["Andrea Pirlo", "Italia, mediocampista"], ["Francesco Totti", "Italia, mediapunta"]], [["Johan Cruyff", "Países Bajos, delantero"], ["Marco van Basten", "Países Bajos, delantero"]], [["Franz Beckenbauer", "Alemania, defensor"], ["Lothar Matthäus", "Alemania, mediocampista"]], [["Iker Casillas", "España, arquero"], ["Gianluigi Buffon", "Italia, arquero"]], [["Sergio Ramos", "España, defensor"], ["Carles Puyol", "España, defensor"]], [["Luis Suárez", "Uruguay, delantero"], ["Edinson Cavani", "Uruguay, delantero"]], [["Neymar", "Brasil, delantero"], ["Kaká", "Brasil, mediapunta"]], [["Ángel Di María", "Argentina, extremo"], ["Sergio Agüero", "Argentina, delantero"]], [["Javier Zanetti", "Argentina, lateral"], ["Javier Mascherano", "Argentina, mediocampista"]], [["Carlos Tevez", "Argentina, delantero"], ["Diego Milito", "Argentina, delantero"]], [["Juan Román Riquelme", "Argentina, enganche"], ["Pablo Aimar", "Argentina, enganche"]]
  ];
  const PROMPTS = ["Ronda 1: hablá del estilo de juego o el físico (sin decir el nombre).", "Ronda 2: hablá de su trayectoria o los países donde jugó.", "Ronda 3: hablá de un momento o un título que lo marcó."];
  const cluePools = [
    ["Describí qué hacía cuando recibía la pelota, sin decir posición ni país.", "Explicá cómo reaccionaba bajo presión.", "Describí un movimiento que lo caracterizaba, sin imitarlo."],
    ["Contá en qué etapa de su carrera cambió su protagonismo, sin nombrar el club.", "Mencioná un tipo de torneo importante en su carrera sin decir en qué año.", "Compará cómo se lo recuerda en dos etapas, sin nombrar camisetas."],
    ["Contá cómo influía en el equipo cuando no era la figura del partido.", "Mencioná una situación en la que lo querrías de compañero.", "Describí cómo se vería un video de tres segundos que lo represente, sin decir rivales."]
  ];

  function startGame(s) {
    const r = Kit.rng(s);
    const pair = Kit.take(s, "pares", PAIRS);
    s.clues = Kit.scenario(s, "estilos-de-pista", cluePools);
    const flip = r() < 0.5 ? 1 : 0;
    s.real = pair[flip];
    s.fake = pair[1 - flip];
    s.infil = Kit.int(r, s.players.length);
    s.phase = "show";
    s.cursor = 0;
    s.round = 0;
    s.votes = [];
    s.peek = false;
  }

  function tally(s) {
    const counts = s.players.map(() => 0);
    s.votes.forEach(v => { counts[v.target]++; });
    const top = Math.max(...counts);
    const leaders = counts.map((c, i) => (c === top ? i : -1)).filter(i => i >= 0);
    return { counts, leader: leaders.length === 1 ? leaders[0] : -1 };
  }

  function end(s, kind) {
    const n = s.players.length;
    s.done = true;
    s.endKind = kind;
    s.scores = s.players.map((_, i) => {
      if (i === s.infil) return kind === "survive" ? 250 : kind === "steal" ? 220 : 0;
      if (kind === "survive" || kind === "steal") return 0;
      return 120 + (s.caughtRound < 2 ? 40 : 0);
    });
  }

  Kit.register({
    id: "infiltrado-seleccion", title: "El Infiltrado de la Selección", category: "Fútbol", color: "#b7e3a5", glyph: "🕵️‍♂️",
    min: 4, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Todos tienen el mismo futbolista menos uno, que recibe otro muy parecido sin saber que es el infiltrado.",
    rules: [
      "En Original, todos miran un nombre en privado. Una persona recibe otro futbolista parecido y juega sin saber que le tocó el rol de Infiltrado.",
      "Den pistas en voz alta siguiendo el tema de la ronda sin nombrar al futbolista. Escuchen cómo encaja lo que dicen los demás. Después voten por separado a quién expulsar.",
      "Si descubren al Infiltrado, todavía tiene una Última Bala para adivinar el futbolista del plantel. Si acierta, gana con ese intento. Si falla, cobra el plantel y hay un bono por atraparlo temprano.",
      "En El Topo, se juega con una palabra. El Topo conoce la categoría y recibe una misión extra. Den pistas respetando el límite y las palabras prohibidas, discutan y voten. Si lo detectan, puede ganar adivinando la palabra."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      startGame(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.round + 1, total: 3, label: "Ronda" };
      if (s.phase === "show") {
        const seat = s.cursor;
        const mine = seat === s.infil ? s.fake : s.real;
        return {
          title: s.players[seat], tag: "Tu futbolista", private: seat,
          body: `${Kit.callout("Tu futbolista", mine[0])}<details><summary>Ficha rápida</summary><p class="helper">${Kit.esc(mine[1])}</p></details>${Kit.helper("Memorizalo y no lo digas en voz alta.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "clues") {
        return {
          title: "Pistas", tag: "Ronda " + (s.round + 1), progress,
          body: `${Kit.callout("Consigna", s.clues?.[s.round] || PROMPTS[s.round])}${Kit.helper("Cada persona da una pista, empezando por " + s.players[(s.round) % n] + " y siguiendo en orden. Después se vota.")}${Kit.timer(60, "Pistas")}<div>${Kit.btn("A votar", "vote")}</div>`
        };
      }
      if (s.phase === "vote") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu voto de expulsión", progress, private: seat,
          body: Kit.form("ballot", Kit.choices("t", "¿A quién expulsás?", Kit.others(n, seat).map(i => ({ value: i, label: s.players[i] }))), "Confirmar voto")
        };
      }
      if (s.phase === "tie") {
        return {
          title: "Sin mayoría clara", tag: "Ronda " + (s.round + 1), progress,
          body: `${Kit.helper("Hubo empate en los votos: nadie fue expulsado.")}<div>${Kit.btn(s.round + 1 >= 3 ? "Ver resultado" : "Siguiente ronda", "tie-next")}</div>`
        };
      }
      if (s.phase === "caught") {
        return {
          title: s.players[s.infil] + " era el Infiltrado", tag: "Última Bala", progress, private: s.infil,
          body: `${Kit.callout("Atraparon al Infiltrado", "Tenés una oportunidad: escribí el nombre del futbolista que tenía el resto.")}${Kit.timer(15, "Pensar")}
            ${Kit.form("guess", Kit.field("name", "Futbolista real", "required"), "Disparar")}`
        };
      }
      return { title: "", tag: "", body: "" };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "show") {
        s.cursor++;
        if (s.cursor >= n) s.phase = "clues";
      } else if (name === "vote" && s.phase === "clues") { s.phase = "vote"; s.cursor = 0; s.votes = []; }
      else if (name === "ballot" && s.phase === "vote") {
        const t = Number(value.t);
        if (!(t >= 0 && t < n) || t === s.cursor) return "Elegí a otra persona.";
        s.votes.push({ seat: s.cursor, target: t });
        s.cursor++;
        if (s.cursor >= n) {
          const { leader } = tally(s);
          if (leader < 0) s.phase = "tie";
          else if (leader === s.infil) { s.caughtRound = s.round; s.phase = "caught"; }
          else if (s.round + 1 >= 3) end(s, "survive");
          else { s.round++; s.phase = "clues"; }
        }
      } else if (name === "tie-next" && s.phase === "tie") {
        if (s.round + 1 >= 3) end(s, "survive");
        else { s.round++; s.phase = "clues"; }
      } else if (name === "guess" && s.phase === "caught") {
        const text = Kit.norm(value.name ?? "");
        if (!text) return "Escribí un nombre.";
        const full = Kit.norm(s.real[0]);
        const parts = full.split(/\s+/).filter(p => p.length > 3);
        const ok = text === full || (text.length >= 4 && parts.some(p => p === text));
        end(s, ok ? "steal" : "caught");
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      const infil = s.players[s.infil];
      const text = s.endKind === "survive" ? infil + " sobrevivió como Infiltrado." : s.endKind === "steal" ? infil + " adivinó con la Última Bala y robó la partida." : "El Plantel atrapó a " + infil + " y evitó el robo.";
      return `${Kit.helper(text)}${Kit.callout("Futbolista del Plantel", s.real[0])}${Kit.callout("Futbolista del Infiltrado", s.fake[0])}`;
    },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "show") return ["ack", ""];
      if (s.phase === "clues") return ["vote", ""];
      if (s.phase === "vote") return ["ballot", { t: String(Kit.pick(Kit.others(n, s.cursor), r)) }];
      if (s.phase === "tie") return ["tie-next", ""];
      return ["guess", { name: r() < 0.5 ? s.real[0] : "cualquier" }];
    }
  });
})();

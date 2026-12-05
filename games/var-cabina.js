"use strict";

/* VAR en la Cabina: debates futboleros con un árbitro de criterios secretos y juicio de la tribuna. */
(() => {
  const TOPICS = [
    ["¿Es mejor ganar jugando mal o perder jugando bien?", "Hay que ganar como sea", "Hay que jugar bien aunque se pierda"],
    ["¿Un equipo chico puede ser mejor que uno grande en una final?", "Sí, la final se gana con el corazón", "No, la jerarquía se impone"],
    ["¿El penal más injusto es el que se cobra por una mano involuntaria?", "Mano involuntaria no es penal", "La mano es mano, siempre"],
    ["¿Los técnicos influyen más que los jugadores?", "El técnico es el que gana partidos", "Los jugadores ganan partidos"],
    ["¿El clásico se juega o se gana?", "Se juega: lo importante es el fútbol", "Se gana: el resultado es lo único"],
    ["¿Conviene jugar con tres delanteros o llenar el mediocampo?", "Tres delanteros siempre", "Mediocampo lleno siempre"],
    ["¿El árbitro debería hablar con los capitanes en público?", "Sí, así es más transparente", "No, mejor que sea reservado"],
    ["¿Es válido hacer tiempo cuando ganás 1 a 0?", "Es parte del juego", "Es antideportivo"],
    ["¿Se juega mejor con hinchada local o sin público?", "Con hinchada se juega mejor", "Sin público se juega más tranquilo"],
    ["¿Un arquero puede ser el mejor jugador de un equipo?", "Sí, el arquero es clave", "No, el que define es el delantero"],
    ["¿Debe haber siempre un suplente que entre por pura táctica?", "Los cambios deben ser tácticos", "Los cambios deben ser por rendimiento"],
    ["¿Es más importante la defensa o el ataque?", "La defensa gana campeonatos", "El ataque gana partidos"],
    ["¿Un gol en offside por un centímetro debería valer?", "Si es mínimo, vale", "La regla es la regla"],
    ["¿Los clásicos deberían jugarse con público visitante?", "Sí, el folclore es de todos", "No, la seguridad primero"],
    ["¿Un arquero es más importante que un goleador?", "El arquero gana campeonatos", "El goleador define partidos"],
    ["¿Conviene cambiar de entrenador a mitad de torneo?", "Sí, hay que sacudir al plantel", "No, hay que sostener el proceso"],
    ["¿Un jugador debe quedarse en su club toda la vida?", "Sí, la lealtad se valora", "No, la carrera es corta"],
    ["¿El empate es mejor que perder jugando a ganar?", "Sí, un punto suma", "No, hay que ir por los tres"],
    ["¿Los penales son la manera justa de definir un campeón?", "Sí, es parte del juego", "No, hay que jugar más tiempo"],
    ["¿Vale más una Copa América o un título de liga?", "La Copa, por la camiseta", "La liga, por la regularidad"],
    ["¿Se debería usar el VAR en todos los partidos de todas las categorías?", "Sí, la justicia es pareja", "No, es un lujo de pocos"],
    ["¿Es peor un gol en contra o un penal errado?", "El gol en contra duele más", "El penal errado es imperdonable"],
    ["¿La marca personal anula a un crack?", "Sí, si se hace bien", "No, un crack siempre aparece"],
    ["¿Un técnico defensivo es un técnico menor?", "Sí, el fútbol es ataque", "No, el resultado manda"],
    ["¿Los jugadores deben cantar el himno antes de cada partido?", "Sí, es parte del ritual", "No, es un gesto vacío"],
    ["¿Un hincha puede cambiar de club?", "Nunca, es de por vida", "Sí, el club cambia también"],
    ["¿Los hinchas deberían opinar sobre los fichajes?", "Sí, el club es de ellos", "No, eso es cosa de profesionales"],
    ["¿El fútbol femenino merece el mismo calendario que el masculino?", "Sí, sin diferencias", "Primero hay que crecer en estructura"]
  ];
  const CRITERIA = ["Premia a quien da ejemplos concretos de partidos.", "Penaliza las excusas arbitrales.", "Premia a quien admite un punto del rival.", "Penaliza a quien interrumpe.",
    "Premia el humor sin ofender.", "Premia el argumento táctico sobre el emocional.", "Penaliza los datos exagerados.", "Premia a quien mira a la tribuna.",
    "Premia la calma por sobre los gritos.", "Penaliza repetir la misma idea.", "Premia la respuesta más breve.", "Penaliza las generalizaciones.", "Premia a quien cita un partido concreto.", "Penaliza a quien levanta la voz.", "Premia el uso de una anécdota personal.", "Penaliza las frases hechas.", "Premia a quien cede la palabra.", "Penaliza hablar de otro deporte."];
  const rounds = n => Math.min(n, 5);
  const panelistCount = n => (n >= 7 ? 3 : 2);

  function startRound(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    const varSeat = s.round % n;
    s.varSeat = varSeat;
    s.panel = Array.from({ length: panelistCount(n) }, (_, i) => (varSeat + 1 + i) % n);
    s.topic = Kit.take(s, "debates", TOPICS);
    s.criteria = Kit.drawIndexes(s, "criterios", CRITERIA, 3);
    s.cards = s.panel.map(() => 0);
    s.phase = "criteria";
    s.verdict = null;
  }

  Kit.register({
    id: "var-cabina", title: "VAR en la Cabina", category: "Fútbol", color: "#b7e3a5", glyph: "🟨",
    min: 4, max: 12, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Debate futbolero con posturas impuestas, un VAR de criterios secretos y una tribuna que lo juzga.",
    rules: [
      "En cada ronda hay panelistas, un VAR y una Tribuna. Lean el debate. Si sos panelista, defendé el lado que te asignaron durante 45 segundos y usá el cruce para responder.",
      "El VAR mira en privado sus criterios y puede mostrar tarjetas mientras escucha. Al cierre elige quién ganó y marca qué criterios cumplió.",
      "El panelista ganador suma cien puntos y veinticinco por cada criterio conseguido. La Tribuna vota si el fallo fue justo o si perjudicó a alguien.",
      "La votación puede premiar o penalizar al VAR. Si la mesa considera que hubo un robo, también cobra el panelista perjudicado."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.round + 1, total: rounds(n), label: "Debate" };
      const side = i => s.topic[1 + (i % 2)];
      const panelRows = s.panel.map((seat, i) => `<li><span><strong>${Kit.esc(s.players[seat])}</strong><small>${Kit.esc(side(i))}</small></span><span class="points">${s.cards[i] ? "🟨".repeat(s.cards[i]) : ""}</span></li>`).join("");
      if (s.phase === "criteria") {
        return {
          title: s.players[s.varSeat], tag: "Sos el VAR", progress, private: s.varSeat,
          body: `<ul class="panel-lines">${s.criteria.map(i => `<li>${Kit.esc(CRITERIA[i])}</li>`).join("")}</ul>${Kit.helper("No los reveles. Mostrá tarjetas durante el debate para guiar a los panelistas.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "debate") {
        return {
          title: s.topic[0], tag: "VAR: " + s.players[s.varSeat], progress,
          body: `<ul class="result-list">${panelRows}</ul>${Kit.timer(45, "Alegato 1")}${Kit.timer(45, "Alegato 2")}${s.panel.length > 2 ? Kit.timer(45, "Alegato 3") : ""}${Kit.timer(30, "Cruce")}
            <div class="dialog-actions">${s.panel.map((seat, i) => Kit.btn("Amarilla a " + s.players[seat], "card", i, "outline")).join("")}</div><div>${Kit.btn("Pasar al fallo del VAR", "ruling")}</div>`
        };
      }
      if (s.phase === "ruling") {
        return {
          title: s.players[s.varSeat], tag: "Tu fallo", progress, private: s.varSeat,
          body: Kit.form("rule", `${Kit.choices("winner", "Ganó el debate", s.panel.map((seat, i) => ({ value: i, label: s.players[seat] })))}
            ${Kit.checks("met", "Criterios que cumplió el ganador", s.criteria.map(i => ({ value: i, label: CRITERIA[i] })))}`, "Emitir fallo")
        };
      }
      if (s.phase === "verdict") {
        const v = s.verdict;
        return {
          title: "Ganó " + s.players[s.panel[v.winner]], tag: "Fallo del VAR", progress,
          body: `${Kit.callout("Criterios del VAR", s.criteria.map(i => (v.met.includes(i) ? "✔ " : "✘ ") + CRITERIA[i]).join(" · "))}${Kit.helper("¿La Tribuna lo ve justo? Votan a mano alzada.")}
            <div class="dialog-actions">${Kit.btn("Fallo justo", "fair")}${Kit.btn("Robo del Siglo", "robbery", "", "outline")}</div>`
        };
      }
      if (s.phase === "victim") {
        const v = s.verdict;
        return {
          title: "Robo del Siglo", tag: "¿Quién fue el perjudicado?", progress,
          body: Kit.form("victim", Kit.choices("who", "Perjudicado", s.panel.map((seat, i) => ({ value: i, label: s.players[seat] })).filter(o => Number(o.value) !== v.winner)), "Confirmar")
        };
      }
      const r = s.result;
      return {
        title: "Resultado del debate", tag: r.justo ? "El VAR fue justo" : "Robo del Siglo", progress,
        body: `${Kit.scoreList(s.players, r.deltas, v => (v > 0 ? "+" : "") + v)}<div>${Kit.btn(s.round + 1 === rounds(n) ? "Ver resultado final" : "Siguiente debate", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "criteria") s.phase = "debate";
      else if (name === "card" && s.phase === "debate") {
        const i = Number(value);
        if (!(i >= 0 && i < s.panel.length)) return "Elegí un panelista.";
        s.cards[i]++;
      } else if (name === "ruling" && s.phase === "debate") s.phase = "ruling";
      else if (name === "rule" && s.phase === "ruling") {
        const winner = Number(value.winner);
        const met = [].concat(value.met ?? []).map(Number).filter(i => s.criteria.includes(i));
        if (!(winner >= 0 && winner < s.panel.length)) return "Elegí un ganador.";
        s.verdict = { winner, met };
        s.phase = "verdict";
      } else if ((name === "fair" || name === "robbery") && s.phase === "verdict") {
        if (name === "robbery") { s.phase = "victim"; return ""; }
        finish(s, true, -1);
      } else if (name === "victim" && s.phase === "victim") {
        const who = Number(value.who);
        if (!(who >= 0 && who < s.panel.length) || who === s.verdict.winner) return "Elegí al perjudicado.";
        finish(s, false, who);
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === rounds(n)) s.done = true;
        else { s.round++; startRound(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien mejor entendió los criterios del VAR de cada ronda."); },

    auto(s, r) {
      if (s.phase === "criteria") return ["ack", ""];
      if (s.phase === "debate") return r() < 0.4 ? ["card", String(Kit.int(r, s.panel.length))] : ["ruling", ""];
      if (s.phase === "ruling") return ["rule", { winner: String(Kit.int(r, s.panel.length)), met: s.criteria.filter(() => r() < 0.5).map(String) }];
      if (s.phase === "verdict") return [r() < 0.7 ? "fair" : "robbery", ""];
      if (s.phase === "victim") return ["victim", { who: String([0, 1, 2].filter(i => i < s.panel.length && i !== s.verdict.winner)[0]) }];
      return ["next", ""];
    }
  });

  function finish(s, justo, victim) {
    const deltas = s.players.map(() => 0);
    const v = s.verdict;
    deltas[s.panel[v.winner]] += 100 + 25 * v.met.length;
    if (justo) deltas[s.varSeat] += 110;
    else { deltas[s.varSeat] -= 40; deltas[s.panel[victim]] += 50; }
    deltas.forEach((d, i) => { s.scores[i] += d; });
    s.result = { justo, deltas };
    s.phase = "result";
  }
})();

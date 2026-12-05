"use strict";

(() => {
  const { flow, register, callout, helper, list, pickField, seats, labels, rng, shuffle, timer, textField } = Kit;
  const { mode, finishRound, nextButton, counts, top } = Kit.social;
  const measurements = [
    [["Descanso típico de un partido",15],["Hora y media",90],["Dos horas",120],["Medio día",720],["Un cuarto de hora más cinco minutos",20],["Un día",1440],["Media hora",30],["Tres horas y cuarto",195]],
    [["Dos metros y medio",250],["Medio metro",50],["Un cuarto de metro",25],["Tres decímetros",30],["Metro ochenta",180],["Dos kilómetros",200000],["Cincuenta milímetros",5],["Un metro",100]],
    [["Medio litro",500],["Un cuarto de litro",250],["Dos litros y medio",2500],["Tres cuartos de litro",750],["Un litro y medio",1500],["Un decilitro",100],["Diez litros",10000],["Doce centilitros",120]]
  ];
  const timeCards = Array.from({ length: 160 }, (_, i) => {
    const steps = 3 + i % 9, minutes = 11 + Math.floor(i / 9);
    return [steps + " tandas de " + minutes + " minutos con descansos de 4 minutos entre tandas", steps * minutes + (steps - 1) * 4];
  });
  const distanceCards = Array.from({ length: 160 }, (_, i) => {
    const steps = 3 + i % 11, meters = 2 + Math.floor(i / 11);
    return [steps + " tramos de " + meters + " m y 35 cm cada uno", steps * (meters * 100 + 35)];
  });
  const volumeCards = Array.from({ length: 160 }, (_, i) => {
    const steps = 3 + i % 11, volume = 12 + Math.floor(i / 11);
    return [steps + " vasos de " + volume + " cl, más 75 ml", steps * volume * 10 + 75];
  });
  const simultaneous = [], roundTrips = [], sharing = [];
  for (let group = 3; group <= 12; group++) for (let amount = 5; amount <= 18; amount++) {
    simultaneous.push(["Dos turnos seguidos de " + group + " h y " + amount + " min cada uno. El segundo arranca " + (amount + 17) + " min antes de que termine el primero",
      120 * group + amount - 17]);
    roundTrips.push(["Ida de " + amount + " m y " + group + " cm. La vuelta mide la mitad de la ida más 20 cm",
      150 * amount + 1.5 * group + 20]);
    sharing.push(["Una jarra de " + amount + " dl, menos " + group + " vasos de 8 cl, más 125 ml",
      100 * amount - 80 * group + 125]);
  }
  const scalePools = [[...timeCards, ...simultaneous], [...distanceCards, ...roundTrips], [...volumeCards, ...sharing]].map((cards, i) =>
    cards.filter(([, value]) => value > 0)).map((cards, i) =>
    [...new Map([...measurements[i], ...cards].map(pair => [pair[1], pair])).values()]);
  function beginScale(s) {
    s.owner = s.round % s.players.length; s.turn = s.owner; s.bank = (s.owner + 1) % s.players.length;
    s.reference = 0; s.card = 1; s.run = 0; s.passed = false; s.lied = false; s.hint = null; s.message = "";
    s.unit = Kit.drawIndexes(s, "unidades", scalePools, 1, undefined, (_, i) => i)[0] ?? s.round % 3;
    s.deck = s.opts.mode ? shuffle(Array.from({ length: 24 }, (_, i) => [String(i + 1), i + 1]), rng(s)) :
      Kit.draw(s, "escalada-" + s.unit, scalePools[s.unit], 8);
    s.pots = Kit.take(s, "curvas-del-pozo", [[0, 1, 3, 6], [0, 1, 2, 8], [0, 1, 4, 9], [0, 2, 3, 8], [0, 2, 5, 10], [0, 1, 5, 7]]);
    s.phase = s.opts.mode ? "bank" : "guess";
  }
  register(flow({
    id: "mayor-menor-escalada", title: "Mayor o Menor con Escalada", category: "Estrategia", glyph: "📈", color: "#c1ddf5",
    options: mode("Formato", "Escalada", "La banca miente"),
    summary: "Cobrá el pozo, seguí arriesgando o pasáselo a un rival.",
    rules: [
      "Mirá la carta de referencia y pronosticá si la que sigue será mayor o menor. La mano anuncia cuánto paga cada escalón de aciertos.",
      "Después de acertar podés cobrar el pozo, intentar otro escalón o ceder el intento. Si seguís y fallás, perdés ese pozo.",
      "Si se lo pasás a un rival y acierta, se lleva el pozo. Si falla, te lo llevás vos con un punto extra.",
      "En La banca miente hay una pista de una persona que hace de banca. La banca puede mentir una vez por mano y cada persona tiene una auditoría: auditar una mentira suma uno, auditar una pista verdadera resta uno."
    ],
    start(s) { s.round = 0; s.audits = seats(s).map(() => true); beginScale(s); },
    screen(s) {
      const card = s.deck[s.card], reference = s.deck[s.reference], house = s.opts.mode === 1;
      const pots = s.pots || [0, 1, 3, 6];
      const actual = card[1] > reference[1] ? 0 : 1, pot = pots[s.run];
      const values = ["minutos", "cm", "ml"][s.unit ?? s.round % 3];
      const detail = house ? "" : " · " + reference[1] + " " + values;
      const prompt = callout("Referencia", reference[0] + detail);
      const begin = () => { s.hint = null; s.phase = house ? "bank" : "guess"; };
      if (s.phase === "bank") {
        const bank = s.bank === s.turn ? (s.turn + 1) % s.players.length : s.bank;
        return {
          private: bank, tag: "La banca", body: prompt + callout("Siguiente carta", card[0]),
          buttons: ["Dar pista cierta", ...(!s.lied ? ["Dar pista falsa"] : [])],
          choose(i) { s.bank = bank; s.hint = i ? 1 - actual : actual; if (i) s.lied = true; s.phase = "guess"; }
        };
      }
      if (s.phase === "guess") return {
        title: "Decide " + s.players[s.turn], body: prompt + (house ? helper("La banca dice «" + (s.hint ? "menor" : "mayor") + "».") : callout("Carta nueva", card[0])) + helper("Pozo · " + pot + " pts. Escalones · " + pots.slice(1).join(" → ") + "."),
        buttons: ["Mayor", "Menor", ...(house && s.audits[s.turn] && s.card < s.deck.length - 1 ? ["Auditar la pista"] : [])],
        choose(i) {
          if (i === 2) {
            s.audits[s.turn] = false; s.scores[s.turn] += s.hint === actual ? -1 : 1;
            s.message = s.hint === actual ? "La pista era cierta. Perdés un punto." : "Era mentira. Sumás un punto.";
            s.card++; s.phase = "audit"; return;
          }
          s.message = card[0] + (house ? "" : " · " + card[1] + " " + values) + (i === actual ? " · acertó." : " · falló.");
          if (house && i !== actual && s.hint !== actual) s.scores[s.bank]++;
          if (s.passed) {
            if (i === actual) s.scores[s.turn] += pot; else s.scores[s.owner] += pot + 1;
            s.phase = "result"; return;
          }
          if (i !== actual) { s.phase = "result"; return; }
          s.run++;
          if (s.run === 3 || s.card === s.deck.length - 1) { s.scores[s.owner] += pots[s.run]; s.phase = "result"; return; }
          s.reference = s.card++; s.phase = "decide";
        }
      };
      if (s.phase === "audit") return { title: "Pista auditada", body: helper(s.message), buttons: ["Siguiente carta"], choose: begin };
      if (s.phase === "decide") return {
        title: "Pozo de " + pot, body: helper(s.message),
        fields: seats(s).length > 2 ? [pickField("rival", "Pasárselo a…", labels(s.players, seats(s).filter(i => i !== s.owner)), true)] : undefined,
        submit: "Pasar el pozo", accept({ rival }) { s.turn = rival; s.passed = true; begin(); },
        buttons: ["Cobrar", "Seguir", ...(seats(s).length === 2 ? ["Pasarle al rival"] : [])], choose(i) {
          if (!i) { s.scores[s.owner] += pot; s.phase = "result"; return; }
          if (i === 2) { s.turn = 1 - s.owner; s.passed = true; }
          begin();
        }
      };
      return nextButton(s, helper(s.message), () => finishRound(s, s.players.length, beginScale));
    }
  }));

  const ranks = ["As", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const symbols = ["Sol", "Luna", "Trébol", "Rayo"];
  const suit = ["♣", "♥", "♠", "♦"];
  const cardLabel = id => ranks[id % 13] + " " + suit[Math.floor(id / 13)];
  function beginDoubt(s) {
    const all = seats(s), random = rng(s), cards = shuffle(Array.from({ length: 52 }, (_, i) => i), random);
    s.symbols = shuffle(all.map(i => Math.floor(i / 2)), random);
    s.hands = all.map((_, i) => cards.slice(i * 4, (i + 1) * 4));
    s.actor = s.round % all.length; s.phase = "lay"; s.pile = []; s.rank = cards.at(-1) % 13;
    [s.rankShift, s.shiftEvery] = Kit.scenario(s, "valor-movil", [[1, 2, 3, 12], [2, 3, 4]]);
    s.actions = 0; s.votes = []; s.cursor = 0; s.winner = -1;
  }
  register(flow({
    id: "desconfio-yunta", title: "Desconfío en Yunta", category: "Engaño", glyph: "🃏", color: "#e6bee5",
    summary: "Faroleá con tu mano y tratá de descubrir quién comparte tu símbolo.",
    rules: [
      "Mirá tus cartas y tu símbolo en privado. Si alguien comparte tu símbolo, es tu pareja secreta. No ves de entrada quién la tiene.",
      "En tu turno bajá entre una y tres cartas boca abajo. La app cambia el valor vigente cada cierta cantidad de jugadas. Las cartas que bajás pueden coincidir con ese valor o ser un farol.",
      "Antes del próximo turno, alguien puede desafiarte. Si mentiste, levantás la pila. Si dijiste la verdad, la levanta quien desafió.",
      "Para ganar hay que quedarse sin cartas y superar el último desafío. Al cierre se comprueban las parejas y se premia también reconocer a la propia."
    ],
    start(s) { s.round = 0; beginDoubt(s); },
    screen(s) {
      const all = seats(s), name = s.players[s.actor];
      const partner = seat => all.find(i => i !== seat && s.symbols[i] === s.symbols[seat]);
      const end = winner => { s.winner = winner; s.cursor = 0; s.phase = "partner"; };
      const advance = () => {
        if (s.hands[s.actor].length === 0) { end(s.actor); return; }
        if (s.actions >= 52) { end(-1); return; }
        if (s.shiftEvery && s.actions % s.shiftEvery === 0) s.rank = (s.rank + s.rankShift) % 13;
        s.actor = (s.actor + 1) % all.length; s.phase = "lay";
      };
      if (s.phase === "lay") {
        const hand = s.hands[s.actor].map(id => ({ value: id, label: cardLabel(id) }));
        return {
          private: s.actor, tag: "Cartas privadas",
          body: callout("Tu símbolo", symbols[s.symbols[s.actor]]) + helper("Valor declarado · " + ranks[s.rank] + "."),
          fields: [pickField("first", "Primera carta", hand, true),
            pickField("second", "Segunda carta", [{ value: -1, label: "Ninguna" }, ...hand], true),
            pickField("third", "Tercera carta", [{ value: -1, label: "Ninguna" }, ...hand], true)],
          accept({ first, second, third }) {
            const move = [first, second, third].filter(id => id >= 0);
            if (new Set(move).size !== move.length) return "La misma carta no se puede bajar dos veces.";
            s.move = move;
            s.hands[s.actor] = s.hands[s.actor].filter(id => !s.move.includes(id));
            s.pile.push(...s.move); s.phase = "verify"; s.actions++;
          }, bot: () => ["form", { first: hand[0].value, second: -1, third: -1 }]
        };
      }
      if (s.phase === "verify") {
        const challengers = all.filter(i => i !== s.actor);
        return {
          title: name + " declara " + s.move.length + " de valor " + ranks[s.rank],
          body: helper("La pila tiene " + s.pile.length + (s.pile.length === 1 ? " carta" : " cartas") + ". Si más de uno quiere desafiar, habla el primero."),
          fields: [pickField("seat", "¿Quién desconfía?", labels(s.players, challengers), true)], submit: "Desconfiar",
          accept({ seat }) {
            const honest = s.move.every(id => id % 13 === s.rank);
            const loser = honest ? seat : s.actor;
            s.hands[loser].push(...s.pile); s.pile = [];
            s.message = (honest ? "Dijo la verdad. " : "Había mentira. ") + s.players[loser] + " recoge la pila.";
            s.phase = "reveal";
          },
          buttons: ["Siguiente jugada"], choose: advance
        };
      }
      if (s.phase === "reveal") return { title: "Se vio la última jugada", body: list(s.move.map(cardLabel)) + helper(s.message), buttons: ["Seguir"], choose: advance };
      if (s.phase === "partner") {
        const options = [{ value: -1, label: "Mi símbolo era individual" }, ...labels(s.players, all.filter(i => i !== s.cursor))];
        return {
          private: s.cursor, body: callout("Tu símbolo", symbols[s.symbols[s.cursor]]),
          fields: [pickField("ally", "¿Quién era tu aliado?", options, true)], accept({ ally }) {
            if (ally === (partner(s.cursor) ?? -1)) s.scores[s.cursor]++;
            if (++s.cursor < all.length) return;
            if (s.winner >= 0) {
              const friend = partner(s.winner);
              s.scores[s.winner] += friend === undefined ? 6 : 3;
              if (friend !== undefined) s.scores[friend] += 3;
            }
            s.phase = "result";
          }
        };
      }
      return nextButton(s, helper(s.winner >= 0 ? s.players[s.winner] + " se quedó sin cartas." : "Se alcanzó el límite de jugadas.") +
        list(all.map(i => s.players[i] + " · " + symbols[s.symbols[i]])), () => finishRound(s, 2, beginDoubt));
    }
  }));

  function beginVillage(s) {
    const n = s.players.length;
    s.hidden = shuffle(seats(s), rng(s)).slice(0, n >= 7 ? 2 : 1);
    s.signalSize = Kit.take(s, "amplitud-de-senales", [2, 3]);
    s.alive = seats(s); s.ghosts = []; s.cursor = 0; s.phase = "role"; s.day = 1;
    s.nightVotes = []; s.last = []; s.village = null;
  }
  register(flow({
    id: "pueblo-fantasmas", parallel: s => s.phase === "role", title: "Pueblo con Fantasmas", category: "Engaño", glyph: "👻", min: 5, color: "#d4ccfc",
    summary: "El pueblo intenta encontrar al bando oculto con una pista de quienes salieron.",
    rules: [
      "Cada persona mira su rol en privado. De noche el bando oculto elige a alguien para dejar afuera. De día, quienes siguen en juego debaten y votan a quién sacar.",
      "Quienes salen pasan a ser fantasmas. Miran los roles y proponen una pareja para orientar al pueblo. La pareja más votada puede aparecer como pista si incluye a alguien del bando oculto.",
      "Una pista de fantasmas habla de la pareja. El pueblo todavía tiene que discutir cuál de sus integrantes puede ser del bando oculto.",
      "El pueblo gana si saca a todo el bando oculto. El bando oculto gana si llega a tener la misma cantidad de personas activas que el pueblo."
    ],
    start(s) { beginVillage(s); },
    screen(s) {
      const hiddenName = s.hidden.map(i => s.players[i]).join(", ");
      const player = s.cursor;
      const check = () => {
        const remaining = s.hidden.filter(i => s.alive.includes(i)).length;
        if (!remaining || remaining * 2 >= s.alive.length) {
          s.village = !remaining; s.phase = "result";
          s.scores = seats(s).map(i => Number(s.hidden.includes(i) !== s.village) * 3);
          return true;
        }
        return false;
      };
      const remove = seat => {
        s.alive = s.alive.filter(i => i !== seat); s.ghosts.push(seat);
        s.last.push(s.players[seat] + " ahora es fantasma.");
      };
      if (s.phase === "role") return {
        private: player, tag: "Identidad", body: s.hidden.includes(player) ? callout("Bando oculto", "El bando es " + hiddenName + ".") : callout("Pueblo", "Encontrá al bando oculto."),
        buttons: ["Guardé mi rol"], choose() { if (++s.cursor === s.players.length) { s.cursor = 0; s.phase = "night"; } }
      };
      if (s.phase === "night") {
        const eligible = s.alive.filter(i => !s.hidden.includes(i)), night = s.hidden.filter(i => s.alive.includes(i));
        // Every active seat gets a pass screen, so the order cannot expose who voted.
        const seat = s.alive[s.cursor];
        const voter = night.includes(seat);
        const advance = vote => {
          if (voter) s.nightVotes.push(vote);
          if (++s.cursor < s.alive.length) return;
          const selected = top(counts(s.nightVotes, s.players.length));
          remove(selected.length === 1 ? selected[0] : s.nightVotes[0]);
          if (!check()) { s.cursor = 0; s.ghostVotes = []; s.phase = "signal"; }
        };
        return {
          private: seat, tag: "Noche",
          body: voter ? callout("Bando oculto", "Elegí quién sale hoy.") : helper("Tu personaje pasa la noche."),
          fields: voter ? [pickField("out", "¿Quién sale?", labels(s.players, eligible), true)] : undefined,
          accept({ out }) { advance(out); }, buttons: voter ? undefined : ["Pasar el celu"], choose: advance
        };
      }
      if (s.phase === "signal") {
        const pairs = s.alive.flatMap((seat, i) => s.alive.slice(i + 1).flatMap((other, j) => s.signalSize === 3 && s.alive.length >= 4 ?
          s.alive.slice(i + j + 2).map(last => [seat, other, last]) : [[seat, other]]));
        return {
          private: s.ghosts[s.cursor], tag: "Fantasmas", body: callout("Lista de roles", "Bando oculto · " + hiddenName + ". El resto es pueblo."),
          fields: [pickField("pair", "Elegí un grupo activo para la señal", pairs.map(pair => pair.map(i => s.players[i]).join(" o ")), true)],
          accept({ pair }) {
            s.ghostVotes.push(pair);
            if (++s.cursor < s.ghosts.length) return;
            const winners = top(counts(s.ghostVotes, pairs.length));
            const hint = winners.length === 1 ? pairs[winners[0]] : [];
            s.hint = hint.some(i => s.hidden.includes(i)) ? hint.map(i => s.players[i]).join(" o ") : "Sin señal";
            s.phase = "debate";
          }
        };
      }
      if (s.phase === "debate") return {
        title: "Día " + s.day, body: list(s.last) + callout("Señal", s.hint) + timer(60), buttons: ["Votar salida"],
        choose() { s.cursor = 0; s.dayVotes = []; s.phase = "vote"; }
      };
      if (s.phase === "vote") return {
        private: s.alive[s.cursor], tag: "Votación del pueblo", body: callout("Señal", s.hint),
        fields: [pickField("suspect", "¿Quién sale?", labels(s.players, s.alive.filter(i => i !== s.alive[s.cursor])), true)],
        accept({ suspect }) {
          s.dayVotes.push(suspect);
          if (++s.cursor < s.alive.length) return;
          const leaders = top(counts(s.dayVotes, s.players.length));
          if (leaders.length === 1) remove(leaders[0]); else s.last.push("Empate en la votación. No salió nadie.");
          if (!check()) { s.day++; s.cursor = 0; s.nightVotes = []; s.phase = "night"; }
        }
      };
      return { title: "Ganó " + (s.village ? "el pueblo" : "el bando oculto"), body: callout("Bando oculto", hiddenName) + list(s.last), buttons: ["Cerrar partida"], choose: () => { s.done = true; } };
    },
    final: s => callout("Bando ganador", s.village ? "Pueblo" : "Bando oculto")
  }));

  const laws = [
    "Al pasar el celu hay que nombrar un color.", "Al pedir turno, levantá dos dedos.",
    "Al decir «dale», toca la mesa una vez.", "Cuando alguien diga «gracias», respondé con el nombre de una fruta.",
    "Si te reís durante una consigna, nombrá un barrio.", "Para entregar el celu usá las dos manos.",
    "Antes de empezar un turno, saludá como si llegaras a un programa de radio.", "Para pedir que repitan una consigna, decí «repetición de la jugada».",
    "Si pedís votar, resumí la discusión en una sola frase.", "Antes de dar un ejemplo, nombrá el lugar donde ocurre.",
    "Para discrepar, retomá primero una palabra de la frase anterior.", "Al terminar de narrar, nombrá qué persona recibe el turno.",
    "Antes de pedir una pista, decí si preferís una sobre el lugar o sobre la persona.", "Si corregís un número, repetí también la unidad de medida.",
    "Si alguien dice «yo también», preguntale con qué parte coincide.", "Si pedís dos opciones, explicá en qué se diferencian.",
    "Antes de hablar, tocá la mesa dos veces.",
    "Para nombrar a alguien, usá su segundo nombre inventado.",
    "Si te toca el celu, decí una palabra en otro idioma.",
    "Al terminar tu turno, señalá a quien sigue sin hablar.",
    "Para aplaudir, hacelo solo con tres dedos.",
    "Si alguien suspira, el de al lado dice «salud».",
    "Cuando se nombre un color, todos miran al techo.",
    "Antes de responder una pregunta, repetí la última palabra.",
    "Para pedir agua, hacé una reverencia.",
    "Si alguien dice «obvio», debe dar un ejemplo.",
    "Al reírte, tapate la boca con la mano izquierda.",
    "Para votar, levantá el pie en lugar de la mano.",
    "Antes de pasar el celu, decí «listo».",
    "Si alguien cruza los brazos, le toca contar un dato."
  ];
  const shortGames = ["Cuenten en ronda y aplaudan en los múltiplos de cuatro.", "Digan un nombre por turno. Un aplauso salta un turno.", "Alternen un animal y un medio de transporte sin repetir."];
  const microGame = s => {
    const [multiple, gesture, extra, start] = Kit.scenario(s, "microrondas-v2",
      [[3, 4, 5, 6, 7, 8], ["aplaudir", "chasquear los dedos", "levantar las dos manos"], [
        "Cambien de sentido en cada múltiplo.", "Quien sigue tiene que repetir el último número antes de sumar.", "Nadie puede corregir a la persona de su derecha."
      ], [1, 7, 11, 19, 23]]);
    return "Arranquen en " + start + " y cuenten de uno en uno. En los múltiplos de " + multiple + " hay que " + gesture + " en vez de decir el número. " + extra;
  };
  register(flow({
    id: "mazo-leyes", title: "Mazo de Leyes", category: "Estrategia", glyph: "📚", min: 3, color: "#f2c5ae",
    summary: "Inventen reglas que siguen vigentes durante la juntada y juzguen cada incidente entre testigos.",
    rules: [
      "Inventen reglas simples que se puedan cumplir durante la juntada. La app muestra hasta tres leyes vigentes. Cuando entra la cuarta, se retira la más antigua.",
      "Si ves una infracción, registrá qué ley se aplicaba y qué pasó. Quien acusa y la persona acusada quedan afuera de esa votación.",
      "Los testigos votan si hubo infracción. Si la confirman por mayoría, suma un punto quien escribió la ley. Si la rechazan, pierde un punto quien acusó. El empate no mueve el marcador.",
      "El tablero muestra qué reglas siguen vigentes. Úsenlo antes de registrar otra acusación."
    ],
    start(s) { s.active = []; s.log = []; s.step = 0; s.phase = "board"; s.suggestions = Kit.draw(s, "leyes-sugeridas", laws, 6); },
    screen(s) {
      const actor = s.step % s.players.length, board = list(s.active.map(law => law.text + " · " + s.players[law.author]));
      const watchers = s.report ? seats(s).filter(i => i !== s.report.accused && i !== s.report.accuser) : [];
      if (s.phase === "vote") return {
        private: watchers[s.cursor], tag: "Voto de testigos", body: callout("Hecho", s.report.event) + callout("Ley", s.report.law.text),
        fields: [pickField("vote", "¿Hubo infracción?", ["Sí", "No", "No vi"])],
        accept({ vote }) {
          s.votes.push(vote);
          if (++s.cursor < watchers.length) return;
          const [yes, no] = counts(s.votes, 3);
          if (yes > no) s.scores[s.report.law.author]++;
          if (no > yes) s.scores[s.report.accuser]--;
          s.message = yes === no ? "Sin fallo." : yes > no ? "Infracción confirmada." : "La acusación fue rechazada.";
          s.log.push(s.report.event); s.phase = "decision";
        }
      };
      if (s.phase === "decision") return { title: s.message, body: board, buttons: ["Volver a las leyes"], choose: () => { s.phase = "board"; } };
      if (s.phase === "micro") return {
        title: "Microronda", body: callout("Consigna", s.microPrompt || shortGames[s.micro % shortGames.length]) + timer(20),
        buttons: ["Volver a las leyes"], choose: () => { s.micro++; s.phase = "board"; }
      };
      const suggestions = (s.suggestions || laws).filter(text => !s.active.some(law => law.text === text));
      if (s.phase === "accuse") return {
        title: "Registrar acusación", body: board,
        fields: [pickField("accuser", "Quién acusa", labels(s.players), true), pickField("accused", "Quién fue", labels(s.players), true),
          pickField("law", "Ley", s.active.map(law => law.text), true), textField("event", "Describí el hecho (qué pasó y cuándo)", 100)],
        accept({ accuser, accused, law, event }) {
          if (accuser === accused) return "El acusador y la persona acusada tienen que ser distintos.";
          if (s.log.some(text => Kit.norm(text) === Kit.norm(event))) return "Ese hecho ya tuvo una votación.";
          s.report = { accuser, accused, law: s.active[law], event }; s.votes = []; s.cursor = 0; s.phase = "vote";
        },
        buttons: ["Cancelar"], choose: () => { s.phase = "board"; },
        bot: () => ["form", { accuser: 0, accused: 1, law: 0, event: "Hecho " + s.log.length }]
      };
      return {
        title: "Propone una ley " + s.players[actor], body: (s.active.length ? board : helper("Todavía no hay leyes en vigencia.")) + helper("Podés usar una sugerencia o escribir tu ley."),
        fields: [pickField("law", "Sugerencia", suggestions, true), textField("custom", "Ley propia · escribí «-» para usar la sugerencia", 100)],
        submit: "Activar ley",
        accept({ law, custom }) {
          const text = custom === "-" ? suggestions[law] : custom;
          if (s.active.some(active => Kit.norm(active.text) === Kit.norm(text))) return "Esa ley ya está en vigencia.";
          s.active.push({ text, author: actor }); if (s.active.length > 3) s.active.shift(); s.step++;
          if (s.suggestions && custom === "-") {
            const candidates = laws.filter(item => !s.suggestions.includes(item) && !s.active.some(active => active.text === item));
            if (candidates.length) s.suggestions[s.suggestions.indexOf(text)] = Kit.take(s, "leyes-sugeridas", candidates);
          }
        },
        buttons: ["Sacar microronda", ...(s.active.length ? ["Acusar una infracción"] : []), "Cerrar partida"],
        choose(i) {
          if (i === 0) { s.micro ||= 0; s.microPrompt = microGame(s); s.phase = "micro"; }
          else if (i === 1 && s.active.length) s.phase = "accuse";
          else s.done = true;
        }, bot: () => s.step < 5 ? ["form", { law: 0, custom: "-" }] : s.log.length < 1 ? ["pick", "1"] : ["pick", "2"]
      };
    }
  }));

  const powers = ["Doble", "Escudo", "Zurda"];
  const layouts = ["dos filas de tres vasos", "un triángulo con el vértice hacia quienes tiran", "un triángulo con la base hacia quienes tiran"];
  register(flow({
    id: "pong-poderes", title: "Pong con Poderes", category: "Estrategia", glyph: "🥤", min: 4, color: "#c6ecc5",
    device: "Vasos y pelotita · 1 celu",
    summary: "Emboquen para sacar poderes, administren el Escudo y ganen la tanda.",
    rules: [
      "Armen dos equipos y preparen vasos como blancos. Los vasos quedan en su lugar durante la tanda. Por cada equipo, las personas rotan para tirar.",
      "Alternen un tiro por lado y registren si entró. Cada embocada suma y puede cargar un poder si el equipo todavía tiene lugar.",
      "Antes de tirar, mirá qué poderes tiene tu equipo y cuándo se pueden usar. Seguí la indicación de la app para registrarlos y resolver el tiro.",
      "La meta y la ventaja necesaria se anuncian al empezar. El resultado se comprueba cuando los dos equipos ya hicieron su tiro de esa vuelta."
    ],
    start(s) {
      s.turn = 0; s.points = [0,0]; s.storage = [-1,-1]; s.queued = [null,null];
      [s.target, s.margin, s.layout] = Kit.scenario(s, "tandas-y-formaciones", [[8, 9, 10, 11], [1, 2], layouts]);
    },
    screen(s) {
      const team = s.turn % 2, rival = 1 - team;
      const own = seats(s).filter(i => i % 2 === team), actor = own[Math.floor(s.turn / 2) % own.length];
      const choices = [];
      if (s.queued[team] === null && s.storage[team] === 0) choices.push({ label: "Activar Doble", team, power: 0 });
      if (s.queued[rival] === null && s.storage[rival] > 0) choices.push({ label: "Equipo " + (rival + 1) + " juega " + powers[s.storage[rival]], team: rival, power: s.storage[rival] });
      const settle = hit => {
        const doubled = s.queued[team] === 0;
        const shielded = s.queued[rival] === 1;
        if (hit && doubled) s.queued[team] = null;
        if ((hit && shielded) || s.queued[rival] === 2) s.queued[rival] = null;
        if (hit && !shielded) {
          s.points[team] += doubled ? 2 : 1;
          if (s.storage[team] === -1 && s.queued[team] === null) s.storage[team] = Kit.drawIndexes(s, "poderes", powers, 1)[0];
        }
        s.turn++;
        s.scores = seats(s).map(i => s.points[i % 2]);
        if (!(s.turn % 2) && Math.max(...s.points) >= (s.target ?? 8) && Math.abs(s.points[0] - s.points[1]) >= (s.margin ?? 1)) s.done = true;
      };
      return {
        title: "Tira " + s.players[actor], tag: "Equipo " + (team + 1), body: callout("Marcador", s.points.join(" – ")) +
          helper("Meta · " + (s.target ?? 8) + " puntos y " + (s.margin ?? 1) + " de ventaja.") +
          (s.layout && s.turn < 2 ? helper("Armen seis blancos con la misma distancia para los dos equipos: " + s.layout + ".") : "") +
          list(s.storage.map((id, i) => "Equipo " + (i + 1) + " · " + (s.queued[i] === null ? (id < 0 ? "sin poder" : powers[id]) : powers[s.queued[i]] + " activo"))) +
          (s.queued[rival] === 2 ? helper("Este tiro se hace con la mano menos hábil.") : ""),
        buttons: ["Embocó", "Erró", ...choices.map(item => item.label), ...(s.turn % 2 === 0 ? ["Cerrar con este marcador"] : [])],
        choose(i) {
          if (i < 2) { settle(i === 0); return; }
          const activation = choices[i - 2];
          if (!activation) { s.done = true; return; }
          s.queued[activation.team] = activation.power; s.storage[activation.team] = -1;
        },
        bot(r) { return ["pick", s.turn >= 90 && s.turn % 2 === 0 ? String(2 + choices.length) : String(Number(r() < 0.55))]; }
      };
    }
  }));

  const voiceLines = ["Dejá el ascensor en planta baja.", "Alguien dejó el paraguas en el balcón.", "El café está en el estante de arriba.", "Por favor, cerrá la ventana de la cocina.", "La entrada está al lado de la heladería."];
  const voiceObjects = ["el paraguas", "la mochila", "el paquete", "el cuaderno", "la campera", "el bolso", "el sobre", "la botella", "el sombrero", "el mapa"];
  const voicePlaces = ["al lado de la puerta", "debajo de la mesa", "en recepción", "sobre la silla de madera", "en el estante bajo", "junto a la ventana", "atrás de la valija", "en el banco del patio"];
  const voiceMoments = ["antes de salir", "cuando apagues la luz", "después de cerrar la puerta", "cuando termine de sonar el timbre", "antes de que llegue la primera persona", "cuando arranque la música"];
  function beginVoice(s) {
    s.listener = s.round % s.players.length; s.order = shuffle(seats(s).filter(i => i !== s.listener), rng(s)).slice(0, 3);
    const [object, place, moment] = Kit.scenario(s, "oraciones", [voiceObjects, voicePlaces, voiceMoments]);
    s.line = "Dejá " + object + " " + place + " " + moment + ".";
    s.cursor = 0; s.phase = "hand";
  }
  register(flow({
    id: "voz-cambiada", title: "Voz Cambiada", category: "Palabras y actuación", glyph: "🎙️", min: 4, color: "#ced5f4",
    summary: "Tres voces disfrazadas y una persona que tiene que armar el orden exacto.",
    rules: [
      "Quien escucha mira hacia otro lado. El resto mira el celu por turnos: a tres personas les toca hablar en un orden y a las demás les toca hacer silencio.",
      "Cuando llegue tu posición, decí la frase indicada con la voz cambiada. Quien escucha tiene que reconocer a las tres personas y registrarlas en el orden en que hablaron.",
      "Cada voz acertada en su posición da un punto. Si reconoce las tres, quien escucha cobra cinco en total.",
      "Si hablaste y no te acertaron en tu posición, sumás un punto. El rol de escucha va rotando."
    ],
    start(s) { s.round = 0; beginVoice(s); },
    screen(s) {
      const others = seats(s).filter(i => i !== s.listener), seat = others[s.cursor], position = s.order.indexOf(seat);
      if (s.phase === "hand") return {
        private: seat, tag: "Orden secreto", body: position < 0 ? helper("En esta ronda quedate en silencio.") : callout("Hablás " + (position + 1) + "º", s.line || voiceLines[s.round % voiceLines.length]),
        buttons: ["Listo"], choose() { if (++s.cursor === others.length) s.phase = "speak"; }
      };
      if (s.phase === "speak") return {
        title: "Empiezan las voces", body: helper("Escucha " + s.players[s.listener] + ". Hagan las tres voces en el orden privado mientras mira hacia otro lado."),
        buttons: ["Ya hablaron las tres"], choose: () => { s.phase = "guess"; }
      };
      if (s.phase === "guess") return {
        private: s.listener, fields: [0,1,2].map(i => pickField("seat" + i, "Voz " + (i + 1), labels(s.players, others), true)),
        accept(values) {
          s.guess = Object.values(values);
          if (new Set(s.guess).size !== 3) return "Asigná tres personas diferentes.";
          let correct = 0;
          s.order.forEach((actual, i) => { if (actual === s.guess[i]) correct++; else s.scores[actual]++; });
          s.scores[s.listener] += correct === 3 ? 5 : correct; s.phase = "result";
        }, bot: () => ["form", { seat0: others[0], seat1: others[1], seat2: others[2] }]
      };
      return nextButton(s, list(s.order.map((actual, i) => "Voz " + (i + 1) + " · " + s.players[actual] + " · pronóstico de " + s.players[s.guess[i]])), () => finishRound(s, s.players.length, beginVoice));
    }
  }));
})();

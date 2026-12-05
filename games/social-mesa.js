"use strict";

(() => {
  const { flow, register, callout, helper, list, pickField, numField, seats, labels, rng, shuffle, timer } = Kit;
  const mode = (legend, ...names) => [{ name: "mode", legend, default: 0, choices: names.map((label, value) => ({ label, value })) }];
  const nextButton = (s, body, next, label = "Siguiente ronda") => ({
    title: "Resultado de la ronda", body, buttons: [label], choose: next
  });
  const finishRound = (s, count, init) => { if (++s.round >= count) s.done = true; else init(s); };
  const counts = (values, size) => Array.from({ length: size }, (_, i) => values.filter(value => value === i).length);
  const top = totals => totals.flatMap((total, i) => total === Math.max(...totals) ? [i] : []);
  Kit.social = { mode, nextButton, finishRound, counts, top };

  const debateAngles = [
    "Defiendan con un ejemplo concreto y respondan la objeción más fuerte.",
    "Expliquen en qué situación cambiarían de opinión.",
    "Expongan el mejor argumento del otro lado antes de defender el propio.",
    "Marquen qué se pierde con su opción y expliquen por qué igual la eligen.",
    "Imaginen una tercera opción. Expliquen por qué su lado sigue siendo preferible.",
    "Comparen las consecuencias mañana y dentro de un año.",
    "Repartan el costo de la decisión. ¿Quién pierde más y por qué debería aceptarlo?",
    "Cambien a quién le toca decidir y expliquen si mantendrían su voto.",
    "Den un ejemplo en el que los dos lados elegirían lo mismo y otro en el que se separarían."
  ];
  function beginMinority(s) {
    s.cursor = 0; s.votes = []; s.revoted = []; s.phase = "vote";
    s.target = s.round % 2;
    Kit.showDraw(s, "dilemas", s.round);
    s.angle = Kit.take(s, "debate", debateAngles);
  }
  register(flow({
    id: "minoria-ruidosa", parallel: s => ["vote", "revote"].includes(s.phase), title: "Minoría Ruidosa", category: "Debate", glyph: "📣", color: "#ffc1a1",
    options: mode("Formato", "Minoría Ruidosa", "Oveja Negra"),
    summary: "Defendé el lado menos elegido e intentá que la mesa cambie de idea.",
    rules: [
      "Lean las dos opciones y elijan en secreto. Al terminar el primer voto la app muestra cuántas personas quedaron de cada lado.",
      "Si hay una minoría y una mayoría, la minoría tiene 45 segundos para defender su elección. Después votan todos otra vez, también en secreto. Si hubo empate o unanimidad, pueden charlar y pasar de ronda.",
      "Si estabas en la minoría original y mantenés tu voto, sumás un punto por cada persona que se pasó a ese lado. Cambiar de lado ayuda a quienes lo defendieron desde el primer voto.",
      "En Oveja Negra se vota una sola vez. La consigna anuncia si cobran quienes quedaron en mayoría o en minoría. Si hay empate, nadie suma."
    ],
    start(s) { s.round = 0; s.deck = Kit.planDraw(s, "dilemas", Kit.dilemmaOptions(), 4); beginMinority(s); },
    screen(s) {
      const dilemma = s.deck[s.round];
      const sheep = s.opts.mode === 1;
      const text = list(dilemma.map((choice, i) => (i ? "B · " : "A · ") + choice));
      const totals = counts(s.votes, 2);
      const tied = totals[0] === totals[1];
      const minority = totals[0] < totals[1] ? 0 : 1;
      const debate = () => {
        s.phase = "revote"; s.cursor = 0;
      };
      if (s.phase === "vote" || s.phase === "revote") {
        return {
          private: s.cursor, tag: s.phase === "vote" ? "Voto inicial" : "Segundo voto",
          body: sheep ? helper(s.target ? "Puntúa la minoría." : "Puntúa la mayoría.") : "",
          fields: [pickField("vote", "¿Qué preferís?", dilemma)], accept({ vote }) {
            if (s.phase === "vote") {
              s.votes.push(vote);
              if (++s.cursor < s.players.length) return;
              const initial = counts(s.votes, 2);
              if (!sheep) { s.phase = "debate"; return; }
              const winner = initial[0] > initial[1] ? 0 : 1;
              if (initial[0] !== initial[1]) s.votes.forEach((v, i) => { if (v === (s.target ? 1 - winner : winner)) s.scores[i]++; });
            } else {
              s.revoted.push(vote);
              if (++s.cursor < s.players.length) return;
              const switched = s.revoted.filter((v, i) => v === minority && s.votes[i] !== v).length;
              s.revoted.forEach((v, i) => { if (v === minority && s.votes[i] === v) s.scores[i] += switched; });
              s.switched = switched;
            }
            s.phase = "result";
          }
        };
      }
      if (s.phase === "debate") {
        const canRevote = !tied && totals.every(Boolean);
        return {
          title: "Que hable la minoría", tag: "Debate", body: text + callout("Primer voto", "A " + totals[0] + " · B " + totals[1]) +
            (canRevote ? helper("Defiendan la opción " + (minority ? "B" : "A") + " durante 45 segundos. " + (s.angle || "")) + timer(45) : helper("Pueden charlar el dilema antes de pasar.")),
          buttons: [canRevote ? "Volver a votar" : "Cerrar debate"], choose: canRevote ? debate : () => { s.phase = "result"; }
        };
      }
      const closed = s.revoted.length ? counts(s.revoted, 2) : totals;
      return nextButton(s, text + callout("Votación final", "A " + closed[0] + " · B " + closed[1]) +
        (s.revoted.length ? helper(s.switched + " cambiaron a la minoría original.") : ""), () => finishRound(s, s.deck.length, beginMinority));
    }
  }));

  const challenges = [
    "Defendé durante veinte segundos que llegar tarde es una estrategia.",
    "Vendé un paraguas agujereado como invento para caminar bajo la lluvia.",
    "Inventá tres usos para una media sin pareja.",
    "Presentá una disculpa formal en nombre de un microondas que hace demasiado ruido.",
    "Explicá cómo organizarías un torneo de piedra, papel o tijera para cien personas.",
    "Hacé un comentario deportivo sobre alguien eligiendo qué gusto de helado pedir.",
    "Presentá los resultados de una encuesta en la que todas las respuestas empataron.",
    "Explicale a un turista por qué en tu barrio la panadería tiene una campana que nadie toca.",
    "Proponé un negocio para alquilar cosas que la gente usa una sola vez al año.",
    "Narrá la discusión de un comité que tiene que elegir el ruido oficial del barrio.",
    "Defendé ante dos vecinos el uso de una plaza como biblioteca a cielo abierto.",
    "Presentá un plan para que doce personas elijan una sola canción sin votar."
  ];
  const conditions = ["Usá una comparación con algo de la mesa.", "Empezá con una objeción a tu propia idea.",
    "Cerrá con una frase que retome la primera palabra que dijiste.", "Incluí un problema y dos soluciones opuestas.",
    "Cambiá de opinión a mitad del reto sin contradecir lo que ya dijiste.", "Evitá las palabras «bueno» y «cosas».",
    "Mostrá qué gana una persona y qué pierde otra con tu propuesta.", "Contá el final primero y después explicá qué lo provocó.",
    "Incluí un número y justificá por qué lo elegiste.", "Proponé una solución que funcione durante un mes y otra para siempre."];
  const chainCosts = ["Retomá en voz alta lo último que dijo quien te pasó el reto.", "Agregá una razón que todavía nadie usó.",
    "Mostrá un problema nuevo que podría aparecer y resolvelo.", "Cerrá con una pregunta que se conteste con una decisión concreta."];
  function beginDare(s) {
    s.phase = s.opts.mode ? "predict" : "bid"; s.cursor = 0; s.bids = []; s.guesses = [];
    s.actor = s.round % s.players.length; s.chain = [s.actor]; s.level = 1; s.award = 0;
    Kit.showDraw(s, "retos", s.round);
  }
  register(flow({
    id: "retos-negociados", title: "Retos Negociados", category: "Palabras y actuación", glyph: "🎭", color: "#e3c9fa",
    options: mode("Formato", "Puja", "Cadena"),
    summary: "Ofertá por un reto raro o hacelo circular y apostá hasta dónde llega.",
    rules: [
      "En Puja, primero lean el desafío. Cada persona pide en secreto de uno a cinco puntos para hacerlo, o pasa. Se queda con el reto quien pide menos y cobra lo que ofertó si lo completa.",
      "Antes de que empiece, el resto registra si cree que lo va a completar. La mesa marca cómo salió y cada pronóstico acertado vale un punto.",
      "En Cadena, la tribuna predice cuántas personas van a recibir el reto. Quien lo tiene puede completarlo, cortar la cadena o pasarlo a alguien que todavía no lo recibió.",
      "Cada pase suma una condición y sube el nivel. Si alguien lo completa, cobra el valor del nivel y se cierra la cadena. La tribuna suma si acertó su largo."
    ],
    start(s) { s.round = 0; s.wait = seats(s).map(() => 0);
      s.deck = Kit.planDraw(s, "retos", challenges.flatMap(challenge => conditions.map(condition => challenge + " " + condition)), 4);
      s.costs = Kit.draw(s, "condiciones-cadena", chainCosts, 3);
      beginDare(s); },
    screen(s) {
      const chain = Boolean(s.opts.mode), prompt = callout("Reto", s.deck[s.round]);
      const watchers = seats(s).filter(i => i !== s.actor);
      if (s.phase === "bid") return {
        private: (s.cursor + s.round) % s.players.length, tag: "Oferta privada", body: prompt,
        fields: [numField("bid", "Puntos que pedís · 0 para pasar", 0, 5)],
        accept({ bid }) {
          s.bids.push({ bid, seat: (s.cursor + s.round) % s.players.length });
          if (++s.cursor < s.players.length) return;
          const candidates = s.bids.filter(row => row.bid).sort((a, b) => a.bid - b.bid || s.wait[b.seat] - s.wait[a.seat]);
          if (!candidates.length) { s.phase = "result"; return; }
          s.actor = candidates[0].seat; s.award = candidates[0].bid; s.cursor = 0; s.phase = "predict";
        }
      };
      if (s.phase === "predict") return {
        private: watchers[s.cursor], tag: "Tribuna", body: prompt + helper("Empieza " + s.players[s.actor] + "."),
        fields: [chain ? numField("guess", "¿A cuántas personas les va a llegar?", 1, Math.min(4, s.players.length)) : pickField("guess", "¿Qué va a pasar?", ["Pasa o no completa", "Completa el reto"])],
        accept({ guess }) { s.guesses.push({ seat: watchers[s.cursor], guess }); if (++s.cursor === watchers.length) s.phase = "play"; }
      };
      const settle = completed => {
        const points = chain ? s.level : s.award;
        if (completed) s.scores[s.actor] += points;
        s.guesses.forEach(({ seat, guess }) => { if (guess === (chain ? s.chain.length : Number(completed))) s.scores[seat]++; });
        s.completed = completed; s.phase = "result";
      };
      if (s.phase === "play") {
        const remaining = seats(s).filter(i => !s.chain.includes(i));
        return {
          title: "Actúa " + s.players[s.actor], body: prompt + helper(chain ? "Nivel " + s.level + " · Pasar agrega otra condición y cinco segundos." : "Oferta ganadora de " + s.award + " puntos.") +
            (chain && s.level > 1 ? list((s.costs || chainCosts).slice(0, s.level - 1)) : "") + timer(15 + 5 * s.level),
          fields: chain && remaining.length && s.chain.length < 4 ? [pickField("next", "¿A quién se lo pasás?", labels(s.players, remaining), true)] : undefined,
          submit: "Pasar a esa persona", accept({ next }) { s.actor = next; s.chain.push(next); s.level++; },
          buttons: ["Reto cumplido", chain ? "Cortar la cadena" : "Pasar o marcar incompleto"], choose: i => settle(i === 0)
        };
      }
      return nextButton(s, prompt + helper(s.completed ? s.players[s.actor] + " completó el reto." : "El reto quedó sin completar.") +
        (chain ? helper("La cadena llegó a " + s.chain.length + ".") : ""), () => {
        s.wait = s.wait.map((wait, i) => s.award && i === s.actor ? 0 : wait + 1);
        s.completed = false;
        finishRound(s, s.deck.length, beginDare);
      });
    }
  }));

  const situations = [
    "¿Quién resolvería más rápido un viaje con el itinerario perdido?",
    "¿Quién improvisaría la mejor cena con tres ingredientes?",
    "¿Quién negociaría un cambio de mesa en un restaurante lleno?",
    "¿Quién convertiría una fila eterna en un buen rato?",
    "¿Quién llegaría más lejos en un concurso de disfraces improvisados?",
    "¿Quién haría arrancar una fiesta con un parlante al 2 %?",
    "¿Quién organizaría el mejor tour por su propio barrio?",
    "¿Quién cuidaría mejor una planta durante las vacaciones de otra persona?"
  ];
  const similarSituations = [
    ["¿Quién improvisaría mejor cuando se cancela la reserva?", "¿Quién movería el plan sin que nadie se enoje?", "¿Quién conseguiría lugar para una persona extra?", "¿Quién recordaría qué cosas se había comprometido a llevar cada uno?", "¿Quién resolvería un pedido que llegó incompleto?", "¿Quién convencería al grupo de cambiar el horario?"],
    ["¿Quién le explicaría mejor un juego a alguien nuevo?", "¿Quién detectaría la primera contradicción en una regla?", "¿Quién elegiría la estrategia más rara que todavía puede ganar?", "¿Quién lograría que otro pruebe un juego que no le gusta?", "¿Quién encontraría antes un desempate que parezca justo?", "¿Quién recordaría qué dijo cada persona en la primera ronda?"],
    ["¿Quién se acordaría de un detalle chico de una charla larga?", "¿Quién reconocería primero la voz de alguien por teléfono?", "¿Quién detectaría que dos amigos cuentan la misma historia?", "¿Quién podría reconstruir la ruta de un paseo de hace años?", "¿Quién reconocería un regalo por la manera en que lo envolvieron?", "¿Quién se acordaría de qué pasó antes de que llegaras?"],
    ["¿Quién tendría la mejor excusa en una situación improvisada?", "¿Quién seguiría más tiempo el juego cuando cambia la consigna?", "¿Quién sería más convincente usando una voz prestada?", "¿Quién defendería mejor una postura que no comparte?", "¿Quién le encontraría un final a una historia que cambió tres veces?", "¿Quién inventaría una noticia absurda que parezca verdadera?"]
  ];
  function beginTable(s) {
    s.lead = s.round % s.players.length; s.duo = [s.lead, (s.lead + 1) % s.players.length];
    const source = Kit.take(s, "familias-de-situaciones", [situations, ...similarSituations]);
    const prompt = Kit.take(s, "situaciones", source);
    s.options = shuffle([prompt, ...Kit.sample(source.filter(item => item !== prompt), 5, rng(s))], rng(s));
    s.correct = s.options.indexOf(prompt);
    s.votes = []; s.cursor = 0; s.phase = "vote"; s.guesses = [];
  }
  register(flow({
    id: "mesa-senala", title: "La Mesa Señala", category: "Psicología", glyph: "👈", color: "#ffcbad",
    options: mode("Formato", "La incógnita", "El título", "La dupla"),
    summary: "Leé a tu grupo a partir de sus votos y de las situaciones que imagina.",
    rules: [
      "Elegí una de tres modalidades. Todas se resuelven con votos privados: esperá el resultado para conversar sobre lo que elegiste.",
      "En La incógnita, la mesa vota quién encaja con una situación. Quien investiga recibe el reparto de votos y tiene que reconocer qué pregunta los produjo. Si acierta, suma dos puntos y los votos por los nombres más elegidos también cuentan.",
      "En El título, votá a la persona que creés que más gente va a señalar para la situación. Suma un punto cada voto por un nombre que quedó primero.",
      "En La dupla, dos personas responden por separado. El resto anticipa qué va a elegir cada una y suma un punto por acierto. Si la dupla coincide, sus dos integrantes también suman."
    ],
    start(s) { s.round = 0; beginTable(s); },
    screen(s) {
      const edition = s.opts.mode || 0, prompt = s.options[s.correct], everybody = seats(s);
      const voters = edition === 2 ? s.duo : everybody.filter(i => edition || i !== s.lead);
      const rest = everybody.filter(i => !s.duo.includes(i));
      const totals = counts(s.votes, everybody.length);
      const tally = list(s.players.map((n, i) => n + " · " + totals[i] + " votos"));
      const assign = () => { const leaders = top(counts(s.votes, everybody.length)); voters.forEach((seat, i) => { if (leaders.includes(s.votes[i])) s.scores[seat]++; }); };
      if (s.phase === "vote") return {
        private: voters[s.cursor], body: edition === 2 ? helper("¿A quién de la dupla elegirías?") : "",
        fields: [pickField("vote", prompt, labels(s.players, edition === 2 ? s.duo : everybody))],
        accept({ vote }) {
          s.votes.push(vote);
          if (++s.cursor < voters.length) return;
          s.cursor = 0;
          if (edition === 1) { assign(); s.phase = "result"; }
          else s.phase = "guess";
        }
      };
      if (s.phase === "guess" && !edition) return {
        private: s.lead, tag: "Reconstruí la consigna", body: tally,
        fields: [pickField("clue", "¿Qué pregunta contestó la mesa?", s.options)],
        accept({ clue }) { if (clue === s.correct) { s.scores[s.lead] += 2; assign(); } s.phase = "result"; }
      };
      if (s.phase === "guess") return {
        private: rest[s.cursor], tag: "Tribuna", body: callout("Situación", prompt),
        fields: s.duo.map((seat, i) => pickField("guess" + i, "¿A quién votó " + s.players[seat] + "?", labels(s.players, s.duo))),
        accept(values) {
          s.scores[rest[s.cursor]] += Number(values.guess0 === s.votes[0]) + Number(values.guess1 === s.votes[1]);
          if (++s.cursor === rest.length) { if (s.votes[0] === s.votes[1]) s.duo.forEach(i => s.scores[i]++); s.phase = "result"; }
        }
      };
      return nextButton(s, callout("Situación", prompt) + (edition === 2 ? list(s.duo.map((seat, i) => s.players[seat] + " eligió a " + s.players[s.votes[i]])) : tally), () => finishRound(s, s.players.length, beginTable));
    }
  }));

  const conversations = [
    ["¿Qué plan barato repetirías cualquier finde?", "¿Qué comida te arregla un mal día?", "¿Qué lugar nos mostrarías de tu barrio?", "¿Qué te gustaba hacer en los recreos?",
      "¿Qué mejora chica le harías a la próxima juntada?", "¿En qué actividad disfrutarías más enseñando que jugando?", "¿Qué escena de un viaje seguís contando?", "¿Qué objeto guardás aunque sea fácil de reemplazar?"],
    ["¿Qué costumbre de alguien del grupo te terminó gustando?", "¿Cuándo cambiaste de opinión gracias a un amigo?", "¿Qué aprendiste de un plan que salió mal?", "¿Qué gesto simple te alegró la semana?",
      "¿Qué consejo te sirvió recién la segunda vez que lo escuchaste?", "¿Cuándo te alegraste de haber llegado tarde a una decisión?", "¿Qué recuerdo comparten dos amigos pero cuentan distinto?", "¿Qué gesto te muestra que alguien escuchó de verdad?"],
    ["¿Qué te gustaría que tus amigos te pregunten más seguido?", "¿Qué parte de tu vida te gustaría volver a disfrutar como antes?", "¿Qué aprendiste sobre pedir ayuda?", "¿Qué proyecto te daría ilusión compartir?",
      "¿Qué conversación pospusiste y después te alegraste de tener?", "¿Qué cambio personal te costaría explicar con una anécdota?", "¿Qué límite te costó aprender a decir en voz alta?", "¿Qué parte de una decisión importante te gustaría revisar con alguien de confianza?"]
  ];
  const followUps = [
    "¿Qué detalle concreto te acordás primero?", "¿Qué habría contado alguien que también estaba ahí?",
    "¿Cuál fue el momento que hizo que lo vieras distinto?", "¿Qué cambiaría si te pasara hoy?",
    "¿Hay un ejemplo en el que responderías al revés?", "¿Qué parte de eso probarías durante una semana?"
  ];
  function beginTalk(s) {
    s.phase = "choose";
    s.prompts = Kit.draw(s, "preguntas-" + s.depth, conversations[s.depth], 3);
  }
  register(flow({
    id: "ida-y-vuelta", title: "Ida y Vuelta", category: "Debate", glyph: "💬", color: "#c1e8c2", min: 2, unranked: true,
    summary: "Elegí una pregunta, respondela y abrí la conversación.",
    rules: [
      "En cada intercambio, la primera persona elige una de las tres preguntas y contesta en voz alta.",
      "La otra persona decide cómo seguir. Puede contestar la misma, cambiar de pregunta o pasar. Cada cual elige cuánto quiere contar.",
      "Después acuerden si les pinta subir de profundidad, bajar un nivel o quedarse donde están. Esa elección guía el próximo intercambio.",
      "La partida marca quién empieza y quién responde. El juego es una charla por turnos, sin puntaje."
    ],
    start(s) { s.round = 0; s.depth = 0; beginTalk(s); },
    screen(s) {
      const asker = s.round % s.players.length, partner = (asker + 1) % s.players.length;
      if (s.phase === "choose") {
        const prompts = s.prompts || conversations[s.depth].slice(0, 3);
        return { title: "Elige " + s.players[asker], tag: "Nivel " + (s.depth + 1), fields: [pickField("line", "Elegí una pregunta", prompts)],
          accept({ line }) { s.prompt = prompts[line]; s.followUp = Kit.take(s, "repreguntas", followUps); s.phase = "first"; } };
      }
      const question = callout("Pregunta", s.prompt);
      if (s.phase === "first") return { title: "Primero, " + s.players[asker], body: question, buttons: ["Darle la palabra a " + s.players[partner], "Pasar"], choose: i => { s.phase = i ? "close" : "reply"; } };
      if (s.phase === "reply") return {
        title: "Ahora, " + s.players[partner], body: question + (s.followUp ? callout("Repregunta opcional", s.followUp) : ""),
        buttons: ["Cerrar esta charla", "Elegir otra pregunta", "Paso"], choose(i) { if (i === 1) beginTalk(s); else s.phase = "close"; }
      };
      const levels = [s.depth, ...[s.depth - 1, s.depth + 1].filter(level => conversations[level])];
      return {
        title: "¿Con qué profundidad seguimos?", body: helper("Elijan nivel entre los dos."),
        fields: [pickField("level", "Próxima conversación", levels.map(level => ({ value: level, label: "Nivel " + (level + 1) })))],
        accept({ level }) { s.depth = level; finishRound(s, s.players.length, beginTalk); }
      };
    }
  }));
})();

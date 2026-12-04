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

  function beginMinority(s) {
    s.cursor = 0; s.votes = []; s.revoted = []; s.phase = "vote";
    s.target = s.round % 2;
  }
  register(flow({
    id: "minoria-ruidosa", title: "Minoría Ruidosa", category: "Debate", glyph: "📣", color: "#ffc1a1",
    options: mode("Formato", "Minoría Ruidosa", "Oveja Negra"),
    summary: "Defendé el lado menos elegido e intentá que la mesa cambie de idea.",
    rules: ["Todos eligen en secreto y la mesa discute antes de volver a votar.", "Quien se mantiene del lado minoritario suma por cada persona que se suma a ese lado.", "En Oveja Negra hay un solo voto y la consigna indica qué lado puntúa."],
    start(s) { s.round = 0; s.deck = shuffle(Kit.dilemmaOptions(), rng(s)).slice(0, 4); beginMinority(s); },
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
            (canRevote ? helper("Defiendan la opción " + (minority ? "B" : "A") + " durante 45 segundos.") + timer(45) : helper("Pueden charlar el dilema antes de pasar.")),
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
    "Hacé un comentario deportivo sobre alguien eligiendo qué gusto de helado pedir."
  ];
  function beginDare(s) {
    s.phase = s.opts.mode ? "predict" : "bid"; s.cursor = 0; s.bids = []; s.guesses = [];
    s.actor = s.round % s.players.length; s.chain = [s.actor]; s.level = 1; s.award = 0;
  }
  register(flow({
    id: "retos-negociados", title: "Retos Negociados", category: "Palabras y actuación", glyph: "🎭", color: "#e3c9fa",
    options: mode("Formato", "Puja", "Cadena"),
    summary: "Ofertá por un reto raro o hacelo circular y apostá hasta dónde llega.",
    rules: ["Ofertá en secreto de 1 a 5 puntos o pasá. Gana la oferta más baja.", "La tribuna pronostica el desempeño antes de que el reto se intente.", "En Cadena, podés cumplir, cortar o pasárselo a alguien nuevo."],
    start(s) { s.round = 0; s.wait = seats(s).map(() => 0); s.deck = shuffle(challenges, rng(s)).slice(0, 4); beginDare(s); },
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
          title: "Actúa " + s.players[s.actor], body: prompt + helper(chain ? "Nivel " + s.level + " · Pasar agrega cinco segundos al reto." : "Oferta ganadora de " + s.award + " puntos.") + timer(15 + 5 * s.level),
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
  function beginTable(s) {
    s.lead = s.round % s.players.length; s.duo = [s.lead, (s.lead + 1) % s.players.length];
    s.options = shuffle(situations, rng(s)).slice(0, 4); s.correct = Kit.int(rng(s), 4);
    s.votes = []; s.cursor = 0; s.phase = "vote"; s.guesses = [];
  }
  register(flow({
    id: "mesa-senala", title: "La Mesa Señala", category: "Psicología", glyph: "👈", color: "#ffcbad",
    options: mode("Formato", "La incógnita", "El título", "La dupla"),
    summary: "Leé a tu grupo a partir de sus votos y de las situaciones que imagina.",
    rules: ["En La incógnita una persona ve el reparto de votos e infiere qué pregunta contestó la mesa.", "El título premia acertar quién va a recibir más votos.", "En La dupla se predicen las dos elecciones privadas de sus integrantes."],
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
    ["¿Qué plan barato repetirías cualquier finde?", "¿Qué comida te arregla un mal día?", "¿Qué lugar nos mostrarías de tu barrio?", "¿Qué te gustaba hacer en los recreos?"],
    ["¿Qué costumbre de alguien del grupo te terminó gustando?", "¿Cuándo cambiaste de opinión gracias a un amigo?", "¿Qué aprendiste de un plan que salió mal?", "¿Qué gesto simple te alegró la semana?"],
    ["¿Qué te gustaría que tus amigos te pregunten más seguido?", "¿Qué parte de tu vida te gustaría volver a disfrutar como antes?", "¿Qué aprendiste sobre pedir ayuda?", "¿Qué proyecto te daría ilusión compartir?"]
  ];
  register(flow({
    id: "ida-y-vuelta", title: "Ida y Vuelta", category: "Debate", glyph: "💬", color: "#c1e8c2", min: 2, unranked: true,
    summary: "Elegí una pregunta, respondela y abrí la conversación.",
    rules: ["El primero elige y responde una de tres preguntas.", "La otra persona puede responder, cambiar de pregunta o pasar.", "Acuerden juntos si suben, bajan o mantienen la profundidad."],
    start(s) { s.round = 0; s.phase = "choose"; s.depth = 0; },
    screen(s) {
      const asker = s.round % s.players.length, partner = (asker + 1) % s.players.length;
      if (s.phase === "choose") {
        const prompts = conversations[s.depth].filter((_, i) => i !== s.round % 4);
        return { title: "Elige " + s.players[asker], tag: "Nivel " + (s.depth + 1), fields: [pickField("line", "Elegí una pregunta", prompts)],
          accept({ line }) { s.prompt = prompts[line]; s.phase = "first"; } };
      }
      const question = callout("Pregunta", s.prompt);
      if (s.phase === "first") return { title: "Primero, " + s.players[asker], body: question, buttons: ["Darle la palabra a " + s.players[partner], "Pasar"], choose: i => { s.phase = i ? "close" : "reply"; } };
      if (s.phase === "reply") return { title: "Ahora, " + s.players[partner], body: question, buttons: ["Cerrar esta charla", "Elegir otra pregunta", "Paso"], choose: i => { s.phase = i === 1 ? "choose" : "close"; } };
      const levels = [s.depth, ...[s.depth - 1, s.depth + 1].filter(level => conversations[level])];
      return {
        title: "¿Con qué profundidad seguimos?", body: helper("Elijan nivel entre los dos."),
        fields: [pickField("level", "Próxima conversación", levels.map(level => ({ value: level, label: "Nivel " + (level + 1) })))],
        accept({ level }) { s.depth = level; finishRound(s, s.players.length, () => { s.phase = "choose"; }); }
      };
    }
  }));
})();

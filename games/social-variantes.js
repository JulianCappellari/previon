"use strict";

(() => {
  const { flow, variant, callout, helper, list, pickField, textField, numField, seats, labels, norm, rng, shuffle, timer } = Kit;
  const { nextButton, finishRound, counts, top } = Kit.social;
  const add = (id, key, title, spec) => variant(id, key, title, flow({ id, title, ...spec }));
  const end = (s, init) => finishRound(s, s.players.length, init);

  function beginCensus(s) {
    s.author = s.round % s.players.length;
    s.target = Kit.take(s, "blancos-exactos-" + s.players.length, seats(s));
    s.limit = Kit.take(s, "palabras-de-la-pregunta", [8, 10, 12, 15]);
    s.phase = "write"; s.cursor = 0; s.yes = 0; s.predictions = [];
  }
  add("censo", "al-blanco", "Al Blanco", {
    start(s) { s.round = 0; beginCensus(s); },
    screen(s) {
      const voters = seats(s).filter(i => i !== s.author);
      if (s.phase === "write") return {
        private: s.author, tag: "Objetivo secreto", body: callout("Tu objetivo", "Conseguir exactamente " + s.target + " sí.") +
          helper("Escribí una frase de hasta " + (s.limit ?? 15) + " palabras que puedan responder con Sí o No."),
        fields: [textField("phrase", "Tu frase", 140)],
        accept({ phrase }) {
          if (s.limit && phrase.split(/\s+/).length > s.limit) return "Acortá la pregunta a " + s.limit + " palabras.";
          s.phrase = phrase; s.phase = "vote";
        }
      };
      if (s.phase === "vote") return {
        private: voters[s.cursor], tag: "Respuesta privada", body: callout("Frase", s.phrase),
        buttons: ["Sí", "No", "Paso"], choose(i) {
          if (!i) s.yes++;
          if (++s.cursor === voters.length) { s.cursor = 0; s.phase = "guess"; }
        }
      };
      if (s.phase === "guess") return {
        private: voters[s.cursor], tag: "Predicción privada", body: callout("Frase", s.phrase),
        fields: [numField("total", "¿Cuántos sí hubo?", 0, voters.length)],
        accept({ total }) {
          s.predictions.push(total);
          if (++s.cursor < voters.length) return;
          const diff = Math.abs(s.yes - s.target);
          s.scores[s.author] += diff === 0 ? 3 : diff === 1 ? 1 : 0;
          s.predictions.forEach((value, i) => { s.scores[voters[i]] += Math.max(0, 2 - Math.abs(value - s.yes)); });
          s.phase = "result";
        }
      };
      return nextButton(s, callout("Total de sí", String(s.yes)) + helper("El objetivo era " + s.target + "."), () => end(s, beginCensus));
    }
  });

  const words = [
    ["Transporte", "bicicleta", ["rueda", "pedal", "cadena"], "vereda"],
    ["Comida", "milanesa", ["pan rallado", "carne", "frita"], "domingo"],
    ["Lugares", "biblioteca", ["libro", "silencio", "leer"], "credencial"],
    ["Objetos", "paraguas", ["lluvia", "mojado", "abrir"], "tormenta"],
    ["Animales", "jirafa", ["cuello", "alta", "manchas"], "safari"],
    ["Objetos", "heladera", ["frío", "hielo", "comida"], "imán"],
    ["Lugares", "estación", ["tren", "boleto", "andén"], "reloj"],
    ["Comida", "pochoclo", ["maíz", "cine", "explotar"], "butaca"],
    ["Objetos", "brújula", ["norte", "aguja", "orientación"], "mapa"],
    ["Comida", "raviol", ["pasta", "relleno", "salsa"], "domingo"],
    ["Objetos", "persiana", ["ventana", "luz", "cortina"], "ruido"],
    ["Lugares", "velódromo", ["bicicleta", "pista", "carrera"], "curva"],
    ["Transporte", "tranvía", ["vía", "riel", "eléctrico"], "boleto"]
  ];
  function beginMole(s) {
    const order = shuffle(seats(s), rng(s)); s.mole = order[0]; s.helper = s.players.length >= 6 ? order[1] : -1;
    s.votes = []; s.clues = []; s.phase = "role"; s.cursor = 0; s.mission = false;
    s.clueCap = Kit.take(s, "longitud-de-pista", [2, 3, 4, 5]);
  }
  add("infiltrado-seleccion", "topo", "El Topo", {
    start(s) { s.round = 0; s.deck = Kit.draw(s, "palabras-topo", words, Math.min(s.players.length, 5)); beginMole(s); },
    screen(s) {
      const [category, word, blocked, mission] = s.deck[s.round];
      const voters = seats(s), clueSeat = (s.cursor + s.round) % s.players.length;
      const settle = won => {
        if (won) { s.scores[s.mole] += 3 + Number(s.mission); if (s.helper >= 0) s.scores[s.helper] += 2; }
        else voters.filter(i => i !== s.mole && i !== s.helper).forEach(i => { s.scores[i] += 2; });
        s.phase = "result";
      };
      if (s.phase === "role") {
        const seat = s.cursor;
        const info = seat === s.mole ? callout("Sos el Topo", "Categoría · " + category) + helper("Misión extra. Lográ que otra persona diga «" + mission + "» durante el debate.") :
          callout(seat === s.helper ? "Sos cómplice de " + s.players[s.mole] : "Palabra secreta", word) + helper("Prohibidas · " + blocked.join(", ") + ".");
        return { private: seat, body: info, buttons: ["Entendido"], choose() { if (++s.cursor === voters.length) { s.cursor = 0; s.phase = "clue"; } } };
      }
      if (s.phase === "clue") return {
        title: "Pista de " + s.players[clueSeat], tag: "Vuelta " + (Math.floor(s.cursor / s.players.length) + 1),
        body: helper("Categoría " + category + " · Hasta " + (s.clueCap ?? 6) + " palabras.") + list(s.clues.slice(-s.players.length)),
        fields: [textField("clue", "Pista", 70)],
        accept({ clue }) {
          const normalized = norm(clue), matching = normalized.split(/[^\p{L}]+/u);
          if (s.clueCap && clue.trim().split(/\s+/).length > s.clueCap) return "La pista es de hasta " + s.clueCap + " palabras.";
          if (blocked.some(term => term.includes(" ") ? normalized.includes(norm(term)) : matching.includes(norm(term))) || matching.includes(norm(word))) return "Esa pista incluye una palabra bloqueada.";
          s.clues.push(s.players[clueSeat] + " · " + clue);
          if (clueSeat !== s.mole && matching.includes(norm(mission))) s.mission = true;
          if (++s.cursor === voters.length * 2) { s.cursor = 0; s.phase = "debate"; }
        }
      };
      if (s.phase === "debate") return {
        title: "Discutan las pistas", body: list(s.clues) + timer(35),
        buttons: ["Votar al Topo"], choose: () => { s.phase = "vote"; }
      };
      if (s.phase === "vote") return {
        private: s.cursor, fields: [pickField("who", "¿Quién es el Topo?", labels(s.players, voters.filter(i => i !== s.cursor)), true)],
        accept({ who }) {
          s.votes.push(who);
          if (++s.cursor < voters.length) return;
          const leaders = top(counts(s.votes, voters.length));
          if (leaders.length === 1 && leaders[0] === s.mole) s.phase = "last"; else settle(true);
        }
      };
      if (s.phase === "last") return {
        private: s.mole, tag: "Último intento", body: helper("La mesa te señaló. Todavía podés ganar si acertás la palabra."),
        fields: [textField("answer", "Palabra secreta", 45)], accept({ answer }) { settle(norm(answer) === norm(word)); }
      };
      return nextButton(s, callout("El Topo era " + s.players[s.mole], word) + (s.helper >= 0 ? helper("Cómplice · " + s.players[s.helper]) : ""), () => finishRound(s, Math.min(s.deck.length, voters.length), beginMole));
    }
  });

  const improv = [
    "Explicá por qué tu edificio necesita un ascensor que solo baja los martes.",
    "Anunciá la reapertura de un supermercado donde el cliente decide el nombre de cada producto.",
    "Convencé a la mesa de que una medalla olímpica debería darse por esperar el bondi.",
    "Hacé un pronóstico del tiempo para alguien que vive adentro de una valija."
  ];
  const bombs = ["carpincho", "alfombra", "arqueólogo", "empanada", "corbata", "escobillón", "pasaporte", "tobogán", "termómetro"];
  function beginBomb(s) {
    s.actor = s.round % s.players.length; s.phase = "brief"; s.words = Kit.draw(s, "palabras-bomba", bombs, 3); s.bombs = 0; s.hit = 0; s.prompt = Kit.take(s, "escenas-bomba", improv);
    [s.sceneLength, s.wordLength] = Kit.scenario(s, "tiempos-de-improvisacion", [[30, 34, 38], [3, 4, 5]]);
  }
  add("doblaje-emergencia", "palabra-bomba", "Palabra Bomba", {
    start(s) { s.round = 0; beginBomb(s); },
    expire(s) { delete s.watch; s.phase = "result"; },
    screen(s) {
      const prompt = callout("Escena", s.prompt || improv[s.round % improv.length]);
      if (s.phase === "brief") return {
        title: "Improvisa " + s.players[s.actor], body: prompt + helper("La mesa puede lanzar tres palabras. Incorporá cada una en " + (s.wordLength ?? 5) + " segundos."),
        buttons: ["Empezar " + (s.sceneLength ?? 35) + " segundos"], choose() { s.watch = { until: Date.now() + 1000 * (s.sceneLength ?? 35), expire: "expire" }; s.phase = "play"; }
      };
      if (s.phase === "play" || s.phase === "word") {
        const clock = '<p class="helper">Restan <span data-until="' + s.watch.until + '">35 s</span></p>';
        if (s.phase === "play") return {
          title: "Sigue hablando " + s.players[s.actor], body: prompt + clock,
          buttons: s.bombs < s.words.length ? ["Lanzar palabra", "Cerrar improvisación"] : ["Cerrar improvisación"],
          choose(i) {
            if (!i && s.bombs < s.words.length) { s.wordUntil = Date.now() + 1000 * (s.wordLength ?? 5); s.phase = "word"; }
            else { delete s.watch; s.phase = "result"; }
          }
        };
        return {
          title: "Palabra bomba", body: prompt + clock + callout("Incorporá", s.words[s.bombs]) + '<p class="helper">Ventana de palabra <span data-until="' + s.wordUntil + '">' + (s.wordLength ?? 5) + ' s</span></p>',
          buttons: ["La incorporó", "No entró"], choose(i) {
            if (!i && Date.now() <= s.wordUntil && Date.now() <= s.watch.until) { s.scores[s.actor]++; s.hit++; }
            s.bombs++; s.phase = "play";
          }
        };
      }
      return nextButton(s, helper(s.players[s.actor] + " incorporó " + s.hit + " palabras."), () => end(s, beginBomb));
    }
  });

  function beginPact(s) {
    s.duo = [s.round % s.players.length, (s.round + 1) % s.players.length];
    s.contract = Kit.take(s, "pagos-de-la-tribuna", [[3, -1, 6, -2], [4, -2, 7, -1], [5, -4, 8, 0], [6, -3, 9, -4], [7, -2, 8, -5], [4, 0, 10, -6]]);
    s.phase = "talk"; s.cursor = 0; s.guesses = []; s.choices = [];
  }
  add("pacto-caballeros", "tribuna", "Tribuna de Pactos", {
    start(s) { s.round = 0; beginPact(s); },
    screen(s) {
      const spectators = seats(s).filter(i => !s.duo.includes(i)), trio = ["Cooperan los dos", "Traiciona uno", "Traicionan los dos"];
      const [cooperate, betrayed, betray, both] = s.contract || [4, -2, 7, -1];
      const settle = () => {
        const [first, second] = s.choices, matrix = [[cooperate, betrayed], [betray, both]];
        s.scores[s.duo[0]] += matrix[first][second]; s.scores[s.duo[1]] += matrix[second][first];
        spectators.forEach((seat, i) => { if (s.guesses[i] === first + second) s.scores[seat]++; });
        s.phase = "result";
      };
      if (s.phase === "talk") return {
        title: "Negocian " + s.duo.map(i => s.players[i]).join(" y "), body: list(["Ambos cooperan · " + cooperate, "Uno traiciona · " + betray + " para quien traiciona y " + betrayed + " para quien cooperó.", "Ambos traicionan · " + both]),
        buttons: [spectators.length ? "Votar en la tribuna" : "Elegir pacto"], choose: () => { s.phase = spectators.length ? "predict" : "choose"; }
      };
      if (s.phase === "predict") return {
        private: spectators[s.cursor], tag: "Tribuna", fields: [pickField("guess", "¿Qué va a pasar?", trio)],
        accept({ guess }) {
          s.guesses.push(guess);
          if (++s.cursor === spectators.length) { s.cursor = 0; s.phase = "choose"; }
        }
      };
      if (s.phase === "choose") return {
        private: s.duo[s.cursor], tag: "Decisión del pacto",
        buttons: ["Cooperar", "Traicionar"], choose(i) { s.choices.push(i); if (++s.cursor === 2) settle(); }
      };
      return nextButton(s, callout("Resultado de la dupla", trio[s.choices[0] + s.choices[1]]), () => end(s, beginPact));
    }
  });

  const doorCards = [
    ["Termina en vocal", ["silla", "reloj", "vaso", "papel", "libro", "casa", "mar", "café", "tren", "pan"], word => /[aeiou]$/.test(word)],
    ["Tiene exactamente cinco letras", ["plato", "pan", "vasos", "cuchara", "silla", "mate", "radio", "puerta", "libro", "sol"], word => /^[a-z]{5}$/.test(word)],
    ["Empieza con M", ["mesa", "silla", "mate", "agua", "madera", "micrófono", "pizarra", "mar", "cobre", "dedo"], word => /^m/.test(word)],
    ["Contiene dos letras A", ["casa", "mesa", "lana", "palma", "silla", "galera", "botella", "barco", "harina", "reloj"], word => (word.match(/a/g) || []).length === 2],
    ["Contiene dos vocales distintas y termina en consonante", ["papel", "reloj", "vaso", "sillón", "mural", "faro", "tambor", "guante", "pan", "molino"], word => new Set(word.match(/[aeiou]/g) || []).size === 2 && /[^aeiou]$/.test(word)],
    ["Tiene una sola letra repetida", ["casa", "silla", "café", "luna", "cuchara", "rotor", "moneda", "remera", "barco", "pelota"], word => [...new Set(word)].filter(char => word.indexOf(char) !== word.lastIndexOf(char)).length === 1]
  ];
  function beginDoor(s) {
    s.player = s.round % s.players.length; s.phase = "try"; s.examples = []; s.attempts = 0;
    s.rule = Kit.drawIndexes(s, "reglas-patovica", doorCards, 1, undefined, card => card[0])[0];
    s.tryBudget = Kit.take(s, "pruebas-de-puerta", [2, 3, 4]);
  }
  add("hipotesis", "patovica", "Patovica", {
    start(s) { s.round = 0; beginDoor(s); },
    screen(s) {
      const [rule, words, valid] = doorCards[s.rule];
      const samples = words.slice(0, 5);
      const verdict = word => word + (valid(norm(word)) ? " · entra" : " · queda afuera");
      const evidence = list(samples.slice(0, 3).map(verdict).concat(s.examples.map(verdict)));
      if (s.phase === "try") return {
        title: "Prueba " + s.players[s.player], body: evidence + helper("Podés proponer " + (s.tryBudget ?? 5) + " casos. Después clasificá tres nuevos."),
        fields: s.attempts < (s.tryBudget ?? 5) ? [textField("word", "¿Qué objeto querés probar?", 30)] : undefined,
        accept({ word }) {
          if (!/^[\p{L}]+$/u.test(word)) return "Probá con una sola palabra.";
          if (s.examples.some(term => norm(term) === norm(word))) return "Ese caso ya se probó.";
          s.examples.push(word); s.attempts++;
        },
        buttons: ["Clasificar los tres casos"], choose() {
          s.cases = words.filter(term => !samples.slice(0, 3).includes(term) && !s.examples.some(example => norm(example) === norm(term))).slice(0, 3);
          if (s.cases.length < 3) s.cases = [...new Set([...s.cases, ...["lampara", "bicicleta", "guante", "arbol", "sol", "taza", "tiza", "piano", "cohete", "mosaico"].filter(term => !s.examples.some(example => norm(example) === term))])].slice(0, 3);
          s.phase = "test";
        },
        bot: () => s.attempts ? ["pick", 0] : ["form", { word: "ropero" }]
      };
      if (s.phase === "test") return {
        title: "Mostrá tu hipótesis", body: evidence, fields: s.cases.map((term, i) => pickField("w" + i, term, ["Entra", "Queda afuera"])),
        accept(values) {
          s.correct = s.cases.filter((term, i) => valid(norm(term)) === (values["w" + i] === 0)).length;
          if (s.correct === 3) s.scores[s.player] += 3;
          s.phase = "result";
        }
      };
      return nextButton(s, callout("Regla", rule) + list(s.cases.map(verdict)) + helper(s.correct + " de 3 correctos."), () => end(s, beginDoor));
    }
  });

  const couchRules = [
    ["Respondé como quien está a tu derecha.", "Respondé como quien está a tu izquierda."],
    ["Respondé como vos, pero hablando de ayer.", "Respondé como vos, pero hablando de mañana."],
    ["Respondé hablando en plural.", "Respondé hablando como una sola persona y en tercera persona."],
    ["En cada respuesta nombrá algo de una cocina.", "En cada respuesta nombrá algo del baño."]
  ];
  function beginCouch(s) {
    s.detective = s.round % s.players.length; s.witnesses = seats(s).filter(i => i !== s.detective);
    s.rule = Kit.drawIndexes(s, "reglas-divan", couchRules, 1)[0]; s.fake = Kit.pick(s.witnesses, rng(s));
    s.cursor = 0; s.phase = "role";
  }
  add("hipotesis", "divan", "Diván", {
    start(s) { s.round = 0; beginCouch(s); },
    screen(s) {
      const seat = s.witnesses[s.cursor];
      if (s.phase === "role") return {
        private: seat, tag: "Tu forma de contestar", body: callout("Regla privada", couchRules[s.rule][Number(seat === s.fake)]),
        buttons: ["Entendido"], choose() { if (++s.cursor === s.witnesses.length) s.phase = "ask"; }
      };
      if (s.phase === "ask") return {
        title: "Pregunta " + s.players[s.detective], body: helper("Hacé preguntas abiertas a " + s.witnesses.map(i => s.players[i]).join(", ") + ". Ejemplo: «¿Qué harías con una tarde libre?».") + timer(60),
        buttons: ["Estoy para adivinar"], choose: () => { s.phase = "guess"; }
      };
      if (s.phase === "guess") return {
        private: s.detective, fields: [pickField("rule", "¿Cuál es la regla general?", couchRules.map(pair => pair[0])),
          pickField("fake", "¿Quién usa una regla distinta?", labels(s.players, s.witnesses), true)],
        accept({ rule, fake }) { s.scores[s.detective] += 3 * Number(rule === s.rule) + 2 * Number(fake === s.fake); s.phase = "result"; }
      };
      return nextButton(s, callout("Regla general", couchRules[s.rule][0]) + callout("Regla de " + s.players[s.fake], couchRules[s.rule][1]), () => end(s, beginCouch));
    }
  });

  const headlines = ["Vecinos inauguran un museo dedicado a…", "Una aerolínea empieza a cobrar extra por…", "Un perro se convierte en presidente del consorcio después de…", "La escuela cancela el acto porque…",
    "Un barrio inaugura su primera feria con una sola regla…", "Se agota en cinco minutos un libro sin título porque…", "El colectivo cambia de recorrido cuando…",
    "El club abre una tribuna nueva y sólo deja entrar a quienes…", "Un jurado entrega dos premios iguales después de…"];
  function beginHeadline(s) { s.phase = "write"; s.cursor = 0; s.replies = []; s.votes = []; s.guesses = []; }
  add("titulares-manana", "firma-oculta", "Firma Oculta", {
    start(s) { s.round = 0; s.deck = Kit.draw(s, "firma-oculta", headlines, 3); s.headlineLimits = Kit.draw(s, "titulares-cortos", [5, 6, 7, 8, 9], 3); beginHeadline(s); },
    screen(s) {
      const prompt = callout("Completá el titular", s.deck[s.round]);
      if (s.phase === "write") return {
        private: s.cursor, body: prompt + (s.headlineLimits ? helper("Hasta " + s.headlineLimits[s.round] + " palabras. Evitá tus muletillas.") : ""), fields: [textField("line", "Remate anónimo", 125)],
        accept({ line }) {
          if (s.headlineLimits && line.split(/\s+/).length > s.headlineLimits[s.round]) return "El remate supera el límite de palabras.";
          s.replies.push({ line, author: s.cursor });
          if (++s.cursor === s.players.length) { s.cursor = 0; s.replies = shuffle(s.replies, rng(s)); s.phase = "vote"; }
        }
      };
      if (s.phase === "vote") {
        const eligible = s.replies.map((_, i) => i).filter(i => s.replies[i].author !== s.cursor);
        const crew = seats(s).filter(i => i !== s.cursor);
        return {
          private: s.cursor, body: prompt + list(s.replies.map((row, i) => (i + 1) + " · " + row.line)),
          fields: [pickField("vote", "Tu favorito", eligible.map(i => ({ value: i, label: "Remate " + (i + 1) }))),
            ...eligible.map(i => pickField("author" + i, "¿Quién hizo el remate " + (i + 1) + "?", labels(s.players, crew), true))],
          accept(values) {
            const guesses = eligible.map(i => values["author" + i]);
            if (new Set(guesses).size !== guesses.length) return "Asigná una persona diferente a cada titular.";
            s.votes.push(values.vote);
            s.guesses.push(eligible.filter((id, i) => s.replies[id].author === guesses[i]));
            if (++s.cursor < s.players.length) return;
            s.guesses.forEach((hits, author) => { s.scores[author] += hits.length; });
            s.replies.forEach((row, id) => {
              const votes = s.votes.filter(v => v === id).length;
              s.scores[row.author] += votes + Number(votes > 0 && !s.guesses.some(hits => hits.includes(id)));
            });
            s.phase = "result";
          },
          bot: () => ["form", { vote: eligible[0], ...Object.fromEntries(eligible.map((id, i) => ["author" + id, crew[i]])) }]
        };
      }
      return nextButton(s, prompt + list(s.replies.map(row => row.line + " · de " + s.players[row.author])), () => finishRound(s, s.deck.length, beginHeadline));
    }
  });
})();

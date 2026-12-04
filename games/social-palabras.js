"use strict";

(() => {
  const { flow, register, callout, helper, list, pickField, textField, numField, seats, labels, norm, shuffle, rng, timer } = Kit;
  const { mode, nextButton, finishRound, counts, top } = Kit.social;
  const words = [
    ["ascensor", "objeto", "Es una cabina", "Se usa principalmente al aire libre"],
    ["biblioteca", "lugar", "Tiene estantes", "La mayoría va a hacer deporte"],
    ["paraguas", "objeto", "Suele ser plegable", "Normalmente se usa debajo del agua"],
    ["improvisar", "verbo", "No requiere guion", "Hace falta planear cada paso"],
    ["bostezar", "verbo", "A veces se contagia", "Requiere un instrumento"],
    ["carpincho", "animal", "Nada bien", "Tiene alas grandes"]
  ];
  function beginFront(s) {
    const n = s.players.length;
    s.actor = s.round % n; s.guide = (s.actor + 1) % n; s.spy = (s.actor + 2) % n;
    s.clues = []; s.tokens = 8; s.solved = false; s.used = false; s.phase = "guide";
  }
  register(flow({
    id: "frente-alto", title: "Frente en Alto", category: "Ingenio", glyph: "🎫", color: "#d0d4fc",
    options: mode("Formato", "Pistas", "Interferencia"),
    summary: "Administrá ocho fichas para descubrir lo que la mesa tiene en mente.",
    rules: ["Una pregunta de sí o no, una comparación o un intento cuesta una ficha. Una respuesta de una palabra cuesta tres.", "Si acertás, sumás dos más las fichas que sobren.", "En Interferencia otra persona puede colar un señuelo y podés gastar una ficha para auditar."],
    start(s) { s.round = 0; s.deck = shuffle(words, rng(s)); beginFront(s); },
    screen(s) {
      const [answer, category, clue, decoy] = s.deck[s.round];
      const interference = s.opts.mode === 1;
      const help = helper("Pistas para " + s.players[s.actor] + " · " + s.tokens + " fichas." + (category === "verbo" ? " Usá «hacer eso» en tus preguntas." : ""));
      const ledger = list(s.clues.map(row => row.text));
      const close = () => {
        if (s.solved) s.scores[s.actor] += s.tokens + 2;
        if (s.used && !s.solved && s.clues.some(row => row.fake && !row.audited)) s.scores[s.spy] += 2;
        s.phase = "result";
      };
      const addClue = (text, fake = false) => { s.clues.push({ text, fake, audited: false }); s.phase = s.tokens ? "query" : "last"; };
      if (s.phase === "guide") return {
        private: s.guide, tag: "Guía · guardá el secreto", body: callout(category, answer) + helper("Vas a contestar las preguntas de la persona que adivina."),
        buttons: ["Guardé el concepto"], choose: () => { s.phase = interference ? "spy" : "query"; }
      };
      if (s.phase === "spy") return {
        private: s.spy, tag: "Informante", body: callout("Señuelo", decoy) + helper("Podés insertar esta pista en lugar de la siguiente, una vez."),
        buttons: ["Listo"], choose: () => { s.phase = "query"; }
      };
      if (s.phase === "query") {
        const actions = ["Pregunta cerrada", "Comparación", ...(s.tokens >= 3 ? ["Pregunta abierta"] : []), "Arriesgar", ...(interference && s.clues.some(c => !c.audited) ? ["Auditar"] : []), "Pasar"];
        return { title: "Adivina " + s.players[s.actor], body: help + ledger, buttons: actions, choose(index) {
          const action = actions[index];
          if (action === "Pasar") { close(); return; }
          if (action === "Arriesgar") { s.phase = "guess"; return; }
          if (action === "Auditar") { s.phase = "audit"; return; }
          s.kind = action; s.tokens -= action === "Pregunta abierta" ? 3 : 1;
          s.phase = interference && !s.used ? "interfere" : "reply";
        } };
      }
      if (s.phase === "interfere") return {
        private: s.spy, tag: "Turno del informante", body: callout("Señuelo disponible", decoy),
        buttons: ["Dejar contestar", "Colar señuelo"], choose: i => { if (!i) s.phase = "reply"; else { s.used = true; addClue(decoy, true); } }
      };
      if (s.phase === "reply") return {
        title: s.players[s.guide] + " responde", tag: s.kind, body: help + helper("Hagan la pregunta en voz alta. Anotá la respuesta breve, sin mostrar el concepto."),
        fields: [textField("reply", "Respuesta", 65)], accept({ reply }) {
          if (s.kind === "Pregunta cerrada" && !["si", "no"].includes(norm(reply))) return "Anotá sí o no.";
          if (s.kind === "Pregunta abierta" && reply.split(/\s+/).length !== 1) return "La respuesta abierta tiene una sola palabra.";
          addClue(reply);
        }, bot() { return ["form", { reply: s.kind === "Pregunta cerrada" ? "Sí" : clue.split(" ")[0] }]; }
      };
      if (s.phase === "audit") return {
        title: "Elegí una pista para auditar", body: ledger,
        fields: [pickField("index", "Pista", s.clues.flatMap((row, i) => row.audited ? [] : [{ value: i, label: row.text }]))],
        accept({ index }) {
          const row = s.clues[index]; s.tokens--; row.audited = true;
          if (row.fake) { s.tokens++; s.scores[s.actor]++; row.text += " · señuelo"; }
          else row.text += " · verificada";
          s.phase = s.tokens ? "query" : "last";
        }
      };
      if (s.phase === "guess") return {
        title: "Arriesga " + s.players[s.actor], body: help + ledger, fields: [textField("guess", "Concepto")],
        accept({ guess }) {
          s.tokens--; s.solved = norm(guess) === norm(answer);
          if (s.solved) close(); else s.phase = s.tokens ? "query" : "last";
        }, bot: () => ["form", { guess: answer }]
      };
      if (s.phase === "last") return { title: "Se acabaron las fichas", body: ledger, buttons: ["Revelar concepto"], choose: close };
      return nextButton(s, callout("Concepto", answer) + ledger, () => finishRound(s, Math.min(s.deck.length, s.players.length), beginFront));
    }
  }));

  const taboo = [
    ["ascensor", ["piso", "subir", "botón", "edificio", "cabina", "bajar"]],
    ["heladera", ["frío", "comida", "puerta", "cocina", "hielo", "enfriar"]],
    ["semáforo", ["rojo", "verde", "calle", "luz", "autos", "esquina"]],
    ["paraguas", ["lluvia", "mojar", "mango", "abrir", "agua", "tormenta"]],
    ["valija", ["viaje", "ropa", "ruedas", "avión", "equipaje", "guardar"]],
    ["pochoclo", ["cine", "maíz", "película", "choclo", "sal", "explotar"]]
  ];
  function beginTaboo(s) { s.phase = "block"; s.blocked = []; }
  register(flow({
    id: "tabu-armado", title: "Tabú Armado", category: "Palabras y actuación", glyph: "🚫", min: 4, color: "#f5c1d1",
    summary: "El otro equipo elige las palabras que no podés decir en tu pista.",
    rules: ["El rival bloquea tres palabras de seis. Tu equipo adivina mientras marcás pistas en voz alta.", "Acierto: 1 punto. Si usás una palabra prohibida, el punto es del rival.", "Pasar no vale puntos. Juegan el mismo número de tarjetas."],
    start(s) { s.round = 0; s.deck = shuffle(taboo, rng(s)); beginTaboo(s); },
    screen(s) {
      const [word, pool] = s.deck[s.round], team = s.round % 2;
      const members = seats(s).filter(i => i % 2 === team), rivals = seats(s).filter(i => i % 2 !== team);
      const actor = members[Math.floor(s.round / 2) % members.length], guard = rivals[Math.floor(s.round / 2) % rivals.length];
      const clue = callout("Palabra", word) + list(s.blocked.map(i => "Prohibida · " + pool[i]));
      if (s.phase === "block") return {
        private: guard, tag: "Equipo rival · armá el tabú", body: callout("Palabra", word),
        fields: [0, 1, 2].map(i => pickField("w" + i, "Prohibida " + (i + 1), pool, true)),
        accept(values) {
          if (new Set(Object.values(values)).size !== 3) return "Elegí tres palabras distintas.";
          s.blocked = Object.values(values); s.phase = "speak";
        }, bot: () => ["form", { w0: 0, w1: 1, w2: 2 }]
      };
      if (s.phase === "speak") return {
        private: actor, tag: "Pistas · equipo " + (team + 1), body: clue + helper("Adivinan " + members.filter(i => i !== actor).map(i => s.players[i]).join(", ") + ". Mantené la pantalla fuera de su vista.") + timer(35),
        buttons: ["Cerrar tarjeta"], choose: () => { s.phase = "judge"; }
      };
      if (s.phase === "judge") return {
        title: "¿Qué pasó?", tag: "Fallo de la mesa", body: clue,
        buttons: ["Adivinaron", "Dijo una prohibida", "Pasó"], choose(i) {
          if (i < 2) (i ? rivals : members).forEach(seat => s.scores[seat]++);
          s.outcome = ["Acierto del equipo " + (team + 1), "Punto para el equipo rival", "Pasaron"][i];
          s.phase = "result";
        }
      };
      return nextButton(s, helper(s.outcome), () => finishRound(s, s.deck.length, beginTaboo));
    }
  }));

  const categories = [
    ["Meses del año", "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre"],
    ["Signos del zodíaco occidental", "aries tauro geminis cancer leo virgo libra escorpio sagitario capricornio acuario piscis"],
    ["Animales del horóscopo chino", "rata buey tigre conejo dragon serpiente caballo cabra mono gallo perro cerdo"],
    ["Países de América del Sur", "argentina bolivia brasil chile colombia ecuador guyana paraguay peru surinam uruguay venezuela"]
  ];
  function beginPirate(s) {
    s.phase = "bid"; s.actor = s.round % s.players.length; s.passes = []; s.bid = 0; s.bidder = -1; s.challenger = -1;
  }
  register(flow({
    id: "barco-pirata", title: "Barco Pirata", category: "Ingenio", glyph: "🏴‍☠️", color: "#d8caf3",
    summary: "Subí la cantidad de ejemplos que prometés o desafiá al que se agrandó.",
    rules: ["Podés subir, plantarte o desafiar la mejor oferta.", "La mejor oferta se prueba con cuatro segundos por ejemplo. Cumplir suma 2. Fallar resta 1.", "Quien desafía suma 2 si hay fallo y pierde 1 si la apuesta se cumple."],
    start(s) { s.round = 0; s.deck = shuffle(categories, rng(s)); beginPirate(s); },
    screen(s) {
      const [category, bank] = s.deck[s.round];
      const approved = bank.split(" ");
      const subject = callout("Categoría", category);
      const settle = ok => {
        s.scores[s.bidder] += ok ? 2 : -1;
        if (s.challenger >= 0) s.scores[s.challenger] += ok ? -1 : 2;
        s.ok = ok; s.phase = "result";
      };
      if (s.phase === "bid") {
        const next = () => {
          const remaining = seats(s).filter(i => i !== s.bidder && !s.passes.includes(i));
          if (!remaining.length) { s.phase = s.bid ? "prove" : "result"; return; }
          s.actor = [...remaining, ...remaining.map(i => i + s.players.length)].find(i => i > s.actor) % s.players.length;
        };
        const eligible = seats(s).filter(i => i !== s.bidder);
        return {
          title: "Oferta de " + s.players[s.actor], body: subject + helper(s.bid ? s.players[s.bidder] + " promete " + s.bid + "." : "Todavía no hay oferta."),
          fields: s.bid < approved.length ? [numField("bid", "¿Cuántos ejemplos prometés?", s.bid + 1, approved.length)] : undefined,
          accept({ bid }) { s.bid = bid; s.bidder = s.actor; if (bid === approved.length) s.phase = "prove"; else next(); },
          buttons: ["Me planto", ...(s.bid ? eligible.map(i => s.players[i] + " desafía") : [])],
          choose(i) { if (!i) { s.passes.push(s.actor); next(); } else { s.challenger = eligible[i - 1]; s.phase = "prove"; } },
          bot: () => s.bid ? ["pick", "1"] : ["form", { bid: 4 }]
        };
      }
      if (s.phase === "prove") return {
        title: "Responde " + s.players[s.bidder], body: subject + helper(s.bid + " ejemplos distintos. Díganlos en voz alta y anótenlos separados por comas.") + timer(s.bid * 4),
        fields: [textField("answers", "Ejemplos separados por comas", 220)], accept({ answers }) {
          const aliases = { setiembre: "septiembre", escorpion: "escorpio", bufalo: "buey", oveja: "cabra", chancho: "cerdo", suriname: "surinam" };
          const written = answers.split(",").map(norm).filter(Boolean).map(term => Object.hasOwn(aliases, term) ? aliases[term] : term);
          s.given = [...new Set(written)].filter(term => approved.includes(term));
          settle(s.given.length >= s.bid);
        },
        buttons: ["Se acabó el tiempo o pasó"], choose: () => { s.given = []; settle(false); },
        bot: () => ["form", { answers: approved.slice(0, s.bid).join(", ") }]
      };
      return nextButton(s, subject + helper(s.bid ? (s.ok ? "Apuesta cumplida" : "Apuesta fallida") + " · " + s.given.length + " ejemplos válidos." : "Pasó toda la mesa."), () => finishRound(s, s.deck.length, beginPirate));
    }
  }));

  const syllables = [
    ["taza","ta","za"], ["zapato","za","to"], ["zapatero","za","ro"], ["tomate","to","te"], ["tortuga","tor","ga"],
    ["toro","to","ro"], ["ropa","ro","pa"], ["roca","ro","ca"], ["pato","pa","to"], ["patata","pa","ta"], ["pava","pa","va"],
    ["caballo","ca","llo"], ["camisa","ca","sa"], ["canasta","ca","ta"], ["llovizna","llo","na"], ["naranja","na","ja"],
    ["jabón","ja","bon"], ["jarra","ja","rra"], ["salero","sa","ro"], ["sapo","sa","po"], ["sanidad","sa","dad"], ["pomada","po","da"],
    ["dado","da","do"], ["dominó","do","no"], ["nota","no","ta"], ["noche","no","che"], ["cheque","che","que"],
    ["queso","que","so"], ["soga","so","ga"], ["sopa","so","pa"], ["gato","ga","to"], ["gacela","ga","la"],
    ["lata","la","ta"], ["laguna","la","na"], ["teatro","te","tro"], ["tesoro","te","ro"], ["trompeta","trom","ta"],
    ["trofeo","tro","o"], ["oso","o","so"], ["oveja","o","ja"], ["vaca","va","ca"], ["vaso","va","so"],
    ["tabaco","ta","co"], ["cometa","co","ta"], ["cocina","co","na"]
  ];
  function beginSyllable(s) {
    s.current = [0, 36, 25, 39][s.round]; s.used = [s.current]; s.owner = (s.round + s.players.length - 1) % s.players.length;
    s.actor = s.round % s.players.length; s.played = 0; s.phase = "play"; s.syllableNote = "";
  }
  register(flow({
    id: "silaba-trampa", title: "Sílaba Trampa", category: "Palabras y actuación", glyph: "🪤", color: "#fbe4ab",
    summary: "Dejá una última sílaba difícil y duplicá su valor si lográs salir de una trampa.",
    rules: ["La palabra nueva empieza con la última sílaba de la anterior. Esta edición usa un mazo cerrado y no permite repetir.", "Una trampa resuelta vale el doble. Si pasás, quien dejó la trampa cobra su valor.", "Una palabra con final sin salida queda fuera."],
    start(s) { s.round = 0; beginSyllable(s); },
    screen(s) {
      const [last, , end] = syllables[s.current];
      const matching = key => syllables.flatMap(([, first], i) => first === key && !s.used.includes(i) ? [i] : []);
      const choices = matching(end).filter(i => matching(syllables[i][2]).some(j => i !== j));
      const value = count => count > 3 ? 0 : count > 0 ? 4 - count : 0;
      const worth = value(matching(end).length);
      const advance = () => { if (++s.played === s.players.length * 2) s.phase = "result"; s.owner = s.actor; s.actor = (s.actor + 1) % s.players.length; };
      const pass = () => { s.scores[s.owner] += worth; s.syllableNote = s.players[s.owner] + " cobra " + worth + "."; s.phase = "result"; };
      if (s.phase === "play" && choices.length) return {
        title: "Sigue " + s.players[s.actor], body: callout(last, "Empezá con «" + end + "».") +
          helper("Trampa actual · " + worth + " pts. " + s.syllableNote) +
          list([...new Set(syllables.map(([, , tail]) => tail))].map(tail => [tail, value(matching(tail).length)]).filter(([, points]) => points).map(([tail, points]) => tail + " · " + points + " pts")) + timer(15),
        fields: [textField("word", "Escribí una continuación", 28)],
        accept({ word }) {
          const i = choices.find(index => norm(syllables[index][0]) === norm(word));
          if (i === undefined) return "Esa palabra no está disponible en el mazo o deja la cadena sin salida.";
          s.scores[s.actor] += worth * 2; s.syllableNote = "Última respuesta · " + worth * 2 + " pts.";
          s.current = i; s.used.push(i); advance();
        }, buttons: ["Pasar o se acabó el tiempo"], choose: pass, bot: () => ["form", { word: syllables[choices[0]][0] }]
      };
      if (s.phase === "play") return { title: "Se cerró la cadena", body: helper("No quedan continuaciones que puedan seguir creciendo."), buttons: ["Cerrar ronda"], choose: () => { s.phase = "result"; } };
      return nextButton(s, list(s.used.map(i => syllables[i][0])) + helper(s.syllableNote), () => finishRound(s, 4, beginSyllable));
    }
  }));

  const stopCards = [
    ["M", [["Frutas", "manzana mango mandarina melon mora membrillo"], ["Animales", "mono morsa murcielago mariposa mapache mofeta"]]],
    ["P", [["Animales", "perro pato pingüino puma pantera pulpo paloma pavo"], ["Comidas", "pizza pan pastas pasta papas pastel panqueque pochoclo polenta"]]],
    ["C", [["Frutas", "cereza ciruela coco caqui chirimoya"], ["Animales", "caballo conejo canario cebra carpincho canguro cocodrilo"]]],
    ["T", [["Animales", "tigre tortuga tiburon tero tucan topo tapir"], ["Comidas", "tarta tortilla tostada tallarines tamal taco tiramisu"]]]
  ];
  function beginStop(s) { s.cursor = 0; s.replies = []; s.phase = "answer"; }
  register(flow({
    id: "ni-tan-raro", title: "Ni Tan Raro", category: "Palabras y actuación", glyph: "🧩", color: "#bfdaca",
    summary: "Pensá palabras que se le ocurran a un par de amigos. Si las pone toda la mesa, no valen.",
    rules: ["Completá categorías con la letra de la ronda. Se corrige con un banco cerrado.", "Coincidir con una o dos personas más vale 3. Una respuesta única u otra coincidencia no unánime vale 1.", "Si toda la mesa escribe lo mismo o la respuesta no está en el mazo, vale 0."],
    start(s) { s.round = 0; s.deck = shuffle(stopCards, rng(s)); beginStop(s); },
    screen(s) {
      const [letter, rows] = s.deck[s.round], prompt = callout("Letra", letter);
      if (s.phase === "answer") return {
        private: s.cursor, body: prompt + helper("Poné un guion si querés dejar un casillero vacío."),
        fields: rows.map(([title], i) => textField("word" + i, title, 40)),
        accept(values) {
          s.replies.push(rows.map((_, i) => norm(values["word" + i])));
          if (++s.cursor < s.players.length) return;
          s.delta = s.replies.map(reply => reply.map((word, i) => {
            if (!rows[i][1].split(" ").map(norm).includes(word)) return 0;
            const amount = s.replies.filter(other => other[i] === word).length;
            return amount === s.players.length ? 0 : amount === 2 || amount === 3 ? 3 : 1;
          }));
          s.delta.forEach((row, i) => { s.scores[i] += row.reduce((sum, value) => sum + value, 0); });
          s.phase = "result";
        }, bot(r) { return ["form", Object.fromEntries(rows.map(([, bank], i) => ["word" + i, Kit.pick(bank.split(" "), r)]))]; }
      };
      return nextButton(s, prompt + list(s.replies.map((reply, seat) => s.players[seat] + " · " + reply.map((word, i) => word + " (" + s.delta[seat][i] + " pts)").join(" / "))), () => finishRound(s, s.deck.length, beginStop));
    }
  }));

  const chainCards = [
    ["El portero trajo una bicicleta", "milanesa"], ["Una valija apareció arriba del colectivo", "pingüino"],
    ["El vecino reservó la terraza para ver la lluvia", "guitarra"], ["Un loro se aprendió el timbre del colegio", "paraguas"],
    ["El panadero encontró un mapa doblado en una maceta", "tortuga"]
  ];
  function beginChain(s) {
    s.order = seats(s).map(i => (i + s.round) % s.players.length); s.spy = Kit.pick(s.order.slice(1, -1), rng(s));
    s.cursor = 0; s.logs = []; s.votes = []; s.phase = "relay";
  }
  register(flow({
    id: "cadena-pinchada", title: "Cadena Pinchada", category: "Engaño", glyph: "⛓️", color: "#f2cee0",
    options: mode("Canal", "Texto de memoria", "Susurro", "Mímica", "Sin saboteador"),
    summary: "Pasá una frase de memoria. Alguien quiere que al último le llegue una palabra de más.",
    rules: ["Cada eslabón reconstruye lo que recibió, de memoria, por susurro o mediante mímica.", "Un saboteador intenta colar una palabra hasta el final. Después se vota dónde entró el cambio.", "Hay un modo cooperativo sin saboteador."],
    start(s) { s.round = 0; s.deck = shuffle(chainCards, rng(s)).slice(0, 3); beginChain(s); },
    screen(s) {
      const [original, target] = s.deck[s.round], who = s.order[s.cursor], format = s.opts.mode || 0, coop = format === 3;
      const incoming = s.cursor ? s.logs[s.cursor - 1] : original;
      const move = text => {
        s.logs.push(text);
        if (++s.cursor === s.players.length) { s.cursor = 0; s.phase = coop ? "judge" : "vote"; }
        else s.phase = format === 1 || format === 2 ? "show" : "relay";
      };
      if (s.phase === "show") return {
        private: s.order[s.cursor - 1], tag: format === 1 ? "Susurrá" : "Hacé mímica",
        body: callout("Pasale a " + s.players[who], incoming),
        buttons: ["Ya se lo pasé"], choose: () => { s.phase = "record"; }
      };
      if (s.phase === "relay" || s.phase === "record") {
        const mission = !coop && who === s.spy ? callout("Tu misión secreta", "Hacé llegar «" + target + "» hasta el final.") : "";
        if (s.phase === "relay" && s.cursor > 0) return {
          private: who, body: callout("Memorizá", incoming) + mission,
          buttons: ["Ocultar y escribir"], choose: () => { s.phase = "record"; s.stay = true; }
        };
        return {
          private: who, body: (s.cursor ? "" : callout("Frase original", original)) + mission,
          fields: [textField("text", s.cursor ? "¿Qué recibiste? Reconstruí la frase." : "Escribí la frase para pasarla", 140),
            ...(!coop && who === s.spy ? [textField("outgoing", "Frase que vas a pasar", 140)] : [])],
          accept({ text, outgoing }) { (s.heard ||= [])[s.cursor] = text; move(outgoing || text); },
          bot: () => ["form", { text: incoming, outgoing: incoming + " " + target }]
        };
      }
      const trace = callout("Frase inicial", original) + list(s.logs.map((text, i) => s.players[s.order[i]] + " · " + (s.heard[i] === text ? text : "recibió «" + s.heard[i] + "» y pasó «" + text + "»")));
      if (s.phase === "vote") return {
        private: s.cursor, body: trace,
        fields: [pickField("who", "¿Quién metió el cambio a propósito?", labels(s.players, s.order.slice(1, -1)))],
        accept(values) {
          s.votes.push(values.who);
          if (++s.cursor < s.players.length) return;
          const votes = top(counts(s.votes, s.players.length));
          const arrived = norm(s.logs.at(-1)).split(/[^\p{L}]+/u).includes(norm(target));
          if (arrived) s.scores[s.spy] += 2 + Number(votes.length !== 1 || votes[0] !== s.spy);
          s.votes.forEach((vote, i) => { if (i !== s.spy && vote === s.spy) s.scores[i]++; });
          s.phase = "result";
        }
      };
      if (s.phase === "judge") return {
        title: "¿Sobrevivió la idea principal?", body: trace,
        buttons: ["Sigue intacta", "Cambió"], choose(i) { if (i === 0) s.scores = s.scores.map(value => value + 1); s.phase = "result"; }
      };
      return nextButton(s, trace + (coop ? "" : callout("Saboteó " + s.players[s.spy], target)), () => {
        s.heard = []; finishRound(s, s.deck.length, beginChain);
      });
    }
  }));
})();

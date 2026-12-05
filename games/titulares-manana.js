"use strict";

/* Titulares del Mañana: cada editor escribe un titular con una línea editorial secreta; se vota el más gracioso y se adivina el estilo ajeno. */
(() => {
  const ROUNDS = 3;
  const SCENES = [
    "Un gato sentado en el sillón del despacho de un ministro, con corbata.", "Una fila enorme de personas esperando frente a una heladería cerrada.",
    "Un colectivo detenido en medio de una plaza, con todos los pasajeros afuera mirando hacia arriba.", "Un perro disfrazado de bombero apagando una parrilla.",
    "Una estatua con un paraguas abierto y un cartel que dice «vuelvo en 5 minutos».", "Una abuela ganando una carrera de cochecitos de supermercado.",
    "Un cartel de «Se alquila» colgado de una nube.", "Un ascensor lleno de globos que llega al piso 13 con una sola persona dormida.",
    "Una pizzería con una cola de palomas esperando turno.", "Un señor cruzando la calle con un sillón atado a la espalda.",
    "Una plaza donde todos los bancos amanecieron dados vuelta.", "Un nene entregándole un diploma a un loro frente a un auditorio lleno.",
    "Un semáforo en rojo que lleva toda la tarde esperando a que alguien cruce.",
    "Una hilera de patos siguiendo a un cartero en bicicleta.",
    "Un señor leyendo el diario en el techo de un auto estacionado.",
    "Un conjunto de chicos haciendo cola para saludar a un espantapájaros.",
    "Una moto con sidecar llevando un piano por la avenida.",
    "Un colectivo que se detiene para que suba un caballo con pasaje.",
    "Un mozo sirviendo café a una estatua en la puerta de un bar.",
    "Una escalera de bomberos apoyada contra la luna, en un dibujo callejero.",
    "Una maestra dando clase a un grupo de gansos en la vereda.",
    "Un cartel luminoso que dice «cerrado por vacaciones» frente a un banco lleno de gente.",
    "Un grupo de vecinos regando una plaza con baldes en plena lluvia.",
    "Un tren que sale de la estación con un solo pasajero y una orquesta.",
    "Una abuela despegando en un monopatín eléctrico frente a la comisaría.",
    "Un taxi con un acuario en el asiento de atrás y un pez al volante.",
    "Un partido de fútbol en una terraza donde la pelota es una sandía.",
    "Un perro firmando autógrafos en la puerta de una librería.",
    "Un edificio entero decorado con medias colgadas de todas las ventanas.",
    "Un camión de mudanza llevando una casa completa por la ruta.",
    "Una bicicleta fija conectada a una radio que solo suena cuando alguien pedalea.",
    "Un cajero automático que entrega flores en lugar de billetes.",
    "Un puente de madera cerrado por una reunión de caracoles.",
    "Una peluquería para dinosaurios inflables en un shopping.",
    "Un ascensor que sube solo hasta el piso donde hay una fiesta de disfraces.",
    "Un grupo de turistas fotografiando un charco con forma de mapa."
  ];
  const STYLES = [
    { name: "Diario amarillista", tip: "Catástrofe, MAYÚSCULAS y exageración." }, { name: "Revista de chimentos", tip: "Rumores, «fuentes cercanas» y escándalo." },
    { name: "Suplemento económico", tip: "Términos técnicos: inflación, mercado, tasas." }, { name: "Diario deportivo fanático", tip: "Todo es una final del mundo." },
    { name: "Boletín oficial", tip: "Tono burocrático y solemne." }, { name: "Noticiero del campo", tip: "Cosecha, clima y precios del ganado." },
    { name: "Diario de autoayuda", tip: "Frases motivacionales y lecciones de vida." }, { name: "Crónica policial", tip: "Misterio, sospechosos y detalles macabros." },
    { name: "Revista de ciencia", tip: "Estudios, expertos y descubrimientos." }, { name: "Diario del interior", tip: "Tono tranquilo, local y cercano." },
    { name: "Gacetilla de espectáculos", tip: "Estrenos, alfombra roja y escándalos de famosos." }, { name: "Diario filosófico", tip: "Preguntas profundas sobre la existencia." },
    { name: "Suplemento de gastronomía", tip: "Sabores, recetas y críticas de restaurantes." }, { name: "Diario nostálgico", tip: "«Antes sí que había…» y recuerdos del barrio." }
  ];
  const LETTERS = "ABCDEFGHIJKL";

  function startRound(s) {
    const r = Kit.rng(s);
    s.scene = Kit.take(s, "escenas", SCENES);
    s.styles = Kit.sample(STYLES.map((_, i) => i), s.players.length, r);
    s.heads = s.players.map(() => "");
    s.order = Kit.shuffle(s.players.map((_, i) => i), r);
    s.votes = [];
    s.cursor = 0;
    s.phase = "write";
    s.result = null;
  }

  const letter = (s, seat) => LETTERS[s.order.indexOf(seat)];

  function settle(s) {
    const n = s.players.length;
    const humor = s.players.map(() => 0);
    const hits = s.players.map(() => 0);
    const deltas = s.players.map(() => 0);
    s.votes.forEach(vote => {
      humor[vote.best]++;
      deltas[vote.seat] += 0;
      Object.entries(vote.guesses).forEach(([author, style]) => {
        if (style === s.styles[author]) { hits[author]++; deltas[vote.seat] += 30; }
      });
    });
    s.players.forEach((_, seat) => {
      deltas[seat] += humor[seat] * 50;
      if (humor[seat] >= 2 && hits[seat] < (n - 1) / 2) deltas[seat] += 60;
    });
    deltas.forEach((d, i) => { s.scores[i] += d; });
    s.result = { humor, hits, deltas };
    s.phase = "result";
  }

  Kit.register({
    id: "titulares-manana", title: "Titulares del Mañana", category: "Creatividad", color: "#ffe48a", glyph: "📰",
    min: 4, max: 12, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Todos son editores de diarios rivales con un estilo secreto. Escribí el titular más gracioso sin delatar tu línea editorial.",
    rules: [
      "En Original, lean la escena y miren en privado qué línea editorial les tocó. Escribí un titular en un minuto dentro del límite de caracteres.",
      "Después se leen sin mostrar quién escribió cada uno. Votá el más gracioso entre los ajenos y elegí qué estilo creés que tenía cada titular.",
      "Cada voto de humor recibido vale cincuenta y cada estilo acertado treinta. También hay un bono si tu titular recibe al menos dos votos y menos de la mitad te descubre el estilo.",
      "En Firma Oculta, completá el titular con un remate. Votá uno ajeno y asigná una persona distinta a cada remate. Puntúan los votos, acertar autorías y gustar sin que nadie te reconozca."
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
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Portada" };
      if (s.phase === "write") {
        const seat = s.cursor;
        const style = STYLES[s.styles[seat]];
        return {
          title: s.players[seat], tag: "Tu línea editorial secreta", progress, private: seat,
          body: `${Kit.callout("La escena", s.scene)}${Kit.callout(style.name, style.tip)}${Kit.timer(60, "Escribir")}
            ${Kit.form("head", Kit.field("t", "Tu titular (máximo 75 caracteres)", 'maxlength="75" required'), "Enviar titular")}`
        };
      }
      const covers = s.order.map(seat => `<li><span><strong>${LETTERS[s.order.indexOf(seat)]}.</strong> ${Kit.esc(s.heads[seat])}</span></li>`).join("");
      if (s.phase === "covers") {
        return {
          title: "La portada de hoy", tag: "Titulares anónimos", progress,
          body: `${Kit.callout("Escena", s.scene)}<ul class="result-list">${covers}</ul>${Kit.helper("Lean los titulares en voz alta. Después cada uno vota en privado.")}<div>${Kit.btn("A votar", "vote")}</div>`
        };
      }
      if (s.phase === "vote") {
        const seat = s.cursor;
        const rows = s.order.filter(x => x !== seat);
        const options = STYLES.filter((_, i) => s.styles.includes(i)).map(style => ({ idx: STYLES.indexOf(style), name: style.name }));
        const selects = rows.map(x => `<label class="field" for="g-${x}">Estilo del titular ${LETTERS[s.order.indexOf(x)]}
          <select id="g-${x}" name="g${x}" required><option value="">Elegí…</option>${options.map(o => `<option value="${o.idx}">${Kit.esc(o.name)}</option>`).join("")}</select></label>`).join("");
        return {
          title: s.players[seat], tag: "Tu voto", progress, private: seat,
          body: `<ul class="result-list">${covers}</ul>${Kit.form("ballot", `${Kit.choices("best", "Titular más gracioso", rows.map(x => ({ value: x, label: LETTERS[s.order.indexOf(x)] })))}${selects}`, "Confirmar voto")}`
        };
      }
      const r = s.result;
      return {
        title: "Resultado de la portada", tag: "Se revelan los estilos", progress,
        body: `<ul class="result-list">${s.players.map((name, i) => `<li><span><strong>${Kit.esc(name)} · ${LETTERS[s.order.indexOf(i)]}</strong><small>${Kit.esc(STYLES[s.styles[i]].name)} · ${r.humor[i]} votos de humor · ${r.hits[i]}/${n - 1} adivinaron</small></span>
          <span class="points ${r.deltas[i] > 0 ? "gain" : ""}">+${r.deltas[i]}</span></li>`).join("")}</ul>
          <div>${Kit.btn(s.round + 1 === ROUNDS ? "Ver resultado final" : "Siguiente portada", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "head" && s.phase === "write") {
        const text = String(value.t ?? "").trim();
        if (!text) return "Escribí un titular.";
        if (text.length > 75) return "El titular no puede pasar de 75 caracteres.";
        s.heads[s.cursor] = text;
        s.cursor++;
        if (s.cursor >= n) s.phase = "covers";
      } else if (name === "vote" && s.phase === "covers") { s.phase = "vote"; s.cursor = 0; }
      else if (name === "ballot" && s.phase === "vote") {
        const seat = s.cursor;
        const best = Number(value.best);
        if (!(best >= 0 && best < n) || best === seat) return "Elegí el titular más gracioso (que no sea el tuyo).";
        const guesses = {};
        for (const x of Kit.others(n, seat)) {
          const g = Number(value["g" + x]);
          if (value["g" + x] === "" || value["g" + x] == null || !(g >= 0 && g < STYLES.length)) return "Adiviná el estilo de todos los titulares.";
          guesses[x] = g;
        }
        s.votes.push({ seat, best, guesses });
        s.cursor++;
        if (s.cursor >= n) settle(s);
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === ROUNDS) s.done = true;
        else { s.round++; startRound(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien mezcló más humor con mejor camuflaje editorial."); },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "write") return ["head", { t: "Titular número " + Kit.int(r, 999) }];
      if (s.phase === "covers") return ["vote", ""];
      if (s.phase === "vote") {
        const seat = s.cursor;
        const rows = Kit.others(n, seat);
        const v = { best: String(Kit.pick(rows, r)) };
        rows.forEach(x => { v["g" + x] = String(r() < 0.4 ? s.styles[x] : Kit.pick(s.styles, r)); });
        return ["ballot", v];
      }
      return ["next", ""];
    }
  });
})();

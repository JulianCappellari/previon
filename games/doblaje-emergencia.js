"use strict";

/* Doblaje de Emergencia: dos actores improvisan y los directores les mandan giros secretos al celu. */
(() => {
  const PLACES = ["una verdulería", "una entrevista de trabajo", "una sala de espera del dentista", "un ascensor trabado", "un casamiento", "una remisería de madrugada",
    "un kiosco a las 3 a. m.", "una reunión de consorcio", "un colectivo lleno", "un cumpleaños infantil"];
  const RELATIONS = ["Ex pareja que se cruza por casualidad", "Jefe y empleado nuevo", "Hermanos que no se hablan", "Vecinos que se odian",
    "Suegra y yerno", "Desconocidos que descubren que se llaman igual", "Socios de un negocio que está por quebrar", "Amigos que no se ven hace 20 años"];
  const TWISTS = ["Modo telenovela turca dramática.", "Sospechás que la otra persona es un espía.", "Te acabás de enamorar perdidamente.", "Hablás como un locutor deportivo.",
    "Estás por darle una noticia terrible, pero no podés decirla.", "Sos un fantasma y nadie debe notarlo.", "Todo lo que escuchás te parece sumamente gracioso.", "Tenés mucho miedo de la otra persona.",
    "Hablás en forma de rima.", "Creés que estás en una película de acción.", "Tenés un secreto enorme y lo vas soltando de a poco.", "Sos extremadamente educado, casi servil.",
    "Te quedaste sin voz y solo susurrás.", "Estás convencido de que sos famoso."];
  const MISSIONS = ["Decir la frase «¡qué lindo día para una excursión!».", "Lograr que la otra persona te dé algo imaginario.", "Hacer que la otra persona diga tu nombre en voz alta.",
    "Terminar la escena abrazados.", "Mencionar un animal exótico sin que parezca forzado.", "Lograr que el otro aplauda.", "Mencionar la palabra «paraguas» tres veces.",
    "Hacer una pregunta que el otro no pueda responder.", "Terminar la escena con una promesa solemne.", "Hacer que la otra persona se siente.", "Decir un número de teléfono inventado.", "Despedirte con una reverencia."];

  const ROUNDS_MAX = 4;
  const roundsFor = n => Math.min(ROUNDS_MAX, Math.ceil(n / 2));

  function startScene(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    s.pair = [(2 * s.round) % n, (2 * s.round + 1) % n];
    s.place = Kit.pick(PLACES, r);
    s.relation = Kit.pick(RELATIONS, r);
    s.missions = Kit.sample(MISSIONS, 2, r);
    s.twistSet = [];
    s.inj = 0;
    s.cursor = 0;
    s.phase = "brief";
    s.result = null;
  }

  Kit.register({
    id: "doblaje-emergencia", title: "Doblaje de Emergencia", category: "Creatividad", color: "#ffe48a", glyph: "🎭",
    min: 4, max: 10, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Dos personas improvisan una escena y el resto les manda giros secretos a uno solo de los actores.",
    rules: [
      "Cada escena tiene dos actores. La app da el lugar, la relación entre los personajes y una misión secreta de cierre para cada actor. Los demás son los Directores.",
      "Durante la escena de 90 segundos, los Directores eligen 3 giros. Cada giro se muestra en privado a uno solo de los actores, que debe adaptarse sin que su compañero sepa qué le tocó.",
      "Al terminar, la mesa decide si cada actor cumplió su misión (+80 cada uno) y califica la escena de 1 a 5 (+20 por punto para cada actor). Todos son actores en alguna escena."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.round = 0;
      startScene(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const total = roundsFor(n);
      const progress = { cur: s.round + 1, total, label: "Escena" };
      const [a, b] = s.pair;
      const pairText = s.players[a] + " y " + s.players[b];
      if (s.phase === "brief") {
        return {
          title: "En escena: " + pairText, tag: "Preparación", progress,
          body: `${Kit.callout("Lugar", s.place)}${Kit.callout("Relación entre los personajes", s.relation)}${Kit.helper("Los demás son Directores. Primero cada actor ve su misión secreta.")}<div>${Kit.btn("Ver misiones", "brief")}</div>`
        };
      }
      if (s.phase === "mission") {
        const seat = s.pair[s.cursor];
        return { title: s.players[seat], tag: "Tu misión secreta", progress, private: seat, body: `${Kit.callout("Antes de que suene la campana final, tenés que…", s.missions[s.cursor])}<div>${Kit.btn("Entendido", "ack")}</div>` };
      }
      if (s.phase === "scene") {
        return {
          title: "Escena: " + s.place, tag: "Giros enviados: " + s.inj + " de 3", progress,
          body: `${Kit.callout("Relación", s.relation)}${Kit.timer(90, "Iniciar escena")}${Kit.helper("Los Directores eligen cuándo mandar cada giro. Quien lo reciba debe adaptarse al instante.")}
            <div>${Kit.btn(s.inj < 3 ? "Enviar un giro" : "Cortar la escena", s.inj < 3 ? "twist-open" : "cut")}</div>`
        };
      }
      if (s.phase === "twist") {
        const seat = s.pair[s.inj % 2];
        return {
          title: "Los Directores eligen el giro", tag: "Giro " + (s.inj + 1) + " para " + s.players[seat], progress,
          body: Kit.form("twist", Kit.choices("t", "Opciones", s.options.map((index, i) => ({ value: index, label: "Opción " + (i + 1) + (s.opShow ? ": " + TWISTS[index] : ""), hint: s.opShow ? "" : "Ver solo si sos Director" }))), "Mandar giro")
        };
      }
      if (s.phase === "twistshow") {
        const seat = s.pair[(s.inj - 1) % 2];
        return { title: s.players[seat], tag: "Giro secreto", progress, private: seat, body: `${Kit.callout("Cambio de escena", TWISTS[s.twistSet[s.twistSet.length - 1]])}<div>${Kit.btn("Entendido", "ack")}</div>` };
      }
      if (s.phase === "judge") {
        const yn = [{ value: 1, label: "Sí" }, { value: 0, label: "No" }];
        return {
          title: "La mesa decide", tag: "Cumplimiento y calificación", progress,
          body: Kit.form("judge", `${Kit.choices("ma", s.players[a] + " cumplió su misión", yn)}${Kit.choices("mb", s.players[b] + " cumplió su misión", yn)}
            ${Kit.choices("rate", "Calificación de la escena", [1, 2, 3, 4, 5].map(v => ({ value: v, label: String(v) })))}`, "Confirmar")
        };
      }
      const r = s.result;
      return {
        title: "Resultado de la escena", tag: pairText, progress,
        body: `${Kit.helper("Misiones: " + s.players[a] + " — «" + s.missions[0] + "» · " + s.players[b] + " — «" + s.missions[1] + "».")}${Kit.scoreList([s.players[a], s.players[b]], r.deltas, v => "+" + v)}
          <div>${Kit.btn(s.round + 1 === total ? "Ver resultado final" : "Siguiente escena", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "brief" && s.phase === "brief") { s.phase = "mission"; s.cursor = 0; }
      else if (name === "ack" && s.phase === "mission") {
        s.cursor++;
        if (s.cursor >= 2) s.phase = "scene";
      } else if (name === "twist-open" && s.phase === "scene") {
        const r = Kit.rng(s);
        s.options = Kit.sample(TWISTS.map((_, i) => i).filter(i => !s.twistSet.includes(i)), 3, r);
        s.opShow = true;
        s.phase = "twist";
      } else if (name === "twist" && s.phase === "twist") {
        const t = Number(value.t);
        if (!s.options.includes(t)) return "Elegí uno de los giros.";
        s.twistSet.push(t);
        s.inj++;
        s.phase = "twistshow";
      } else if (name === "ack" && s.phase === "twistshow") s.phase = "scene";
      else if (name === "cut" && s.phase === "scene") s.phase = "judge";
      else if (name === "judge" && s.phase === "judge") {
        const ma = Number(value.ma), mb = Number(value.mb), rate = Number(value.rate);
        if (![0, 1].includes(ma) || ![0, 1].includes(mb) || !(rate >= 1 && rate <= 5)) return "Completá las tres respuestas.";
        const deltas = [ma * 80 + rate * 20, mb * 80 + rate * 20];
        s.pair.forEach((seat, i) => { s.scores[seat] += deltas[i]; });
        s.result = { deltas };
        s.phase = "result";
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === roundsFor(n)) s.done = true;
        else { s.round++; startScene(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien mejor se adaptó a los giros sin romper la escena."); },

    auto(s, r) {
      if (s.phase === "brief") return ["brief", ""];
      if (s.phase === "mission" || s.phase === "twistshow") return ["ack", ""];
      if (s.phase === "scene") return [s.inj < 3 ? "twist-open" : "cut", ""];
      if (s.phase === "twist") return ["twist", { t: String(Kit.pick(s.options, r)) }];
      if (s.phase === "judge") return ["judge", { ma: String(Kit.int(r, 2)), mb: String(Kit.int(r, 2)), rate: String(1 + Kit.int(r, 5)) }];
      return ["next", ""];
    }
  });
})();

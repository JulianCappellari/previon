"use strict";

/* El Relator: relatar un momento histórico del fútbol sin decir las palabras prohibidas, por equipos. */
(() => {
  // Momentos ampliamente documentados. Las palabras prohibidas incluyen nombres, año, países y torneo.
  const MOMENTS = [
    ["El gol de Maradona a los ingleses (el del slalom)", ["Maradona", "Diego", "Inglaterra", "1986", "México", "Mundial"]],
    ["La Mano de Dios", ["Maradona", "Diego", "Inglaterra", "mano", "1986", "Mundial"]],
    ["El gol de Burruchaga en la final del 86", ["Burruchaga", "Alemania", "1986", "México", "Mundial", "final"]],
    ["El penal de Montiel en la final de Qatar", ["Montiel", "Francia", "Qatar", "2022", "penal", "Mundial"]],
    ["La atajada del Dibu Martínez a Kolo Muani", ["Dibu", "Martínez", "Francia", "Qatar", "2022", "Mundial"]],
    ["El gol de Caniggia a Brasil en Italia 90", ["Caniggia", "Brasil", "Maradona", "1990", "Italia", "Mundial"]],
    ["El gol de Messi a Getafe en la Copa del Rey", ["Messi", "Getafe", "Barcelona", "Copa", "2007", "Rey"]],
    ["El gol de Agüero que le dio la Premier al Manchester City", ["Agüero", "Manchester", "City", "QPR", "2012", "Premier"]],
    ["El gol de Palermo de cabeza contra Perú", ["Palermo", "Perú", "Monumental", "2009", "cabeza", "Eliminatorias"]],
    ["La Bombonera con Riquelme y su Topo Gigio", ["Riquelme", "Boca", "Villarreal", "Topo", "Gigio", "Bombonera"]]
  ];
  const REVERSE = ["Un casamiento", "Una fila del banco", "Un parto", "Un asado familiar", "Una mudanza", "Un examen final"];
  const TURNS = 2;

  Kit.register({
    id: "el-relator", title: "El Relator", category: "Fútbol", color: "#ffe9c2", glyph: "🎙️",
    min: 4, max: 12, time: "10–15 min", device: "1 celu que se pasa", options: [{ name: "reverse", legend: "Modo", default: 0, choices: [{ value: 0, label: "Momentos de fútbol" }, { value: 1, label: "Relato al revés", hint: "Relatar algo que no es fútbol" }] }],
    summary: "Relatás como en la radio un momento histórico sin decir las palabras prohibidas, y tu equipo tiene que adivinar cuál era.",
    rules: [
      "Dos equipos alternan turnos. El relator ve en privado un momento histórico del fútbol y una lista de palabras prohibidas (nombres, año, países, torneo). Tiene 45 segundos para relatarlo como en la radio.",
      "Si alguien del equipo adivina, el equipo suma 3 puntos (2 si tardan más de la mitad del tiempo, según la mesa). Si dice una palabra prohibida, la mesa toca «Bocinazo» y el turno termina sin puntos.",
      "Gritómetro opcional: después del gol, la mesa puntúa de 0 a 2 el «¡GOOOL!» del relator (largo y con ganas) y suma esos puntos. Variante «Relato al revés»: se relata algo que no es fútbol como si fuera un partido."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.reverse = Number(opts && opts.reverse) === 1;
      s.order = Kit.shuffle([...Array(s.reverse ? REVERSE.length : MOMENTS.length).keys()], r);
      s.turn = 0; s.total = players.length * TURNS; s.phase = "show";
      return s;
    },

    view(s) {
      const n = s.players.length, seat = s.turn % n;
      const team = seat % 2;
      const progress = { cur: Math.min(s.turn + 1, s.total), total: s.total, label: "Turno" };
      const item = s.order[s.turn % s.order.length];
      if (s.phase === "show") {
        return {
          title: s.players[seat], tag: "Relator · equipo " + (team + 1), progress, private: seat,
          body: s.reverse
            ? `${Kit.callout("Relatá como si fuera un partido", REVERSE[item])}${Kit.helper("No digas qué es: tu equipo tiene que adivinarlo.")}<div>${Kit.btn("Listo", "go")}</div>`
            : `${Kit.callout("Momento", MOMENTS[item][0])}${Kit.helper("Palabras prohibidas: " + MOMENTS[item][1].join(", "))}<div>${Kit.btn("Listo", "go")}</div>`
        };
      }
      if (s.phase === "play") {
        return {
          title: "¡Al aire!", tag: s.players[seat] + " relata para el equipo " + (team + 1), progress,
          body: `${Kit.timer(45, "Relatar")}<div>${Kit.btn("¡Adivinaron!", "hit", "", "dark")}</div><div>${Kit.btn("Bocinazo (dijo una prohibida)", "buzz", "", "outline")}</div><div>${Kit.btn("Se acabó el tiempo", "miss", "", "outline")}</div>`
        };
      }
      return {
        title: "Gritómetro", tag: "¿Cómo fue el «¡GOOOL!»?", progress,
        body: `${Kit.helper("La mesa puntúa el grito de " + s.players[seat] + ": 0 (nada), 1 (bien) o 2 (épico).")}<div>${Kit.btn("0", "yell", "0", "outline")}</div><div>${Kit.btn("1", "yell", "1", "outline")}</div><div>${Kit.btn("2", "yell", "2", "dark")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length, seat = s.turn % n;
      const next = () => { s.turn++; s.phase = "show"; if (s.turn >= s.total) s.done = true; };
      if (s.phase === "show" && name === "go") { s.phase = "play"; return ""; }
      if (s.phase === "play" && name === "hit") { s.scores[seat] += 3; s.phase = "yell"; return ""; }
      if (s.phase === "play" && (name === "buzz" || name === "miss")) { next(); return ""; }
      if (s.phase === "yell" && name === "yell") { s.scores[seat] += Math.min(2, Math.max(0, Number(v) || 0)); next(); return ""; }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Los puntos de equipo se asignaron al relator de cada turno. Los momentos y palabras prohibidas son una propuesta: sumen los suyos."); },

    auto(s, r) {
      if (s.phase === "show") return ["go", ""];
      if (s.phase === "play") return [Kit.pick(["hit", "buzz", "miss"], r), ""];
      return ["yell", String(Kit.int(r, 3))];
    }
  });
})();

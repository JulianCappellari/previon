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
    ["La Bombonera con Riquelme y su Topo Gigio", ["Riquelme", "Boca", "Villarreal", "Topo", "Gigio", "Bombonera"]],
    ["El gol de volea de Zidane en la final de la Champions 2002", ["Zidane", "Bayer Leverkusen", "Real Madrid", "2002", "volea", "Glasgow"]],
    ["Los dos goles de cabeza de Zidane en la final del Mundial 98", ["Zidane", "Brasil", "Francia", "1998", "cabeza", "Mundial"]],
    ["El golazo de Maxi Rodríguez a México en el Mundial 2006", ["Maxi", "México", "2006", "Alemania", "Mundial", "alargue"]],
    ["El gol de Cambiasso a Serbia tras una larga cadena de pases", ["Cambiasso", "Serbia", "2006", "Mundial", "pases", "Argentina"]],
    ["El gol de Milito en la final de la Champions 2010", ["Milito", "Bayern", "Inter", "2010", "Madrid", "Champions"]],
    ["El gol de Iniesta en la final del Mundial 2010", ["Iniesta", "Países Bajos", "2010", "Sudáfrica", "España", "Mundial"]],
    ["El 7 a 1 de Alemania a Brasil en la semifinal del Mundial 2014", ["Alemania", "Brasil", "2014", "Mineirão", "semifinal", "Mundial"]],
    ["El gol de Götze en la final del Mundial 2014", ["Götze", "Argentina", "Maracaná", "2014", "Alemania", "Mundial"]],
    ["La remontada del Barcelona al PSG por 6 a 1", ["Barcelona", "PSG", "Sergi Roberto", "2017", "Camp Nou", "Champions"]],
    ["La final de Estambul entre Liverpool y Milan", ["Liverpool", "Milan", "Estambul", "2005", "penales", "Champions"]],
    ["El gol de Di María a Francia en la final de Qatar", ["Di María", "Francia", "Qatar", "2022", "Lusail", "Mundial"]],
    ["El gol de Messi al Real Madrid en el Bernabéu mostrando la camiseta", ["Messi", "Real Madrid", "Bernabéu", "2017", "camiseta", "Clásico"]],
    ["El Maracanazo: Uruguay le gana a Brasil en 1950", ["Uruguay", "Brasil", "1950", "Maracaná", "Ghiggia", "Mundial"]],
    ["El penal de Batistuta a Inglaterra en Francia 98", ["Batistuta", "Inglaterra", "1998", "penal", "Francia", "Mundial"]],
    ["La atajada de Gordon Banks a Pelé en México 70", ["Banks", "Pelé", "Brasil", "Inglaterra", "1970", "México"]],
    ["El título de la Premier del Leicester de Ranieri", ["Leicester", "Vardy", "Ranieri", "2016", "Premier", "campeón"]]
  ];
  const REVERSE = ["Un casamiento", "Una fila del banco", "Un parto", "Un asado familiar", "Una mudanza", "Un examen final"];
  const TURNS = 2;
  const styles = ["como una remontada", "como si quedaran diez segundos", "como un partido con alargue", "como si nadie entendiera el fallo", "como un debut inesperado"];
  const twists = ["Incorporá un cambio de último momento.", "Hacé un comentario en voz de arquero.", "Volvé a un detalle del inicio al cerrar.",
    "Cambiá el tono cuando alguien pierda la iniciativa.", "Relatá una ocasión que falló por poco.", "Hacé que el público entienda lo que está en juego."];
  const actor = s => s.teams ? s.teams[s.turn % 2][Math.floor(s.turn / 2) % s.teams[s.turn % 2].length] : s.turn % s.players.length;
  const award = (s, seat, amount) => (s.teams ? s.teams[s.turn % 2] : [seat]).forEach(i => { s.scores[i] += amount; });
  const startCard = s => {
    s.card = s.reverse ? Kit.scenario(s, "relatos", [REVERSE, styles, twists]) :
      [Kit.take(s, "momentos", MOMENTS), Kit.take(s, "condiciones", twists)];
  };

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
      s.reverse = Number(opts && opts.reverse) === 1;
      s.teams = [0, 1].map(team => players.flatMap((_, seat) => seat % 2 === team ? [seat] : []));
      s.turn = 0; s.total = 2 * Math.max(...s.teams.map(team => team.length)) * TURNS; s.phase = "show";
      startCard(s);
      return s;
    },

    view(s) {
      const seat = actor(s);
      const team = seat % 2;
      const progress = { cur: Math.min(s.turn + 1, s.total), total: s.total, label: "Turno" };
      const item = s.order?.[s.turn % s.order.length];
      const prompt = s.card || (s.reverse ? [REVERSE[item], "como si fuera un partido", ""] : [MOMENTS[item], ""]);
      if (s.phase === "show") {
        return {
          title: s.players[seat], tag: "Relator · equipo " + (team + 1), progress, private: seat,
          body: s.reverse
            ? `${Kit.callout("Relatá como si fuera un partido", prompt[0])}${Kit.helper("Relatalo " + prompt[1] + ". " + prompt[2])}<div>${Kit.btn("Listo", "go")}</div>`
            : `${Kit.callout("Momento", prompt[0][0])}${Kit.helper("Palabras prohibidas: " + prompt[0][1].join(", ") + ". " + prompt[1])}<div>${Kit.btn("Listo", "go")}</div>`
        };
      }
      if (s.phase === "play") {
        return {
          title: "¡Al aire!", tag: s.players[seat] + " relata para el equipo " + (team + 1), progress,
          body: `${s.watch ? '<p class="helper">Tiempo restante · <span data-until="' + s.watch.until + '">45 s</span></p>' : Kit.timer(45, "Relatar")}<div>${Kit.btn("¡Adivinaron!", "hit", "", "dark")}</div><div>${Kit.btn("Bocinazo (dijo una prohibida)", "buzz", "", "outline")}</div><div>${Kit.btn("Se acabó el tiempo", "miss", "", "outline")}</div>`
        };
      }
      return {
        title: "Gritómetro", tag: "¿Cómo fue el «¡GOOOL!»?", progress,
        body: `${Kit.helper("La mesa puntúa el grito de " + s.players[seat] + ": 0 (nada), 1 (bien) o 2 (épico).")}<div>${Kit.btn("0", "yell", "0", "outline")}</div><div>${Kit.btn("1", "yell", "1", "outline")}</div><div>${Kit.btn("2", "yell", "2", "dark")}</div>`
      };
    },

    act(s, name, v) {
      const seat = actor(s);
      const next = () => { delete s.watch; s.turn++; s.phase = "show"; if (s.turn >= s.total) s.done = true; else startCard(s); };
      if (s.phase === "show" && name === "go") { s.watch = { until: Date.now() + 45000, expire: "miss" }; s.phase = "play"; return ""; }
      if (s.phase === "play" && name === "hit") {
        const remaining = s.watch ? s.watch.until - Date.now() : 45000;
        if (remaining <= 0) { next(); return ""; }
        award(s, seat, remaining >= 22500 ? 3 : 2);
        delete s.watch; s.phase = "yell"; return "";
      }
      if (s.phase === "play" && (name === "buzz" || name === "miss")) { next(); return ""; }
      if (s.phase === "yell" && name === "yell") { award(s, seat, Math.min(2, Math.max(0, Number(v) || 0))); next(); return ""; }
      return "Ese paso no está disponible.";
    },

    final(s) { return s.teams ? Kit.helper("Marcador de equipos · " + s.teams.map(team => s.scores[team[0]]).join(" – ") + ".") : ""; },

    auto(s, r) {
      if (s.phase === "show") return ["go", ""];
      if (s.phase === "play") return [Kit.pick(["hit", "buzz", "miss"], r), ""];
      return ["yell", String(Kit.int(r, 3))];
    }
  });
})();

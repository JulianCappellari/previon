"use strict";

(() => {
  const add = def => Kit.register(Kit.flow({ category: "Fútbol", glyph: "⚽", color: "#bde8a6", ...def }));
  const standing = (s, note) => Kit.helper(note) + Kit.ranking(s.players, s.scores);
  const tidy = value => Kit.norm(value).replace(/[.,-]/g, " ").replace(/\s+/g, " ").trim();
  const stripName = value => tidy(value).replace(/^fc /, "").replace(/ fc$/, "");
  const roundFinish = (s, cap) => { if (++s.round >= cap) s.done = true; else s.phase = "new"; };

  const roles = [
    ["Arquero brasileño que jugó en Premier", [["Alisson", "BRA", "alisson becker"], ["Ederson", "BRA", "ederson moraes"], ["Heurelho Gomes", "BRA", "gomes"]]],
    ["Pasó por Lyon y Real Madrid", [["Karim Benzema", "FRA", "benzema"], ["Ferland Mendy", "FRA", "mendy"]]],
    ["Surcoreano con paso por Bundesliga y Premier", [["Son Heung-min", "KOR", "son", "heung min son"]]],
    ["Defensor que jugó en Roma y Chelsea", [["Antonio Rüdiger", "GER", "rudiger", "tomi rudiger"], ["Emerson Palmieri", "ITA", "emerson"]]],
    ["Pasó por PSV y Barcelona", [["Ronaldo Nazário", "BRA", "ronaldo", "ronaldo nazario"], ["Romário", "BRA", "romario"], ["Phillip Cocu", "NED", "cocu", "philip cocu"], ["Mark van Bommel", "NED", "van bommel"]]],
    ["Arquero español con paso por Real Madrid y Porto", [["Iker Casillas", "ESP", "casillas"]]],
    ["Jugó en Benfica y Real Madrid", [["Ángel Di María", "ARG", "di maria", "angel di maria"], ["Fábio Coentrão", "POR", "coentrao"]]],
    ["Pasó por Barcelona y PSG", [["Lionel Messi", "ARG", "messi", "leo messi"], ["Ronaldinho", "BRA"], ["Neymar", "BRA", "neymar jr"]]],
    ["Jugó en Boca Juniors y Juventus", [["Carlos Tevez", "ARG", "tevez", "carlitos tevez"], ["Leandro Paredes", "ARG", "paredes"]]],
    ["Arquero italiano con paso por Juventus y PSG", [["Gianluigi Buffon", "ITA", "buffon", "gigi buffon"]]],
    ["Campeona mundial con Japón y jugadora del Lyon", [["Saki Kumagai", "JPN", "kumagai"]]]
  ];
  const squads = [[0, 2, 5], [3, 6, 8], [7, 9, 10]];
  const rareSlot = (slot, value) => {
    if (value === "-") return null;
    return roles[slot][1].find(([name, , ...aka]) => [name, ...aka].some(option => tidy(option) === tidy(value)));
  };
  add({
    id: "once-raro", title: "Once raro", min: 2, max: 12, time: "6–14 min",
    summary: "Completá puestos abiertos con futbolistas reales. Cada acierto poco repetido paga más.",
    rules: [
      "Escribí un futbolista por consigna. Podés escribir «-» para dejarla libre. Se aceptan los ejemplos curados de la tarjeta.",
      "Un nombre válido da 1 punto y otro si nadie más lo usó en ese puesto. En la modalidad larga se admiten hasta dos por selección.",
      "En la modalidad larga armás once puestos en una sola tarjeta."
    ],
    options: [{ name: "length", legend: "Formato", default: 3, choices: [{ value: 3, label: "Tres tarjetas de tres puestos" }, { value: 11, label: "Once puestos" }] }],
    start(s) {
      s.deck = s.opts.length === 11 ? [roles.map((_, i) => i)] : Kit.shuffle(squads, Kit.rng(s));
      Object.assign(s, { phase: "new", round: 0, cursor: 0, answers: [] });
    },
    screen(s) {
      const slots = s.deck[s.round];
      const progress = { cur: s.round + 1, total: s.deck.length, label: "Tarjeta" };
      if (s.phase === "new") return {
        title: "Armá tu equipo", progress, body: Kit.list(slots.map(id => roles[id][0])),
        buttons: ["Empezar"], choose() { s.phase = "answer"; s.cursor = 0; s.answers = []; }
      };
      if (s.phase === "result") return {
        title: "Equipo auditado", progress,
        body: Kit.scoreList(s.players, s.gains, undefined, s.answers.map(entries => entries.map(item => item || "—").join(" · "))) +
          Kit.list(slots.map(slot => roles[slot][0] + " · " + roles[slot][1].map(row => row[0]).join(", "))),
        buttons: [s.round + 1 === s.deck.length ? "Resultado final" : "Siguiente tarjeta"],
        choose() { roundFinish(s, s.deck.length); }
      };
      return {
        private: s.cursor, progress, body: Kit.helper("Si no encontrás una respuesta, poné «-». La solución muestra el banco válido."),
        fields: slots.map((slot, i) => Kit.textField("p" + i, roles[slot][0], 55)),
        accept(values) {
          const used = new Set();
          const nationality = new Map();
          s.answers[s.cursor] = slots.map((slot, i) => {
            const found = rareSlot(slot, values["p" + i]);
            if (!found) return null;
            const [name, nation] = found;
            const count = nationality.get(nation) || 0;
            if (used.has(name) || (s.opts.length === 11 && count >= 2)) return null;
            used.add(name);
            nationality.set(nation, count + 1);
            return name;
          });
          if (++s.cursor !== s.players.length) return;
          s.gains = s.answers.map((line, seat) => line.reduce((sum, name, i) => sum + (name
            ? 1 + Number(!s.answers.some((other, player) => player !== seat && other[i] === name)) : 0), 0));
          s.gains.forEach((gain, seat) => { s.scores[seat] += gain; });
          s.phase = "result";
        },
        bot(r) { return ["form", Object.fromEntries(slots.map((slot, i) => ["p" + i, Kit.pick(roles[slot][1], r)[0]]))]; }
      };
    }
  });

  const categories = [
    ["Campeones del Mundial masculino hasta 2022", ["Uruguay", "Italia", "Alemania", "Brasil", "Inglaterra", "Argentina", "Francia", "España"]],
    ["Campeones de la Champions o Copa de Europa hasta 2023/24",
      ["Real Madrid", "Milan", "Bayern Múnich", "Liverpool", "Barcelona", "Ajax", "Manchester United", "Inter", "Juventus", "Benfica", "Chelsea", "Porto", "Manchester City", "Borussia Dortmund", "Celtic", "Hamburgo", "PSV", "Feyenoord", "Aston Villa", "Nottingham Forest", "Marsella", "Estrella Roja", "Steaua Bucarest"]],
    ["Países campeones del Mundial femenino hasta 2023", ["Estados Unidos", "Alemania", "Noruega", "Japón", "España"]],
    ["Clubes del Mundial de Clubes 2025", ["Al Ahly", "Al Ain", "Al Hilal", "Atlético de Madrid", "Auckland City", "Bayern Múnich", "Benfica", "Boca Juniors", "Borussia Dortmund", "Botafogo", "Chelsea", "Espérance de Tunis", "Flamengo", "Fluminense",
      "Inter", "Inter Miami", "Juventus", "Los Angeles FC", "Mamelodi Sundowns", "Manchester City", "Monterrey", "Pachuca", "Palmeiras", "PSG", "Porto", "Real Madrid", "River Plate", "Salzburg", "Seattle Sounders", "Ulsan HD", "Urawa Red Diamonds", "Wydad AC"]],
    ["Clubes de Son antes de salir del Tottenham, incluido Tottenham", ["Hamburgo", "Bayer Leverkusen", "Tottenham"]]
  ];
  const aliases = { "bayern munich": "bayern munich", bayern: "bayern munich", "ac milan": "milan", "internazionale": "inter",
    "eeuu": "estados unidos", usa: "estados unidos", "real": "real madrid", river: "river plate", boca: "boca juniors",
    "paris saint germain": "psg", "spurs": "tottenham", "hamburger sv": "hamburgo", "red star": "estrella roja" };
  const duelKey = value => {
    const key = stripName(value);
    return Object.hasOwn(aliases, key) ? aliases[key] : key;
  };
  function beginClock(s) { s.watch = { until: Date.now() + s.clocks[s.side], expire: "expire" }; }
  function finishDuel(s, winningSide) {
    delete s.watch;
    s.winningSide = winningSide;
    if (winningSide !== null) s.scores[s.pairs[s.round][winningSide]] += 2;
    s.phase = "result";
  }
  add({
    id: "mano-a-mano-futbol", title: "Mano a mano con reloj", min: 2, max: 8, time: "3–15 min",
    summary: "Nombren casos válidos por turnos. Tu tiempo se detiene cuando acertás.",
    rules: [
      "Dos personas comparten una categoría. Cada una dispone de 45 segundos acumulados.",
      "Pasá el turno con un nombre válido que nadie haya dicho. Un error no frena tu reloj.",
      "Gana quien sigue con tiempo. Si agotan el banco, empatan. En mesa grande se disputa una vuelta de duelos."
    ],
    start(s) {
      s.pairs = s.players.length === 2 ? [[0, 1]] : Kit.seats(s).map(i => [i, (i + 1) % s.players.length]);
      s.round = 0; s.phase = "new"; s.seedOrder = Kit.shuffle(categories.map((_, i) => i), Kit.rng(s));
    },
    expire(s) { if (s.phase === "run" && s.watch) finishDuel(s, 1 - s.side); },
    screen(s) {
      const [question, solutions] = categories[s.seedOrder[s.round % categories.length]];
      const names = s.pairs[s.round].map(seat => s.players[seat]);
      const progress = { cur: s.round + 1, total: s.pairs.length, label: "Duelo" };
      if (s.phase === "new") return {
        title: names.join(" vs. "), progress, body: Kit.callout("Categoría", question),
        buttons: ["Activar reloj"],
        choose() { s.clocks = [45000, 45000]; s.used = []; s.side = s.round % 2; s.phase = "run"; beginClock(s); }
      };
      if (s.phase === "result") return {
        title: s.winningSide === null ? "Banco agotado" : "Ganó " + names[s.winningSide], progress,
        body: standing(s, "Quedaban " + solutions.filter(name => !s.used.includes(name)).join(", ")) + Kit.source(
          question.includes("Champions") ? "https://www.uefa.com/uefachampionsleague/news/0275-1541637ad1db-88aeeefefefd-1000--all-time-honours-board/" :
          question.includes("femenino") ? "https://www.fifa.com/es/tournaments/womens/womensworldcup/articles/copa-mundial-femenina-de-la-fifa-campeonas" :
          question.includes("Clubes 2025") ? "https://www.fifa.com/en/tournaments/mens/club-world-cup/usa-2025/articles/teams-dates-venue-groups-draw-matches-tickets" :
          question.includes("Son") ? "https://www.tottenhamhotspur.com/news/1034184/heung-min-son-deal-agreed" :
          "https://www.fifa.com/es/articles/todos-los-mundiales-de-la-historia-campeones-sedes-y-mejores-jugadores"),
        buttons: ["Continuar"], choose() { roundFinish(s, s.pairs.length); }
      };
      return {
        title: "Turno de " + names[s.side], progress, body: Kit.callout("Categoría", question) +
          Kit.helper("Tiempo del rival: " + Math.ceil(s.clocks[1 - s.side] / 1000) + " s") +
          `<p class="message" data-until="${s.watch.until}"></p>` + Kit.list(s.used),
        fields: [Kit.textField("name", "Tu respuesta", 65)],
        accept({ name }) {
          const left = s.watch.until - Date.now();
          if (left <= 0) { finishDuel(s, 1 - s.side); return; }
          const answer = solutions.find(option => duelKey(option) === duelKey(name));
          if (!answer || s.used.includes(answer)) return "Buscá un nombre del banco que todavía no se haya dicho.";
          s.clocks[s.side] = left;
          s.used.push(answer);
          if (s.used.length === solutions.length) { finishDuel(s, null); return; }
          s.side = 1 - s.side;
          beginClock(s);
        },
        bot(r) {
          const name = Kit.pick(solutions.filter(candidate => !s.used.includes(candidate)), r);
          return ["form", { name }];
        }
      };
    }
  });

  const gaps = [
    ["El primer país en el que jugó Iniesta tras salir del Barcelona fue…", "Japón",
      ["japon", "vissel kobe"], "Vissel Kobe, de Japón.",
      "https://www.fcbarcelona.com/en/football/first-team/news/695350"],
    ["El club que contrató a Son Heung-min justo antes del Tottenham fue…", "Bayer Leverkusen",
      ["bayer leverkusen", "leverkusen", "bayer"], "Son llegó desde Bayer Leverkusen.",
      "https://www.tottenhamhotspur.com/news/1034184/heung-min-son-deal-agreed"],
    ["El país de Al Ahly, participante del Mundial de Clubes 2025, es…", "Egipto",
      ["egipto", "egypt"], "El club es de Egipto.",
      "https://inside.fifa.com/organisation/news/fifa-launches-online-tool-to-track-race-to-mundial-de-clubes-fifa-25-tm"],
    ["El primer club europeo de Saki Kumagai fue…", "FFC Frankfurt",
      ["frankfurt", "ffc frankfurt", "1 ffc frankfurt", "1. ffc frankfurt"], "Kumagai llegó al FFC Frankfurt antes de pasar al Lyon.",
      "https://fcbayern.com/frauen/de/news/2021/05/fcb-frauen-verpflichten-saki-kumagai-von-olympique-lyon"]
  ];
  add({
    id: "chamuyo-futbol", title: "Chamuyo de cancha", min: 3, max: 12, time: "8–15 min",
    summary: "Inventá un dato futbolero creíble y distinguí el oficial entre las opciones.",
    rules: [
      "Todos inventan en privado una opción para el mismo hueco. Escribí solo lo que completa la frase.",
      "La respuesta verdadera vale 2 puntos. Un voto por tu invento da 1 punto repartido entre sus autores.",
      "Podés votar cualquier opción salvo la que escribiste. Tras votar todos se revela la fuente."
    ],
    start(s) { s.deck = Kit.sample(gaps, 3, Kit.rng(s)); s.round = 0; s.phase = "new"; },
    screen(s) {
      const [prompt, truth, aliases, explanation, url] = s.deck[s.round];
      const progress = { cur: s.round + 1, total: 3, label: "Ronda" };
      if (s.phase === "new") return {
        title: "Un dato con hueco", progress, body: Kit.callout("", prompt),
        buttons: ["Escribir inventos"], choose() { Object.assign(s, { phase: "write", cursor: 0, responses: [], votes: [] }); }
      };
      if (s.phase === "write") return {
        private: s.cursor, progress, body: Kit.callout("", prompt),
        fields: [Kit.textField("lie", "Tu opción falsa", 55)],
        accept({ lie }) {
          if ([truth, ...aliases].some(item => tidy(item) === tidy(lie))) return "Esa opción ya está en el mazo. Escribí otra.";
          s.responses.push(lie);
          if (++s.cursor !== s.players.length) return;
          const groups = new Map();
          s.responses.forEach((name, seat) => {
            const key = tidy(name);
            const item = groups.get(key) || { name, seats: [] };
            item.seats.push(seat);
            groups.set(key, item);
          });
          s.options = Kit.shuffle([{ name: truth, seats: [] }, ...groups.values()], Kit.rng(s));
          s.cursor = 0; s.phase = "vote";
        },
        bot(r) { return ["form", { lie: "Club inventado " + Kit.int(r, 30) }]; }
      };
      if (s.phase === "vote") {
        const available = s.options.flatMap((entry, index) => entry.seats.includes(s.cursor) ? [] : [{ value: index, label: entry.name }]);
        return {
          private: s.cursor, progress, body: Kit.callout("", prompt),
          fields: [Kit.pickField("choice", "Elegí la verdadera", available)],
          accept({ choice }) {
            s.votes.push(choice);
            if (++s.cursor !== s.players.length) return;
            s.gains = s.players.map(() => 0);
            s.votes.forEach((answer, seat) => {
              const owners = s.options[answer].seats;
              if (!owners.length) s.gains[seat] += 2;
              else owners.forEach(person => { s.gains[person] += 1 / owners.length; });
            });
            s.gains.forEach((gain, seat) => { s.scores[seat] += gain; });
            s.phase = "result";
          }
        };
      }
      return {
        title: "La respuesta era " + truth, progress, body: Kit.helper(explanation) + Kit.source(url) +
          Kit.scoreList(s.players, s.gains, value => new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(value) + " pts"),
        buttons: ["Continuar"], choose() { roundFinish(s, 3); }
      };
    },
    fmt: n => new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(n) + " pts"
  });

  const outcomes = ["Gana el local", "Empate", "Gana el visitante"];
  add({
    id: "prode-banda", title: "Prode de la banda", min: 2, max: 12, time: "Entre fechas",
    summary: "Cargá cuatro cruces, pronostiquen y guarden la fecha. Los puntos se conocen al cargar los resultados.",
    rules: [
      "Cargá cuatro partidos. Cada persona pronostica local, empate o visitante y distribuye 10 fichas, entre 1 y 4 por partido.",
      "Las fichas pagan por acierto y se duplican cuando solo una persona acierta ese partido.",
      "Los pronósticos se guardan en este navegador. Volvé al juego para cargar los cuatro resultados de la fecha."
    ],
    start(s) { s.phase = "fixtures"; s.cursor = 0; s.picks = []; },
    screen(s) {
      if (s.phase === "fixtures") return {
        title: "Armá la fecha", body: Kit.helper("Poné el local primero y el visitante después."),
        fields: Array.from({ length: 4 }, (_, i) => Kit.textField("m" + i, "Partido " + (i + 1), 80)),
        submit: "Guardar cruces",
        accept(value) {
          const fixtures = Object.values(value);
          if (new Set(fixtures.map(tidy)).size !== 4) return "Usá cuatro partidos distintos.";
          s.fixtures = fixtures; s.phase = "predict";
        },
        bot() { return ["form", { m0: "A – B", m1: "C – D", m2: "E – F", m3: "G – H" }]; }
      };
      if (s.phase === "predict") return {
        private: s.cursor, tag: "Pronóstico privado",
        body: Kit.helper("Repartí 10 fichas entre los cuatro cruces."),
        fields: s.fixtures.flatMap((name, i) => [Kit.pickField("p" + i, name, outcomes), Kit.numField("w" + i, "Fichas para " + name, 1, 4)]),
        accept(value) {
          const picks = s.fixtures.map((_, i) => ({ result: value["p" + i], stake: value["w" + i] }));
          if (picks.reduce((sum, entry) => sum + entry.stake, 0) !== 10) return "Las cuatro apuestas tienen que sumar 10 fichas.";
          s.picks.push(picks);
          if (++s.cursor === s.players.length) s.phase = "waiting";
        },
        bot(r) { return ["form", Object.fromEntries(s.fixtures.flatMap((_, i) => [["p" + i, Kit.int(r, 3)], ["w" + i, i + 1]]))]; }
      };
      return {
        title: "Fecha guardada", body: Kit.helper("Podés pausar y volver cuando todos los partidos hayan terminado. Cargá el desenlace oficial de cada cruce."),
        fields: s.fixtures.map((name, i) => Kit.pickField("r" + i, name, outcomes)), submit: "Liquidar la fecha",
        accept(value) {
          s.results = s.fixtures.map((_, i) => value["r" + i]);
          s.scores = s.picks.map(picks => picks.reduce((score, pick, i) => {
            if (pick.result !== s.results[i]) return score;
            const correct = s.picks.filter(person => person[i].result === s.results[i]).length;
            return score + pick.stake * (correct === 1 ? 2 : 1);
          }, 0));
          s.done = true;
        }
      };
    },
    final(s) { return Kit.list(s.fixtures.map((match, i) => match + " · " + outcomes[s.results[i]])); }
  });

  function endPossession(s) {
    s.possession++;
    s.zone = 0; s.phase = "line"; s.active = s.possession % 2;
    if (s.possession >= 6) {
      s.scores = s.players.map((_, seat) => s.goals[seat % 2]);
      s.done = true;
    }
  }
  add({
    id: "picadito-mental", title: "Picadito mental", min: 2, max: 12, time: "10–18 min",
    summary: "Convertí aciertos en pases, remates y atajadas. Dos equipos con tres posesiones cada uno.",
    rules: [
      "Se arman dos equipos en orden alternado. Los capitanes de cada jugada rotan.",
      "Acertá una pregunta para avanzar. Desde tres cuartos podés rematar o buscar una mejor posición.",
      "Tras acertar el remate, el rival tiene una tarjeta para atajar. Al terminar las tres posesiones por lado, ganan los que hicieron más goles."
    ],
    start(s) {
      s.deck = Kit.shuffle(Kit.footballCards.filter(card => !card.probes && !card.order), Kit.rng(s));
      s.teams = [Kit.seats(s).filter(i => i % 2 === 0), Kit.seats(s).filter(i => i % 2 === 1)];
      Object.assign(s, { cursor: 0, possession: 0, goals: [0, 0], zone: 0, active: 0, phase: "line" });
    },
    screen(s) {
      const leader = (team, offset = 0) => s.teams[team][(Math.floor(s.possession / 2) + offset) % s.teams[team].length];
      const progress = { cur: s.possession + 1, total: 6, label: "Posesión" };
      if (s.phase === "line") {
        const buttons = s.zone === 0 ? ["Pase corto · 1 acierto", "Pase largo · tarjeta completa"] :
          s.zone === 1 ? ["Rematar", "Avanzar al área"] : ["Rematar desde el área"];
        const moves = s.zone === 0 ? ["short", "long"] : s.zone === 1 ? ["shot", "short"] : ["shot"];
        return {
          title: "Equipo " + (s.active + 1) + " en " + ["mitad de cancha", "tres cuartos", "el área"][s.zone],
          progress, body: Kit.helper("Marcador " + s.goals.join(" – ")), buttons,
          choose(i) { s.move = moves[i]; s.phase = "quiz"; }
        };
      }
      if (s.phase === "feedback") return {
        title: s.message, progress, body: Kit.callout("Solución", s.explanation) + Kit.source(s.url),
        buttons: ["Seguir"],
        choose() {
          if (s.next === "turnover") endPossession(s);
          else { s.move = s.next; s.phase = s.next === "line" ? "line" : "quiz"; }
        }
      };
      const card = s.deck[s.cursor % s.deck.length];
      const keeper = s.move === "save";
      const fromArea = s.zone === 2 && (keeper || s.move === "shot");
      const count = s.move === "long" ? card.parts.length : fromArea ? Math.min(2, card.parts.length) : 1;
      const parts = card.parts.slice(0, count);
      return {
        private: leader(keeper ? 1 - s.active : s.active), tag: keeper ? "Atajada" : "Ataque", progress,
        body: Kit.callout(card.title, card.intro),
        fields: parts.map((part, i) => Kit.pickField("p" + i, part.label, part.options)),
        accept(value) {
          const correct = parts.every((part, i) => value["p" + i] === part.correct);
          s.next = "turnover"; s.explanation = card.explanation; s.url = card.url || "";
          if (keeper) {
            s.message = correct ? "Atajada" : "Gol";
            if (!correct) s.goals[s.active]++;
          } else if (!correct) {
            s.message = "El rival recupera";
          } else if (s.move === "shot") {
            s.message = "Remate al arco"; s.next = "save";
          } else {
            s.zone += s.move === "long" ? 2 : 1;
            s.message = "Avanzó el ataque"; s.next = "line";
          }
          s.cursor++;
          s.phase = "feedback";
        }
      };
    },
    final(s) { return Kit.callout("Marcador final", s.goals.join(" – ")); }
  });
})();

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
    ["Campeona mundial con Japón y jugadora del Lyon", [["Saki Kumagai", "JPN", "kumagai"]]],
    ["Jugó en Rosario Central, Benfica y Madrid", [["Ángel Di María", "ARG", "di maria"]]],
    ["Jugó en Boca, Corinthians y ambos clubes de Manchester", [["Carlos Tevez", "ARG", "tevez", "carlitos"]]],
    ["Pasó por Juventus, Barcelona y PSG", [["Zlatan Ibrahimović", "SWE", "ibrahimovic", "zlatan"]]],
    ["Pasó por River, Liverpool y Barcelona", [["Javier Mascherano", "ARG", "mascherano"]]],
    ["Jugó en Atlético de Madrid, Manchester City y Barcelona", [["Sergio Agüero", "ARG", "aguero", "kun"]]],
    ["Pasó por PSV, Barcelona e Inter", [["Ronaldo Nazário", "BRA", "ronaldo", "ronaldo nazario"]]]
  ];
  Kit.rareRoles = roles;
  const roleIds = roles.map((_, i) => i);
  const squads = roleIds.flatMap(a => roleIds.slice(a + 1).flatMap(b => roleIds.slice(b + 1).map(c => [a, b, c])));
  const rareSlot = (slot, value) => {
    if (value === "-") return null;
    return roles[slot][1].find(([name, , ...aka]) => [name, ...aka].some(option => tidy(option) === tidy(value)));
  };
  let startingElevens;
  function draftElevens() {
    if (startingElevens) return startingElevens;
    const valid = (slots, i, names, nationals) => {
      if (i === slots.length) return true;
      return roles[slots[i]][1].some(([name, country]) => {
        if (names.includes(name) || nationals.filter(item => item === country).length >= 2) return false;
        return valid(slots, i + 1, names.concat(name), nationals.concat(country));
      });
    };
    const boards = [];
    function search(start, picked) {
      if (picked.length === 11) {
        const order = picked.slice().sort((a, b) => roles[a][1].length - roles[b][1].length);
        if (valid(order, 0, [], [])) boards.push(picked);
        return;
      }
      for (let i = start; i <= roles.length - (11 - picked.length); i++) search(i + 1, picked.concat(i));
    }
    search(0, []);
    startingElevens = boards;
    return boards;
  }
  add({
    id: "once-raro", title: "Once raro", min: 2, max: 12, time: "6–14 min", parallel: s => s.phase === "answer",
    summary: "Completá puestos abiertos con futbolistas reales. Cada acierto poco repetido paga más.",
    rules: [
      "Leé qué condición tiene cada puesto. Escribí el nombre de un futbolista que la cumpla o un guion si preferís dejar ese puesto libre.",
      "Cargá tu equipo en privado. La tarjeta se corrige con un banco de nombres: cada respuesta válida da un punto y otro si nadie más usó ese nombre en ese puesto.",
      "Podés jugar tres tarjetas con tres puestos cada una o un único once completo. En el once se admiten hasta dos futbolistas por selección.",
      "Al revelar se ven los nombres que sumaron y cuáles se repitieron. Gana quien acumule más puntos."
    ],
    options: [{ name: "length", legend: "Formato", default: 3, choices: [{ value: 3, label: "Tres tarjetas de tres puestos" }, { value: 11, label: "Once puestos" }] }],
    start(s) {
      s.deck = s.opts.length === 11 ? [Kit.take(s, "once-puestos", draftElevens())] : Kit.draw(s, "trios", squads, 3);
      s.bonusSlots = Kit.draw(s, "puestos-decisivos", Array.from({ length: s.deck[0].length }, (_, i) => i), s.deck.length);
      Object.assign(s, { phase: "new", round: 0, cursor: 0, answers: [] });
    },
    screen(s) {
      const slots = s.deck[s.round];
      const bonus = s.bonusSlots?.[s.round];
      const capHint = bonus === undefined ? "" : "Un nombre válido que nadie repita en el puesto " + (bonus + 1) + " gana dos puntos extra.";
      const progress = { cur: s.round + 1, total: s.deck.length, label: "Tarjeta" };
      if (s.phase === "new") return {
        title: "Armá tu equipo", progress, body: Kit.list(slots.map((id, i) => (i + 1) + ". " + roles[id][0])) + (capHint ? Kit.helper(capHint) : ""),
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
        private: s.cursor, progress, body: Kit.helper("Si no encontrás una respuesta, poné «-». " + capHint),
        fields: slots.map((slot, i) => Kit.textField("p" + i, (i + 1) + ". " + roles[slot][0], 55)),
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
            ? 1 + (s.answers.some((other, player) => player !== seat && other[i] === name) ? 0 : i === bonus ? 3 : 1) : 0), 0));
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
    ["Clubes de Son antes de salir del Tottenham, incluido Tottenham", ["Hamburgo", "Bayer Leverkusen", "Tottenham"]],
    ["Clubes de fuera de Inglaterra, España, Alemania, Italia y Francia que ganaron la Copa de Europa hasta 2023/24",
      ["Ajax", "PSV", "Feyenoord", "Porto", "Benfica", "Celtic", "Estrella Roja", "Steaua Bucarest"]],
    ["Participantes de Asia y África en el Mundial de Clubes 2025",
      ["Al Ahly", "Al Ain", "Al Hilal", "Espérance de Tunis", "Mamelodi Sundowns", "Ulsan HD", "Urawa Red Diamonds", "Wydad AC"]]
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
      "En Original, dos personas comparten una categoría. Cada una tiene su propio saldo de tiempo, que corre en su turno. Revisen qué nombres ya arrancan quemados.",
      "Escribí un nombre válido que todavía no se haya usado. Si el banco lo acepta, tu reloj se detiene y empieza el del rival. Si falla, seguís con tu reloj corriendo.",
      "Gana el duelo quien todavía tiene tiempo cuando se le acaba al otro. Si se agotan los nombres, empatan. Con más personas se disputa una vuelta de duelos.",
      "En Toda la mesa en paralelo, primero escriben sus listas a la vez con el tiempo anunciado. Después las cargan por separado y se corrigen con el banco de la categoría."
    ],
    start(s) {
      s.pairs = s.players.length === 2 ? [[0, 1]] : Kit.seats(s).map(i => [i, (i + 1) % s.players.length]);
      s.round = 0; s.phase = "new"; s.seedOrder = Kit.drawIndexes(s, "duelos", categories, Math.min(s.pairs.length, categories.length));
      s.clockPlans = Kit.draw(s, "relojes-y-vetos", [[28, 1], [35, 2], [32, 3], [40, 2], [36, 4], [30, 1], [38, 3], [29, 2]], s.pairs.length);
    },
    expire(s) { if (s.phase === "run" && s.watch) finishDuel(s, 1 - s.side); },
    screen(s) {
      const [question, solutions] = categories[s.seedOrder[s.round % s.seedOrder.length]];
      const [seconds, veto] = s.clockPlans?.[s.round] || [45, 0];
      const names = s.pairs[s.round].map(seat => s.players[seat]);
      const progress = { cur: s.round + 1, total: s.pairs.length, label: "Duelo" };
      if (s.phase === "new") return {
        title: names.join(" vs. "), progress, body: Kit.callout("Categoría", question) + Kit.helper(seconds + " segundos por lado. Algunos nombres ya aparecerán como usados al abrir el duelo."),
        buttons: ["Activar reloj"],
        choose() {
          s.clocks = [seconds * 1000, seconds * 1000];
          s.used = Kit.draw(s, "vetos-" + question, solutions, Math.min(veto, solutions.length - 2));
          s.side = s.round % 2; s.phase = "run"; beginClock(s);
        }
      };
      if (s.phase === "result") return {
        title: s.winningSide === null ? "Banco agotado" : "Ganó " + names[s.winningSide], progress,
        body: standing(s, "Quedaban " + solutions.filter(name => !s.used.includes(name)).join(", ")) + Kit.source(
          (question.includes("Champions") || question.includes("Copa de Europa")) ? "https://www.uefa.com/uefachampionsleague/news/0275-1541637ad1db-88aeeefefefd-1000--all-time-honours-board/" :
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
    id: "chamuyo-futbol", parallel: s => ["write", "vote"].includes(s.phase), title: "Chamuyo de cancha", min: 3, max: 12, time: "8–15 min",
    summary: "Inventá un dato futbolero creíble y distinguí el oficial entre las opciones.",
    rules: [
      "Lean la frase con el hueco. Cada persona inventa en privado una forma creíble de completarla y carga solamente el texto que falta.",
      "La app mezcla los inventos con el dato verdadero. Votá la opción que te parezca real entre las que podés elegir. Tu propio invento queda fuera de tu voto.",
      "Acertar el dato verdadero da dos puntos. Si alguien vota tu invento, ese voto vale un punto, repartido entre sus autores si más de uno escribió lo mismo.",
      "Al cierre se revela cuál era el dato, su fuente y quién escribió cada opción."
    ],
    start(s) {
      const challenges = Kit.footballPool().filter(card => card.title.startsWith("Tribunas de ")).map(card => {
        const part = card.parts[0];
        return [part.label, part.options[part.correct], [], card.explanation, card.url, part.options.filter((_, i) => i !== part.correct)];
      });
      s.deck = Kit.planDraw(s, "chamuyos", [...gaps, ...challenges], 3);
      s.round = 0; s.phase = "new";
      Kit.showDraw(s, "chamuyos", 0);
    },
    screen(s) {
      const [prompt, truth, aliases, explanation, url, alternatives] = s.deck[s.round];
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
          const decoys = Kit.sample((alternatives || []).filter(item => !groups.has(tidy(item))), 2, Kit.rng(s));
          s.options = Kit.shuffle([{ name: truth, seats: [], official: true },
            ...decoys.map(name => ({ name, seats: [], official: false })), ...groups.values()], Kit.rng(s));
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
              if (s.options[answer].official ?? !owners.length) s.gains[seat] += 2;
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
        buttons: ["Continuar"], choose() { roundFinish(s, 3); Kit.showDraw(s, "chamuyos", s.round); }
      };
    },
    fmt: n => new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(n) + " pts"
  });

  const outcomes = ["Gana el local", "Empate", "Gana el visitante"];
  const outcome = ([home, away]) => home > away ? 0 : home === away ? 1 : 2;
  const goalsOf = (values, i) => [values["home" + i], values["away" + i]];
  const goalsFields = (name, i) => [
    Kit.numField("home" + i, name + " · Goles local", 0, 99), Kit.numField("away" + i, name + " · Goles visitante", 0, 99)
  ];
  function scorePicks(s) {
    return s.picks.map(picks => picks.reduce((score, pick, i) => {
      if (pick.result !== s.results[i]) return score;
      const unique = s.picks.filter(person => person[i].result === s.results[i]).length === 1;
      const exact = pick.goals?.every((goals, side) => goals === s.goals[i][side]);
      return score + pick.stake * (unique ? 2 : 1) + (exact ? s.exactBonus ?? 2 : 0);
    }, 0));
  }
  add({
    id: "prode-banda", parallel: s => s.phase === "predict", title: "Prode de la banda", min: 2, max: 12, time: "Entre fechas",
    summary: "Cargá cuatro cruces, pronostiquen y guarden la fecha. Los puntos se conocen al cargar los resultados.",
    options: [{ name: "mode", legend: "Pronóstico", default: 2, choices: [
      { value: 1, label: "Marcador exacto · premio extra" }, { value: 0, label: "Sólo local, empate o visitante" },
      { value: 2, label: "Mesa de riesgo · fichas y premio variables" }
    ] }],
    rules: [
      "Carguen los cuatro partidos. Cada persona pronostica por separado si gana el local, empatan o gana el visitante, y reparte su presupuesto de fichas entre los cruces.",
      "En las modalidades clásicas hay diez fichas y se ponen de una a cuatro por partido. En Marcador exacto también cargás los goles y un exacto suma dos puntos extra. Mesa de riesgo anuncia su propio presupuesto, límites y premio exacto.",
      "Un cruce acertado paga las fichas que pusiste. Si sos la única persona que acertó su desenlace, las fichas de ese cruce pagan el doble.",
      "Guarden la fecha y vuelvan en este navegador después de los partidos. Carguen los cuatro marcadores reales para cerrar el pronóstico y ver quién ganó."
    ],
    start(s) {
      s.phase = "fixtures"; s.cursor = 0; s.picks = [];
      if (s.opts.mode === 2) [s.budget, s.stakeLimit, s.exactBonus] = Kit.scenario(s, "reglas-de-la-fecha-v2", [[8, 9, 10, 11, 12, 13], [4, 5, 6], [2, 3, 4, 5]]);
    },
    screen(s) {
      const exact = s.opts.mode === 1 || s.opts.mode === 2;
      const budget = s.budget ?? 10, limit = s.stakeLimit ?? 4;
      if (s.phase === "fixtures") return {
        title: "Armá la fecha", body: Kit.helper("Poné el local primero y el visitante después. Ejemplo: A – B."),
        fields: Array.from({ length: 4 }, (_, i) => Kit.textField("m" + i, "Partido " + (i + 1), 80)),
        submit: "Guardar cruces",
        accept(value) {
          const fixtures = Object.values(value);
          const pairs = fixtures.map(match => match.split(/\s+(?:[-–—]|vs\.?)\s+/i).map(tidy));
          if (pairs.some(teams => teams.length !== 2 || teams.some(team => !team) || teams[0] === teams[1])) return "Cargá local y visitante distintos en cada cruce, separados por « – » o « vs ».";
          if (new Set(pairs.map(teams => teams.slice().sort().join("|"))).size !== 4) return "Usá cuatro partidos distintos.";
          s.fixtures = fixtures; s.phase = "predict";
        },
        bot() { return ["form", { m0: "A – B", m1: "C – D", m2: "E – F", m3: "G – H" }]; }
      };
      if (s.phase === "predict") return {
        private: s.cursor, tag: "Pronóstico privado",
        body: Kit.helper("Repartí " + budget + " fichas entre los cuatro cruces." + (s.exactBonus ? " Marcador exacto · +" + s.exactBonus + " puntos." : "")),
        fields: s.fixtures.flatMap((name, i) => [
          ...(exact ? goalsFields(name, i) : [Kit.pickField("p" + i, name, outcomes)]), Kit.numField("w" + i, "Fichas para " + name, 1, limit)
        ]),
        accept(value) {
          const picks = s.fixtures.map((_, i) => exact ?
            { result: outcome(goalsOf(value, i)), stake: value["w" + i], goals: goalsOf(value, i) } :
            { result: value["p" + i], stake: value["w" + i] });
          if (picks.reduce((sum, entry) => sum + entry.stake, 0) !== budget) return "Las cuatro apuestas tienen que sumar " + budget + " fichas.";
          s.picks.push(picks);
          if (++s.cursor === s.players.length) s.phase = "waiting";
        },
        bot(r) {
          return ["form", Object.fromEntries(s.fixtures.flatMap((_, i) => [
            ...(exact ? [["home" + i, Kit.int(r, 5)], ["away" + i, Kit.int(r, 5)]] : [["p" + i, Kit.int(r, 3)]]),
            ["w" + i, Math.floor(budget / 4) + Number(i < budget % 4)]
          ]))];
        }
      };
      return {
        title: "Fecha guardada", body: Kit.helper("Podés pausar y volver cuando todos los partidos hayan terminado. Cargá el desenlace oficial de cada cruce."),
        fields: s.fixtures.flatMap((name, i) => exact ? goalsFields(name, i) : [Kit.pickField("r" + i, name, outcomes)]), submit: "Liquidar la fecha",
        accept(value) {
          if (exact) s.goals = s.fixtures.map((_, i) => goalsOf(value, i));
          s.results = exact ? s.goals.map(outcome) : s.fixtures.map((_, i) => value["r" + i]);
          s.scores = scorePicks(s);
          s.done = true;
        }
      };
    },
    final(s) { return Kit.list(s.fixtures.map((match, i) => match + " · " + (s.goals ? s.goals[i].join(" – ") + " · " : "") + outcomes[s.results[i]])); }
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
      "La app arma dos equipos alternando a las personas de la lista. Hay tres posesiones por lado y en cada jugada rota quién responde por el equipo.",
      "Elegí cómo avanzar. El pase corto necesita un acierto. El largo requiere resolver la tarjeta y te deja en el área. Desde tres cuartos podés rematar o ir por otro pase.",
      "Si acertás el remate, el otro equipo todavía puede atajarlo con su propia tarjeta. Llegar más lejos con el pase le exige una atajada más difícil.",
      "Los equipos alternan posesiones. Después de las tres de cada lado, gana el que haya convertido más goles."
    ],
    start(s) {
      s.deck = Kit.planDraw(s, "posesiones", Kit.footballPool().filter(card => !card.probes && !card.order), 24, card => card.title)
        .map(card => Kit.variedFootballCard(card, s));
      s.teams = [Kit.seats(s).filter(i => i % 2 === 0), Kit.seats(s).filter(i => i % 2 === 1)];
      s.pressures = Kit.draw(s, "presion-en-cada-posesion", [[1, 1], [1, 2], [2, 1], [2, 2], [2, 3], [1, 3]], 6);
      Object.assign(s, { cursor: 0, possession: 0, goals: [0, 0], zone: 0, active: 0, phase: "line" });
    },
    screen(s) {
      const leader = (team, offset = 0) => s.teams[team][(Math.floor(s.possession / 2) + offset) % s.teams[team].length];
      const progress = { cur: s.possession + 1, total: 6, label: "Posesión" };
      const [shortNeed, shotNeed] = s.pressures?.[s.possession] || [1, 1];
      if (s.phase === "line") {
        const buttons = s.zone === 0 ? ["Pase corto · hasta " + shortNeed, "Pase largo · tarjeta completa"] :
          s.zone === 1 ? ["Rematar", "Avanzar al área"] : ["Rematar desde el área"];
        const moves = s.zone === 0 ? ["short", "long"] : s.zone === 1 ? ["shot", "short"] : ["shot"];
        return {
          title: "Equipo " + (s.active + 1) + " en " + ["mitad de cancha", "tres cuartos", "el área"][s.zone],
          progress, body: Kit.helper("Marcador " + s.goals.join(" – ") + ". El pase corto pide hasta " + shortNeed + " aciertos y el remate hasta " + shotNeed + "."), buttons,
          choose(i) { s.move = moves[i]; s.phase = "quiz"; Kit.showDraw(s, "posesiones", s.cursor); }
        };
      }
      if (s.phase === "feedback") return {
        title: s.message, progress, body: Kit.callout("Solución", s.explanation) + Kit.source(s.url),
        buttons: ["Seguir"],
        choose() {
          if (s.next === "turnover") endPossession(s);
          else {
            s.move = s.next; s.phase = s.next === "line" ? "line" : "quiz";
            if (s.phase === "quiz") Kit.showDraw(s, "posesiones", s.cursor);
          }
        }
      };
      const card = s.deck[s.cursor % s.deck.length];
      const keeper = s.move === "save";
      const count = s.move === "long" ? card.parts.length : Math.min(card.parts.length, keeper ? s.zone === 2 ? 3 : 2 : s.move === "shot" ? shotNeed : shortNeed);
      const parts = card.parts.slice(0, count);
      return {
        private: leader(keeper ? 1 - s.active : s.active), tag: keeper ? "Atajada" : "Ataque", progress,
        body: Kit.callout(card.title, card.intro) + Kit.footballDiagram(card),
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

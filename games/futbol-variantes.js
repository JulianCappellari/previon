"use strict";

(() => {
  const { flow, variant, callout, helper, list, pickField, textField, scoreList, source, rng, shuffle, norm } = Kit;
  const add = (id, key, title, spec) => variant(id, key, title, flow({ id, title, ...spec }));
  const clubs2025 = "https://www.fifa.com/en/tournaments/mens/club-world-cup/usa-2025/articles/teams-dates-venue-groups-draw-matches-tickets";
  const champions = "https://www.uefa.com/uefachampionsleague/news/0275-1541637ad1db-88aeeefefefd-1000--all-time-honours-board/";
  const mens = "https://www.fifa.com/es/articles/todos-los-mundiales-de-la-historia-campeones-sedes-y-mejores-jugadores";
  const womens = "https://www.fifa.com/es/tournaments/womens/womensworldcup/articles/copa-mundial-femenina-de-la-fifa-campeonas";

  function startCards(s, cards, cap = cards.length) {
    s.deck = shuffle(cards, rng(s)).slice(0, cap);
    s.round = 0; s.cursor = 0; s.phase = "intro"; s.answers = []; s.gains = [];
  }
  function cardTurn(s, { title, intro, reveal, fields, score, auto, result, settle }) {
    const progress = { label: "Tarjeta", cur: s.round + 1, total: s.deck.length };
    if (s.phase === "intro") return {
      title, progress, body: intro, buttons: ["Responder"],
      choose() { s.phase = "answer"; }
    };
    if (s.phase === "result") return {
      title: "Solución", progress, body: reveal() + scoreList(s.players, s.gains, undefined, result?.()),
      buttons: [s.round + 1 === s.deck.length ? "Resultado final" : "Siguiente tarjeta"],
      choose() {
        if (++s.round === s.deck.length) { s.done = true; return; }
        s.cursor = 0; s.phase = "intro"; s.answers = []; s.gains = [];
      }
    };
    return {
      private: s.cursor, tag: title, progress, body: intro, fields, bot: auto,
      accept(values) {
        const points = score(values);
        if (typeof points === "string") return points;
        s.answers.push(values);
        s.gains.push(points);
        if (++s.cursor < s.players.length) return;
        if (settle) s.gains = settle(s.answers);
        s.gains.forEach((gain, seat) => { s.scores[seat] += gain; });
        s.phase = "result";
      }
    };
  }

  const counterexamples = [
    ["Nadie ganó la Libertadores y la Champions como futbolista.", "Poné un futbolista y los dos clubes, Libertadores primero.",
      [["Neymar", ["neymar", "neymar jr"], ["santos"], ["barcelona", "barca", "fc barcelona"]],
        ["Ronaldinho", ["ronaldinho", "ronaldinho gaucho"], ["atletico mineiro", "mineiro", "atletico mg"], ["barcelona", "barca", "fc barcelona"]]],
      "Neymar · Santos → Barcelona. Ronaldinho · Atlético Mineiro → Barcelona.", "https://www.fcbarcelona.com/en/news/1138315/ronaldinho-extends-his-legend-with-copa-libertadores",
      ["Libertadores · club", "Champions · club"]],
    ["Ninguna selección ganó el Mundial masculino y el femenino.", "Escribí una selección y los años de un título de cada rama. Cortes 2022 y 2023.",
      [["Alemania", ["alemania", "alemania occidental", "alemania federal"], ["1954", "1974", "1990", "2014"], ["2003", "2007"]],
        ["España", ["espana"], ["2010"], ["2023"]]],
      "Alemania · masculino 1954, 1974, 1990, 2014; femenino 2003 y 2007. España · 2010 y 2023.", womens,
      ["Año · masculino", "Año · femenino"]],
    ["Todos los campeones de la Copa de Europa son de las cinco grandes ligas.", "Poné un club y su país. Corte 2023/24.",
      [["Ajax", ["ajax", "ajax amsterdam"], ["paises bajos", "holanda", "neerlandesa"]],
        ["PSV", ["psv", "psv eindhoven"], ["paises bajos", "holanda"]],
        ["Feyenoord", ["feyenoord"], ["paises bajos", "holanda"]],
        ["Porto", ["porto", "oporto", "fc porto"], ["portugal"]],
        ["Benfica", ["benfica"], ["portugal"]],
        ["Celtic", ["celtic", "celtic glasgow"], ["escocia", "reino unido"]],
        ["Estrella Roja", ["estrella roja", "crvena zvezda"], ["yugoslavia", "serbia"]],
        ["Steaua Bucarest", ["steaua", "steaua bucarest"], ["rumania"]]],
      "Ajax, PSV y Feyenoord · Países Bajos. Porto y Benfica · Portugal. Celtic · Escocia. Estrella Roja · Yugoslavia (hoy Serbia). Steaua · Rumania.", champions,
      ["País del club"]]
  ];
  add("un-caso-alcanza", "abierto", "Respuesta abierta", {
    start: s => startCards(s, counterexamples),
    screen(s) {
      const [title, detail, accepted, fact, link, proof] = s.deck[s.round];
      return cardTurn(s, {
        title, intro: helper(detail + " Sumás 1 punto por el caso y otro por completar toda la evidencia. Se corrige con un banco de ejemplos."),
        fields: [textField("example", "Tu contraejemplo", 60), ...proof.map((label, i) => textField("proof" + i, label, 60))],
        reveal: () => callout("Casos aceptados", fact) + source(link) + (link === womens ? source(mens, "Historial masculino de FIFA") : ""),
        score(values) {
          const record = accepted.find(row => row[1].includes(norm(values.example)));
          return record ? 1 + Number(proof.every((_, i) => record[i + 2].includes(norm(values["proof" + i])))) : 0;
        },
        auto(r) {
          const row = Kit.pick(accepted, r);
          return ["form", { example: row[0], ...Object.fromEntries(proof.map((_, i) => ["proof" + i, row[i + 2][0]])) }];
        }
      });
    }
  });

  const gridRules = [
    "Campeones de Europa hasta 2023/24",
    "Europeos en el Mundial de Clubes 2025",
    "Sudamericanos en el Mundial de Clubes 2025",
    "Otros continentes en el Mundial de Clubes 2025"
  ];
  const grids = [
    [["Celtic", "PSV", "Feyenoord", "Hamburgo"], ["Real Madrid", "Chelsea", "Benfica", "Salzburg"],
      ["Palmeiras", "River Plate", "Boca Juniors", "Fluminense"], ["Auckland City", "Urawa", "Al Ahly", "Monterrey"]],
    [["Manchester United", "Liverpool", "Aston Villa", "Marsella"], ["Borussia Dortmund", "Juventus", "Porto", "Atlético de Madrid"],
      ["Botafogo", "Flamengo", "River Plate", "Boca Juniors"], ["Al Hilal", "Wydad", "Seattle Sounders", "Al Ain"]]
  ];
  add("conexiones-plantel", "grilla", "Grilla de 16", {
    start(s) {
      startCards(s, grids.map(groups => ({
        groups, items: shuffle(groups.flatMap((group, index) => group.map(name => ({ group: index, name }))), rng(s))
      })));
    },
    screen(s) {
      const { items, groups } = s.deck[s.round];
      return cardTurn(s, {
        title: "Cuatro grupos de cuatro", intro: helper("Asigná cada club a un vínculo, con exactamente cuatro por vínculo. Algunos clubes caben en dos grupos."),
        fields: items.map(({ name }, i) => pickField("club" + i, name, gridRules, true)),
        reveal: () => list(groups.map((group, i) => gridRules[i] + " · " + group.join(", "))) + source(champions, "Campeones de UEFA") + source(clubs2025, "Participantes de FIFA"),
        score(values) {
          const picked = Object.values(values);
          if (gridRules.some((_, group) => picked.filter(i => i === group).length !== 4)) return "Cada vínculo tiene que quedar con exactamente cuatro clubes.";
          return gridRules.reduce((sum, _, group) => sum + (items.every((item, i) => item.group !== group || picked[i] === group) ? 2 : 0), 0);
        },
        auto: () => ["form", Object.fromEntries(items.map(({ group }, i) => ["club" + i, group]))]
      });
    }
  });

  const places = [
    ["Al Ahly", [["El Cairo", 30.044, 31.236], ["Alejandría", 31.200, 29.918], ["Port Said", 31.266, 32.302], ["Riad", 24.713, 46.675]], "https://www.fifa.com/en/tournaments/mens/club-world-cup/usa-2025/articles/al-ahly-club-profile-history-players-qualified"],
    ["Urawa Red Diamonds", [["Saitama", 35.861, 139.646], ["Tokio", 35.676, 139.650], ["Niigata", 37.916, 139.036], ["Osaka", 34.693, 135.502]], "https://www.fifa.com/en/articles/urawa-red-diamonds-club-profile-history-players-qualified"],
    ["Auckland City", [["Auckland", -36.850, 174.764], ["Hamilton", -37.787, 175.280], ["Tauranga", -37.686, 176.168], ["Wellington", -41.286, 174.776]], clubs2025],
    ["Monterrey", [["Monterrey", 25.686, -100.316], ["Saltillo", 25.427, -100.988], ["Ciudad Victoria", 23.736, -99.141], ["Guadalajara", 20.660, -103.350]], clubs2025]
  ];
  function distance(a, b) {
    const rad = n => n * Math.PI / 180;
    const dlat = rad(a[1] - b[1]), dlon = rad(a[2] - b[2]);
    const path = Math.sin(dlat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dlon / 2) ** 2;
    return Math.round(12742 * Math.asin(Math.sqrt(Math.min(1, path))));
  }
  add("mapa-futbolero", "ciudades", "Ciudades y distancia", {
    start: s => startCards(s, places.map(([club, options, link]) => ({
      club, actual: options[0], options: shuffle(options, rng(s)), link
    }))),
    screen(s) {
      const { club, options, actual, link } = s.deck[s.round];
      const points = km => km <= 100 ? 3 : km <= 300 ? 2 : km <= 1000 ? 1 : 0;
      return cardTurn(s, {
        title: "¿Dónde juega " + club + "?",
        intro: helper("Marcá la ciudad. La distancia en línea recta entre centros da 3 puntos hasta 100 km, 2 hasta 300 km y 1 hasta 1.000 km."),
        fields: [pickField("city", "Elegí una ciudad", options.map(([city]) => city))],
        reveal: () => callout("Ciudad del club", actual[0]) + list(options.map(city => city[0] + " · " + distance(actual, city) + " km")) + source(link),
        score: ({ city }) => points(distance(actual, options[city])),
        result: () => s.answers.map(({ city }) => options[city][0])
      });
    }
  });

  const parallel = [
    ["Países campeones del Mundial masculino hasta 2022", ["Uruguay", "Italia", "Alemania", "Brasil", "Inglaterra", "Argentina", "Francia", "España"], mens],
    ["Países campeones del Mundial femenino hasta 2023", ["Estados Unidos", "Alemania", "Noruega", "Japón", "España"], womens],
    ["Clubes ingleses que ganaron la Champions o Copa de Europa hasta 2023/24", ["Liverpool", "Manchester United", "Chelsea", "Nottingham Forest", "Aston Villa", "Manchester City"], champions]
  ];
  add("mano-a-mano-futbol", "paralelo", "Toda la mesa en paralelo", {
    start: s => startCards(s, parallel),
    screen(s) {
      const [challenge, bank, url] = s.deck[s.round];
      const aliases = { "man united": "manchester united", "man city": "manchester city", "man utd": "manchester united", eeuu: "estados unidos", usa: "estados unidos" };
      return cardTurn(s, {
        title: challenge, intro: helper("Escriban 45 segundos a la vez en papel o en sus dispositivos. Después carguen sus listas por turno.") + Kit.timer(45),
        fields: [textField("entries", "Separá nombres con comas", 260)],
        reveal: () => list(bank) + source(url),
        score(values) {
          const entries = values.entries.split(",").map(norm).map(name => Object.hasOwn(aliases, name) ? aliases[name] : name);
          values.valid = bank.filter(name => entries.includes(norm(name)));
          return values.valid.length;
        },
        auto: r => ["form", { entries: Kit.sample(bank, 3, r).join(", ") }],
        result: () => s.answers.map(row => row.valid.join(", ")),
        settle(answers) {
          const all = answers.map(row => row.valid);
          return all.map(words => words.length + words.filter(word => all.filter(other => other.includes(word)).length === 1).length);
        }
      });
    }
  });
})();

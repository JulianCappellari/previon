"use strict";

(() => {
  const fifa = "https://www.fifa.com/en/tournaments/mens/club-world-cup/usa-2025/articles/teams-dates-venue-groups-draw-matches-tickets";
  const fifaMens = "https://www.fifa.com/es/articles/todos-los-mundiales-de-la-historia-campeones-sedes-y-mejores-jugadores";
  const fifaWomens = "https://www.fifa.com/es/tournaments/womens/womensworldcup/articles/copa-mundial-femenina-de-la-fifa-campeonas";
  const domestic = "https://www.laliga.com/partidazos";
  const english = "https://www.premierleague.com/ar/news/721906";
  const italy = "https://www.legaseriea.it/serie-a/news/spalletti-e-i-derby";
  const cairo = "https://inside.fifa.com/tournaments/mens/clubworldcup/qatar2020/news/al-ahly-and-zamalek-face-final-of-the-century";

  const part = (label, correct, alternatives) => {
    const others = [...new Set(alternatives.filter(value => value !== correct))];
    return { label, options: [correct, ...others], correct: 0, ...(others.length > 8 ? { pool: true } : {}) };
  };
  const card = (title, intro, parts, explanation, url = "", extra = {}) => ({ title, intro, parts, explanation, url, ...extra });
  const without = (list, ...items) => list.filter(item => !items.includes(item));

  const rivalries = [
    ["Boca Juniors", "River Plate", "Superclásico", "Argentina", "https://inside.fifa.com/tournaments/mens/clubworldcup/uae2018/news/historic-libertadores-superclasico-river-boca", ["Racing", "Independiente", "San Lorenzo", "Vélez", "Estudiantes", "Rosario Central", "Huracán"]],
    ["Racing", "Independiente", "Clásico de Avellaneda", "Argentina", "https://gol.conmebol.com/sudamericana/es/news/entre-viajes-y-suenos-el-resumen-de-la-semana-en-la-conmebol-sudamericana", ["Boca Juniors", "River Plate", "San Lorenzo", "Vélez", "Estudiantes", "Rosario Central", "Lanús"]],
    ["Real Madrid", "Barcelona", "El Clásico", "España", domestic, ["Atlético de Madrid", "Athletic Club", "Real Sociedad", "Valencia", "Sevilla", "Real Betis", "Espanyol"]],
    ["Atlético de Madrid", "Real Madrid", "Derbi de Madrid", "España", domestic, ["Barcelona", "Getafe", "Rayo Vallecano", "Sevilla", "Valencia", "Real Betis", "Villarreal"]],
    ["Athletic Club", "Real Sociedad", "Derbi vasco de Bilbao y San Sebastián", "España", domestic, ["Osasuna", "Alavés", "Eibar", "Barcelona", "Atlético de Madrid", "Real Madrid", "Villarreal"]],
    ["Real Betis", "Sevilla", "El Gran Derbi", "España", domestic, ["Málaga", "Cádiz", "Granada", "Espanyol", "Villarreal", "Valencia", "Real Sociedad"]],
    ["Espanyol", "Barcelona", "Derbi de Barcelona", "España", domestic, ["Girona", "Valencia", "Real Sociedad", "Real Betis", "Athletic Club", "Sevilla", "Real Madrid"]],
    ["Arsenal", "Tottenham", "Derbi del norte de Londres", "Inglaterra", english, ["Chelsea", "West Ham", "Fulham", "Crystal Palace", "Brentford", "Millwall", "Queens Park Rangers"]],
    ["Liverpool", "Everton", "Derbi de Merseyside", "Inglaterra", english, ["Manchester United", "Manchester City", "Tranmere Rovers", "Leeds United", "Newcastle United", "Preston North End", "Burnley"]],
    ["Inter", "Milan", "Derbi de la Madonnina", "Italia", italy, ["Juventus", "Torino", "Roma", "Lazio", "Atalanta", "Genoa", "Bologna"]],
    ["Roma", "Lazio", "Derbi de la Capital", "Italia", italy, ["Milan", "Napoli", "Fiorentina", "Atalanta", "Inter", "Torino", "Juventus"]],
    ["Juventus", "Torino", "Derbi de la Mole", "Italia", italy, ["Inter", "Milan", "Lazio", "Roma", "Napoli", "Atalanta", "Fiorentina"]],
    ["Borussia Dortmund", "Schalke 04", "Revierderby", "Alemania", "https://www.bundesliga.com/en/bundesliga/news/biggest-soccer-derbies-in-germany-klassiker-revierderby-oldest-rivalries-7578/", ["Bayern Múnich", "Borussia Mönchengladbach", "Bochum", "Bayer Leverkusen", "Colonia", "Fortuna Düsseldorf", "VfB Stuttgart"]],
    ["Al Ahly", "Zamalek", "Derbi de El Cairo", "Egipto", cairo, ["Pyramids", "Al Masry", "Ismaily", "Espérance de Tunis", "Wydad AC", "Raja Casablanca", "Mamelodi Sundowns"]],
    ["Newell's Old Boys", "Rosario Central", "Clásico rosarino", "Argentina", "", []],
    ["Estudiantes", "Gimnasia", "Clásico platense", "Argentina", "", []],
    ["Talleres", "Belgrano", "Clásico cordobés", "Argentina", "", []],
    ["Colón", "Unión", "Clásico santafesino", "Argentina", "", []],
    ["Flamengo", "Fluminense", "Fla-Flu", "Brasil", "", []],
    ["Corinthians", "Palmeiras", "Derbi paulista", "Brasil", "", []],
    ["Grêmio", "Internacional", "Gre-Nal", "Brasil", "", []],
    ["Atlético Mineiro", "Cruzeiro", "Clásico mineiro", "Brasil", "", []],
    ["Nacional de Montevideo", "Peñarol", "Clásico uruguayo", "Uruguay", "", []],
    ["Colo-Colo", "Universidad de Chile", "Superclásico chileno", "Chile", "", []],
    ["Atlético Nacional", "Independiente Medellín", "Clásico paisa", "Colombia", "", []],
    ["Millonarios", "Independiente Santa Fe", "Clásico bogotano", "Colombia", "", []],
    ["Barcelona de Guayaquil", "Emelec", "Clásico del Astillero", "Ecuador", "", []],
    ["Alianza Lima", "Universitario", "Clásico peruano", "Perú", "", []],
    ["América", "Guadalajara", "Clásico Nacional", "México", "", []],
    ["Monterrey", "Tigres", "Clásico Regio", "México", "", []],
    ["Celtic", "Rangers", "Old Firm", "Escocia", "", []],
    ["Hearts", "Hibernian", "Derbi de Edimburgo", "Escocia", "", []],
    ["Manchester United", "Manchester City", "Derbi de Manchester", "Inglaterra", "", []],
    ["Newcastle", "Sunderland", "Derbi del Tyne y Wear", "Inglaterra", "", []],
    ["Genoa", "Sampdoria", "Derbi de la Linterna", "Italia", "", []],
    ["Hamburgo", "St. Pauli", "Derbi de Hamburgo", "Alemania", "", []],
    ["Hertha Berlín", "Unión Berlín", "Derbi de Berlín", "Alemania", "", []],
    ["PSG", "Marsella", "Le Classique", "Francia", "", []],
    ["Lyon", "Saint-Étienne", "Derbi del Ródano", "Francia", "", []],
    ["Benfica", "Porto", "O Clássico", "Portugal", "", []],
    ["Ajax", "Feyenoord", "De Klassieker", "Países Bajos", "", []],
    ["Galatasaray", "Fenerbahçe", "Derbi intercontinental", "Turquía", "", []],
    ["Olympiacos", "Panathinaikos", "Derbi de los eternos enemigos", "Grecia", "", []],
    ["Raja Casablanca", "Wydad AC", "Derbi de Casablanca", "Marruecos", "", []],
    ["Kaizer Chiefs", "Orlando Pirates", "Derbi de Soweto", "Sudáfrica", "", []],
    ["Estrella Roja", "Partizan", "Derbi eterno", "Serbia", "", []]
  ];
  const clubsByCountry = {
    Argentina: ["Racing", "Independiente", "San Lorenzo", "Vélez", "Huracán", "Lanús", "Banfield", "Argentinos Juniors", "Tigre", "Platense", "Instituto", "Rosario Central"],
    Brasil: ["Santos", "Botafogo", "Cruzeiro", "Bahía", "Sport Recife", "Fortaleza", "Athletico Paranaense", "Coritiba", "Ceará", "Goiás", "Bragantino"],
    Uruguay: ["Defensor Sporting", "Danubio", "Liverpool de Montevideo", "Wanderers", "River Plate de Montevideo", "Cerro", "Progreso"],
    Chile: ["Cobreloa", "Universidad Católica", "Unión Española", "Palestino", "Everton de Viña del Mar", "Huachipato", "Audax Italiano"],
    Colombia: ["Deportivo Cali", "América de Cali", "Junior", "Once Caldas", "Deportes Tolima", "Deportivo Pereira", "Atlético Bucaramanga"],
    Ecuador: ["Liga de Quito", "Independiente del Valle", "Aucas", "Deportivo Cuenca", "El Nacional", "Macará", "Delfín"],
    "Perú": ["Sporting Cristal", "Melgar", "Sport Boys", "Cienciano", "Binacional", "Alianza Atlético", "Deportivo Municipal"],
    "México": ["Cruz Azul", "Pumas", "Toluca", "Pachuca", "León", "Santos Laguna", "Atlas", "Necaxa", "Puebla"],
    Escocia: ["Aberdeen", "Dundee United", "Motherwell", "Kilmarnock", "St. Mirren", "Dundee", "Livingston"],
    Inglaterra: ["Aston Villa", "Leeds United", "Nottingham Forest", "Leicester City", "Wolverhampton", "Southampton", "Brighton"],
    Italia: ["Napoli", "Fiorentina", "Atalanta", "Bologna", "Udinese", "Cagliari", "Verona", "Sassuolo"],
    Alemania: ["Bayer Leverkusen", "Eintracht Fráncfort", "Werder Bremen", "Wolfsburgo", "Friburgo", "Maguncia", "Colonia", "Augsburgo"],
    Francia: ["Mónaco", "Lille", "Niza", "Rennes", "Lens", "Nantes", "Estrasburgo", "Burdeos"],
    Portugal: ["Sporting de Lisboa", "Braga", "Vitória de Guimarães", "Boavista", "Gil Vicente", "Estoril", "Famalicão"],
    "Países Bajos": ["PSV", "AZ Alkmaar", "Twente", "Utrecht", "Vitesse", "Heerenveen", "Groningen"],
    "Turquía": ["Beşiktaş", "Trabzonspor", "Başakşehir", "Konyaspor", "Antalyaspor", "Sivasspor", "Kasımpaşa"],
    Grecia: ["AEK Atenas", "PAOK", "Aris", "Atromitos", "Volos", "Asteras Trípolis", "OFI Creta"],
    Marruecos: ["FAR Rabat", "Raja Casablanca", "Hassania Agadir", "RS Berkane", "Maghreb de Fez", "Mouloudia de Oujda"],
    "Sudáfrica": ["Mamelodi Sundowns", "SuperSport United", "Cape Town City", "Stellenbosch", "AmaZulu", "Golden Arrows"],
    Serbia: ["Vojvodina", "Radnički Niš", "Čukarički", "Novi Pazar", "Napredak", "Voždovac"],
    "Egipto": ["Pyramids", "Al Masry", "Ismaily", "Ceramica Cleopatra", "ENPPI", "Future FC"]
  };
  const keepApart = {
    Flamengo: ["Vasco da Gama"], Fluminense: ["Vasco da Gama"], Corinthians: ["São Paulo"], Palmeiras: ["São Paulo"], Boca: ["River Plate"],
    Estudiantes: ["Racing"], "Rosario Central": ["Newell's Old Boys"], "Newell's Old Boys": ["Rosario Central"], Celtic: ["Hearts"], Rangers: ["Hearts"]
  };
  rivalries.forEach(row => {
    const extra = (clubsByCountry[row[3]] || []).filter(club => ![row[0], row[1]].includes(club) &&
      !(keepApart[row[0]] || []).includes(club) && !(keepApart[row[1]] || []).includes(club));
    row[5] = [...new Set([...row[5], ...extra])].filter(club => club !== row[0] && club !== row[1]);
  });

  const rivalCards = rivalries.map(([home, away, derby, country, url, clubs]) => {
    const closeRows = rivalries.filter(row => row[3] === country && row[2] !== derby && row[0] !== home && row[1] !== home && row[0] !== away && row[1] !== away);
    const closeRow = closeRows[0];
    const close = closeRows.map(row => row[2]);
    const comparable = rivalries.find(row => row[3] === country && row[2] !== derby && row[0] !== away);
    const other = comparable || rivalries.find(row => row[3] !== country && row[3] !== "Argentina");
    const countries = ["Argentina", "España", "Inglaterra", "Italia", "Egipto", "Alemania", "Portugal"];
    return card(
      "Tribunas de " + home,
      "Identificá el cruce indicado y separalo de otro clásico. La etiqueta de cada partido puntúa si también acertás el rival.",
      [
        part("¿A quién enfrenta " + home + " en «" + derby + "»?", away, clubs),
        part("¿A quién enfrenta " + other[0] + " en «" + other[2] + "»?", other[1], other[5]),
        close.length ? part("¿Cómo se llama el clásico entre " + closeRow[0] + " y " + closeRow[1] + "?", close[0], rivalries.map(row => row[2]).filter(name => name !== close[0])) :
          part("¿En qué país se juega «" + derby + "»?", country, countries),
        part("¿En qué país se juega «" + other[2] + "»?", other[3], countries)
      ],
      home + " enfrenta a " + away + " en " + country + ". El otro cruce es " + other[0] + "–" + other[1] + " en " + other[3] + "." +
        (close.length ? " En " + country + " también se juega «" + close[0] + "»." : ""),
      url,
        { pairs: 2, links: [...new Set([other[4], rivalries.find(row => row[2] === close[0])?.[4]].filter(Boolean))] }
    );
  });
  const derbyPairs = rivalries.flatMap(([home, away, derby, country, url, clubs], i) => rivalries.slice(i + 1)
    .filter(row => row[3] === country).map(([other, opponent, name, , link, alternatives]) => {
      const names = [home, away, other, opponent];
      if (new Set(names).size !== 4) return null;
      const choices = [...new Set([...names, ...clubs, ...alternatives])].slice(0, 8);
      return card("Doble fecha de clásicos · " + home + " y " + other,
        "Dos clásicos de un mismo país quedaron mezclados en una misma fecha. Armá cada cruce y después identificá su nombre.",
        [
          part("Rival de " + home, away, choices),
          part("Rival de " + other, opponent, choices),
          part("Nombre del cruce de " + home, derby, rivalries.map(row => row[2]).filter(word => word !== derby).slice(0, 7)),
          part("Nombre del cruce de " + other, name, rivalries.map(row => row[2]).filter(word => word !== name).slice(0, 7))
        ], home + "–" + away + " es «" + derby + "». " + other + "–" + opponent + " es «" + name + "».", url, { pairs: 2, links: [link] });
    }).filter(Boolean));

  const passports = [
    ["Al Ahly", "Egipto", "CAF"], ["Wydad", "Marruecos", "CAF"], ["Espérance de Tunis", "Túnez", "CAF"], ["Mamelodi Sundowns", "Sudáfrica", "CAF"],
    ["Urawa Red Diamonds", "Japón", "AFC"], ["Ulsan HD", "Corea del Sur", "AFC"], ["Al Ain", "Emiratos Árabes Unidos", "AFC"], ["Al Hilal", "Arabia Saudita", "AFC"],
    ["Pachuca", "México", "Concacaf"], ["Seattle Sounders", "Estados Unidos", "Concacaf"], ["Auckland City", "Nueva Zelanda", "OFC"],
    ["Fluminense", "Brasil", "CONMEBOL"], ["Boca Juniors", "Argentina", "CONMEBOL"],
    ["Benfica", "Portugal", "UEFA"], ["Salzburg", "Austria", "UEFA"], ["Juventus", "Italia", "UEFA"], ["Borussia Dortmund", "Alemania", "UEFA"]
  ];
  const passportGroups = passports.map((club, i) => [club, passports[(i + 5) % passports.length], passports[(i + 11) % passports.length]]);
  const passportCards = passportGroups.map(group => {
    const countries = [...new Set(group.map(row => row[1]).concat(passports.map(row => row[1])))].slice(0, 8);
    const confeds = ["CAF", "AFC", "Concacaf", "OFC", "CONMEBOL", "UEFA"];
    return card("Tres credenciales · " + group[0][0], "Mundial de Clubes 2025. Marcá país y confederación por separado. La confederación vale si también acertás el país.",
      [...group.map(([club, country]) => part("País de " + club, country, countries)), ...group.map(([club, , conf]) => part("Confederación de " + club, conf, confeds))],
      group.map(row => row.join(" · ")).join(" | "), fifa, { pairs: group.length });
  });
  const geographyCards = passports.flatMap(([club, country, conf], i) => {
    const same = passports.filter(row => row[2] === conf && row[0] !== club);
    if (!same.length) return [];
    const other = passports.filter(row => row[2] !== conf);
    const names = [same[i % same.length][0], ...Array.from({ length: 6 }, (_, j) => other[(i + j) % other.length][0])];
    const matched = names[0], countryOfMatch = passports.find(row => row[0] === matched)[1];
    const wrong = other.slice(i % 7, i % 7 + 4);
    return card("Una escala en la confederación de " + club,
      "Dos clubes del Mundial de Clubes 2025 tienen distinto país y la misma confederación. El primero es " + club + ".",
      [
        part("Completá el par de clubes", matched, names),
        part("País de " + club, country, [...wrong.map(row => row[1]), countryOfMatch]),
        part("¿En qué país juega el club que agregaste?", countryOfMatch, [...wrong.map(row => row[1]), country]),
        part("¿Qué confederación comparten?", conf, ["CAF", "AFC", "Concacaf", "OFC", "CONMEBOL", "UEFA"])
      ], club + " es de " + country + " y " + matched + " de " + countryOfMatch + ". Ambos son de " + conf + ".", fifa);
  });

  const winners = [
    ["Uruguay", [1930, 1950], []], ["Italia", [1934, 1938, 1982, 2006], []], ["Alemania", [1954, 1974, 1990, 2014], [2003, 2007]],
    ["Brasil", [1958, 1962, 1970, 1994, 2002], []], ["Inglaterra", [1966], []], ["Argentina", [1978, 1986, 2022], []],
    ["Francia", [1998, 2018], []], ["España", [2010], [2023]], ["Estados Unidos", [], [1991, 1999, 2015, 2019]],
    ["Noruega", [], [1995]], ["Japón", [], [2011]], ["México", [], []], ["Suecia", [], []], ["Países Bajos", [], []]
  ];
  const badges = ["Ambos", "Solo masculino", "Solo femenino", "Ninguno"];
  const badge = ([, men, women]) => badges[men.length ? women.length ? 0 : 1 : women.length ? 2 : 3];
  const countryCards = winners.map((country, i) => {
    const group = [country, winners[(i + 4) % winners.length], winners[(i + 7) % winners.length], winners[(i + 10) % winners.length]];
    return card("Archivo · " + group[0][0], "Clasificá selecciones según los Mundiales absolutos. Corte masculino 2022 y femenino 2023. Puede repetirse un casillero.",
      group.map(row => part(row[0], badge(row), badges)), group.map(row => row[0] + ": " + badge(row)).join(" · "), fifaWomens, { links: [fifaMens] });
  });
  const conditions = [
    ["Ganó un Mundial masculino", row => row[1].length > 0],
    ["Ganó un Mundial femenino", row => row[2].length > 0],
    ["Ganó Mundiales de las dos ramas", row => row[1].length > 0 && row[2].length > 0],
    ["Ganó exactamente un Mundial en total", row => row[1].length + row[2].length === 1],
    ["Ganó más de un Mundial masculino", row => row[1].length > 1],
    ["Ganó su primer Mundial masculino antes de 1970", row => row[1][0] < 1970],
    ["Ganó un Mundial femenino antes de 2000", row => row[2][0] < 2000],
    ["Nunca ganó un Mundial de mayores", row => row[1].length + row[2].length === 0],
    ["Ganó un Mundial masculino y ninguno femenino", row => row[1].length > 0 && row[2].length === 0]
  ];
  const criteriaCards = conditions.flatMap(([label, valid], index) => {
    const yes = winners.filter(valid), no = winners.filter(row => !valid(row));
    if (yes.length < 4 || !no.length) return [];
    return yes.map((_, offset) => {
      const matched = Array.from({ length: 4 }, (__, i) => yes[(offset + i) % yes.length]);
      const odd = no[(index + offset * 3) % no.length];
      const featured = [...matched, odd];
      const decoys = conditions.filter(([name, filter]) => name !== label && featured.filter(filter).length !== 4).map(([name]) => name);
      return card("Vínculo mundial · " + featured.map(row => row[0]).join("/"), "Cuatro selecciones comparten exactamente una de las relaciones ofrecidas. Corte masculino 2022 y femenino 2023.",
        [part("La selección que sobra", odd[0], featured.map(row => row[0])), part("Lo que cumplen las otras cuatro", label, decoys)],
        "Sobra " + odd[0] + ". " + matched.map(row => row[0]).join(", ") + " cumplen «" + label + "».", fifaMens, { links: [fifaWomens] });
    });
  });
  const diagnosticCards = conditions.flatMap(([left, byLeft], i) => conditions.slice(i + 1).flatMap(([right, byRight]) => {
    const yes = winners.filter(row => byLeft(row) && byRight(row));
    const no = winners.filter(row => !byLeft(row) && !byRight(row));
    const deciding = winners.filter(row => byLeft(row) !== byRight(row));
    if (!yes.length || !no.length || deciding.length < 2) return [];
    const probes = [...deciding.slice(0, 3), ...yes.slice(1, 3), ...no.slice(1, 3)];
    if (!probes.some(row => byLeft(row) === byRight(row))) probes.push(no[0]);
    const missing = probes.filter(row => byLeft(row) !== byRight(row)).map(row => row[0]);
    return [byLeft, byRight].map((truth, j) => card(
      "Dos palmarés posibles · " + left + "/" + right + " · " + (j + 1),
      "Hasta ahora pasó " + yes[0][0] + " y quedó afuera " + no[0][0] +
      ". Se usó una sola regla del palmarés mundial de mayores. Corte masculino 2022 y femenino 2023.",
      [part("La regla que se usó", [left, right][j], [left, right])],
      "La regla era «" + [left, right][j] + "». Sirven para separar las reglas: " + missing.join(", ") + ".", fifaMens,
      { links: [fifaWomens], probes: probes.map(row => ({ label: row[0], result: truth(row) ? "Pasa" : "No pasa", useful: byLeft(row) !== byRight(row) })) }
    ));
  }));
  const exceptionCards = conditions.flatMap(([label, valid], i) => {
    const yes = winners.filter(valid), no = winners.filter(row => !valid(row));
    if (!yes.length || no.length < 5) return [];
    return yes.map((correct, k) => {
      const wrong = Array.from({ length: 5 }, (_, j) => no[(i + k + j) % no.length][0]);
      const options = [...badges, "Llegó a una final, pero quedó afuera del palmarés"];
      return card("Un caso · " + label + " · " + (k + 1), "Alguien dice «ninguna selección de esta lista cumple esta condición: " + label +
        "». Refutalo con una selección y su perfil. Corte masculino 2022 y femenino 2023.",
        [part("Una selección que contradice la afirmación", correct[0], wrong), part("Perfil de esa selección", badge(correct), options)],
        "La selección es " + correct[0] + " y su perfil es «" + badge(correct) + "». " +
        (correct[1].length ? "Títulos masculinos: " + correct[1].join(", ") + ". " : "") +
        (correct[2].length ? "Títulos femeninos: " + correct[2].join(", ") + "." : ""), fifaMens, { pairs: 1, links: [fifaWomens] });
    });
  });
  const orderCards = winners.filter(([, men]) => men.length).map((row, i, men) => {
    const group = Array.from({ length: 5 }, (_, j) => men[(i + j) % men.length]);
    const byFirst = group.slice().sort((a, b) => a[1][0] - b[1][0]);
    const names = group.map(item => item[0]);
    return card("El debut en el palmarés · " + row[0], "Ordená las cinco selecciones por su primer título mundial masculino. Empezá por el más antiguo. Usá cada selección una vez.",
      byFirst.map((entry, j) => ({ label: "Puesto " + (j + 1), options: names, correct: names.indexOf(entry[0]) })),
      byFirst.map(entry => entry[0] + " (" + entry[1][0] + ")").join(" → "), fifaMens, { order: true });
  });

  function leagueCards() {
    const pool = [];
    const outcomes = ["victoria de local", "empate", "victoria visitante"];
    const survival = ["Pierda, empate o gane", "Con empatar alcanza", "Tiene que ganar", "Ni ganar lo garantiza"];
    const goals = [[2, 0], [1, 1], [0, 2]];
    for (let a = 7; a <= 11; a++) for (let b = 6; b <= 12; b++) for (let c = 6; c <= 10; c++) {
      const start = [a, b, c, b - 1];
      const difference = [1, -1, 2, 0];
      const engine = (first, second) => {
        const p = start.slice(), d = difference.slice();
        [[0, 3, first], [1, 2, second]].forEach(([home, away, result]) => {
          const [x, y] = goals[result];
          p[home] += x > y ? 3 : x === y ? 1 : 0;
          p[away] += y > x ? 3 : y === x ? 1 : 0;
          d[home] += x - y;
          d[away] += y - x;
        });
        return [0, 1, 2, 3].sort((x, y) => p[y] - p[x] || d[y] - d[x] || x - y);
      };
      const passes = goals.map((_, home) => goals.map((__, away) => engine(home, away).indexOf(0) < 2));
      const total = passes.flat().filter(Boolean).length;
      if (total < 3 || total > 8) continue;
      const minimum = (passes[2].every(Boolean) ? 0 : passes[1].every(Boolean) ? 1 : passes[0].every(Boolean) ? 2 : 3);
      const other = (a + b + c) % 3;
      const game = engine(1, other);
      const names = ["A", "B", "C", "D"];
      pool.push(card("Última fecha · " + start.join("–"), "Puntos iniciales A " + a + ", B " + b + ", C " + c + ", D " + (b - 1) +
        ". Diferencias iniciales +1, −1, +2 y 0, respectivamente. A–D y B–C juegan la última fecha. Cada triunfo termina 2–0 y cada empate 1–1. Clasifican dos por puntos, luego diferencia y luego orden A, B, C, D.",
        [
          part("¿Qué resultado de A garantiza que clasifique, aunque el otro partido cambie?", survival[minimum], survival),
          part("¿En cuántos de los nueve cruces de resultados clasifica A?", String(total), ["1", "2", "3", "4", "5", "6", "7", "8", "9"]),
          part("Si A–D empatan y B–C termina en " + outcomes[other] + ", ¿quién queda segundo?", names[game[1]], names)
        ],
        "El mínimo es: " + survival[minimum] + ". A clasifica en " + total + " de 9. En el escenario de la última pregunta, la tabla queda " + game.map(i => names[i]).join(" → ") + "."));
    }
    return pool;
  }

  const metrics = ["Mayor total de goles", "Mayor promedio de goles por 90 min", "Mayor proporción de tiros convertidos", "Mayor diferencia entre goles y xG"];
  function metricCards() {
    const pool = [];
    const names = ["A", "B", "C"];
    const options = [...names, "A y B", "A y C", "B y C", "A, B y C"];
    const leaders = values => names.filter((_, i) => values[i] === Math.max(...values)).join(" y ").replace("A y B y C", "A, B y C");
    for (let a = 6; a <= 12; a++) for (let b = 3; b < a; b++) for (let c = 3; c <= 8; c++) {
      const data = [
        [18, a, a * 5 + 1, 10 * a - 18],
        [9, b, b * 4 + 2, 10 * b + 12],
        [12, c, c * 3 + 2, 10 * c - 11]
      ];
      const per90 = data.map(([games, scored]) => scored * 36 / games);
      const conversion = data.map(([, goals, shots]) => goals / shots);
      const over = data.map(([, goals, , xg]) => 10 * goals - xg);
      const answers = [leaders([a, b, c]), leaders(per90), leaders(conversion), leaders(over)];
      if (new Set(answers).size < 2) continue;
      const format = n => new Intl.NumberFormat("es-AR", { maximumFractionDigits: 3 }).format(n);
      const table = [["Jugador", "Min", "Goles", "Tiros", "xG"], ...data.map(([games, goals, shots, xg], i) => [names[i], String(games * 90), String(goals), String(shots), format(xg / 10)])];
      pool.push(card("La planilla · " + [a, b, c].join("–"), "Tres delanteros y una muestra ficticia. Elegí a quien lidera cada métrica. Marcá el empate si corresponde.",
        metrics.map((label, i) => part(label, answers[i], options)), metrics.map((label, i) => label + " · " + answers[i]).join(". ") +
          ". Goles por 90 = goles × 90 ÷ minutos. Conversión = goles ÷ tiros. Diferencia de xG = goles − xG.",
        "https://www.fifatrainingcentre.com/en/fwc2022/efi-metrics/efi-metric--expected-goals.php", { table }));
    }
    return pool;
  }

  const orderedRoles = ["Pivote", "Lateral", "Interior", "Extremo", "Mediapunta"];
  const routes = orderedRoles.flatMap(from => without(orderedRoles, from).map(to => [from, to]));
  function tacticalCards() {
    return routes.flatMap(([first, second], i) => routes.filter(([left, right]) => ![first, second].includes(left) && ![first, second].includes(right)).slice(0, 3).map(([wrongA, wrongB]) => {
      const lanes = [[first, second], [second, wrongA], [wrongA, wrongB]];
      const budget = i % 2 + 2;
      const target = budget === 2 ? second : wrongA;
      const path = ["Central", ...lanes.slice(0, budget - 1).map(([from]) => from), target].join(" → ");
      const alternatives = routes.map(([x, y]) => "Central → " + x + " → " + y + (budget === 3 ? " → " + target : "")).filter(line => !line.includes(" → " + target + " → "));
      const decoys = without(alternatives, path).sort((a, b) => Number(b.includes(first)) - Number(a.includes(first))).slice(0, 7);
      return card("Salir de la presión · " + first + "/" + second + "/" + wrongA + "/" + wrongB,
        "El central sólo tiene salida hacia " + [first, wrongA].sort().join(" o ") + ". Los demás pases habilitados son " +
        [...lanes, [wrongB, second]].map(lane => lane.join(" → ")).sort().join(", ") +
        ". La jugada tiene que terminar en " + target + " en exactamente " + budget + " pases, sin repetir jugador.",
        [part("Secuencia completa", path, decoys),
          part("¿Qué jugador conecta los primeros dos pases de la ruta válida?", first, orderedRoles)],
        "La ruta es " + path + ". Salir por " + wrongA + " sólo permite avanzar a " + wrongB + " y corta el recorrido.",
        "https://www.fifatrainingcentre.com/en/game/game-analysis/in-possession/third-player-combinations.php");
    }));
  }

  const ifab = "https://www.theifab.com/laws/latest/offside/";
  const restart = ["Sigue el juego", "Tiro libre indirecto", "Tiro libre directo", "Bote a tierra", "Saque de banda rival", "Saque de arco"];
  const restartCards = ["saque de banda", "saque de arco", "tiro de esquina"].flatMap(restartType => [
    card("Adelantado tras " + restartType,
      "A y B esperan en posición adelantada en campo contrario. A recibe directamente de un " + restartType +
      " de su equipo. En B, después de ese saque, un compañero toca el balón y el atacante sigue adelantado justo en ese toque. Ambos lo juegan y no hay otras infracciones.",
      [part("Fallo del caso A", restart[0], restart), part("Fallo del caso B", restart[1], restart),
        part("¿En qué instante se comprueba la posición en B?", "En el toque posterior de su compañero", ["Al iniciar el saque", "Al recibir el atacante", "Al observar al último defensor", "Al cruzar el balón la mitad"])],
      "La recepción directa de un saque de banda, de arco o de esquina está exceptuada. El toque posterior de un compañero abre una evaluación nueva.", ifab),
    card("La intervención tras " + restartType,
      "Tras un " + restartType + " de su equipo, un segundo compañero juega el balón hacia otro atacante que está adelantado en ese instante. En A, ese atacante toma el balón. En B, lo deja pasar, no disputa ni obstruye a nadie y el arquero lo controla.",
      [part("Fallo del caso A", restart[1], restart), part("Fallo del caso B", restart[0], restart),
        part("¿Qué cambia entre las jugadas?", "La participación activa del atacante", ["El instante del pase", "El tipo de saque", "El equipo que saca", "La posición inicial del atacante"])],
      "En A el atacante interviene tras el toque del compañero. En B queda adelantado sin participar en la jugada, por eso sigue el juego.", ifab)
  ]);
  const goalRestarts = [
    ["Saque de banda", "the-throw-in", "Saque de arco"],
    ["Saque de arco", "the-goal-kick", "Gol"],
    ["Tiro de esquina", "the-corner-kick", "Gol"]
  ].flatMap(([name, law, goal]) => {
    const url = "https://www.theifab.com/laws/latest/" + law + "/";
    const calls = ["Gol", "Saque de arco", "Tiro de esquina", "Tiro libre directo", "Tiro libre indirecto", "Repetir el saque", "Bote a tierra"];
    return [
      card(name + " sin desvío",
        "Un " + name.toLowerCase() + " se ejecuta correctamente. La pelota entra directamente en un arco, sin tocar a nadie más.",
        [part("Si entra en el arco rival", goal, calls), part("Si entra en el propio arco", "Tiro de esquina", calls)],
        "Si entra directamente en el arco propio se cobra córner. En el arco rival, " + (goal === "Gol" ? "se convalida el gol." : "se cobra saque de arco."), url),
      card(name + " con segundo toque",
        "La pelota está en juego tras un " + name.toLowerCase() + ". Antes de entrar en el arco rival, recibe un toque con el pie fuera de ambas áreas. No hay fuera de juego ni otras infracciones.",
        [part("Fallo si el toque es de quien hizo el saque y nadie más la tocó", "Tiro libre indirecto", calls),
          part("Fallo si el toque es de un compañero y la pelota entra", "Gol", calls),
          part("Fallo si ningún jugador la toca y la pelota entra", goal, calls)],
        "La infracción por segundo toque del ejecutante se cobra antes de que la pelota entre. Con un toque legal de otro jugador puede haber gol. Si nadie la toca, se aplica la regla específica del saque directo.", url)
    ];
  });

  const integerOptions = (value, min, max) => {
    const start = Math.max(min, Math.min(value - 3, max - 6));
    return Array.from({ length: Math.min(7, max - start + 1) }, (_, i) => String(start + i));
  };

  function playoffCards() {
    const pool = [];
    const outcomes = ["Pasa A", "Pasa B", "Van a penales"];
    for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3; b++) {
      for (let x = 0; x <= 3; x++) for (let y = 0; y <= 3; y++) {
        const deficit = a + x - b - y;
        if (Math.abs(deficit) > 3 || x === b) continue;
        const awayWinner = x > b ? "Pasa A" : "Pasa B";
        pool.push(card("Ida y vuelta · " + [a, b, x, y].join("–"),
          "A fue local en la ida (" + a + "–" + b + ") y B es local en la vuelta (" + y + "–" + x +
          "). En este torneo ficticio siempre manda el total. El reglamento Rojo desempata por goles de visitante y luego penales. El Azul va directo a penales ante igualdad global.",
          [
            part("¿Qué pasa con el reglamento Rojo?", deficit ? outcomes[Number(deficit < 0)] : awayWinner, outcomes),
            part("¿Qué pasa con el reglamento Azul?", deficit ? outcomes[Number(deficit < 0)] : "Van a penales", outcomes),
            part("¿Cuántos goles más como mínimo necesita B para pasar en ambos reglamentos?", String(Math.max(0, deficit + 1)), integerOptions(Math.max(0, deficit + 1), 0, 6)),
            part("Si agregás goles al local que haga falta hasta empatar el global, ¿qué pasa con el reglamento Rojo?", awayWinner, outcomes)
          ],
          "Global " + (a + x) + "–" + (b + y) + ". De visitante, A hizo " + x + " y B hizo " + b +
          ". B " + (deficit < 0 ? "ya gana el global" : "necesita " + (deficit + 1) + " goles extra para ganar el global") +
          ". Si se empata el global con goles de local, los goles de visitante se mantienen."));
      }
    }
    return pool;
  }

  function conversionCards() {
    const pool = [];
    const names = ["A", "B", "Igual"];
    for (let high = 5; high <= 8; high++) for (let low = 1; low <= 4; low++) {
      for (let volume = 3; volume <= 6; volume++) {
        const easy = [high, (high - 1) * volume];
        const hard = [low * volume, low - 1];
        const sum = [easy[0] + hard[0], easy[1] + hard[1]];
        const used = 10 * (volume + 1);
        if (sum[1] <= sum[0]) continue;
        const miss = 1 + Math.floor(used * (sum[1] - sum[0]) / sum[0]);
        pool.push(card("La muestra engaña · " + [high, low, volume].join("–"),
          "Dos delanteros enfrentaron ambos tipos de ocasión. Para comparar tasas, dividí goles por tiros. Los tiros extra de la última pregunta son todos errados.",
          [
            part("¿Quién convierte una mayor proporción de ocasiones claras?", "A", names),
            part("¿Quién convierte una mayor proporción de ocasiones difíciles?", "A", names),
            part("Si juntás los dos grupos de tiros, ¿quién tiene mejor conversión total?", "B", names),
            part("¿Cuántos errores extra necesita B como mínimo para que A lo supere en el total?", String(miss), integerOptions(miss, 1, miss + 6))
          ],
          "A gana en claros (" + high + "/10 contra " + (high - 1) + "/10) y difíciles (" + low + "/10 contra " + (low - 1) +
          "/10). B convierte más en el total porque tuvo más claras. Con " + miss + " fallos extra, " + sum[1] + "/" + (used + miss) + " queda por debajo de " + sum[0] + "/" + used + ".",
          "", { table: [["Jugador", "Claras (gol/tiro)", "Difíciles (gol/tiro)"], ["A", easy[0] + "/10", hard[0] + "/" + (10 * volume)], ["B", easy[1] + "/" + (10 * volume), hard[1] + "/10"]] }));
      }
    }
    return pool;
  }

  function thirdPlaceCards() {
    const names = ["A", "B", "C", "D"];
    const pairs = names.flatMap((name, i) => names.slice(i + 1).map(other => name + " y " + other));
    const pool = [];
    const ranking = rows => [0, 1, 2, 3].sort((a, b) =>
      rows[b][0] - rows[a][0] || rows[b][1] - rows[a][1] || rows[b][2] - rows[a][2] ||
      rows[a][3] - rows[b][3] || a - b);
    const topTwo = order => order.slice(0, 2).map(i => names[i]).sort().join(" y ");
    for (const points of [3, 4, 5, 6]) for (const balance of [-1, 0, 1]) {
      for (const otherBalance of [-1, 0, 1]) for (const goals of [2, 3, 4, 5]) {
        for (const sanction of [1, 2, 3]) {
          const rows = [
            [points, balance, goals, 3],
            [points, otherBalance, 3, 2],
            [points - 1, 0, goals - 1, 1],
            [points - 1, 1, 2, 4]
          ];
          const before = ranking(rows);
          const penalized = before[0];
          const after = ranking(rows.map(([pts, ...rest], i) => [pts - (i === penalized ? sanction : 0), ...rest]));
          if (topTwo(before) === topTwo(after)) continue;
          const changed = names[penalized];
          const title = "Mejores terceros · " + [points, balance, otherBalance, goals, sanction].join("/");
          const table = [["Equipo", "Puntos", "Dif. de gol", "Goles a favor", "Amarillas"],
            ...rows.map((row, i) => [names[i], ...row.map(String)])];
          const explain = order => order.map(i => names[i]).join(" → ");
          pool.push(card(title,
            "Cuatro terceros de grupos distintos disputan dos plazas en un torneo ficticio. Ordená por puntos, diferencia de gol, goles a favor, menos amarillas y, si todo empata, A antes que B antes que C antes que D.",
            [
              part("¿Quién queda primero entre los terceros?", names[before[0]], names),
              part("¿Qué dos equipos avanzan con la tabla actual?", topTwo(before), pairs),
              part("Si a " + changed + " le quitan " + sanction + (sanction === 1 ? " punto" : " puntos") +
                " por sanción, ¿qué dos equipos avanzan?", topTwo(after), pairs)
            ],
            "Orden original: " + explain(before) + ". Con la sanción, " + changed + " queda con " +
              (rows[penalized][0] - sanction) + " puntos y el orden pasa a " + explain(after) + ".",
            "", { table, level: 2 }));
        }
      }
    }
    return pool;
  }

  function venueCards() {
    const pool = [];
    const outcomes = ["A", "B", "Empate"];
    const better = (a, b) => a === b ? "Empate" : a > b ? "A" : "B";
    for (const home of [2, 4, 6]) for (const away of [2, 4, 6]) {
      if (home === away) continue;
      for (const high of [5, 6, 7, 8]) for (const low of [1, 2, 3, 4]) {
        for (const homeEdge of [-1, 0, 1]) for (const awayEdge of [-1, 0, 1]) {
          const goals = [home * high, away * low, away * (high + homeEdge), home * (low + awayEdge)];
          const homeLeader = better(high, high + homeEdge);
          const awayLeader = better(low, low + awayEdge);
          const overall = better(goals[0] + goals[1], goals[2] + goals[3]);
          const equalWeight = better(high + low, high + homeEdge + low + awayEdge);
          if (overall === equalWeight) continue;
          const table = [["Equipo", "Condición", "Goles", "Tiros"], ...[
            ["A", "Local", goals[0], 10 * home], ["A", "Visitante", goals[1], 10 * away],
            ["B", "Local", goals[2], 10 * away], ["B", "Visitante", goals[3], 10 * home]
          ].map(row => row.map(String))];
          const title = "Local, visitante y total · " + [home, away, high, low, homeEdge, awayEdge].join("/");
          pool.push(card(title,
            "Compará la proporción de goles por tiro en una muestra ficticia. Para el total real sumá goles y tiros. Al hacer que ambas condiciones pesen igual, promediá las dos proporciones.",
            [
              part("¿Quién convirtió una proporción mayor de local?", homeLeader, outcomes),
              part("¿Y de visitante?", awayLeader, outcomes),
              part("¿Quién convirtió más por tiro en el total real?", overall, outcomes),
              part("Si local y visitante pesan igual, ¿quién queda arriba?", equalWeight, outcomes)
            ],
            "En el total real A tiene " + (goals[0] + goals[1]) + " goles de " + 10 * (home + away) +
              " tiros y B tiene " + (goals[2] + goals[3]) + " de " + 10 * (home + away) +
              ". Con el mismo peso por condición, A promedia " + ((high + low) * 5) + " % y B " +
              ((high + homeEdge + low + awayEdge) * 5) + " %.",
            "", { table, level: 3 }));
        }
      }
    }
    return pool;
  }

  function pressureCards() {
    const branches = [
      ["Lateral", "Pivote", "Interior"],
      ["Pivote", "Mediapunta", "Lateral"],
      ["Interior", "Lateral", "Mediapunta"],
      ["Mediapunta", "Interior", "Pivote"]
    ];
    const pool = [];
    for (const [a, b, c] of branches) for (let first = 1; first <= 3; first++) {
      for (let second = 1; second <= 3; second++) for (let third = 1; third <= 3; third++) {
        const lanes = [
          [[a, "Extremo"], first + 4], [[b, "Extremo"], second + 2],
          [[a, c, "Extremo"], first + third + 1], [[b, c, "Extremo"], second + third + 2],
          [[c, "Extremo"], third + 4]
        ];
        const ranked = lanes.slice().sort((x, y) => x[1] - y[1]);
        if (ranked[0][1] === ranked[1][1]) continue;
        const surviving = ranked.filter(([path]) => path[0] !== ranked[0][0][0]);
        if (surviving[0][1] === surviving[1][1]) continue;
        const label = path => ["Central", ...path].join(" → ");
        const options = lanes.map(([path]) => label(path)).concat(label([c, b, "Extremo"]), label([b, a, "Extremo"]));
        pool.push(card("Presión y cobertura · " + [a, b, first, second, third].join("/"),
          "Salí del Central y llegá al Extremo con el menor riesgo total. Sumá los números de cada pase. Solo se admiten los pases de la tabla y no se puede repetir jugador.",
          [
            part("¿Cuál es la mejor ruta completa?", label(ranked[0][0]), options),
            part("¿Cuál es su riesgo total?", String(ranked[0][1]), integerOptions(ranked[0][1], 1, 9)),
            part("El rival tapa el primer pase de la mejor ruta. ¿Cuál queda como mejor alternativa?", label(surviving[0][0]), options),
            part("Con ese bloqueo, ¿cuánto riesgo extra cuesta llegar?", String(surviving[0][1] - ranked[0][1]), integerOptions(surviving[0][1] - ranked[0][1], 0, 6))
          ],
          ranked.map(([path, risk]) => label(path) + " suma " + risk).join(". ") +
          ". El bloqueo elimina todas las rutas que empiezan por " + ranked[0][0][0] + ".",
          "", { table: [["Pase", "Riesgo"], ["Central → " + a, String(first)], ["Central → " + b, String(second)], ["Central → " + c, "4"],
            [a + " → Extremo", "4"], [b + " → Extremo", "2"], [a + " → " + c, "1"], [b + " → " + c, "2"], [c + " → Extremo", String(third)]] }));
      }
    }
    return pool;
  }

  const expanded = {
    "tribunas-gemelas": [...rivalCards, ...derbyPairs],
    "mapa-futbolero": [...passportCards, ...geographyCards],
    "archivo-selecciones": countryCards,
    "el-orden": orderCards,
    "pista-que-separa": diagnosticCards,
    "conexiones-plantel": [...new Map(criteriaCards.map(item => [item.title, item])).values()],
    "un-caso-alcanza": exceptionCards,
    "tabla-cuadro": [...leagueCards(), ...playoffCards(), ...thirdPlaceCards()],
    "laboratorio-numeros": [...metricCards(), ...conversionCards(), ...venueCards()],
    "sala-video": [...tacticalCards(), ...pressureCards()],
    "rebobina-fallo": [...restartCards, ...goalRestarts]
  };
  Kit.footballExpansion = id => expanded[id] || [];

  // Ampliación de opciones: cada partida arma opciones confusas y distintas sin cambiar la respuesta correcta.
  const WIDE = 8;
  const confederationOf = {
    Argentina: "CONMEBOL", Brasil: "CONMEBOL", Uruguay: "CONMEBOL", Chile: "CONMEBOL", Colombia: "CONMEBOL", Ecuador: "CONMEBOL", "Perú": "CONMEBOL", Paraguay: "CONMEBOL",
    "México": "Concacaf", "Estados Unidos": "Concacaf", Canadá: "Concacaf", "Costa Rica": "Concacaf", Jamaica: "Concacaf",
    Egipto: "CAF", Marruecos: "CAF", "Túnez": "CAF", "Sudáfrica": "CAF", Senegal: "CAF", Nigeria: "CAF", Ghana: "CAF", Argelia: "CAF",
    "Japón": "AFC", "Corea del Sur": "AFC", "Arabia Saudita": "AFC", "Emiratos Árabes Unidos": "AFC", "Irán": "AFC", Australia: "AFC", Catar: "AFC",
    "Nueva Zelanda": "OFC", "Islas Salomón": "OFC",
    España: "UEFA", Inglaterra: "UEFA", Italia: "UEFA", Alemania: "UEFA", Francia: "UEFA", Portugal: "UEFA", "Países Bajos": "UEFA", "Bélgica": "UEFA",
    Suecia: "UEFA", Polonia: "UEFA", Gales: "UEFA", Rusia: "UEFA", Camerún: "CAF", "Costa de Marfil": "CAF",
    Croacia: "UEFA", Austria: "UEFA", "Turquía": "UEFA", Grecia: "UEFA", Serbia: "UEFA", Escocia: "UEFA", Suiza: "UEFA", Dinamarca: "UEFA", Noruega: "UEFA"
  };
  const nationalTeams = ["Argentina", "Brasil", "Uruguay", "Francia", "España", "Alemania", "Italia", "Inglaterra", "Países Bajos", "Portugal", "Bélgica", "Croacia", "Marruecos",
    "Senegal", "Japón", "Corea del Sur", "Estados Unidos", "México", "Canadá", "Colombia", "Chile", "Ecuador", "Suiza", "Dinamarca", "Noruega", "Ghana", "Nigeria", "Australia", "Irán", "Túnez"];
  const fieldRoles = ["Pivote", "Lateral", "Interior", "Extremo", "Mediapunta"];
  const knownClubs = new Set([...rivalries.flatMap(row => [row[0], row[1], ...row[5]]), ...Object.values(clubsByCountry).flat(), "Nacional"]);
  const clubCountry = new Map();
  Object.entries(clubsByCountry).forEach(([country, list]) => list.forEach(club => clubCountry.set(club, country)));
  rivalries.forEach(row => { clubCountry.set(row[0], row[3]); clubCountry.set(row[1], row[3]); });
  clubCountry.set("Nacional", "Uruguay");
  const derbyByName = new Map(rivalries.map(row => [row[2], row]));
  const sampleOf = (list, count, random) => Kit.shuffle(list, random).slice(0, Math.max(0, count));

  function widenPart(part, random, card) {
    const answer = part.options[part.correct];
    const label = part.label;
    const current = new Set(part.options);
    const complete = (decoys, ordered = false) => {
      const fresh = [...new Set(decoys)].filter(item => !current.has(item));
      const options = [...part.options, ...(ordered ? fresh : Kit.shuffle(fresh, random)).slice(0, Math.max(0, WIDE - part.options.length))];
      return { ...part, options, correct: options.indexOf(answer), pool: undefined };
    };
    if (part.pool) {
      const others = part.options.filter((_, i) => i !== part.correct);
      const options = [answer, ...sampleOf(others, WIDE - 1, random)];
      return { ...part, options, correct: 0, pool: undefined };
    }
    if (part.options.length >= WIDE - 1) return part;
    if (part.options.every(option => derbyByName.has(option))) {
      const row = derbyByName.get(answer);
      if (!row) return part;
      const mentioned = [...knownClubs].filter(club => label.includes(club));
      const sameCountryOnly = /mismo país/.test(label);
      return complete(rivalries.filter(other => other !== row &&
        !other.slice(0, 2).some(club => mentioned.includes(club) || row.slice(0, 2).includes(club)) &&
        (!sameCountryOnly || other[3] !== row[3])).map(other => other[2]));
    }
    const rival = /^(Rival de |¿A quién enfrenta )(.+?)( en «|$)/.exec(label);
    if (rival && part.options.every(option => knownClubs.has(option))) {
      const subject = rival[2];
      const own = rivalries.filter(row => row[0] === subject || row[1] === subject);
      const banned = new Set([subject, ...own.flatMap(row => row.slice(0, 2)), ...(keepApart[subject] || [])]);
      const home = clubCountry.get(answer);
      const near = [...knownClubs].filter(club => !banned.has(club) && clubCountry.get(club) === home);
      const far = [...knownClubs].filter(club => !banned.has(club) && clubCountry.get(club) !== home);
      const conference = confederationOf[home];
      const region = Kit.shuffle(far.filter(club => confederationOf[clubCountry.get(club)] === conference), random);
      return complete([...Kit.shuffle(near, random).slice(0, 4), ...region.slice(0, 3), ...Kit.shuffle(far, random)], true);
    }
    const passport = /^(.+) · (CAF|AFC|UEFA|CONMEBOL|Concacaf|OFC)$/;
    if (part.options.every(option => passport.test(option))) {
      const used = new Set(part.options.map(option => passport.exec(option)[1]));
      return complete(Object.entries(confederationOf).filter(([country]) => !used.has(country)).map(([country, conf]) => country + " · " + conf));
    }
    if (/\(.+\)$/.test(label) && part.options.every(option => nationalTeams.includes(option))) return complete(nationalTeams);
    if (part.options.every(option => fieldRoles.includes(option)) && !card.order) return complete(["Central", "Arquero", "Delantero centro"]);
    if (/^¿En qué (país|liga)/.test(label) && part.options.every(option => confederationOf[option])) {
      const countries = Object.keys(confederationOf);
      const sameRegion = Kit.shuffle(countries.filter(country => confederationOf[country] === confederationOf[answer]), random);
      return complete([...sameRegion.slice(0, 4), ...Kit.shuffle(countries, random)], true);
    }
    return part;
  }
  Kit.footballClubCountry = clubCountry;
  Kit.footballConfederations = confederationOf;
  Kit.footballWiden = (card, random) => card.order ? card : { ...card, parts: card.parts.map(part => widenPart(part, random, card)) };

  // Mesas de clásicos: tres cruces distintos por tarjeta. Las combinaciones salen de la tabla y las opciones se arman en cada partida.
  const mixKeys = new Set();
  const mixCards = [];
  const count = rivalries.length;
  for (let a = 1; a < count; a++) for (let b = a + 1; b < count; b++) {
    if ((a * 3 + b * 5) % 7 > 1) continue;
    for (let i = 0; i < count; i++) {
      const rows = [rivalries[i], rivalries[(i + a) % count], rivalries[(i + b) % count]];
      const clubs = rows.flatMap(row => row.slice(0, 2));
      if (new Set(clubs).size !== 6 || new Set(rows.map(row => row[3])).size < 2) continue;
      const key = rows.map(row => row[2]).sort().join("|");
      if (mixKeys.has(key)) continue;
      mixKeys.add(key);
      mixCards.push(card("Mesa de clásicos · " + rows.map(row => row[0]).join(" / "),
        "Tres clásicos de países distintos se mezclaron en la grilla. Identificá al rival de cada club en el cruce nombrado y después el país donde se juega.",
        [
          ...rows.map(row => part("Rival de " + row[0] + " en «" + row[2] + "»", row[1], row[5].slice(0, 1))),
          ...rows.map(row => part("¿En qué país se juega «" + row[2] + "»?", row[3], [Object.keys(confederationOf).find(country => country !== row[3])]))
        ],
        rows.map(row => row[0] + "–" + row[1] + " es «" + row[2] + "» (" + row[3] + ")").join(". ") + ".",
        "", { pairs: 3, level: 3 }));
    }
  }
  // Escalones previos: sin ellos, el 99 % del área de clubes eran tarjetas de seis respuestas y nadie podía bajar de nivel.
  const mixCard = (rows, level) => card("Mesa de clásicos · " + rows.map(row => row[0]).join(" / "),
    rows.length === 1 ? "Identificá al rival del club en el cruce nombrado y después el país donde se juega." :
      "Dos clásicos se mezclaron en la grilla. Identificá al rival de cada club en el cruce nombrado y después el país donde se juega.",
    [
      ...rows.map(row => part("Rival de " + row[0] + " en «" + row[2] + "»", row[1], row[5].slice(0, 1))),
      ...rows.map(row => part("¿En qué país se juega «" + row[2] + "»?", row[3], [Object.keys(confederationOf).find(country => country !== row[3])]))
    ],
    rows.map(row => row[0] + "–" + row[1] + " es «" + row[2] + "» (" + row[3] + ")").join(". ") + ".",
    "", { pairs: rows.length, level });
  for (const row of rivalries) mixCards.push(mixCard([row], 1));
  for (let i = 0; i < count; i++) for (const step of [3, 7, 11]) {
    const rows = [rivalries[i], rivalries[(i + step) % count]];
    if (new Set(rows.flatMap(row => row.slice(0, 2))).size === 4 && rows[0][3] !== rows[1][3]) mixCards.push(mixCard(rows, 2));
  }
  expanded["tribunas-gemelas"].push(...mixCards);
})();

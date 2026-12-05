"use strict";

/* Grafo de fútbol: jugadores, clubes y países conectados. Las preguntas salen de recorrer el grafo, así que la respuesta es única por construcción
   y los distractores se eligen por cercanía (mismo país, clubes que otros jugadores sí pisaron). Trabaja sobre los clubes principales de cada carrera. */
(() => {
  const alias = { "FC Barcelona": "Barcelona", "Paris Saint-Germain": "PSG", "Sporting CP": "Sporting de Lisboa" };
  // Pasos por clubes que no figuran en la lista principal (cesiones y formación). Evitan intrusos ambiguos.
  const extras = {
    "Samuel Eto'o": ["Real Madrid", "Espanyol", "Leganés"], "Radamel Falcao": ["Manchester United", "Chelsea"], "Andrea Pirlo": ["Reggina"],
    "David Beckham": ["Preston North End"], "Hernán Crespo": ["Inter", "Chelsea", "Milan"], "Alfredo Di Stéfano": ["Huracán", "Elche"],
    "Thierry Henry": ["Juventus"], "Kaká": ["São Paulo"], "Cafu": ["Juventude", "Real Zaragoza"], "Lothar Matthäus": ["Bayern Múnich"],
    "Juan Sebastián Verón": ["Brighton"], "Gareth Bale": ["Tottenham"], "Diego Milito": ["Genoa"], "Ronaldinho": ["Flamengo"]
  };
  const canon = club => alias[club] || club;
  const lcg = seed => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let graph, cards;

  function build() {
    if (graph) return graph;
    const careers = (Kit.footballCareers || []).map(([name, clubs]) => [name, [...new Set(clubs.map(canon))]]);
    const clubs = new Map(), of = new Map();
    for (const [name, list] of careers) {
      of.set(name, new Set([...list, ...(extras[name] || []).map(canon)]));
      for (const club of list) (clubs.get(club) || clubs.set(club, new Set()).get(club)).add(name);
    }
    const country = Kit.footballClubCountry || new Map();
    return graph = { careers, of, clubs, country };
  }

  const card = (title, intro, parts, explanation, extra = {}) => ({ title, intro, parts, explanation, url: "", ...extra });
  const part = (label, correct, others) => ({ label, options: [correct, ...others], correct: 0 });
  const spread = (list, count, offset) => Array.from({ length: Math.min(count, list.length) }, (_, i) => list[(offset + i) % list.length]);

  function make() {
    const { careers, of, clubs, country } = build();
    const out = [];
    const names = careers.map(([name]) => name);
    const outsiders = [...clubs.keys()];

    // Intruso: un club que no pasó por la carrera, más un futbolista que sí pasó por ese club.
    for (const [name, list] of careers) {
      if (list.length < 4) continue;
      const mine = of.get(name);
      for (let w = 0; w < Math.min(list.length, 5); w++) {
        const shown = Array.from({ length: Math.min(list.length, 6) }, (_, i) => list[(w + i) % list.length]);
        const countries = new Set(shown.map(club => country.get(club)).filter(Boolean));
        const candidates = outsiders.filter(club => !mine.has(club));
        const near = candidates.filter(club => countries.has(country.get(club)));
        const pool = near.length >= 2 ? near : candidates;
        const intruder = pool[(w * 7 + name.length) % pool.length];
        const connected = [...clubs.get(intruder)].filter(player => player !== name);
        if (!connected.length) continue;
        const hero = connected[(w + name.length) % connected.length];
        const decoyPlayers = names.filter(player => player !== name && !of.get(player).has(intruder));
        const rest = spread(decoyPlayers, 5, w + name.length);
        out.push(card("Intruso en la ruta de " + name + " · " + (w + 1),
          "Considerá solo los clubes principales de cada carrera. Encontrá el club que " + name + " nunca pisó y después ubicá a quién sí pasó por él.",
          [part("¿Qué club NO integra la carrera de " + name + "?", intruder, shown), part("¿Quién de ellos sí pasó por " + intruder + "?", hero, rest)],
          name + " pasó por " + shown.join(", ") + ". " + intruder + " no está en su camino, pero sí en el de " + hero + ".",
          { pairs: 1 }));
      }
    }

    // Eslabón: el único futbolista que une dos clubes, entre otros que solo pasaron por uno.
    const clubList = [...clubs.keys()].sort();
    clubList.forEach((a, i) => clubList.slice(i + 1).forEach(b => {
      const common = names.filter(player => of.get(player).has(a) && of.get(player).has(b));
      if (common.length !== 1) return;
      const only = names.filter(player => player !== common[0] && (of.get(player).has(a) !== of.get(player).has(b)));
      const none = names.filter(player => !of.get(player).has(a) && !of.get(player).has(b));
      const others = [...spread(only, 5, i), ...spread(none, 1, i)].filter((p, k, all) => all.indexOf(p) === k);
      if (others.length < 4) return;
      out.push(card("Eslabón · " + a + " y " + b,
        "Considerá solo los clubes principales de cada carrera. Un solo nombre de la lista pasó por los dos clubes.",
        [part("¿Quién pasó por " + a + " y también por " + b + "?", common[0], others)],
        common[0] + " es el único que tuvo ambos clubes. Los demás pasaron por uno o por ninguno."));
    }));

    // Club en común: el único club que aparece en la carrera de dos futbolistas.
    names.forEach((x, i) => names.slice(i + 1).forEach(y => {
      const mine = of.get(x), theirs = of.get(y);
      const both = [...mine].filter(club => theirs.has(club));
      if (both.length !== 1) return;
      const primary = careers.find(row => row[0] === y)[1];
      if (!careers[i][1].includes(both[0]) || !primary.includes(both[0])) return;
      const pool = [...new Set([...careers[i][1], ...primary])].filter(club => club !== both[0]);
      if (pool.length < 4) return;
      out.push(card("Club en común · " + x + " y " + y,
        "Considerá solo los clubes principales de cada carrera. Hay un único club que aparece en las dos.",
        [part("¿Qué club comparten " + x + " y " + y + "?", both[0], spread(pool, 6, i))],
        both[0] + " aparece en las dos trayectorias. Los demás pertenecen a una sola."));
    }));
    return out;
  }

  // Selecciones: cada futbolista de la tabla defendió a una sola selección mayor.
  const nationOf = {
    "Lionel Messi": "Argentina", "Juan Román Riquelme": "Argentina", "Gabriel Batistuta": "Argentina", "Carlos Tevez": "Argentina", "Ángel Di María": "Argentina",
    "Javier Mascherano": "Argentina", "Sergio Agüero": "Argentina", "Paulo Dybala": "Argentina", "Hernán Crespo": "Argentina", "Juan Sebastián Verón": "Argentina",
    "Walter Samuel": "Argentina", "Diego Milito": "Argentina", "Esteban Cambiasso": "Argentina", "Fernando Redondo": "Argentina", "Mario Kempes": "Argentina",
    "Cristiano Ronaldo": "Portugal", "Luís Figo": "Portugal", "Zlatan Ibrahimović": "Suecia", "Neymar": "Brasil", "Kaká": "Brasil", "Ronaldo Nazário": "Brasil",
    "Ronaldinho": "Brasil", "Roberto Carlos": "Brasil", "Cafu": "Brasil", "Rivaldo": "Brasil", "Luis Suárez": "Uruguay", "Thierry Henry": "Francia",
    "Zinedine Zidane": "Francia", "Kylian Mbappé": "Francia", "Michel Platini": "Francia", "David Beckham": "Inglaterra", "Samuel Eto'o": "Camerún",
    "Didier Drogba": "Costa de Marfil", "Mohamed Salah": "Egipto", "Son Heung-min": "Corea del Sur", "Erling Haaland": "Noruega", "Sergio Ramos": "España",
    "Xavi Hernández": "España", "Andrés Iniesta": "España", "Andrea Pirlo": "Italia", "Alessandro Del Piero": "Italia", "Franz Beckenbauer": "Alemania",
    "Lothar Matthäus": "Alemania", "Mesut Özil": "Alemania", "Johan Cruyff": "Países Bajos", "Kevin De Bruyne": "Bélgica", "Eden Hazard": "Bélgica",
    "Luka Modrić": "Croacia", "Gareth Bale": "Gales", "Robert Lewandowski": "Polonia", "Radamel Falcao": "Colombia", "Michael Laudrup": "Dinamarca"
  };
  // Mundiales masculinos 1930–2022: sede, campeón y subcampeón. «Alemania» incluye a Alemania Occidental.
  const cups = [
    [1930, "Uruguay", "Uruguay", "Argentina"], [1934, "Italia", "Italia", "Checoslovaquia"], [1938, "Francia", "Italia", "Hungría"], [1950, "Brasil", "Uruguay", "Brasil"],
    [1954, "Suiza", "Alemania", "Hungría"], [1958, "Suecia", "Brasil", "Suecia"], [1962, "Chile", "Brasil", "Checoslovaquia"], [1966, "Inglaterra", "Inglaterra", "Alemania"],
    [1970, "México", "Brasil", "Italia"], [1974, "Alemania", "Alemania", "Países Bajos"], [1978, "Argentina", "Argentina", "Países Bajos"], [1982, "España", "Italia", "Alemania"],
    [1986, "México", "Argentina", "Alemania"], [1990, "Italia", "Alemania", "Argentina"], [1994, "Estados Unidos", "Brasil", "Italia"], [1998, "Francia", "Francia", "Brasil"],
    [2002, "Corea del Sur y Japón", "Brasil", "Alemania"], [2006, "Alemania", "Italia", "Francia"], [2010, "Sudáfrica", "España", "Países Bajos"],
    [2014, "Brasil", "Alemania", "Argentina"], [2018, "Rusia", "Francia", "Croacia"], [2022, "Qatar", "Argentina", "Francia"]
  ];
  const confederations = ["UEFA", "CONMEBOL", "Concacaf", "CAF", "AFC", "OFC"];
  const unique = list => [...new Set(list)];

  function makeNations() {
    const { careers, of, clubs } = build();
    const conf = Kit.footballConfederations || {};
    const names = careers.map(([name]) => name).filter(name => nationOf[name]);
    const out = [];
    // Defendió a la selección: un futbolista de esa selección entre otros de selecciones cercanas.
    names.forEach((name, i) => {
      const nation = nationOf[name];
      const others = names.filter(other => nationOf[other] !== nation);
      const near = others.filter(other => conf[nationOf[other]] === conf[nation]);
      const far = others.filter(other => conf[nationOf[other]] !== conf[nation]);
      for (let k = 0; k < 2; k++) {
        const pool = unique([...spread(near, 3, i + k * 2), ...spread(far, 6, i * 2 + k)]).slice(0, 6);
        if (pool.length < 4) continue;
        out.push(card("Camiseta de " + nation + " · " + name + (k ? " (b)" : ""),
          "Solo cuenta la selección mayor. Cada futbolista de la lista defendió a una única selección.",
          [part("¿Quién de ellos jugó en la selección mayor de " + nation + "?", name, pool),
            part("¿A qué selección pertenece " + pool[0] + "?", nationOf[pool[0]], unique(pool.slice(1).map(other => nationOf[other])).filter(item => item !== nationOf[pool[0]]).concat(
              Object.keys(conf).filter(item => item !== nationOf[pool[0]] && !pool.some(other => nationOf[other] === item)).slice(i % 7, (i % 7) + 4)))],
          name + " jugó para " + nation + ". " + pool[0] + " jugó para " + nationOf[pool[0]] + ".", { pairs: 1 }));
      }
    });
    // Camiseta y club: la única persona que combina una selección con un club.
    unique(names.flatMap(name => [...of.get(name)].map(club => nationOf[name] + "|" + club))).forEach((key, i) => {
      const [nation, club] = key.split("|");
      const both = names.filter(name => nationOf[name] === nation && of.get(name).has(club));
      if (both.length !== 1) return;
      const sameNation = names.filter(name => nationOf[name] === nation && !of.get(name).has(club));
      const sameClub = names.filter(name => nationOf[name] !== nation && of.get(name).has(club));
      const pool = unique([...spread(sameNation, 3, i), ...spread(sameClub, 3, i)]);
      if (pool.length < 4) return;
      out.push(card("Selección y club · " + nation + " en " + club,
        "Considerá solo los clubes principales de cada carrera. Un solo nombre cumple las dos condiciones.",
        [part("¿Quién jugó en la selección de " + nation + " y pasó por " + club + "?", both[0], pool)],
        both[0] + " reúne las dos condiciones: " + nation + " y " + club + ". Los otros cumplen una sola."));
    });
    // Intruso de selección: cuatro del mismo país y uno de otro.
    unique(names.map(name => nationOf[name])).forEach((nation, n) => {
      const mine = names.filter(name => nationOf[name] === nation);
      if (mine.length < 4) return;
      const rivals = names.filter(name => nationOf[name] !== nation && conf[nationOf[name]] === conf[nation]);
      const pool = rivals.length ? rivals : names.filter(name => nationOf[name] !== nation);
      mine.forEach((_, w) => {
        const shown = Array.from({ length: 4 }, (_, i) => mine[(w + i) % mine.length]);
        const intruder = pool[(w + n) % pool.length];
        out.push(card("Cinco camisetas · " + nation + " · " + (w + 1),
          "Cuatro de estos futbolistas defendieron a la misma selección. Uno no.",
          [part("¿Quién NO jugó para " + nation + "?", intruder, shown), part("¿Para qué selección jugó " + intruder + "?", nationOf[intruder],
            unique(shown.map(() => nation).concat(Object.keys(conf).filter(item => item !== nationOf[intruder] && item !== nation).slice(n % 5, (n % 5) + 5))))],
          intruder + " jugó para " + nationOf[intruder] + ", no para " + nation + ".", { pairs: 1 }));
      });
    });
    return out;
  }

  function makeEditions() {
    const out = [];
    const years = cups.map(row => row[0]);
    const champions = unique(cups.map(row => row[2]));
    cups.forEach(([year, host, champion, runner], i) => {
      const ring = unique([runner, ...champions, ...cups.map(row => row[3])]);
      out.push(card("Mundial " + year,
        "Mundiales masculinos hasta 2022. «Alemania» incluye a Alemania Occidental." + (year === 1950 ? " En 1950 no hubo final: cuenta el partido decisivo de la ronda final." : ""),
        [part("¿Quién ganó el Mundial de " + year + "?", champion, ring.filter(item => item !== champion).slice(0, 7)),
          part("¿Quién perdió la final de " + year + "?", runner, unique([champion, host, ...champions]).filter(item => item !== runner).slice(0, 7)),
          part("¿Qué país organizó el Mundial de " + year + "?", host, unique([champion, runner, ...cups.map(row => row[1])]).filter(item => item !== host).slice(i % 3, (i % 3) + 7))],
        "En " + year + " se jugó en " + host + ". Ganó " + champion + " y perdió la final " + runner + ".", { pairs: 1 }));
      const same = cups.filter(row => row[2] === champion && row[3] === runner);
      if (same.length === 1) out.push(card("Final de " + champion + " y " + runner,
        "Mundiales masculinos hasta 2022. Ubicá la edición exacta en la que ganó el primero ante el segundo." + (year === 1950 ? " En 1950 se cuenta el partido decisivo de la ronda final." : ""),
        [part("¿En qué Mundial ganó " + champion + " la final ante " + runner + "?", String(year), years.filter(y => y !== year).slice(i % 4, (i % 4) + 7).map(String))],
        champion + " le ganó la final a " + runner + " en " + year + "."));
    });
    return out;
  }


  // Otros torneos: Eurocopa, Copa América (desde 1999) y Mundial femenino. [año, sede (o null si son muchas), campeón, subcampeón].
  const tournaments = [
    { label: "Eurocopa", note: "«Alemania» incluye a Alemania Federal; «Unión Soviética» es la URSS.", rows: [
      [1960, "Francia", "Unión Soviética", "Yugoslavia"], [1964, "España", "España", "Unión Soviética"], [1968, "Italia", "Italia", "Yugoslavia"],
      [1972, "Bélgica", "Alemania", "Unión Soviética"], [1976, "Yugoslavia", "Checoslovaquia", "Alemania"], [1980, "Italia", "Alemania", "Bélgica"],
      [1984, "Francia", "Francia", "España"], [1988, "Alemania", "Países Bajos", "Unión Soviética"], [1992, "Suecia", "Dinamarca", "Alemania"],
      [1996, "Inglaterra", "Alemania", "Chequia"], [2000, "Bélgica y Países Bajos", "Francia", "Italia"], [2004, "Portugal", "Grecia", "Portugal"],
      [2008, "Austria y Suiza", "España", "Alemania"], [2012, "Polonia y Ucrania", "España", "Italia"], [2016, "Francia", "Portugal", "Francia"],
      [2020, null, "Italia", "Inglaterra"], [2024, "Alemania", "España", "Inglaterra"]] },
    { label: "Copa América", note: "Solo ediciones desde 1999.", rows: [
      [1999, "Paraguay", "Brasil", "Uruguay"], [2001, "Colombia", "Colombia", "México"], [2004, "Perú", "Brasil", "Argentina"], [2007, "Venezuela", "Brasil", "Argentina"],
      [2011, "Argentina", "Uruguay", "Paraguay"], [2015, "Chile", "Chile", "Argentina"], [2016, "Estados Unidos", "Chile", "Argentina"],
      [2019, "Brasil", "Brasil", "Perú"], [2021, "Brasil", "Argentina", "Brasil"], [2024, "Estados Unidos", "Argentina", "Colombia"]] },
    { label: "Copa Mundial Femenina", note: "Copa Mundial Femenina de la FIFA.", rows: [
      [1991, "China", "Estados Unidos", "Noruega"], [1995, "Suecia", "Noruega", "Alemania"], [1999, "Estados Unidos", "Estados Unidos", "China"],
      [2003, "Estados Unidos", "Alemania", "Suecia"], [2007, "China", "Alemania", "Brasil"], [2011, "Alemania", "Japón", "Estados Unidos"],
      [2015, "Canadá", "Estados Unidos", "Japón"], [2019, "Francia", "Estados Unidos", "Países Bajos"], [2023, "Australia y Nueva Zelanda", "España", "Inglaterra"]] }
  ];

  function makeTournaments() {
    const out = [];
    for (const { label, note, rows } of tournaments) {
      const years = rows.map(row => row[0]);
      const champions = unique(rows.map(row => row[2]));
      const hosts = unique(rows.map(row => row[1]).filter(Boolean));
      rows.forEach(([year, host, champion, runner], i) => {
        const name = label + " " + year;
        const parts = [
          part("¿Quién ganó la final de " + name + "?", champion,
            unique([runner, ...champions, ...rows.map(row => row[3])]).filter(item => item !== champion).slice(0, 7)),
          part("¿Quién perdió la final de " + name + "?", runner, unique([champion, ...champions, ...rows.map(row => row[3])]).filter(item => item !== runner).slice(0, 7))
        ];
        if (host) parts.push(part("¿Qué país organizó " + name + "?", host, unique([champion, runner, ...hosts]).filter(item => item !== host).slice(i % 3, (i % 3) + 7)));
        out.push(card(name, label + ". " + note, parts,
          "En " + year + (host ? " se jugó en " + host + ". " : " ganó " + champion + ". ") + (host ? "Ganó " + champion : "Perdió la final " + runner) + (host ? " y perdió la final " + runner + "." : "."),
          { pairs: 1 }));
        const same = rows.filter(row => row[2] === champion && row[3] === runner);
        if (same.length === 1) out.push(card("Definición de " + label + " · " + champion + " y " + runner, label + ". Ubicá la edición exacta en la que ganó el primero ante el segundo.",
          [part("¿En qué edición de la " + label + " ganó " + champion + " la final ante " + runner + "?", String(year), years.filter(y => y !== year).slice(i % 4, (i % 4) + 7).map(String))],
          champion + " le ganó la final a " + runner + " en " + year + "."));
      });
    }
    return out;
  }

  function makeOrders() {
    const last = new Map();
    cups.forEach(([year, , champion]) => last.set(champion, year));
    const table = [...last.entries()];
    const out = [];
    const pick = (start, size) => Array.from({ length: size }, (_, i) => table[(start + i * 2) % table.length]);
    for (let a = 0; a < table.length; a++) for (let step = 1; step <= 2; step++) {
      const group = unique(Array.from({ length: 5 }, (_, i) => (a + i * step) % table.length)).map(i => table[i]);
      if (group.length !== 5) continue;
      const sorted = group.slice().sort((x, y) => x[1] - y[1]);
      const names = group.map(item => item[0]);
      out.push(card("Último título · " + names.join(", "),
        "Ordená las cinco selecciones por el año de su título mundial masculino más reciente hasta 2022. Empezá por el más antiguo.",
        sorted.map((item, j) => ({ label: "Puesto " + (j + 1), options: names, correct: names.indexOf(item[0]) })),
        sorted.map(item => item[0] + " (" + item[1] + ")").join(" → "), { order: true }));
    }
    return unique(out.map(item => item.title)).map(title => out.find(item => item.title === title));
  }

  function makeConfederations() {
    const conf = Kit.footballConfederations || {};
    const near = { UEFA: ["CAF", "AFC"], CONMEBOL: ["Concacaf"], Concacaf: ["CONMEBOL"], CAF: ["UEFA", "AFC"], AFC: ["OFC", "CAF"], OFC: ["AFC"] };
    const out = [];
    confederations.forEach((name, n) => {
      const members = Object.keys(conf).filter(country => conf[country] === name);
      if (members.length < 4) return;
      const outsiders = Object.keys(conf).filter(country => near[name].includes(conf[country]));
      members.forEach((_, w) => {
        const shown = Array.from({ length: 4 }, (_, i) => members[(w + i) % members.length]);
        const intruder = outsiders[(w * 3 + n) % outsiders.length];
        out.push(card("Una de otra confederación · " + name + " · " + (w + 1),
          "Cuatro selecciones pertenecen a la misma confederación. Una no.",
          [part("¿Cuál NO pertenece a la " + name + "?", intruder, shown),
            part("¿A qué confederación pertenece " + intruder + "?", conf[intruder], confederations.filter(item => item !== conf[intruder]))],
          intruder + " es de la " + conf[intruder] + ". Las otras cuatro son de la " + name + ".", { pairs: 1 }));
      });
    });
    return out;
  }

  const banks = {};
  const lazy = (id, fn) => id in banks ? banks[id] : (banks[id] = fn());
  Kit.footballGraph = build;
  Kit.footballGraphData = { nationOf, cups, confederations };
  Kit.footballGraphCards = id => id === "conexiones-plantel" ? [...(cards ||= make()), ...lazy("nations", makeNations), ...lazy("conf", makeConfederations)] :
    id === "archivo-selecciones" ? [...lazy("editions", makeEditions), ...lazy("tournaments", makeTournaments)] : id === "el-orden" ? lazy("orders", makeOrders) : [];
  Kit.footballGraphMake = () => (cards ||= make());
})();

"use strict";

(() => {
  let banks;
  const history = "https://www.archives.fifa.com/fifa_world_cup";
  const unique = values => [...new Set(values)];

  function bridges(careersByPlayer) {
    const clubId = name => "c/" + name;
    const playerId = name => "p/" + name;
    const labelOf = id => id.slice(2);
    const adjacency = new Map();
    for (const [name, teams] of careersByPlayer) {
      const player = playerId(name);
      adjacency.set(player, [...teams].map(team => ({ to: clubId(team) })));
      for (const team of teams) {
        const club = clubId(team);
        if (!adjacency.has(club)) adjacency.set(club, []);
        adjacency.get(club).push({ to: player });
      }
    }
    const neighbors = id => adjacency.get(id) || [];
    const teams = [...adjacency.keys()].filter(id => id.startsWith("c/")).sort();
    const random = Kit.rng({ seed: 68231 });
    const shuffled = Kit.shuffle(teams, random);
    const out = [];
    const nextTeams = id => new Set(neighbors(id).flatMap(({ to }) => neighbors(to).map(edge => edge.to)));
    const describe = route => [route.steps[0].from, ...route.steps.map(step => step.to)].map(labelOf).join(" → ");
    for (const [index, from] of shuffled.entries()) {
      const routes = Kit.routesFrom(neighbors, from);
      const left = nextTeams(from);
      // A cap per origin keeps the new cards spread across the existing bank.
      let added = 0;
      for (const to of shuffled.slice(index + 1)) {
        if (routes.distanceTo(to) !== 4) continue;
        const route = routes.routeTo(to);
        if (!route.unique) continue;
        const [first, bridge, second] = route.steps.map(step => step.to);
        const right = nextTeams(to);
        const decoys = unique([...left, ...right]).filter(id => id !== from && id !== to && id !== bridge);
        const players = unique([...neighbors(from), ...neighbors(bridge)].map(edge => edge.to)).filter(id => id !== first);
        if (decoys.length < 5 || players.length < 4) continue;
        const detour = Kit.routesFrom(neighbors, from, { blocked: new Set([bridge]) }).routeTo(to);
        if (!detour || detour.distance > 10) continue;
        const makePart = (label, answer, pool) => ({ label, correct: 0,
          options: [answer, ...Kit.sample(pool, 7, random)].map(labelOf) });
        const count = detour.distance / 2;
        const bridgeName = labelOf(bridge);
        out.push({
          title: "Un club entre dos · " + labelOf(from) + " / " + labelOf(to),
          intro: "En el banco de Previón, conectá ambos clubes alternando un futbolista y un club. Cada futbolista debe haber pasado por los dos clubes vecinos. Buscá la ruta más corta.",
          parts: [
            makePart("¿Cuál es el club del medio?", bridge, decoys),
            makePart("¿Qué futbolista sale del primer club en esa ruta?", first, players),
            { label: "Si se veta el club del medio de esa ruta, ¿cuántos futbolistas requiere el desvío más corto?",
              options: [count, ...[2, 3, 4, 5, 6].filter(value => value !== count)].map(String), correct: 0 }
          ],
          explanation: "Ruta más corta en el banco: " + describe(route) + ". Sin " + bridgeName +
            " hacen falta " + count + " futbolistas. Una ruta mínima es " + describe(detour) + ".",
          level: 3,
          routeEvidence: { from: labelOf(from), to: labelOf(to), bridge: bridgeName, first: labelOf(first), second: labelOf(second), detour: count }
        });
        if (++added === 2 || out.length === 96) break;
      }
      if (out.length === 96) break;
    }
    return out;
  }

  function build() {
    const { careers, of, country } = Kit.footballGraph();
    const { nationOf, cups } = Kit.footballGraphData;
    const conf = Kit.footballConfederations;
    const names = careers.map(([name]) => name).filter(name => nationOf[name]);
    const teams = unique(names.map(name => nationOf[name]));
    const clubs = unique(careers.flatMap(([, path]) => path));
    const nations = Object.keys(conf);
    const graph = new Map();
    const node = (type, id) => type + "/" + id;
    const connect = (from, relation, to) => {
      if (!graph.has(from)) graph.set(from, new Map());
      const next = graph.get(from);
      if (!next.has(relation)) next.set(relation, new Set());
      next.get(relation).add(to);
    };
    const links = (from, relation) => graph.get(from)?.get(relation) || new Set();
    const has = (from, relation, to) => links(from, relation).has(to);
    for (const name of names) {
      for (const club of of.get(name)) connect(node("persona", name), "club", node("club", club));
      connect(node("persona", name), "selección", node("país", nationOf[name]));
    }
    for (const [club, nation] of country) connect(node("club", club), "país", node("país", nation));
    for (const [nation, conference] of Object.entries(conf)) connect(node("país", nation), "confederación", node("confederación", conference));
    for (const [year, host, champion, runner] of cups) {
      connect(node("edición", year), "sede", node("país", host));
      connect(node("edición", year), "campeón", node("país", champion));
      connect(node("edición", year), "segundo", node("país", runner));
    }
    const result = {
      "conexiones-plantel": [],
      "mapa-futbolero": [],
      "pista-que-separa": [],
      "archivo-selecciones": [],
      "un-caso-alcanza": []
    };

    function question(label, domain, clues, offset) {
      const rows = domain.map(value => ({ value, matches: clues.map(clue => clue(value)) }));
      const winners = rows.filter(row => row.matches.every(Boolean));
      if (winners.length !== 1) return null;
      const other = rows.filter(row => row !== winners[0]);
      const groups = clues.map((_, i) => other.filter(row => !row.matches[i] && row.matches.every((match, j) => j === i || match)));
      if (groups.length > 1 && groups.some(group => group.length === 0)) return null;
      const ordered = other.slice(offset % other.length).concat(other.slice(0, offset % other.length));
      ordered.sort((a, b) => b.matches.filter(Boolean).length - a.matches.filter(Boolean).length);
      const alternatives = unique(groups.flatMap(group => group.slice(0, 2)).concat(ordered).map(row => row.value)).slice(0, 7);
      if (alternatives.length < 5) return null;
      return { label, options: [winners[0].value, ...alternatives], correct: 0 };
    }

    function add(id, title, intro, parts, explanation, url = "", extra = {}) {
      if (parts.some(part => !part)) return;
      result[id].push({ title, intro, parts, explanation, url, level: 3, ...extra });
    }

    clubs.forEach((club, i) => {
      const member = name => has(node("persona", name), "club", node("club", club));
      teams.forEach((team, j) => {
        const selected = name => has(node("persona", name), "selección", node("país", team));
        const part = question("¿Qué futbolista cumple las dos condiciones?", names, [member, selected], i + j);
        if (!part) return;
        const answer = part.options[0];
        add("conexiones-plantel", "Trayectoria y camiseta · " + club + " / " + team,
          "Identificá a quien pasó por " + club + " y representó a " + team + " en la selección mayor. Se usa el grafo de trayectorias del juego.",
          [part], answer + " pasó por " + club + " y representó a " + team + ". Entre las opciones, los demás cumplen una sola condición o ninguna.");
        const rival = teams.find(other => other !== team && names.some(name => member(name) && nationOf[name] === other));
        if (rival && (i + j) % 3 === 0) {
          const checks = [
            { label: "¿" + answer + " pasó por " + club + "?", result: "Sí", useful: false },
            { label: "¿La selección de " + answer + " fue " + team + "?", result: "Sí", useful: true },
            { label: "¿" + rival + " también tiene un futbolista en " + club + "?", result: "Sí", useful: false }
          ];
          // La carrera de clubes se conoce. Sólo averiguar la selección separa ambas hipótesis.
          add("pista-que-separa", "Dos hipótesis de camiseta · " + club + " / " + team,
            answer + " jugó en " + club + ". Dos personas lo ubican en selecciones distintas. Usá una consulta para decidir.",
            [{ label: "¿Cuál era su selección?", options: [team, rival], correct: 0 }],
            answer + " representó a " + team + ". Confirmar el club no separa las hipótesis.", "", { probes: checks });
        }
      });
    });

    clubs.forEach((club, i) => {
      const nation = country.get(club);
      if (!nation || !conf[nation]) return;
      const local = person => has(node("persona", person), "club", node("club", club));
      const visitors = names.filter(person => local(person) && conf[nationOf[person]] && conf[nationOf[person]] !== conf[nation]);
      if (!visitors.length) return;
      const person = visitors[i % visitors.length];
      const from = nationOf[person];
      const exact = (label, answer, pool, offset) => question(label, pool, [item => item === answer], offset);
      add("mapa-futbolero", "Dos confederaciones en la carrera · " + person + " / " + club,
        person + " representó a una selección y jugó en " + club + ". Reconstruí los países y sus confederaciones.",
        [exact("País de " + club, nation, nations, i), exact("Selección mayor de " + person, from, nations, i + 3),
          exact("Confederación del club", conf[nation], unique(Object.values(conf)), i),
          exact("Confederación de la selección", conf[from], unique(Object.values(conf)), i + 1)],
        club + " está en " + nation + " (" + conf[nation] + "). " + person + " jugó para " + from + " (" + conf[from] + ").",
        "", { pairs: 2 });
    });

    cups.forEach(([year, host, champion, runner], i) => {
      if (year === 1950) return;
      clubs.forEach((club, j) => {
        const member = name => has(node("persona", name), "club", node("club", club));
        for (const [link, title, nation] of [["campeón", "campeón", champion], ["segundo", "subcampeón", runner]]) {
          const eligible = name => has(node("edición", year), link, node("país", nationOf[name]));
          const person = question("¿Quién representó al país " + title + " y pasó por " + club + "?", names, [eligible, member], i + j);
          if (!person) continue;
          const proof = question("¿Qué país fue " + title + " en ese Mundial?", nations,
            [name => has(node("edición", year), link, node("país", name))], i + j + 3);
          const note = "La persona puede haber jugado en otra época. El grafo cruza su selección mayor, sus clubes y el resultado del país en ese Mundial.";
          const answer = person.options[0];
          const why = "En el Mundial masculino de " + year + " en " + host + ", " + nation + " fue " + title +
            ". " + answer + " representó a " + nation + " y pasó por " + club + ".";
          const titleKey = year + " / " + club + " / " + title;
          add("archivo-selecciones", "Del Mundial al club · " + titleKey,
            "Identificá al país " + title + " del Mundial masculino de " + year + " y a su vínculo con " + club + ". " + note,
            [proof, person], why, history, { pairs: 1 });
          if ((i + j) % 2 === 0) add("un-caso-alcanza", "Futbolista que refuta la frase · " + titleKey,
            "Refutá «ninguna de estas personas pasó por " + club + " y representó al país " + title + " del Mundial de " + year + "». " + note,
            [person, proof], why, history, { pairs: 1 });
        }
      });
    });
    result["conexiones-plantel"].push(...bridges(of));
    return result;
  }

  Kit.footballInferences = id => (banks ||= build())[id] || [];
})();

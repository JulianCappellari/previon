(function () {
  "use strict";

  // Neutral prior: a single vote changes the ranking without dominating it.
  const affinity = (vote, prior) => vote ? vote.sum / (prior + vote.count) : 0;

  function gamePreferences(catalog, history) {
    const familyByGame = new Map(catalog.map(entry => [entry.id, Kit.gameFamily(entry)]));
    const recent = new Map(), games = new Map(), families = new Map();
    function vote(map, key, rating) {
      const stats = map.get(key) || { sum: 0, count: 0 };
      stats.sum += rating;
      stats.count++;
      map.set(key, stats);
    }
    history.forEach(({ id, rating }, index) => {
      if (!familyByGame.has(id)) return;
      recent.set(id, history.length - index);
      if (rating === 1 || rating === -1) {
        vote(games, id, rating);
        vote(families, familyByGame.get(id), rating);
      }
    });
    function taste(id) {
      const game = affinity(games.get(id), 5);
      const family = affinity(families.get(familyByGame.get(id)), 6);
      return { game, family, favorite: game > 0 ? "game" : family > 0 && game >= 0 ? "family" : null };
    }
    return { recent, taste };
  }

  const topics = [
    ["codigo", "logica/codigo", "deducir códigos"],
    ["hipotesis", "logica/hipotesis", "deducir reglas"],
    ["ensayo-contrarreloj", "ensayo/refuerzos", "coordinar tareas"],
    ["margen-error", "estimacion/margen-error", "estimar con precisión"],
    ["pista-que-separa", "futbol/0/pruebas", "elegir pruebas de fútbol"],
    ["el-orden", "futbol/1/orden", "ordenar trayectorias"],
    ["conexiones-plantel", "futbol/1/vinculos", "enlazar trayectorias"],
    ["laboratorio-numeros", "futbol/4/tablas", "interpretar tablas de fútbol"]
  ];

  function practiceGoals() {
    const goals = new Map();
    for (const [id, domain, label] of topics) {
      const profile = Kit.skillProfile({}, domain);
      if (profile && profile.accuracy < 0.65) goals.set(id, { label, ...profile });
    }
    return goals;
  }

  function recommendGame(catalog, { size, limit, seed, history = [], shown = [], allowed, estimates = new Map(), practice = null } = {}) {
    const pool = catalog.filter(entry => {
      if ((allowed && !allowed.has(entry.id)) || (practice && !practice.has(entry.id)) || !Kit.fitsTable(entry, size)) return false;
      const duration = estimates.get(entry.id) || Kit.gameMinutes(entry);
      return duration && (!limit || duration.max <= limit) && (!entry.module || /^1 celu\b/.test(entry.device));
    });
    if (!pool.length) return null;

    const { recent, taste } = gamePreferences(catalog, history);
    const proposed = new Set(shown);
    const unshown = pool.filter(entry => !proposed.has(entry.id));
    const remaining = unshown.length ? unshown : pool;
    // Only restart the rotation once every eligible game has been offered.
    const alternatives = remaining.filter(entry => entry.id !== shown.at(-1));
    const options = alternatives.length ? alternatives : remaining;
    const fresh = options.filter(entry => (recent.get(entry.id) ?? Infinity) > 3);
    const candidates = !practice && fresh.length ? fresh : options;
    const random = Kit.rng({ seed });
    let best = null;
    for (const entry of candidates.slice().sort((a, b) => a.id.localeCompare(b.id))) {
      const affinity = taste(entry.id);
      const age = recent.get(entry.id);
      const novelty = age === undefined ? 2.5 : Math.min(2, age / 8);
      const training = practice?.get(entry.id);
      const priority = training ? 100 * (1 - training.accuracy) + 0.4 * training.samples :
        9 * affinity.game + 14 * affinity.family + novelty;
      const score = priority + 2 * random();
      if (!best || score > best.score) {
        best = { id: entry.id, score, unplayed: age === undefined, recent: age <= 3,
          favorite: affinity.favorite, training,
          restart: !unshown.length, hasAlternative: pool.length > 1 };
      }
    }
    return best;
  }

  Object.assign(Kit, { gamePreferences, practiceGoals, recommendGame });
})();

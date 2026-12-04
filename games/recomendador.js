(function () {
  "use strict";

  function preferences(catalog, history) {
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
    return { recent, games, families };
  }

  // Neutral prior: a single vote changes the ranking without dominating it.
  const affinity = (vote, prior) => vote ? vote.sum / (prior + vote.count) : 0;

  function recommendGame(catalog, { size, limit, seed, history = [], shown = [], allowed, estimates = new Map() } = {}) {
    const pool = catalog.filter(entry => {
      if ((allowed && !allowed.has(entry.id)) || !Kit.fitsTable(entry, size)) return false;
      const duration = estimates.get(entry.id) || Kit.gameMinutes(entry);
      return duration && (!limit || duration.max <= limit) && (!entry.module || /^1 celu\b/.test(entry.device));
    });
    if (!pool.length) return null;

    const { recent, games, families } = preferences(catalog, history);
    const proposed = new Set(shown);
    const unshown = pool.filter(entry => !proposed.has(entry.id));
    const remaining = unshown.length ? unshown : pool;
    // Only restart the rotation once every eligible game has been offered.
    const alternatives = remaining.filter(entry => entry.id !== shown.at(-1));
    const options = alternatives.length ? alternatives : remaining;
    const fresh = options.filter(entry => (recent.get(entry.id) ?? Infinity) > 3);
    const candidates = fresh.length ? fresh : options;
    const random = Kit.rng({ seed });
    let best = null;
    for (const entry of candidates.slice().sort((a, b) => a.id.localeCompare(b.id))) {
      const gameTaste = affinity(games.get(entry.id), 5);
      const familyTaste = affinity(families.get(Kit.gameFamily(entry)), 6);
      const age = recent.get(entry.id);
      const novelty = age === undefined ? 2.5 : Math.min(2, age / 8);
      const score = 9 * gameTaste + 14 * familyTaste + novelty + 2 * random();
      if (!best || score > best.score) {
        best = { id: entry.id, score, unplayed: age === undefined, recent: age <= 3,
          favorite: gameTaste > 0 ? "game" : familyTaste > 0 && gameTaste >= 0 ? "family" : null,
          restart: !unshown.length, hasAlternative: pool.length > 1 };
      }
    }
    return best;
  }

  Kit.recommendGame = recommendGame;
})();

(function () {
  "use strict";

  const styles = {
    variado: { time: 0.15, tactics: 0 },
    agil: { time: 1.15, tactics: 0 },
    estrategico: { time: 0.15, tactics: 10 }
  };

  function candidates(catalog, size, estimates) {
    return catalog.flatMap(entry => {
      const game = Kit.games[entry.id];
      const time = estimates.get(entry.id) || Kit.gameMinutes(entry);
      if (!game || game.coop || game.unranked || entry.category === "Cooperación" || !Kit.fitsTable(entry, size) ||
          !time || !/^1 celu\b/.test(entry.device)) return [];
      return [{ id: entry.id, ...time, duration: (time.min + time.max) / 2, family: Kit.gameFamily(entry) }];
    });
  }

  function fastestTime(byDuration, count, excluded = []) {
    if (count === 0) return 0;
    let total = 0;
    for (const item of byDuration) {
      if (excluded.includes(item)) continue;
      total += item.max;
      if (--count === 0) return total;
    }
    return Infinity;
  }

  function minimumCupTime(catalog, size, count, estimates = new Map()) {
    return fastestTime(candidates(catalog, size, estimates).sort((a, b) => a.max - b.max), count);
  }

  function bestRoutes(routes) {
    const distinct = new Set();
    const kept = [];
    for (const route of routes.sort((a, b) => b.score - a.score)) {
      // The chosen set and last family contain all information used by future scoring.
      const key = route.items.map(item => item.id).sort().join(",") + "/" + route.items.at(-1).family;
      if (distinct.has(key)) continue;
      distinct.add(key);
      kept.push(route);
      if (kept.length === 32) break;
    }
    return kept;
  }

  function planCup(catalog, { size, count, seed, pace, history = [], previous = [], estimates = new Map(), limit = 0, opinions = [] }) {
    const eligible = candidates(catalog, size, estimates);
    if (![3, 5, 7].includes(count) || eligible.length < count) return null;
    const style = Object.hasOwn(styles, pace) ? styles[pace] : styles.variado;
    const recent = new Map();
    history.slice(-24).reverse().forEach((id, index) => {
      if (!recent.has(id)) recent.set(id, 24 - index);
    });
    const oldRoute = new Map(previous.map((id, index) => [id, index]));
    const { taste } = Kit.gamePreferences(catalog, opinions);
    const pool = Kit.shuffle(eligible.sort((a, b) => a.id.localeCompare(b.id)), Kit.rng({ seed }));
    const options = pool.map((item, preference) => {
      const tactical = ["Estrategia", "Engaño", "Lógica"].includes(item.family);
      const previousCost = oldRoute.has(item.id) ? 34 + 14 * (oldRoute.get(item.id) + 1) / previous.length : 0;
      const repeatCost = (recent.get(item.id) || 0) * 2 + previousCost;
      const preferenceOfTable = taste(item.id);
      return { ...item, tactical, favorite: preferenceOfTable.favorite, weight: (tactical ? style.tactics : 0) +
        6 * preferenceOfTable.game + 8 * preferenceOfTable.family - style.time * item.duration - repeatCost + (1 - preference / pool.length) * 8 };
    });

    const byDuration = limit ? options.slice().sort((a, b) => a.max - b.max) : [];
    if (limit && fastestTime(byDuration, count) > limit) return null;
    // An eligible prefix always has enough remaining time to fill every slot.
    let routes = [{ items: [], families: [], score: 0, maxMinutes: 0 }];
    for (let step = 0; step < count; step++) {
      routes = bestRoutes(routes.flatMap(route => options.flatMap(item => {
        if (route.items.includes(item)) return [];
        const items = [...route.items, item];
        const maxMinutes = route.maxMinutes + item.max;
        if (limit && maxMinutes + fastestTime(byDuration, count - step - 1, items) > limit) return [];
        const firstInFamily = !route.families.includes(item.family);
        const sameAsLast = route.items.at(-1)?.family === item.family;
        const opener = step === 0 ? -item.duration : 0;
        const closer = step === count - 1 && item.tactical ? 11 : 0;
        return [{ items, maxMinutes, families: firstInFamily ? [...route.families, item.family] : route.families,
          score: route.score + item.weight + (firstInFamily ? 20 : 0) - (sameAsLast ? 32 : 0) + opener + closer }];
      })));
    }
    const { items, families: variety, maxMinutes } = routes[0];
    return {
      games: items.map(item => item.id), families: variety,
      minMinutes: items.reduce((sum, item) => sum + item.min, 0),
      maxMinutes,
      favorites: Object.fromEntries(items.filter(item => item.favorite).map(item => [item.id, item.favorite])),
      unfamiliar: items.filter(item => !recent.has(item.id)).length
    };
  }

  Object.assign(Kit, { planCup, minimumCupTime });
})();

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

  function planCup(catalog, { size, count, seed, pace, history = [], previous = [], estimates = new Map() }) {
    const eligible = candidates(catalog, size, estimates);
    if (![3, 5, 7].includes(count) || eligible.length < count) return null;
    const style = Object.hasOwn(styles, pace) ? styles[pace] : styles.variado;
    const recent = new Map();
    history.slice(-24).reverse().forEach((id, index) => {
      if (!recent.has(id)) recent.set(id, 24 - index);
    });
    const oldRoute = new Map(previous.map((id, index) => [id, index]));
    const pool = Kit.shuffle(eligible.sort((a, b) => a.id.localeCompare(b.id)), Kit.rng({ seed }));
    const options = pool.map((item, preference) => {
      const tactical = ["Estrategia", "Engaño", "Lógica"].includes(item.family);
      const previousCost = oldRoute.has(item.id) ? 34 + 14 * (oldRoute.get(item.id) + 1) / previous.length : 0;
      const repeatCost = (recent.get(item.id) || 0) * 2 + previousCost;
      return { ...item, tactical, weight: (tactical ? style.tactics : 0) -
        style.time * item.duration - repeatCost + (1 - preference / pool.length) * 8 };
    });

    // Keep the best partial routes. Durations and novelty are preferences, so
    // each expansion preserves enough viable candidates to fill every slot.
    let routes = [{ items: [], families: [], score: 0 }];
    for (let step = 0; step < count; step++) {
      routes = routes.flatMap(route => options.flatMap(item => {
        if (route.items.includes(item)) return [];
        const firstInFamily = !route.families.includes(item.family);
        const sameAsLast = route.items.at(-1)?.family === item.family;
        const opener = step === 0 ? -item.duration : 0;
        const closer = step === count - 1 && item.tactical ? 11 : 0;
        return [{ items: [...route.items, item], families: firstInFamily ? [...route.families, item.family] : route.families,
          score: route.score + item.weight + (firstInFamily ? 20 : 0) - (sameAsLast ? 32 : 0) + opener + closer }];
      })).sort((a, b) => b.score - a.score).slice(0, 32);
    }
    const { items, families: variety } = routes[0];
    return {
      games: items.map(item => item.id), families: variety,
      minMinutes: items.reduce((sum, item) => sum + item.min, 0),
      maxMinutes: items.reduce((sum, item) => sum + item.max, 0),
      unfamiliar: items.filter(item => !recent.has(item.id)).length
    };
  }

  Kit.planCup = planCup;
})();

"use strict";

(() => {
  function routesFrom(neighbors, start, { blocked = new Set(), prohibited = new Set() } = {}) {
    const reachable = new Map([[start, { distance: 0, count: 1 }]]);
    const queue = [start];
    for (let index = 0; index < queue.length; index++) {
      const from = queue[index];
      const current = reachable.get(from);
      const considered = new Set();
      for (const { to, via } of neighbors(from)) {
        if (blocked.has(to) || prohibited.has(via) || considered.has(to)) continue;
        considered.add(to);
        const next = reachable.get(to);
        if (!next) {
          reachable.set(to, { distance: current.distance + 1, count: current.count, from, via });
          queue.push(to);
        } else if (next.distance === current.distance + 1) {
          next.count = Math.min(2, next.count + current.count);
        }
      }
    }
    function routeTo(destination) {
      const end = reachable.get(destination);
      if (!end) return null;
      const steps = [];
      for (let to = destination; to !== start;) {
        const { from, via } = reachable.get(to);
        steps.push({ from, to, via });
        to = from;
      }
      return { distance: end.distance, unique: end.count === 1, steps: steps.reverse() };
    }
    return { distanceTo: id => reachable.get(id)?.distance ?? Infinity, routeTo };
  }

  Kit.routesFrom = routesFrom;
})();

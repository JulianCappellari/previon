"use strict";

(() => {
  function maximumMatching(choices) {
    const byRole = new Map();
    function assign(person, seen) {
      for (const role of choices[person]) {
        if (seen.has(role)) continue;
        seen.add(role);
        if (!byRole.has(role) || assign(byRole.get(role), seen)) {
          byRole.set(role, person);
          return true;
        }
      }
      return false;
    }
    choices.forEach((_, person) => assign(person, new Set()));
    return [...byRole].map(([role, person]) => ({ person, role })).sort((a, b) => a.person - b.person);
  }

  function repairOptions(choices, changes) {
    const before = maximumMatching(choices);
    if (before.length === choices.length) return null;
    const fixes = changes.map(({ person, role }) => ({
      person, role,
      matching: maximumMatching(choices.map((available, index) => index === person ? [...available, role] : available))
    }));
    const winners = fixes.filter(fix => fix.matching.length === choices.length);
    return winners.length === 1 ? { before, fixes, correct: fixes.indexOf(winners[0]) } : null;
  }

  function rehearsalCast(seed) {
    const random = Kit.rng({ seed });
    const { permissions, choices: training } = Kit.pick([
      { permissions: [[0, 1], [1], [0], [2, 3], [3, 4]], choices: [[2, 2], [2, 1], [3, 0], [4, 1], [1, 0]] },
      { permissions: [[0, 1, 2], [1, 2], [0], [0, 2], [3, 4], [4, 5]], choices: [[3, 3], [1, 0], [2, 1], [5, 3], [4, 2]] }
    ], random);
    const roleNames = Kit.shuffle(["Luces", "Sonido", "Vestuario", "Pista", "Cámara", "Edición"].slice(0, permissions.length), random);
    const cast = Kit.shuffle(["Lola", "Dante", "Ciro", "Tania", "Vera", "Alma"].slice(0, permissions.length), random);
    const order = Kit.shuffle(cast.map((_, index) => index), random);
    const choices = order.map(index => permissions[index].map(role => roleNames[role]));
    const changes = Kit.shuffle(training, random)
      .map(([person, role]) => ({ person: order.indexOf(person), role: roleNames[role] }));
    const repair = repairOptions(choices, changes);
    return repair && { cast, roleNames, choices, ...repair };
  }

  Object.assign(Kit, { maximumMatching, repairOptions, rehearsalCast });
})();

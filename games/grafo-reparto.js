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

  function constrainedGroup(choices) {
    let smallest = null;
    for (let mask = 1; mask < (1 << choices.length); mask++) {
      const people = choices.flatMap((_, index) => mask & (1 << index) ? [index] : []);
      if (smallest && people.length >= smallest.people.length) continue;
      const roles = [...new Set(people.flatMap(index => choices[index]))];
      if (roles.length < people.length) smallest = { people, roles };
    }
    return smallest;
  }

  function rehearsalCast(seed, size) {
    const random = Kit.rng({ seed });
    const total = size ?? 5 + Kit.int(random, 2);
    const group = 3 + Kit.int(random, total - 4);
    const roleNames = Kit.shuffle(["Luces", "Sonido", "Vestuario", "Pista", "Cámara", "Edición", "Telón"].slice(0, total), random);
    const cast = Kit.shuffle(["Lola", "Dante", "Ciro", "Tania", "Vera", "Alma", "Nico"].slice(0, total), random);
    const roles = roleNames.map((_, index) => index);
    // The first group can cover every role except for one opening. The rest
    // can each move down the chain to make room for the selected training.
    const permissions = roles.map(person => {
      const anchor = person < group ? Math.min(person, group - 2) : person;
      const next = [anchor];
      if (person > 0 && person < group - 1 || person >= group) next.push(anchor - 1);
      for (const role of roles) {
        if ((person < group ? role < group - 1 : role >= group - 1) && !next.includes(role) && random() < 0.27) next.push(role);
      }
      return next;
    });
    const local = [], others = [];
    for (const person of roles) for (const role of roles) {
      if (permissions[person].includes(role)) continue;
      if (person < group && role < group - 1) local.push({ person, role });
      if (person >= group) others.push({ person, role });
    }
    const decoys = Kit.sample(local, 2, random);
    decoys.push(...Kit.sample(others, 4 - decoys.length, random));
    const valid = { person: Kit.int(random, group), role: group - 1 + Kit.int(random, total - group + 1) };
    const order = Kit.shuffle(roles, random);
    const choices = order.map(index => permissions[index].map(role => roleNames[role]));
    const changes = Kit.shuffle([valid, ...decoys], random)
      .map(({ person, role }) => ({ person: order.indexOf(person), role: roleNames[role] }));
    const repair = repairOptions(choices, changes);
    return repair && { cast, roleNames, choices, bottleneck: constrainedGroup(choices), ...repair };
  }

  Object.assign(Kit, { maximumMatching, repairOptions, constrainedGroup, rehearsalCast });
})();

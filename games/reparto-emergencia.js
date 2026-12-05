"use strict";

(() => {
  const rounds = 2;
  const banks = new Map();

  function cases(size) {
    if (!banks.has(size)) {
      const prepared = new Map();
      for (let i = 0; i < 75; i++) {
        const puzzle = Kit.rehearsalCast(Math.imul(size * 101 + i, 7919), size);
        if (!puzzle) continue;
        const id = JSON.stringify([puzzle.cast, puzzle.choices, puzzle.fixes
          .map(({ person, role }) => person + "/" + role).sort()]);
        prepared.set(id, { ...puzzle, id });
      }
      banks.set(size, [...prepared.values()]);
    }
    return banks.get(size);
  }

  function openRound(s, size) {
    [s.card] = Kit.draw(s, "repartos-" + size, cases(size), 1, card => card.id);
    s.cursor = 0;
    s.phase = "brief";
    s.roundPoints = s.players.map(() => 0);
    s.votes = s.card.fixes.map(() => 0);
    s.complete = 0;
  }

  const trainingLabel = (card, fix) => card.cast[fix.person] + " para " + fix.role;

  function publicBoard(card) {
    return `<table class="mini-table football-table">
      <caption>Habilidades del equipo</caption>
      <thead><tr><th scope="col">Persona</th><th scope="col">Puede cubrir</th></tr></thead>
      <tbody>${card.cast.map((name, index) => `<tr><th scope="row">${Kit.esc(name)}</th>
        <td>${Kit.esc(card.choices[index].join(" y "))}</td></tr>`).join("")}</tbody>
    </table>`;
  }

  function reveal(s) {
    const card = s.card;
    const fix = card.fixes[card.correct];
    const { people, roles } = card.bottleneck;
    const strongestDecoy = s.votes.reduce((best, count, index) =>
      index !== card.correct && count > (s.votes[best] || 0) ? index : best, -1);
    const alternative = card.fixes[strongestDecoy];
    const explanation = people.map(i => card.cast[i]).join(", ") + " sólo cubrían " + roles.length +
      " puestos entre todos (" + roles.join(", ") + "). Con el entrenamiento de " + card.cast[fix.person] +
      " ya hay un reparto que cubre todos los roles.";
    return Kit.callout("Capacitá a " + trainingLabel(card, fix), explanation) +
      `<details><summary>Ver un reparto posible</summary>${Kit.list(fix.matching.map(({ person, role }) =>
        card.cast[person] + " cubre " + role))}</details>` +
      (alternative ? Kit.helper("Con " + trainingLabel(card, alternative) + " se podían cubrir como máximo " +
        alternative.matching.length + " de " + card.cast.length + " puestos.") : "") +
      Kit.helper(s.votes[card.correct] + " de " + s.players.length + " acertaron la capacitación. " +
        s.complete + " presentaron un reparto completo.") + Kit.scoreList(s.players, s.roundPoints);
  }

  Kit.repartoCases = cases;
  Kit.register(Kit.flow({
    id: "reparto-emergencia", parallel: s => s.phase === "answer", title: "Reparto de emergencia", category: "Lógica", color: "#e5dcff", glyph: "🎭",
    min: 2, max: 12, time: "10–18 min",
    summary: "Falta cubrir un puesto. Elegí la única capacitación que permite repartir todos los roles.",
    rules: [
      "En cada ronda hay un equipo ficticio y un listado de puestos por cubrir. Mirá qué roles puede hacer cada integrante. Cada persona tiene que quedar en un puesto distinto.",
      "Elegí una sola capacitación entre las cinco. Suma la habilidad que figura en la opción para ese integrante, así que puede abrir un reparto nuevo.",
      "Después asigná cada integrante a un rol. Podés reorganizar todo el equipo. Revisá que no quede ningún puesto repetido y que cada persona pueda cubrir el suyo.",
      "La capacitación correcta vale tres. Un reparto completo válido suma dos más y uno con un solo fallo suma uno. Al cierre se ve un reparto válido y gana quien sume más después de las dos rondas."
    ],
    start(s) {
      s.round = 0;
      openRound(s, 5);
    },
    screen(s) {
      const card = s.card;
      const progress = { cur: s.round + 1, total: rounds, label: "Reparto" };
      if (s.phase === "brief") return {
        title: "Falta cubrir un puesto", progress,
        body: Kit.helper("Encontrá qué capacitación permite darle un rol distinto a cada persona.") + publicBoard(card),
        buttons: ["Empezar respuestas"], choose() { s.phase = "answer"; }
      };
      if (s.phase === "result") return {
        title: "El reparto completo", progress, body: reveal(s),
        buttons: [s.round + 1 === rounds ? "Ver resultado final" : "Siguiente reparto"],
        choose() {
          if (++s.round === rounds) s.done = true;
          else openRound(s, s.complete / s.players.length >= 0.75 ? 7 : 6);
        }
      };
      const seat = (s.cursor + s.round) % s.players.length;
      return {
        private: seat, tag: "Tu propuesta", progress,
        fields: [
          Kit.pickField("training", "Única capacitación", card.fixes.map(fix => trainingLabel(card, fix)), true),
          ...card.cast.map((name, index) => Kit.pickField("role" + index,
            name + " · ya sabe " + card.choices[index].join(" y "), card.roleNames, true))
        ],
        accept(value) {
          const assigned = card.cast.map((_, i) => card.roleNames[value["role" + i]]);
          if (new Set(assigned).size !== assigned.length) return "Asigná un rol distinto a cada persona.";
          const fix = card.fixes[value.training];
          const valid = assigned.filter((role, person) =>
            card.choices[person].includes(role) || fix.person === person && fix.role === role).length;
          const full = valid === assigned.length;
          const points = 3 * Number(value.training === card.correct) + (full ? 2 : Number(valid === assigned.length - 1));
          s.roundPoints[seat] = points;
          s.scores[seat] += points;
          s.votes[value.training]++;
          s.complete += Number(full);
          if (++s.cursor === s.players.length) s.phase = "result";
        },
        bot(random) {
          const training = Kit.int(random, card.fixes.length);
          const matching = card.fixes[training].matching;
          const unused = card.roleNames.filter(role => !matching.some(item => item.role === role));
          const answers = card.cast.map((_, index) => matching.find(item => item.person === index)?.role ?? unused.shift());
          return ["form", { training, ...Object.fromEntries(answers.map((role, index) => ["role" + index, card.roleNames.indexOf(role)])) }];
        }
      };
    }
  }));
})();

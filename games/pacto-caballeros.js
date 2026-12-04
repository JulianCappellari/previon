"use strict";

/* Pacto de Caballeros: dilema del prisionero iterado con duplas rotativas. */
(() => {
  const ROUNDS = 6;
  const label = ["Cooperar", "Traicionar"];

  function payoff(picks, last) {
    const k = last ? 2 : 1;
    const traitors = picks.filter(pick => pick === 1).length;
    if (picks.length === 2) {
      if (traitors === 0) return [4 * k, 4 * k];
      if (traitors === 2) return [-1 * k, -1 * k];
      return picks.map(pick => (pick === 1 ? 7 : -2) * k);
    }
    if (traitors === 0) return picks.map(() => 4 * k);
    if (traitors === 1) return picks.map(pick => (pick === 1 ? 7 : -2) * k);
    return picks.map(() => -2 * k);
  }

  function makeGroups(s) {
    const r = Kit.rng(s);
    const count = s.players.length;
    let best = null;
    let bestRepeats = Infinity;
    for (let attempt = 0; attempt < 250 && bestRepeats > 0; attempt++) {
      const order = Kit.shuffle(Array.from({ length: count }, (_, i) => i), r);
      const groups = [];
      for (let i = 0; i < count; i += 2) groups.push(order.slice(i, i + 2));
      if (count % 2 === 1 && groups.length > 1) groups.splice(-2, 2, groups.at(-2).concat(groups.at(-1)));
      const repeats = groups.reduce((total, group) => total + pairsOf(group).filter(([a, b]) => s.met.includes(key(a, b))).length, 0);
      if (repeats < bestRepeats) {
        best = groups;
        bestRepeats = repeats;
      }
    }
    best.forEach(group => pairsOf(group).forEach(([a, b]) => s.met.push(key(a, b))));
    return best;
  }

  const key = (a, b) => Math.min(a, b) + "-" + Math.max(a, b);
  const pairsOf = group => group.length === 2 ? [[group[0], group[1]]] : [[group[0], group[1]], [group[0], group[2]], [group[1], group[2]]];
  const names = (s, group) => group.map(seat => s.players[seat]).join(" · ");
  const rate = (s, seat) => s.dec[seat] ? Math.round(100 * s.coop[seat] / s.dec[seat]) + " % coopera" : "Sin historial";

  function startRound(s) {
    s.groups = makeGroups(s);
    s.phase = "pair";
    s.picks = {};
    s.useIns = {};
    s.queue = s.groups.flat();
    s.cursor = 0;
  }

  Kit.register({
    id: "pacto-caballeros", title: "Pacto de Caballeros", category: "Psicología", color: "#ffe48a", glyph: "🤝",
    min: 4, max: 12, time: "12–15 min", device: "1 celu",
    summary: "Duplas que cambian cada ronda: prometé cooperar y decidí en secreto si cumplís. Tu reputación está a la vista.",
    rules: [
      "Cada ronda se arman duplas al azar (con número impar hay un trío). Tienen 45 segundos para negociar mirándose a los ojos.",
      "Después cada persona elige en secreto Cooperar o Traicionar. Ambos cooperan: +4 cada uno. Uno traiciona: +7 para quien traiciona y −2 para quien cooperó. Ambos traicionan: −1 cada uno.",
      "En la ronda 6 todo vale el doble. Cada persona tiene un seguro de una sola vez que anula la pérdida de una traición recibida. Todos ven el porcentaje de cooperación de cada jugador."
    ],
    options: [{ name: "anon", legend: "Modo", default: 0, choices: [{ value: 0, label: "Se ve quién traicionó" }, { value: 1, label: "Anónimo", hint: "Solo se ven los puntos" }] }],
    fmt: value => value + " monedas",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      Object.assign(s, {
        scores: players.map(() => 10), ins: players.map(() => true), coop: players.map(() => 0), dec: players.map(() => 0),
        met: [], round: 0, log: []
      });
      startRound(s);
      return s;
    },

    view(s) {
      const last = s.round === ROUNDS - 1;
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const tag = last ? "Ronda final · todo vale doble" : "Ronda " + (s.round + 1);
      const rep = `<details><summary>Reputación y monedas</summary><table class="mini-table"><tbody>${s.players.map((name, seat) =>
        `<tr><th>${Kit.esc(name)}</th><td>${s.scores[seat]} monedas</td><td>${Kit.esc(rate(s, seat))}</td></tr>`).join("")}</tbody></table></details>`;

      if (s.phase === "pair") {
        return {
          title: "Las duplas de la ronda", tag, progress,
          body: `<ul class="panel-lines">${s.groups.map(group => `<li>${Kit.esc(names(s, group))}${group.length === 3 ? " (trío)" : ""}</li>`).join("")}</ul>
            ${Kit.helper("Cada dupla se junta a negociar. Después, cada persona elige en secreto.")}${rep}
            <div>${Kit.btn("A negociar", "go")}</div>`
        };
      }
      if (s.phase === "talk") {
        return {
          title: "Negociación cara a cara", tag, progress,
          body: `${Kit.callout("Reglas de la mesa", "Vale prometer, jurar y mentir. No vale mostrar la pantalla.")}${Kit.timer(45, "Iniciar")}
            ${Kit.helper("Cuando estén listos, pasen a decidir. El celu va de mano en mano.")}<div>${Kit.btn("Pasar a decidir", "decide")}</div>`
        };
      }
      if (s.phase === "choose") {
        const seat = s.queue[s.cursor];
        const group = s.groups.find(g => g.includes(seat));
        const canInsure = s.ins[seat];
        return {
          title: s.players[seat], tag: "Decisión secreta", progress, private: seat,
          body: Kit.form("pick", `${Kit.callout("Tu dupla", group.filter(x => x !== seat).map(x => s.players[x]).join(" y ") + " · " + group.filter(x => x !== seat).map(x => rate(s, x)).join(" / "))}
            ${Kit.choices("c", "Tu decisión", [{ value: 0, label: "Cooperar", hint: last ? "+8 si cooperan todos" : "+4 si cooperan todos" }, { value: 1, label: "Traicionar", hint: last ? "+14 si el otro coopera" : "+7 si el otro coopera" }])}
            ${canInsure ? Kit.checks("ins", "Seguro (una vez por partida)", [{ value: 1, label: "Activar mi seguro", hint: "Anula lo que perdés si te traicionan" }]) : Kit.helper("Ya usaste tu seguro.")}`, "Confirmar")
        };
      }
      const rows = s.result;
      return {
        title: "Revelación", tag, progress,
        body: `<ul class="result-list">${rows.map(row => `<li><span><strong>${Kit.esc(names(s, row.group))}</strong>
            <small>${s.opts.anon ? "Decisiones ocultas" : row.group.map((seat, i) => s.players[seat] + ": " + label[row.picks[i]]).join(" · ")}${row.saved.length ? " · Seguro usado: " + row.saved.map(x => s.players[x]).join(", ") : ""}</small></span>
            <span class="points">${row.delta.map(d => (d > 0 ? "+" : "") + d).join(" / ")}</span></li>`).join("")}</ul>${rep}
          <div>${Kit.btn(last ? "Ver resultado final" : "Siguiente ronda", "next")}</div>`
      };
    },

    act(s, name, value) {
      if (name === "go" && s.phase === "pair") s.phase = "talk";
      else if (name === "decide" && s.phase === "talk") s.phase = "choose";
      else if (name === "pick" && s.phase === "choose") {
        const seat = s.queue[s.cursor];
        const choice = Number(value.c);
        if (choice !== 0 && choice !== 1) return "Elegí cooperar o traicionar.";
        s.picks[seat] = choice;
        if (value.ins && s.ins[seat]) s.useIns[seat] = true;
        s.cursor++;
        if (s.cursor >= s.queue.length) {
          const last = s.round === ROUNDS - 1;
          s.result = s.groups.map(group => {
            const picks = group.map(seat => s.picks[seat]);
            const delta = payoff(picks, last);
            const saved = [];
            group.forEach((seat, i) => {
              if (delta[i] < 0 && picks[i] === 0 && picks.includes(1) && s.useIns[seat]) {
                delta[i] = 0;
                saved.push(seat);
                s.ins[seat] = false;
              }
              s.dec[seat]++;
              if (picks[i] === 0) s.coop[seat]++;
              s.scores[seat] += delta[i];
            });
            return { group, picks, delta, saved };
          });
          s.phase = "reveal";
        }
      } else if (name === "next" && s.phase === "reveal") {
        if (s.round === ROUNDS - 1) s.done = true;
        else {
          s.round++;
          startRound(s);
        }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return `<p class="helper">Reputación final: ${s.players.map((name, seat) => Kit.esc(name) + " " + rate(s, seat)).join(" · ")}.</p>`;
    },

    auto(s, r) {
      if (s.phase === "pair") return ["go", ""];
      if (s.phase === "talk") return ["decide", ""];
      if (s.phase === "choose") return ["pick", { c: String(Kit.int(r, 2)), ...(r() < 0.3 ? { ins: "1" } : {}) }];
      return ["next", ""];
    }
  });
})();

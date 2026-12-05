"use strict";

/* Monopolio de Favores: economía de trueque con contratos vinculantes que la app ejecuta (o castiga con default). */
(() => {
  const ROUNDS = 5;
  const RES = ["Litio", "Energía", "Software", "Logística", "Acero", "Datos"];
  const PER_ROUND = 3;
  const termsOf = s => s.terms || [PER_ROUND, 80, 100];
  const reqText = need => need.map((q, i) => (q ? q + " " + RES[i] : "")).filter(Boolean).join(", ");
  const resOptions = RES.map((name, i) => ({ value: i, label: name }));

  function availableProjects(materials) {
    const costs = Array.from({ length: 27 }, (_, i) => [1 + i % 3, 1 + Math.floor(i / 3) % 3, 1 + Math.floor(i / 9)]);
    return materials.flatMap((a, i) => materials.slice(i + 1).flatMap((b, j) =>
      materials.slice(i + j + 2).flatMap(c => costs.map(quantities => {
        const kinds = [a, b, c];
        const need = RES.map((_, resource) => quantities[kinds.indexOf(resource)] ?? 0);
        const total = quantities.reduce((sum, count) => sum + count, 0);
        return { need, pts: Math.min(250, 150 + 20 * (total - 3)) };
      }))));
  }

  const canBuild = (inv, need) => need.every((q, i) => inv[i] >= q);

  function startRound(s) {
    const [production] = termsOf(s);
    s.players.forEach((_, seat) => { s.inv[seat][s.prod[seat]] += production; });
    s.phase = "negotiate";
    s.cursor = 0;
    s.report = { defaults: [], builds: [], patent: null };
  }

  function execute(s) {
    s.contracts.forEach(c => {
      if (c.done || c.due !== s.round) return;
      c.done = true;
      if (s.inv[c.from][c.res] >= c.qty) {
        s.inv[c.from][c.res] -= c.qty;
        s.inv[c.to][c.res] += c.qty;
        c.ok = true;
      } else {
        c.ok = false;
        const fine = termsOf(s)[1];
        s.scores[c.from] -= fine;
        s.blocked[c.from] = s.round + 1;
        s.report.defaults.push(s.players[c.from] + " no pudo entregar " + c.qty + " " + RES[c.res] + " a " + s.players[c.to] + " (−" + fine + ").");
      }
    });
  }

  function takeUnits(inv, units) {
    let left = units;
    while (left > 0) {
      const top = inv.indexOf(Math.max(...inv));
      if (inv[top] <= 0) break;
      inv[top]--;
      left--;
    }
  }

  Kit.register({
    id: "monopolio-favores", title: "Monopolio de Favores", category: "Estrategia", color: "#ffe48a", glyph: "🤝",
    min: 4, max: 9, time: "25–30 min", device: "1 celu que se pasa",
    summary: "Sin dinero: solo trueques y contratos futuros que la app ejecuta sola. Prometé, cumplí… o pagá el default.",
    rules: [
      "Cada persona produce un recurso y recibe dos proyectos privados. Fijate qué necesita cada uno antes de salir a negociar.",
      "Podés hacer trueques inmediatos o prometer entregas para otra ronda. Registrá en la app lo que se pactó para que se cobre cuando venza.",
      "Si no tenés el recurso al vencer un contrato, perdés puntos y no firmás en la ronda siguiente. En la última ronda se aceptan solo intercambios inmediatos.",
      "En cada vuelta también podés construir proyectos y pujar por una patente con los recursos que te queden. Mirá el valor de cada una antes de ofertar. Gana quien acumule más puntos."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      const order = Kit.shuffle([0, 1, 2, 3, 4, 5], r);
      s.prod = players.map((_, i) => order[i % RES.length]);
      s.terms = Kit.scenario(s, "produccion-y-penalidad", [[2, 3, 4], [80, 100, 120], [80, 110, 140, 160]]);
      s.inv = players.map(() => RES.map(() => 0));
      const tickets = Kit.draw(s, "proyectos", availableProjects([...new Set(s.prod)]), n * 2);
      s.projects = players.map((_, i) => tickets.slice(i * 2, i * 2 + 2));
      s.contracts = [];
      s.blocked = players.map(() => -1);
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const names = s.players.map((name, i) => ({ value: i, label: name }));
      if (s.phase === "negotiate") {
        const list = s.contracts.length ? `<ul class="panel-lines">${s.contracts.map(c => `<li>${Kit.esc(s.players[c.from])} → ${Kit.esc(s.players[c.to])}: ${c.qty} ${RES[c.res]} en la ronda ${c.due + 1}${c.done ? (c.ok ? " ✔" : " ✘ default") : ""}</li>`).join("")}</ul>` : "";
        return {
          title: "Rueda de negociación", tag: "Producción: " + s.players.map((name, i) => name + " (" + RES[s.prod[i]] + ")").join(" · "), progress,
          body: `${Kit.helper("Producción por ronda · " + termsOf(s)[0] + ". Incumplir · −" + termsOf(s)[1] + ". Patente · +" + termsOf(s)[2] + ".")}${Kit.timer(120, "Negociar")}${list}
            <details open><summary>Registrar un pacto</summary>${Kit.form("pact", `${Kit.choices("from", "Quién entrega", names)}${Kit.choices("to", "A quién", names)}${Kit.choices("res", "Recurso", resOptions)}
              ${Kit.choices("qty", "Cantidad", [1, 2, 3, 4].map(v => ({ value: v, label: String(v) })))}${Kit.choices("due", "Ronda de entrega", Array.from({ length: ROUNDS - s.round }, (_, k) => ({ value: s.round + k, label: k === 0 ? "Ahora (ronda " + (s.round + 1) + ")" : "Ronda " + (s.round + k + 1) })))}`, "Firmar pacto")}</details>
            <details><summary>Ver mi inventario (privado)</summary>${Kit.form("peek", Kit.choices("who", "Quién mira", names), "Mostrar")}</details>
            <div>${Kit.btn("Pasar a construir", "build-start")}</div>`
        };
      }
      if (s.phase === "peek") {
        const seat = s.peekSeat;
        return { title: s.players[seat], tag: "Tu inventario", private: seat, progress, body: `<ul class="panel-lines">${RES.map((name, i) => `<li>${name}: ${s.inv[seat][i]}</li>`).join("")}</ul><div>${Kit.btn("Volver", "peek-ack")}</div>` };
      }
      if (s.phase === "build") {
        const seat = s.cursor;
        const inv = s.inv[seat];
        return {
          title: s.players[seat], tag: "Construcción de proyectos", progress, private: seat,
          body: `<ul class="panel-lines">${RES.map((name, i) => `<li>${name}: ${inv[i]}</li>`).join("")}</ul>
            ${Kit.form("build", Kit.checks("p", "Proyectos a construir", s.projects[seat].map((p, i) => ({ value: i, label: reqText(p.need) + " → +" + p.pts + " pts", hint: canBuild(inv, p.need) ? "Te alcanza" : "Te faltan recursos" }))), "Confirmar")}`
        };
      }
      if (s.phase === "patent") {
        const seat = s.cursor;
        const left = s.inv[seat].reduce((a, b) => a + b, 0);
        return {
          title: s.players[seat], tag: "Subasta de patente · +" + termsOf(s)[2], progress, private: seat,
          body: Kit.form("bid", Kit.field("units", "Unidades que ofrecés (tenés " + left + ")", `type="number" inputmode="numeric" min="0" max="${left}" value="0" required`), "Ofrecer")
        };
      }
      const rep = s.report;
      return {
        title: "Cierre de la ronda " + (s.round + 1), tag: "Resumen", progress,
        body: `${rep.defaults.length ? `<ul class="panel-lines">${rep.defaults.map(t => `<li class="alert-line">${Kit.esc(t)}</li>`).join("")}</ul>` : Kit.helper("No hubo defaults.")}
          ${rep.builds.length ? `<ul class="panel-lines">${rep.builds.map(t => `<li>${Kit.esc(t)}</li>`).join("")}</ul>` : Kit.helper("Nadie construyó proyectos.")}
          ${Kit.helper(rep.patent != null ? "La patente fue para " + s.players[rep.patent] + " (+" + termsOf(s)[2] + ")." : "Nadie ganó la patente.")}${Kit.ranking(s.players, s.scores)}
          <div>${Kit.btn(s.round + 1 === ROUNDS ? "Ver resultado final" : "Siguiente ronda", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "pact" && s.phase === "negotiate") {
        const from = Number(value.from), to = Number(value.to), res = Number(value.res), qty = Number(value.qty), due = Number(value.due);
        if (![from, to].every(x => x >= 0 && x < n) || from === to) return "Elegí a dos personas distintas.";
        if (!(res >= 0 && res < RES.length) || !(qty >= 1 && qty <= 4)) return "Elegí recurso y cantidad.";
        if (!(due >= s.round && due < ROUNDS)) return "La ronda de entrega no es válida.";
        if (s.round === ROUNDS - 1 && due !== s.round) return "En la última ronda solo valen trueques inmediatos.";
        if (s.blocked[from] === s.round || s.blocked[to] === s.round) return "Alguna de las personas está bloqueada por un default.";
        const c = { from, to, res, qty, due, done: false, ok: false };
        if (due === s.round) {
          if (s.inv[from][res] < qty) return s.players[from] + " no tiene esos recursos para entregar ahora.";
          s.inv[from][res] -= qty;
          s.inv[to][res] += qty;
          c.done = true;
          c.ok = true;
        }
        s.contracts.push(c);
      } else if (name === "peek" && s.phase === "negotiate") {
        const who = Number(value.who);
        if (!(who >= 0 && who < n)) return "Elegí quién mira.";
        s.peekSeat = who;
        s.phase = "peek";
      } else if (name === "peek-ack" && s.phase === "peek") s.phase = "negotiate";
      else if (name === "build-start" && s.phase === "negotiate") {
        execute(s);
        s.phase = "build";
        s.cursor = 0;
      } else if (name === "build" && s.phase === "build") {
        const seat = s.cursor;
        const picks = [...new Set([].concat(value.p ?? []).map(Number))].filter(i => s.projects[seat][i]);
        const inv = s.inv[seat].slice();
        for (const i of picks) {
          if (!canBuild(inv, s.projects[seat][i].need)) return "No te alcanzan los recursos para todo lo que elegiste.";
          s.projects[seat][i].need.forEach((q, k) => { inv[k] -= q; });
        }
        s.inv[seat] = inv;
        picks.forEach(i => {
          s.scores[seat] += s.projects[seat][i].pts;
          s.report.builds.push(s.players[seat] + " completó un proyecto (+" + s.projects[seat][i].pts + ").");
        });
        s.projects[seat] = s.projects[seat].filter((_, i) => !picks.includes(i));
        s.cursor++;
        if (s.cursor >= n) { s.phase = "patent"; s.cursor = 0; s.bids = []; }
      } else if (name === "bid" && s.phase === "patent") {
        const seat = s.cursor;
        const units = Math.floor(Number(value.units));
        const left = s.inv[seat].reduce((a, b) => a + b, 0);
        if (!Number.isFinite(units) || units < 0 || units > left) return "Esa oferta no es válida.";
        s.bids[seat] = units;
        s.cursor++;
        if (s.cursor >= n) {
          const top = Math.max(...s.bids);
          if (top > 0) {
            const tied = s.bids.map((b, i) => (b === top ? i : -1)).filter(i => i >= 0);
            const w = Kit.pick(tied, Kit.rng(s));
            takeUnits(s.inv[w], top);
            s.scores[w] += termsOf(s)[2];
            s.report.patent = w;
          }
          s.phase = "result";
        }
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === ROUNDS) s.done = true;
        else { s.round++; startRound(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien convirtió mejor sus promesas en proyectos sin caer en default."); },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "negotiate") {
        const roll = r();
        if (roll < 0.4) {
          const from = Kit.int(r, n);
          const owned = RES.map((_, i) => i).filter(i => s.inv[from][i] > 0);
          const to = Kit.pick(Kit.others(n, from), r);
          const future = s.round + 1 < ROUNDS && r() < 0.4;
          if (owned.length && s.blocked[from] !== s.round && s.blocked[to] !== s.round) {
            return ["pact", { from: String(from), to: String(to), res: String(Kit.pick(owned, r)), qty: "1", due: String(future ? s.round + 1 : s.round) }];
          }
        }
        if (roll < 0.5) return ["peek", { who: String(Kit.int(r, n)) }];
        return ["build-start", ""];
      }
      if (s.phase === "peek") return ["peek-ack", ""];
      if (s.phase === "build") {
        const inv = s.inv[s.cursor].slice();
        const picks = [];
        s.projects[s.cursor].forEach((p, i) => { if (canBuild(inv, p.need)) { picks.push(String(i)); p.need.forEach((q, k) => { inv[k] -= q; }); } });
        return ["build", { p: picks }];
      }
      if (s.phase === "patent") return ["bid", { units: String(Kit.int(r, Math.min(3, s.inv[s.cursor].reduce((a, b) => a + b, 0)) + 1)) }];
      return ["next", ""];
    }
  });
})();

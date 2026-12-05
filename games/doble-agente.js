"use strict";

/* Doble Agente en la Previa: Sindicato vs Interpol, con agentes durmientes que cambian de bando en la ronda 3. */
(() => {
  const OPS = 5;
  const WAKE = 2; // índice de ronda (0-based) en que despiertan: la ronda 3
  const SIDE = ["Interpol", "Sindicato"];
  const teamSize = s => s.teamSizes?.[s.op] ?? (s.players.length >= 8 ? 4 : 3);

  const sideOf = (s, seat, round) => {
    const role = s.roles[seat];
    return role.sleeper && round >= WAKE ? 1 - role.start : role.start;
  };

  function startOp(s) {
    s.phase = "propose";
    s.team = [];
    s.rejects = s.rejects || 0;
    s.result = null;
    s.shielded = s.protectedOperation === s.op;
  }

  function finishGame(s) {
    s.done = true;
    const win = s.points[0] >= 3 ? 0 : 1;
    s.win = win;
    s.scores = s.players.map((_, seat) => {
      const role = s.roles[seat];
      const final = sideOf(s, seat, OPS);
      let total = final === win ? 200 : 0;
      if (role.sleeper && final === win && s.history.length >= 2 && s.history.slice(0, 2).every(h => h.winner === role.start)) total += 80;
      return total;
    });
  }

  Kit.register({
    id: "doble-agente", parallel: s => ["role", "wake"].includes(s.phase), title: "Doble Agente en la Previa", category: "Psicología", color: "#ffe48a", glyph: "🕶️",
    min: 5, max: 12, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Interpol contra Sindicato, con agentes durmientes que cambian de bando en la ronda 3. ¿Quién sigue de tu lado?",
    rules: [
      "Cada persona ve si empieza en Interpol o en el Sindicato. Quienes son durmientes cambian de bando al empezar la tercera operación. Esa información se mantiene en privado.",
      "En cada operación, quien lidera propone un grupo. La mesa vota si lo aprueba y las personas elegidas registran por separado si cumplen o sabotean.",
      "Consulten cuántos sabotajes tolera esa operación. Cada persona tiene un escaneo para revisar cómo actuó otra en una operación que ya se resolvió.",
      "El primer bando en ganar tres operaciones se lleva la partida. Puntúa el bando que tenés al cierre. Un durmiente puede sumar un bono si también le fue bien con su bando original en las primeras dos operaciones."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      const sizes = n >= 8 ? [3, 4, 5] : [2, 3, 4];
      s.teamSizes = Array.from({ length: OPS }, () => Kit.take(s, "equipos-por-operacion", sizes));
      const sleepers = n >= 6 ? 2 : 1;
      s.protectedOperation = n >= 7 ? Kit.drawIndexes(s, "operacion-con-respaldo", [2, 3, 4], 1)[0] + 2 : -1;
      const pure = n - sleepers;
      const order = Kit.shuffle(Array.from({ length: n }, (_, i) => i), r);
      s.roles = Array(n);
      order.forEach((seat, index) => {
        if (index < sleepers) s.roles[seat] = { start: index === 0 ? 0 : 1, sleeper: true };
        else s.roles[seat] = { start: (index - sleepers) % 2, sleeper: false };
      });
      s.op = 0;
      s.points = [0, 0];
      s.history = [];
      s.scan = players.map(() => true);
      s.rejects = 0;
      s.phase = "role";
      s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: Math.min(s.op + 1, OPS), total: OPS, label: "Operación" };
      const leader = (s.op + (s.shift || 0)) % n;
      const tag = "Interpol " + s.points[0] + " · Sindicato " + s.points[1];
      if (s.phase === "role") {
        const seat = s.cursor;
        const role = s.roles[seat];
        const mates = s.players.map((_, i) => i).filter(i => i !== seat && s.roles[i].start === role.start && !s.roles[i].sleeper && !role.sleeper);
        return {
          title: s.players[seat], tag: "Tu bando secreto", private: seat,
          body: `${Kit.callout("Pertenecés a…", SIDE[role.start])}${role.sleeper ? Kit.alert("Sos Agente Durmiente: al comenzar la operación 3 tu lealtad pasa al bando " + SIDE[1 - role.start] + ".") : ""}
            ${mates.length ? Kit.helper("Tus compañeros de bando: " + mates.map(i => s.players[i]).join(", ") + ".") : Kit.helper(role.sleeper ? "Los durmientes no conocen a sus compañeros." : "No conocés a todos tus compañeros.")}
            <div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "wake") {
        const seat = s.cursor;
        const role = s.roles[seat];
        return {
          title: s.players[seat], tag: "Transmisión encriptada", private: seat,
          body: role.sleeper
            ? `${Kit.alert("¡Despertaste! Ahora sos del bando " + SIDE[1 - role.start] + ".")}${Kit.helper("Tus nuevos compañeros de bando: " + (s.players.map((_, i) => i).filter(i => i !== seat && sideOf(s, i, WAKE) === 1 - role.start && !s.roles[i].sleeper).map(i => s.players[i]).join(", ") || "ninguno que conozcas") + ".")}<div>${Kit.btn("Entendido", "ack")}</div>`
            : `${Kit.callout("", "Sin novedades para vos. Seguís en " + SIDE[role.start] + ".")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "propose") {
        const size = teamSize(s);
        return {
          title: "Líder: " + s.players[leader], tag: "Operación " + (s.op + 1) + " · " + tag, progress,
          body: (s.shielded ? Kit.helper("Operación con respaldo. Se necesitan dos sabotajes para frenarla.") : "") +
            Kit.form("team", Kit.checks("team", "Equipo de " + size + " personas", s.players.map((name, i) => ({ value: i, label: name }))), "Proponer equipo") +
            (s.rejects ? Kit.helper("Rechazos seguidos: " + s.rejects + ". A los 3 el equipo se aprueba solo.") : "") +
            `<details><summary>Escaneo de lealtad (1 por persona)</summary>${Kit.form("scan", `${Kit.choices("who", "Quién escanea", s.players.map((name, i) => ({ value: i, label: name + (s.scan[i] ? "" : " (ya usó)") })))}
              ${Kit.choices("target", "A quién", s.players.map((name, i) => ({ value: i, label: name })))}${Kit.choices("op", "Operación pasada", s.history.map((_, i) => ({ value: i, label: "Operación " + (i + 1) })))}`, "Escanear")}</details>`
        };
      }
      if (s.phase === "approve") {
        return {
          title: "¿Aprueban el equipo?", tag: "Operación " + (s.op + 1), progress,
          body: `${Kit.callout("Equipo propuesto", s.team.map(i => s.players[i]).join(", "))}${Kit.helper("Voten a mano alzada o hablando: la mayoría decide.")}
            <div class="dialog-actions">${Kit.btn("Aprobado", "approve")}${Kit.btn("Rechazado", "reject", "", "outline")}</div>`
        };
      }
      if (s.phase === "scanview") {
        return { title: s.players[s.scanner], tag: "Escaneo", private: s.scanner, body: `${Kit.callout("Resultado", s.scanText)}<div>${Kit.btn("Entendido", "ack")}</div>` };
      }
      if (s.phase === "execute") {
        const seat = s.team[s.cursor];
        return {
          title: s.players[seat], tag: "Ejecución secreta", progress, private: seat,
          body: Kit.form("vote", Kit.choices("v", "Tu acción en la operación", [{ value: "ok", label: "Cumplir" }, { value: "sab", label: "Sabotear" }]) , "Confirmar")
        };
      }
      const r = s.result;
      return {
        title: r.success ? "Operación exitosa" : "Operación saboteada", tag: "Operación " + (s.op + 1), progress,
        body: `${Kit.helper(r.sabotages + (r.sabotages === 1 ? " sabotaje" : " sabotajes") + (r.success ? " · Punto para Interpol." : " · Punto para el Sindicato."))}${Kit.helper("Equipo: " + r.team.map(i => s.players[i]).join(", "))}
          <div>${Kit.btn(s.points[0] >= 3 || s.points[1] >= 3 || s.op + 1 >= OPS ? "Ver resultado final" : "Siguiente operación", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "role") {
        s.cursor++;
        if (s.cursor >= n) startOp(s);
      } else if (name === "ack" && s.phase === "wake") {
        s.cursor++;
        if (s.cursor >= n) startOp(s);
      } else if (name === "ack" && s.phase === "scanview") s.phase = "propose";
      else if (name === "team" && s.phase === "propose") {
        const team = [].concat(value.team ?? []).map(Number);
        if (new Set(team).size !== teamSize(s) || team.some(i => !Number.isInteger(i) || !(i >= 0 && i < n))) return "Elegí exactamente " + teamSize(s) + " personas.";
        s.team = team;
        s.phase = "approve";
      } else if (name === "scan" && s.phase === "propose") {
        const who = Number(value.who), target = Number(value.target), op = Number(value.op);
        if (!(who >= 0 && who < n) || !(target >= 0 && target < n) || !s.history[op]) return "Elegí quién escanea, a quién y una operación ya jugada.";
        if (!s.scan[who]) return "Esa persona ya usó su escaneo.";
        s.scan[who] = false;
        const h = s.history[op];
        const idx = h.team.indexOf(target);
        s.scanText = idx < 0 ? s.players[target] + " no formó parte del equipo en la operación " + (op + 1) + "." : s.players[target] + " votó «" + (h.votes[idx] === "sab" ? "Sabotear" : "Cumplir") + "» en la operación " + (op + 1) + ".";
        s.scanner = who;
        s.phase = "scanview";
      } else if ((name === "approve" || name === "reject") && s.phase === "approve") {
        if (name === "reject" && s.rejects < 2) {
          s.rejects++;
          s.shift = (s.shift || 0) + 1;
          s.phase = "propose";
          s.team = [];
          return "";
        }
        s.rejects = 0;
        s.phase = "execute";
        s.cursor = 0;
        s.votes = [];
      } else if (name === "vote" && s.phase === "execute") {
        if (!["ok", "sab"].includes(value.v)) return "Elegí cumplir o sabotear.";
        s.votes[s.cursor] = value.v;
        s.cursor++;
        if (s.cursor >= s.team.length) {
          const sabotages = s.votes.filter(v => v === "sab").length;
          const success = sabotages < (s.shielded ? 2 : 1);
          s.points[success ? 0 : 1]++;
          s.history.push({ team: s.team.slice(), votes: s.votes.slice(), winner: success ? 0 : 1 });
          s.result = { success, sabotages, team: s.team.slice() };
          s.phase = "result";
        }
      } else if (name === "next" && s.phase === "result") {
        if (s.points[0] >= 3 || s.points[1] >= 3 || s.op + 1 >= OPS) { finishGame(s); return ""; }
        s.op++;
        if (s.op === WAKE) { s.phase = "wake"; s.cursor = 0; }
        else startOp(s);
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return `<p class="helper">${SIDE[s.win]} ganó ${s.points[s.win]} a ${s.points[1 - s.win]}.</p>
        <ul class="result-list">${s.players.map((name, i) => {
          const role = s.roles[i];
          return `<li><span><strong>${Kit.esc(name)}</strong><small>${role.sleeper ? "Durmiente: " + SIDE[role.start] + " → " + SIDE[1 - role.start] : "Siempre " + SIDE[role.start]}</small></span><span class="points">${s.scores[i]}</span></li>`;
        }).join("")}</ul>`;
    },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "role" || s.phase === "wake" || s.phase === "scanview") return ["ack", ""];
      if (s.phase === "propose") {
        const free = s.scan.map((ok, i) => (ok ? i : -1)).filter(i => i >= 0);
        if (s.history.length && free.length && r() < 0.25) return ["scan", { who: String(Kit.pick(free, r)), target: String(Kit.int(r, n)), op: "0" }];
        return ["team", { team: Kit.sample(Array.from({ length: n }, (_, i) => String(i)), teamSize(s), r) }];
      }
      if (s.phase === "approve") return [r() < 0.3 ? "reject" : "approve", ""];
      if (s.phase === "execute") return ["vote", { v: r() < 0.3 ? "sab" : "ok" }];
      return ["next", ""];
    }
  });
})();

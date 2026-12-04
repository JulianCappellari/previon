"use strict";

/* El Golpe al Banco Central: planificación de un atraco en 4 salas y dilema final entre cubrir, acaparar o cortar el puente. */
(() => {
  const ROLES = ["Hacker", "Demoliciones", "Infiltrado", "Chofer", "Cerrajero", "Mente Maestra"];
  const TOOLS = ["Silencioso", "Explosivo", "Distracción", "Electrónico"];
  const ROOMS = ["Entrada", "Sala de Cámaras", "Pasillo Láser", "Bóveda"];
  const CONFLICTS = [[0, 1], [2, 3]];
  const clamp = v => Math.max(0, Math.min(100, v));

  const hasConflict = picks => CONFLICTS.some(([a, b]) => picks.includes(a) && picks.includes(b));

  function resolveRoom(s) {
    const picks = s.picks.slice();
    const present = picks.includes(s.needs[s.room]);
    const conflict = hasConflict(picks);
    const delta = (present ? -5 : 25) + (conflict ? s.penalties?.[s.room] ?? 20 : 0);
    s.alert = clamp(s.alert + delta);
    s.roomLog = { present, conflict, delta };
    if (s.room === 3) s.loot = present ? 8 * s.players.length : 4 * s.players.length;
    s.phase = "roomresult";
  }

  function end(s) {
    s.done = true;
  }

  function resolveVault(s) {
    const n = s.players.length;
    const share = Math.floor(s.loot / n);
    const choice = s.choice;
    const grabbers = choice.map((c, i) => (c === "grab" ? i : -1)).filter(i => i >= 0);
    const cutters = choice.map((c, i) => (c === "cut" ? i : -1)).filter(i => i >= 0);
    const coverers = choice.filter(c => c === "cover").length;
    const trapped = new Set();
    cutters.forEach((cutter, k) => { if (grabbers[k] != null) trapped.add(grabbers[k]); else trapped.add(cutter); });
    const [grabCost, coverGain, bonusLimit] = s.vaultRules || [25, 5, 70];
    const alert = clamp(s.alert + grabCost * grabbers.length - coverGain * coverers);
    s.finalAlert = alert;
    s.caught = alert >= 100;
    s.loadout = choice.map(c => (c === "grab" ? 2 * share : c === "cut" ? Math.floor(1.5 * share) : share));
    s.trapped = [...trapped];
    s.scores = s.players.map((_, i) => (s.caught || trapped.has(i) ? 0 : 10 * s.loadout[i] + (alert < bonusLimit ? 50 : 0)));
    end(s);
  }

  Kit.register({
    id: "golpe-banco", title: "El Golpe al Banco Central", category: "Historias", color: "#e7c7ff", glyph: "🏦",
    min: 4, max: 10, time: "25–30 min", device: "1 celu que se pasa",
    summary: "Una banda coordina el asalto a cuatro salas y, en la bóveda, cada uno decide si cubre a todos o traiciona.",
    rules: [
      "Cada especialista tiene 3 herramientas (Silencioso, Explosivo, Distracción, Electrónico) y ve en privado qué herramienta exige una sola sala. Hay que hablar para juntar la información. La Alerta Policial arranca en 20 %.",
      "En cada sala se debate 60 segundos y cada persona elige su herramienta en secreto. Si alguien usa la que la sala exige, la Alerta baja 5; si no, sube 25. Si hay herramientas incompatibles (Silencioso con Explosivo, o Distracción con Electrónico), sube 20 más. A 100 % cae toda la banda.",
      "En la bóveda cada persona elige en secreto: Cubrir (su parte justa), Acaparar (el doble) o Cortar el Puente (50 % extra y deja atrapado a alguien que acaparó). Cada partida anuncia cómo cambian el nivel de alerta y el bono de escape."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      s.roleOf = players.map((_, i) => ROLES[i % ROLES.length]);
      s.tools = players.map(() => { const out = Kit.int(r, 4); return [0, 1, 2, 3].filter(t => t !== out); });
      const available = [...new Set(s.tools.flat())];
      s.needs = Kit.scenario(s, "herramientas-por-sala", ROOMS.map(() => available));
      s.penalties = Kit.scenario(s, "alertas", ROOMS.map(() => [15, 20, 25, 30]));
      s.vaultRules = Kit.scenario(s, "dilema-de-boveda", [[18, 24, 30, 36], [3, 5, 7], [60, 65, 70, 75]]);
      const offset = Kit.int(r, 4);
      s.view = players.map((_, i) => (offset + i) % 4);
      s.alert = 20;
      s.room = 0;
      s.phase = "plan";
      s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: Math.min(s.room + 1, 4), total: 4, label: "Sala" };
      const [grabCost, coverGain, bonusLimit] = s.vaultRules || [25, 5, 70];
      const vault = ["vault-talk", "vault"].includes(s.phase) ? Kit.helper("Cubrir · alerta −" + coverGain + ". Acaparar · alerta +" + grabCost + ". Bono si la alerta termina bajo " + bonusLimit + " %.") : "";
      const alertLine = vault + Kit.helper("Alerta policial: " + s.alert + " %." +
        (s.phase === "plan" && s.penalties ? " Incompatibilidad en esta sala: +" + s.penalties[s.room] + " %." : ""));
      if (s.phase === "plan") {
        const seat = s.cursor;
        const room = s.view[seat];
        return {
          title: s.players[seat], tag: s.roleOf[seat] + " · reconocimiento", private: seat,
          body: `${Kit.callout(ROOMS[room], "Esta sala exige la herramienta: " + TOOLS[s.needs[room]])}${Kit.helper("Tus herramientas: " + s.tools[seat].map(t => TOOLS[t]).join(", ") + ". Solo ves esta sala: hablá con tu banda para saber las otras.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "talk") {
        return {
          title: ROOMS[s.room], tag: "Debate táctico", progress,
          body: `${alertLine}${Kit.callout("Plan", "Acuerden de palabra qué herramienta usa cada uno. Después cada persona elige en secreto.")}${Kit.timer(60, "Debatir")}<div>${Kit.btn("Elegir herramientas", "pick-start")}</div>`
        };
      }
      if (s.phase === "pick") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: ROOMS[s.room] + " · tu herramienta", progress, private: seat,
          body: Kit.form("pick", Kit.choices("t", "Herramienta", s.tools[seat].map(t => ({ value: t, label: TOOLS[t] }))), "Confirmar")
        };
      }
      if (s.phase === "roomresult") {
        const l = s.roomLog;
        return {
          title: l.present ? "Sala superada" : "La sala no cedió", tag: ROOMS[s.room], progress,
          body: `${Kit.helper((l.present ? "Alguien usó la herramienta correcta." : "Nadie usó la herramienta que exigía la sala.") + (l.conflict ? " Hubo herramientas incompatibles: sonó la alarma." : ""))}${Kit.helper("Cambio de Alerta: " + (l.delta > 0 ? "+" : "") + l.delta + ". Ahora está en " + s.alert + " %.")}
            <div>${Kit.btn(s.room === 3 ? "A repartir el botín" : "Siguiente sala", "next")}</div>`
        };
      }
      if (s.phase === "vault-talk") {
        return {
          title: "El botín: " + s.loot + " lingotes", tag: "Dilema de la bóveda", progress,
          body: `${alertLine}${Kit.callout("Negociación", "Prometan lo que quieran. Después cada uno elige en secreto: Cubrir, Acaparar o Cortar el Puente.")}${Kit.timer(60, "Negociar")}<div>${Kit.btn("Elegir en secreto", "vault-start")}</div>`
        };
      }
      const seat = s.cursor;
      return {
        title: s.players[seat], tag: "Tu decisión en la bóveda", progress, private: seat,
        body: vault + Kit.form("vault", Kit.choices("c", "¿Qué hacés?", [{ value: "cover", label: "Cubrir", hint: "Parte justa, baja la Alerta" }, { value: "grab", label: "Acaparar", hint: "El doble, sube la Alerta" }, { value: "cut", label: "Cortar el Puente", hint: "50 % extra. Si nadie acaparó, quedás atrapado." }], undefined, false), "Confirmar")
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "plan") {
        s.cursor++;
        if (s.cursor >= n) s.phase = "talk";
      } else if (name === "pick-start" && s.phase === "talk") { s.phase = "pick"; s.cursor = 0; s.picks = []; }
      else if (name === "pick" && s.phase === "pick") {
        const t = Number(value.t);
        if (!s.tools[s.cursor].includes(t)) return "Elegí una de tus herramientas.";
        s.picks.push(t);
        s.cursor++;
        if (s.cursor >= n) resolveRoom(s);
      } else if (name === "next" && s.phase === "roomresult") {
        if (s.alert >= 100) { s.caught = true; s.finalAlert = 100; s.loadout = s.players.map(() => 0); s.trapped = []; s.scores = s.players.map(() => 0); end(s); return ""; }
        if (s.room === 3) { s.phase = "vault-talk"; return ""; }
        s.room++;
        s.phase = "talk";
      } else if (name === "vault-start" && s.phase === "vault-talk") { s.phase = "vault"; s.cursor = 0; s.choice = []; }
      else if (name === "vault" && s.phase === "vault") {
        if (!["cover", "grab", "cut"].includes(value.c)) return "Elegí una opción.";
        s.choice[s.cursor] = value.c;
        s.cursor++;
        if (s.cursor >= n) resolveVault(s);
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      const label = { cover: "Cubrió", grab: "Acaparó", cut: "Cortó el puente" };
      const head = s.caught ? "La Alerta llegó a 100 %: la policía atrapó a toda la banda." : "Escaparon con la Alerta final en " + s.finalAlert + " %.";
      return `${Kit.helper(head)}<ul class="result-list">${s.players.map((name, i) => `<li><span><strong>${Kit.esc(name)}</strong><small>${s.choice ? label[s.choice[i]] + " · " + (s.trapped.includes(i) ? "quedó atrapado" : s.loadout[i] + " lingotes") : "—"}</small></span><span class="points">${s.scores[i]}</span></li>`).join("")}</ul>`;
    },

    auto(s, r) {
      if (s.phase === "plan") return ["ack", ""];
      if (s.phase === "talk") return ["pick-start", ""];
      if (s.phase === "pick") return ["pick", { t: String(Kit.pick(s.tools[s.cursor], r)) }];
      if (s.phase === "roomresult") return ["next", ""];
      if (s.phase === "vault-talk") return ["vault-start", ""];
      return ["vault", { c: Kit.pick(["cover", "cover", "grab", "cut"], r) }];
    }
  });
})();

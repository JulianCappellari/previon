"use strict";

/*
 * Desactivación a Ciegas: cooperativo. Una persona (el Técnico) mira la bomba; el resto tiene páginas
 * distintas del manual, con reglas que se cruzan. Con un solo celu, el aparato pasa de mano en mano
 * y solo se ve una pestaña a la vez, así que hay que hablar.
 */
(() => {
  const COLORS = ["rojo", "azul", "amarillo", "blanco", "negro"];
  const HEX = { rojo: "#ff8a7a", azul: "#8fb6ff", amarillo: "#ffe45c", blanco: "#ffffff", negro: "#9a9a9a", verde: "#8fe0a8" };
  const ORD = ["primer", "segundo", "tercer", "cuarto", "quinto"];
  const INDS = ["FRK", "CAR", "NSA", "BOB"];
  const SYM = ["★", "☾", "☀", "☂", "♞", "✿", "☎", "⚓"];
  const SYM_NAME = ["estrella", "luna", "sol", "paraguas", "caballo", "flor", "teléfono", "ancla"];
  const DIRS = ["Norte", "Este", "Sur", "Oeste"];
  const MODULES = ["Cables", "Símbolos", "Perilla", "Botón", "Código"];
  const LABELS = ["Abortar", "Detonar", "Presionar", "Mantener"];
  const STRIPS = ["azul", "amarillo", "verde", "blanco"];

  const parity = n => (n % 2 === 0 ? "par" : "impar");
  const chip = color => `<span class="wire" style="background:${HEX[color]}">${color}</span>`;

  /* ---------- Generación ---------- */
  function makeWires(r, bomb) {
    const count = 4 + Kit.int(r, 2);
    const wires = Array.from({ length: count }, () => Kit.pick(COLORS, r));
    const rules = [];
    const templates = [
      () => ({ kind: "multi", color: Kit.pick(COLORS, r), parity: Kit.pick(["par", "impar"], r) }),
      () => ({ kind: "none", color: Kit.pick(COLORS, r), ord: 1 + Kit.int(r, count) }),
      () => ({ kind: "single", color: Kit.pick(COLORS, r), k: 1 + Kit.int(r, 2) }),
      () => ({ kind: "ind", ind: Kit.pick(INDS, r), ord: 1 + Kit.int(r, count) })
    ];
    for (let i = 0; i < 4; i++) rules.push(templates[(i + Kit.int(r, 4)) % 4]());
    return { wires, rules };
  }

  function ruleText(rule) {
    switch (rule.kind) {
      case "multi": return `Si hay más de un cable ${rule.color} y el último dígito del número de serie es ${rule.parity}, cortá el último cable ${rule.color}.`;
      case "none": return `Si no hay ningún cable ${rule.color}, cortá el ${ORD[rule.ord - 1]} cable.`;
      case "single": return `Si hay exactamente un cable ${rule.color} y hay más de ${rule.k} ${rule.k === 1 ? "batería" : "baterías"}, cortá el primer cable.`;
      default: return `Si el indicador ${rule.ind} está encendido, cortá el ${ORD[rule.ord - 1]} cable.`;
    }
  }

  function solveWires(bomb) {
    const { wires, rules } = bomb.mods[0];
    for (const rule of rules) {
      const hits = wires.map((c, i) => (c === rule.color ? i : -1)).filter(i => i >= 0);
      if (rule.kind === "multi" && hits.length > 1 && parity(bomb.lastDigit) === rule.parity) return hits[hits.length - 1];
      if (rule.kind === "none" && hits.length === 0) return rule.ord - 1;
      if (rule.kind === "single" && hits.length === 1 && bomb.batteries > rule.k) return 0;
      if (rule.kind === "ind" && bomb.lit.includes(rule.ind)) return rule.ord - 1;
    }
    return wires.length - 1;
  }

  function makeSymbols(r) {
    for (let tries = 0; tries < 200; tries++) {
      const columns = Array.from({ length: 5 }, () => Kit.sample([0, 1, 2, 3, 4, 5, 6, 7], 6, r));
      const target = Kit.int(r, 5);
      const shown = Kit.sample(columns[target], 4, r);
      if (columns.filter(col => shown.every(x => col.includes(x))).length === 1) {
        return { columns, shown, solution: shown.slice().sort((a, b) => columns[target].indexOf(a) - columns[target].indexOf(b)) };
      }
    }
    const columns = [[0, 1, 2, 3, 4, 5], [2, 3, 4, 5, 6, 7], [0, 2, 4, 6, 1, 3], [7, 6, 5, 4, 3, 2], [1, 3, 5, 7, 0, 2]];
    return { columns, shown: [0, 1, 4, 5], solution: [0, 1, 4, 5] };
  }

  function makeDial(r) {
    const base = Kit.shuffle([0, 1, 2, 3], r).slice(0, 3);
    return { led: Kit.pick(["rojo", "verde", "azul"], r), table: { rojo: base[0], verde: base[1], azul: base[2] }, turn: 1 + Kit.int(r, 3) };
  }

  const solveDial = bomb => {
    const m = bomb.mods[2];
    return (m.table[m.led] + (bomb.lastDigit % 2 === 1 ? m.turn : 0)) % 4;
  };

  function makeButton(r) {
    const m = {
      label: Kit.pick(LABELS, r), color: Kit.pick(["rojo", "azul", "amarillo", "blanco"], r), strip: Kit.pick(STRIPS, r),
      c1: Kit.pick(["rojo", "azul", "amarillo", "blanco"], r), l1: Kit.pick(LABELS, r), k: 1 + Kit.int(r, 3), ind: Kit.pick(INDS, r),
      c2: Kit.pick(["rojo", "azul", "amarillo", "blanco"], r)
    };
    const digits = Kit.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3, r);
    m.hold = { azul: digits[0], amarillo: digits[1], otra: digits[2] };
    return m;
  }

  function solveButton(bomb) {
    const m = bomb.mods[3];
    let hold;
    if (m.color === m.c1 && m.label === m.l1) hold = true;
    else if (bomb.batteries > m.k && bomb.lit.includes(m.ind)) hold = false;
    else if (m.color === m.c2) hold = true;
    else hold = false;
    return hold ? { mode: "mantener", digit: m.hold[m.strip === "azul" ? "azul" : m.strip === "amarillo" ? "amarillo" : "otra"] } : { mode: "tocar" };
  }

  function makeCode(r) {
    return { digits: Array.from({ length: 4 }, () => Kit.int(r, 10)), a: 1 + Kit.int(r, 5), b: 1 + Kit.int(r, 5) };
  }

  function solveCode(bomb) {
    const m = bomb.mods[4];
    let out = m.digits.map(d => ((((d % 2 === 0 ? d + m.a : d - m.b) % 10) + 10) % 10));
    if (bomb.batteries % 2 === 0) out = out.reverse();
    return out.join("");
  }

  function makeBomb(s, r, engineers) {
    const letters = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
    const digits = Array.from({ length: 10 }, (_, i) => String(i));
    const serial = Kit.scenario(s, "serie-del-tablero", [letters, letters, digits, digits, digits, letters]).join("");
    const bomb = {
      serial: serial.slice(0, 3) + "-" + serial.slice(3),
      batteries: 1 + Kit.int(r, 4), lit: INDS.filter(() => r() < 0.5), solved: [false, false, false, false, false]
    };
    bomb.lastDigit = Number(bomb.serial.replace(/\D/g, "").slice(-1));
    bomb.mods = [makeWires(r, bomb), makeSymbols(r), makeDial(r), makeButton(r), makeCode(r)];
    const nums = Kit.sample(Array.from({ length: 18 }, (_, i) => i + 2), 8, r);
    const ids = { W1: nums[0], W2: nums[1], S: nums[2], F1: nums[3], F2: nums[4], B1: nums[5], B2: nums[6], C: nums[7] };
    const w = bomb.mods[0], d = bomb.mods[2], b = bomb.mods[3], c = bomb.mods[4], sy = bomb.mods[1];
    const pages = [
      { key: "W1", title: "Cables (1.ª parte)", lines: w.rules.slice(0, 2).map(ruleText).concat([`Si ninguna de estas reglas aplica, seguí en la Página ${ids.W2}.`]) },
      { key: "W2", title: "Cables (2.ª parte)", lines: w.rules.slice(2).map(ruleText).concat(["En cualquier otro caso, cortá el último cable."]) },
      { key: "S", title: "Símbolos", lines: ["Buscá la columna que contenga los 4 símbolos de la bomba. Apretalos en el orden de esa columna (de arriba hacia abajo)."]
        .concat(sy.columns.map((col, i) => "Columna " + (i + 1) + ": " + col.map(x => SYM[x] + " " + SYM_NAME[x]).join(" · "))) },
      { key: "F1", title: "Perilla (1.ª parte)", lines: ["Según el color del LED, apuntá la perilla a:", ...["rojo", "verde", "azul"].map(color => "LED " + color + " → " + DIRS[d.table[color]]), `Después aplicá el ajuste de la Página ${ids.F2}.`] },
      { key: "F2", title: "Perilla (ajuste)", lines: [`Si el último dígito del número de serie es impar, girá la perilla ${d.turn} ${d.turn === 1 ? "posición" : "posiciones"} en sentido horario (Norte → Este → Sur → Oeste → Norte).`, "Si es par, no gires nada."] },
      { key: "B1", title: "Botón (1.ª parte)", lines: [
        `Si el botón es ${b.c1} y dice «${b.l1}», hay que MANTENERLO.`,
        `Si hay más de ${b.k} ${b.k === 1 ? "batería" : "baterías"} y el indicador ${b.ind} está encendido, hay que TOCARLO rápido.`,
        `Si el botón es ${b.c2}, hay que MANTENERLO.`, "En cualquier otro caso, tocalo rápido.", `Si hay que mantenerlo, seguí en la Página ${ids.B2}.`] },
      { key: "B2", title: "Botón (mantener)", lines: ["Mantené el botón y soltalo con este dígito, según el color de la banda de luz:", `Banda azul → ${b.hold.azul}`, `Banda amarilla → ${b.hold.amarillo}`, `Cualquier otra banda → ${b.hold.otra}`] },
      { key: "C", title: "Código", lines: [`A cada dígito PAR sumale ${c.a}. A cada dígito IMPAR restale ${c.b}.`, "Si el resultado es negativo o pasa de 9, quedate solo con la última cifra (por ejemplo 12 → 2; −3 → 7).",
        "Si la cantidad de baterías es PAR, escribí el resultado de atrás para adelante."] }
    ];
    pages.forEach(page => { page.id = ids[page.key]; });
    const load = Object.fromEntries(engineers.map(e => [e, 0]));
    const owners = {};
    const partner = { W2: "W1", F2: "F1", B2: "B1" };
    ["W1", "F1", "B1", "S", "W2", "F2", "B2", "C"].forEach(key => {
      const min = Math.min(...engineers.map(e => load[e]));
      let options = engineers.filter(e => load[e] === min);
      if (partner[key]) options = options.filter(e => e !== owners[partner[key]]).length ? options.filter(e => e !== owners[partner[key]]) : engineers.filter(e => e !== owners[partner[key]]);
      owners[key] = Kit.pick(options.length ? options : engineers, r);
      load[owners[key]]++;
    });
    pages.forEach(page => { page.owner = owners[page.key]; });
    bomb.pages = pages.sort((x, y) => x.id - y.id);
    return bomb;
  }

  function correctAction(bomb, index) {
    switch (index) {
      case 0: return ["cut", { wire: String(solveWires(bomb)) }];
      case 1: return ["symbols", Object.fromEntries(bomb.mods[1].solution.map((x, i) => ["s" + i, String(x)]))];
      case 2: return ["dial", { pos: String(solveDial(bomb)) }];
      case 3: { const a = solveButton(bomb); return ["button", { mode: a.mode, digit: String(a.digit || "") }]; }
      default: return ["code", { code: solveCode(bomb) }];
    }
  }

  function lose(s, why) {
    s.done = true;
    s.won = false;
    s.why = why;
    s.scores = s.players.map(() => 0);
  }

  function mistake(s, message) {
    s.errors++;
    const allowance = s.allowance ?? 3;
    s.flash = message + " Errores: " + s.errors + " de " + allowance + ".";
    if (s.errors >= allowance) lose(s, "Se agotó el margen de errores.");
  }

  function checkWin(s) {
    if (!s.bomb.solved.every(Boolean)) return;
    const left = Math.max(0, Math.floor((s.until - Date.now()) / 1000));
    const points = Math.max(0, 500 + 2 * left - 50 * s.errors);
    s.done = true;
    s.won = true;
    s.why = "Desactivaron los 5 módulos con " + left + " segundos de sobra.";
    s.scores = s.players.map(() => points);
  }

  /* ---------- Vistas ---------- */
  function bombTab(s) {
    const b = s.bomb;
    const lit = b.lit.length ? b.lit.join(", ") : "ninguno";
    const sym = b.mods[1];
    const mods = [
      () => `<p class="helper">Cables, de arriba hacia abajo:</p><div class="tokens">${b.mods[0].wires.map((c, i) => `<span class="wire" style="background:${HEX[c]}">${i + 1} · ${c}</span>`).join("")}</div>` +
        Kit.form("cut", Kit.choices("wire", "Cortar el cable…", b.mods[0].wires.map((c, i) => ({ value: i, label: (i + 1) + " · " + c }))), "Cortar"),
      () => `<p class="helper">Símbolos que muestra el módulo: ${sym.shown.map(x => `<strong>${SYM[x]}</strong>`).join("  ")}</p>` +
        Kit.form("symbols", sym.shown.map((_, i) => Kit.choices("s" + i, "Apretar en " + (i + 1) + ".º lugar", sym.shown.map(x => ({ value: x, label: SYM[x] + " " + SYM_NAME[x] })))).join(""), "Confirmar orden"),
      () => `<p class="helper">LED de la perilla: ${chip(b.mods[2].led === "verde" ? "verde" : b.mods[2].led)}</p>` +
        Kit.form("dial", Kit.choices("pos", "Apuntar la perilla al…", DIRS.map((d, i) => ({ value: i, label: d }))), "Fijar perilla"),
      () => `<p class="helper">Botón ${chip(b.mods[3].color)} que dice <strong>«${b.mods[3].label}»</strong>, con banda de luz ${chip(b.mods[3].strip)}</p>` +
        Kit.form("button", `${Kit.choices("mode", "Acción", [{ value: "tocar", label: "Tocar rápido" }, { value: "mantener", label: "Mantener y soltar con un dígito" }])}${Kit.field("digit", "Dígito para soltar (si mantenés)", 'type="number" min="0" max="9"')}`, "Accionar"),
      () => `<p class="helper">Visor de código: <span class="big-word">${b.mods[4].digits.join(" ")}</span></p>` +
        Kit.form("code", Kit.field("code", "Código resultante (4 dígitos)", 'inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required'), "Ingresar código")
    ];
    return `<ul class="panel-lines"><li>Número de serie: <strong>${Kit.esc(b.serial)}</strong></li><li>Baterías: <strong>${b.batteries}</strong></li><li>Indicadores encendidos: <strong>${lit}</strong></li></ul>
      ${MODULES.map((name, i) => `<details ${b.solved[i] ? "" : "open"}><summary>${i + 1}. ${name} ${b.solved[i] ? "✅ desactivado" : ""}</summary>${b.solved[i] ? "" : mods[i]()}</details>`).join("")}`;
  }

  function manualTab(s, seat) {
    const mine = s.bomb.pages.filter(p => p.owner === seat);
    return mine.map(p => `<div class="callout"><p class="callout-label">Página ${p.id} · ${Kit.esc(p.title)}</p><ul class="panel-lines">${p.lines.map(l => `<li>${Kit.esc(l)}</li>`).join("")}</ul></div>`).join("") || Kit.helper("No tenés páginas en esta partida.");
  }

  Kit.register({
    id: "desactivacion-ciegas", title: "Desactivación a Ciegas", category: "Cooperación", color: "#bde9d7", glyph: "💣", coop: true,
    min: 3, max: 8, time: "5–8 min", device: "1 celu que se pasa",
    summary: "Una persona ve la bomba y el resto tiene páginas del manual. Hablen rápido o vuelan todos.",
    rules: [
      "Elijan la duración de la misión. Una persona hace de Técnico y ve el tablero. El resto se reparte el manual y cada integrante consulta sus propias páginas.",
      "Pásense el celu para cambiar de pantalla. El Técnico describe lo que ve y quienes tienen el manual cruzan la información en voz alta para decidir qué ingresar.",
      "Resuelvan los cinco módulos antes de que venza el reloj. La app anuncia cuántos errores tolera la misión. Eviten gastar intentos si todavía les falta entender una instrucción.",
      "El resultado es compartido. Si desactivan todo, puntúan el éxito y los segundos sobrantes, con un descuento por errores. Si se acaba el tiempo o agotan el límite, pierde todo el equipo."
    ],
    options: [{ name: "time", legend: "Dificultad", default: 300, choices: [{ value: 300, label: "5 minutos" }, { value: 180, label: "Experto · 3 minutos" }] }],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.tech = Kit.int(r, players.length);
      s.errors = 0;
      const [allowance, adjustment] = Kit.scenario(s, "protocolo-de-partida", [[2, 3], [0, 15, 30, 45]]);
      s.allowance = allowance;
      s.total = (opts.time === 180 ? 180 : 300) - adjustment;
      s.bomb = makeBomb(s, r, Kit.others(players.length, s.tech));
      s.phase = "brief";
      s.tab = "bomba";
      s.until = 0;
      s.flash = "";
      s.won = false;
      return s;
    },

    view(s) {
      const n = s.players.length;
      if (s.phase === "brief") {
        const engineers = Kit.others(n, s.tech);
        return {
          title: "Técnico: " + s.players[s.tech], tag: "Briefing",
          body: `${Kit.callout("Protocolo", s.total + " segundos. La partida termina al llegar a " + (s.allowance ?? 3) + " errores. Dicten los datos globales y consulten las páginas del tablero.")}
            <ul class="panel-lines">${engineers.map(e => `<li>${Kit.esc(s.players[e])}: ${s.bomb.pages.filter(p => p.owner === e).length} páginas del manual (${s.bomb.pages.filter(p => p.owner === e).map(p => p.id).join(", ")})</li>`).join("")}</ul>
            ${Kit.helper("El reloj arranca al tocar el botón. Solo el Técnico debe mirar la pestaña Bomba; cada ingeniera, solo la suya.")}<div>${Kit.btn("¡Arrancar la cuenta!", "start")}</div>`
        };
      }
      const left = s.until - Date.now();
      const tabs = [Kit.btn("Bomba · " + s.players[s.tech], "tab", "bomba", s.tab === "bomba" ? "dark" : "outline")]
        .concat(Kit.others(n, s.tech).map(e => Kit.btn("Manual · " + s.players[e], "tab", e, s.tab === String(e) ? "dark" : "outline")));
      const content = s.tab === "bomba" ? bombTab(s) : manualTab(s, Number(s.tab));
      return {
        title: s.tab === "bomba" ? "Panel de la bomba" : "Manual de " + s.players[Number(s.tab)], tag: "Módulos desactivados " + s.bomb.solved.filter(Boolean).length + " de 5 · errores " + s.errors + " de " + (s.allowance ?? 3), wide: true,
        body: `<p class="big-number"><span data-until="${s.until}" data-expire="boom">${Math.floor(Math.max(0, left) / 60000)}:${String(Math.ceil(Math.max(0, left) / 1000) % 60).padStart(2, "0")}</span></p>
          ${s.flash ? Kit.alert(s.flash) : ""}<div class="dialog-actions">${tabs.join("")}</div>${content}`
      };
    },

    act(s, name, value) {
      const b = s.bomb;
      if (s.phase === "brief") {
        if (name !== "start") return "Ese paso no está disponible.";
        s.phase = "play";
        s.until = Date.now() + s.total * 1000;
        return "";
      }
      s.stay = true;
      if (name === "tab") {
        const tab = String(value);
        if (tab !== "bomba" && !(Number.isInteger(Number(tab)) && Number(tab) >= 0 && Number(tab) < s.players.length && Number(tab) !== s.tech)) return "Pestaña inválida.";
        s.tab = tab;
        return "";
      }
      if (name === "boom") {
        if (Date.now() < s.until - 800) return "Todavía queda tiempo.";
        delete s.stay;
        lose(s, "Se acabó el tiempo: la bomba explotó.");
        return "";
      }
      s.flash = "";
      const index = { cut: 0, symbols: 1, dial: 2, button: 3, code: 4 }[name];
      if (index === undefined) return "Acción desconocida.";
      if (b.solved[index]) return "Ese módulo ya está desactivado.";
      let ok;
      if (name === "cut") {
        const wire = Number(value.wire);
        if (!(wire >= 0 && wire < b.mods[0].wires.length)) return "Elegí un cable.";
        ok = wire === solveWires(b);
      } else if (name === "symbols") {
        const seq = b.mods[1].shown.map((_, i) => Number(value["s" + i]));
        if (seq.some(x => !b.mods[1].shown.includes(x)) || new Set(seq).size !== 4) return "Usá cada símbolo una sola vez.";
        ok = seq.every((x, i) => x === b.mods[1].solution[i]);
      } else if (name === "dial") {
        const pos = Number(value.pos);
        if (!(pos >= 0 && pos < 4)) return "Elegí una dirección.";
        ok = pos === solveDial(b);
      } else if (name === "button") {
        const want = solveButton(b);
        if (!["tocar", "mantener"].includes(value.mode)) return "Elegí una acción.";
        if (value.mode === "mantener" && !/^\d$/.test(String(value.digit ?? "").trim())) return "Indicá el dígito para soltar (0 a 9).";
        ok = value.mode === want.mode && (want.mode === "tocar" || Number(value.digit) === want.digit);
      } else {
        const code = String(value.code ?? "").trim();
        if (!/^\d{4}$/.test(code)) return "El código tiene 4 dígitos.";
        ok = code === solveCode(b);
      }
      if (ok) {
        b.solved[index] = true;
        s.flash = "¡" + MODULES[index] + " desactivado!";
        checkWin(s);
        if (s.done) delete s.stay;
      } else mistake(s, "Eso no era. ¡Se activó una alarma!");
      if (s.done) delete s.stay;
      return "";
    },

    final(s) {
      return `${Kit.callout(s.won ? "Misión cumplida" : "Misión fallida", s.why)}<p class="helper">Puntaje del equipo: ${s.won ? s.scores[0] + " pts" : "0 pts"}. Errores cometidos: ${s.errors}.</p>`;
    },

    auto(s, r) {
      if (s.phase === "brief") return ["start", ""];
      const index = s.bomb.solved.findIndex(x => !x);
      if (r() < 0.12 && s.errors < 2 && !s.bomb.solved[0]) return ["cut", { wire: String((solveWires(s.bomb) + 1) % s.bomb.mods[0].wires.length) }];
      if (r() < 0.1) return ["tab", "bomba"];
      return correctAction(s.bomb, index);
    }
  });
})();

"use strict";

/* Nuestra Historia: línea de tiempo con historia mundial y los recuerdos del grupo. */
(() => {
  // [descripción, año, mes]. Fechas ampliamente documentadas; verificar con fuente.
  const HIST = [
    ["Revolución de Mayo en Buenos Aires", 1810, 5], ["Declaración de la Independencia argentina", 1816, 7], ["Hundimiento del Titanic", 1912, 4],
    ["Comienzo de la Primera Guerra Mundial", 1914, 7], ["Fin de la Segunda Guerra Mundial en Europa", 1945, 5], ["Llegada del ser humano a la Luna", 1969, 7],
    ["Final del Mundial de 1978", 1978, 6], ["Vuelta de la democracia en Argentina", 1983, 12], ["Final del Mundial de 1986", 1986, 6],
    ["Caída del Muro de Berlín", 1989, 11], ["Fundación de Google", 1998, 9], ["Atentados del 11 de septiembre", 2001, 9],
    ["Lanzamiento del primer iPhone", 2007, 6], ["La OMS declara la pandemia de COVID-19", 2020, 3], ["Final del Mundial de Qatar", 2022, 12], ["Muerte de Diego Maradona", 2020, 11]
  ];
  const GOAL = 5, MAX_TURNS = 80;
  const key = c => c.y * 12 + c.m;
  const anchors = [1914, 1945, 1969, 1978, 1989, 1998, 2007, 2020];
  const goal = s => s.goal ?? GOAL;

  function drawCard(s, seat) {
    const r = Kit.rng(s);
    const mem = s.memories.filter(m => m.by !== seat && !s.used.includes(m.id));
    const memTurn = mem.length && r() < 0.4;
    if (memTurn) { const m = Kit.pick(mem, r); s.used.push(m.id); return { t: m.t, y: m.y, m: m.m, by: m.by, mem: true }; }
    const available = HIST.filter(([title]) => !s.lines[seat].some(card => card.t === title));
    const oldEvents = s.anchor ? available.filter(([, year]) => Math.abs(year - s.anchor) <= 30) : [];
    // Cambia la cercanía de fechas, con acceso al banco completo cuando el tema no alcanza.
    const h = Kit.take(s, "historia", oldEvents.length >= 4 && s.turn % 3 !== 2 ? oldEvents : available);
    return { t: h[0], y: h[1], m: h[2], by: -1, mem: false };
  }

  function startTurn(s) {
    s.active = s.turn % s.players.length;
    s.card = drawCard(s, s.active);
    s.phase = "place"; s.doubt = null;
    s.wager = Kit.take(s, "tipos-de-desafio", ["intervalo", "mismo-año", "misma-decada"]);
  }

  const pos = (line, card) => { // índice válido más pequeño donde cabe la carta (permite empates)
    const k = key(card);
    let ok = [];
    for (let i = 0; i <= line.length; i++) if ((i === 0 || key(line[i - 1]) <= k) && (i === line.length || k <= key(line[i]))) ok.push(i);
    return ok;
  };
  const lineHtml = line => line.length ? "<ol>" + line.map(c => `<li>${Kit.esc(c.t)} (${c.m}/${c.y})</li>`).join("") + "</ol>" : "";

  Kit.register({
    id: "nuestra-historia", title: "Nuestra Historia", category: "Experimental", color: "#f0e3d0", glyph: "⏳",
    min: 3, max: 8, time: "20 min", device: "1 celu que se pasa",
    summary: "Línea de tiempo con historia mundial y los recuerdos de tu grupo: ¿lo de Nico fue antes o después de la pandemia?",
    rules: [
      "Antes de empezar, cada persona carga dos recuerdos del grupo con mes y año aproximados. Se mezclan con eventos históricos en una línea de tiempo.",
      "En tu turno ves un hecho sin fecha. Elegí en qué intervalo iría entre las cartas que ya tenés. Otra persona puede disputar tu ubicación antes de que se revele.",
      "Si ubicás bien la carta, queda en tu línea. Si fallás y quien disputó acertó, se la lleva. Si fallan ambos, se descarta. Cualquier orden vale para cartas del mismo mes.",
      "Cuando la ronda ofrezca pronosticar año o década, ese acierto sirve para desempatar. Gana quien junte seis cartas primero, o quien tenga más al llegar al límite de turnos."
    ],
    fmt: v => Math.floor(v) + " cartas" + (v % 1 ? " · " + Math.round((v % 1) * 100) + " aciertos de fecha" : ""),

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.memories = []; s.used = [];
      s.anchor = Kit.take(s, "periodo", anchors);
      s.goal = 6;
      s.lines = players.map(() => []);
      s.turn = 0; s.cursor = 0; s.phase = "mem";
      return s;
    },

    view(s) {
      const n = s.players.length;
      if (s.phase === "mem") {
        return { title: s.players[s.cursor], tag: "Tus recuerdos del grupo", body: Kit.form("mem", Kit.helper("Cargá dos recuerdos compartidos y la fecha aproximada. Livianos y que no incomoden a nadie.") + [0, 1].map(i => Kit.field("t" + i, "Recuerdo " + (i + 1)) + Kit.field("y" + i, "Año", `type="number" min="1950" max="2100" inputmode="numeric" required`) + Kit.field("m" + i, "Mes (1 a 12)", `type="number" min="1" max="12" inputmode="numeric" required`)).join(""), "Guardar") };
      }
      const progress = { cur: Math.min(s.turn + 1, MAX_TURNS), total: MAX_TURNS, label: "Turno" };
      const counts = Kit.helper("Cartas: " + s.players.map((p, i) => p + " " + s.lines[i].length).join(" · ") + " (se gana con " + goal(s) + ")");
      const a = s.active, line = s.lines[a];
      const forecast = s.wager === "mismo-año" ? "Pronóstico extra · año exacto" : "Pronóstico extra · año inicial de la década";
      const forecastField = s.wager && s.wager !== "intervalo" ? Kit.field("date", forecast, 'type="number" min="1" max="2100" placeholder="Opcional"') : "";
      const posOpts = Array.from({ length: line.length + 1 }, (_, i) => [i, i === 0 ? "Antes de todas" : i === line.length ? "Después de todas" : "Entre «" + line[i - 1].t + "» y «" + line[i].t + "»"]);
      const selHtml = (name, label) => `<label class="field">${Kit.esc(label)}<select name="${name}">${posOpts.map(([v, t]) => `<option value="${v}">${Kit.esc(t)}</option>`).join("")}</select></label>`;
      if (s.phase === "place") {
        return { title: s.players[a], tag: "Ubicá la carta", progress, body: `${counts}${Kit.callout("Carta", s.card.t + (s.card.mem ? " (recuerdo del grupo)" : ""))}<h2>Tu línea</h2>${lineHtml(line)}${Kit.form("place", selHtml("p", "¿Dónde va?") + forecastField, "Ubicar")}` };
      }
      if (s.phase === "doubt") {
        return { title: "¿Alguien duda?", tag: "Carta: " + s.card.t, progress, body: `${counts}<h2>Línea de ${Kit.esc(s.players[a])}</h2>${lineHtml(line)}${Kit.helper(s.players[a] + " la puso " + posOpts[s.placed][1].toLowerCase() + ".")}${Kit.form("doubt", `<label class="field">Quién duda<select name="who"><option value="-1">Nadie</option>${s.players.map((p, i) => i !== a && i !== s.card.by ? `<option value="${i}">${Kit.esc(p)}</option>` : "").join("")}</select></label>` + selHtml("p", "Según quien duda, va…"), "Revelar")}` };
      }
      return { title: s.msg, tag: s.card.t + " · " + s.card.m + "/" + s.card.y, progress, body: `${counts}<div>${Kit.btn("Siguiente turno", "next")}</div>` };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "mem" && name === "mem") {
        const items = [0, 1].map(i => ({ t: (v["t" + i] || "").trim(), y: Number(v["y" + i]), m: Number(v["m" + i]) }));
        if (items.some(x => !x.t || !Number.isInteger(x.y) || x.y < 1950 || x.y > 2100 || !Number.isInteger(x.m) || x.m < 1 || x.m > 12)) return "Completá recuerdo, año y mes (1 a 12) en los dos.";
        items.forEach((x, k) => s.memories.push({ id: s.cursor * 2 + k, by: s.cursor, ...x }));
        s.cursor++;
        if (s.cursor >= n) {
          const near = s.anchor ? HIST.slice().sort((a, b) => Math.abs(a[1] - s.anchor) - Math.abs(b[1] - s.anchor)).slice(0, n + 2) : HIST;
          s.lines = Kit.draw(s, "historia", near, n).map(([t, y, m]) => [{ t, y, m }]);
          s.players.forEach((_, i) => { s.scores[i] = 1; });
          startTurn(s);
        }
        return "";
      }
      if (s.phase === "place" && name === "place") {
        const p = Number(v.p);
        if (!Number.isInteger(p) || !(p >= 0 && p <= s.lines[s.active].length)) return "Elegí una posición.";
        const guess = v.date === "" || v.date == null || !s.wager || s.wager === "intervalo" ? null : Number(v.date);
        if (guess !== null && (!Number.isInteger(guess) || guess < 1 || guess > 2100 || (s.wager === "misma-decada" && guess % 10))) return "Ingresá un " + (s.wager === "misma-decada" ? "año de inicio de década o dejalo vacío." : "año válido o dejalo vacío.");
        s.dateGuess = guess;
        s.placed = p; s.phase = "doubt";
        return "";
      }
      if (s.phase === "doubt" && name === "doubt") {
        const a = s.active, who = Number(v.who), line = s.lines[a], ok = pos(line, s.card);
        const mine = ok.includes(s.placed);
        let msg;
        if (who >= 0 && (who === a || who >= n || who === s.card.by)) return "Esa persona no puede dudar.";
        const dp = Number(v.p);
        if (mine) {
          line.splice(s.placed, 0, { t: s.card.t, y: s.card.y, m: s.card.m });
          msg = "¡Bien ubicada! La carta queda en la línea de " + s.players[a] + ".";
          const expected = s.wager === "misma-decada" ? Math.floor(s.card.y / 10) * 10 : s.card.y;
          if (s.dateGuess === expected) {
            (s.precise ||= s.players.map(() => 0))[a]++;
            msg += " Pronóstico de fecha acertado.";
          }
        }
        else if (who >= 0 && ok.includes(dp)) {
          const l2 = s.lines[who], p2 = pos(l2, s.card)[0];
          l2.splice(p2, 0, { t: s.card.t, y: s.card.y, m: s.card.m });
          msg = who >= 0 ? s.players[who] + " dudó bien y se queda con la carta (en la posición correcta de su línea)." : "";
        } else msg = "Mal ubicada: la carta se descarta.";
        s.players.forEach((_, i) => { s.scores[i] = s.lines[i].length + (s.precise?.[i] ?? 0) * 0.01; });
        s.msg = msg; s.phase = "result";
        return "";
      }
      if (s.phase === "result" && name === "next") {
        const best = Math.max(...s.lines.map(l => l.length));
        s.turn++;
        if (best >= goal(s) || s.turn >= MAX_TURNS) { s.done = true; return ""; }
        startTurn(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Fechas históricas aproximadas a mes y año: conviene confirmarlas. Los recuerdos son los que cargó el grupo."); },

    auto(s, r) {
      if (s.phase === "mem") return ["mem", { t0: "Viaje " + Kit.int(r, 99), y0: String(2000 + Kit.int(r, 25)), m0: String(1 + Kit.int(r, 12)), t1: "Cumple " + Kit.int(r, 99), y1: String(2000 + Kit.int(r, 25)), m1: String(1 + Kit.int(r, 12)) }];
      if (s.phase === "place") return ["place", { p: String(Kit.int(r, s.lines[s.active].length + 1)) }];
      if (s.phase === "doubt") { const o = s.players.map((_, i) => i).filter(i => i !== s.active && i !== s.card.by); return ["doubt", { who: String(r() < 0.5 || !o.length ? -1 : Kit.pick(o, r)), p: String(Kit.int(r, s.lines[s.active].length + 1)) }]; }
      return ["next", ""];
    }
  });
})();

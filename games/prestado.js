"use strict";

/* Prestado: contás tu anécdota, la de otra persona como si fuera tuya o una inventada, y el grupo adivina cuál es. */
(() => {
  const SEEDS = ["Algo que te pasó en un aeropuerto", "Una vez que te perdiste", "Un papelón en un casamiento", "Una vez que conociste a alguien famoso", "Un viaje que salió mal", "Un malentendido con un vecino", "Un día de lluvia que nunca olvidás"];
  const storyCues = [
    "Un objeto cambió de dueño por una confusión", "Una persona que no estaba invitada terminó organizando todo",
    "El plan cambió tres veces antes de que alguien avisara", "Dos personas escucharon la misma frase y entendieron algo distinto",
    "Todas las personas sabían algo menos quien tenía que decidir", "Un favor fácil salió mucho más caro de lo esperado",
    "Un mensaje llegó después de que ya habían resuelto el problema", "Una anécdota que se volvió graciosa recién al otro día"
  ];
  const checks = [
    "Pregunten qué pasó inmediatamente antes y qué hizo el narrador justo después.",
    "Pidan dos detalles que podría confirmar otra persona.",
    "Pidan que cuente el mismo momento desde donde estaba otra persona.",
    "Pregunten qué cosa cambió el plan y qué habría pasado sin ese cambio.",
    "Pregunten qué parte del relato tartamudearía alguien que estuvo ahí y por qué."
  ];
  const NA = 2;
  const KIND = ["Propia", "Prestada", "Inventada"];

  function startTurn(s) {
    const r = Kit.rng(s), n = s.players.length, t = s.turn % n;
    const mine = s.anec.map((a, i) => a.map((txt, k) => ({ i, k, txt }))).flat();
    const own = mine.filter(x => x.i === t && !s.burned[x.i + "-" + x.k]);
    const others = mine.filter(x => x.i !== t && !s.burned[x.i + "-" + x.k]);
    const roll = r();
    let kind = roll < 0.4 ? 0 : roll < 0.7 ? 1 : 2;
    if (kind === 0 && !own.length) kind = 2;
    if (kind === 1 && !others.length) kind = own.length ? 0 : 2;
    s.kind = kind; s.owner = -1; s.story = "";
    if (kind === 0) { const a = Kit.pick(own, r); s.owner = t; s.story = a.txt; s.burned[a.i + "-" + a.k] = true; }
    if (kind === 1) { const a = Kit.pick(others, r); s.owner = a.i; s.story = a.txt; s.burned[a.i + "-" + a.k] = true; }
    if (kind === 2) s.story = Kit.scenario(s, "historia-inventada", [[...SEEDS, ...storyCues], [
      "Incluí un detalle que se entendió recién al final.", "Agregá a alguien que se acuerda de otra versión.",
      "Ubicá dos cosas en el tiempo y explicá cuál pasó primero.", "Mencioná quién dejó confirmado el detalle más raro."
    ]]).join(". ");
    s.check = Kit.take(s, "detalle-a-discutir", checks);
    s.votes = {};
    s.voters = s.players.map((_, i) => i).filter(i => i !== t && i !== (kind === 1 ? s.owner : -1));
    s.cursor = 0; s.phase = "tell";
  }

  function tally(s) {
    const t = s.turn % s.players.length;
    let anyPrest = false;
    s.voters.forEach(i => {
      const v = s.votes[i];
      if (v.kind === 1) anyPrest = true;
      if (v.kind !== s.kind) { s.scores[t] += 1; return; }
      s.scores[i] += 1;
      if (s.kind === 1 && v.owner === s.owner) s.scores[i] += 2;
    });
    if (s.kind === 1 && !anyPrest) s.scores[s.owner] += 2;
    s.phase = "reveal";
  }

  Kit.register({
    id: "prestado", parallel: s => s.phase === "write", title: "Prestado", category: "Psicología", color: "#fff0c9", glyph: "🎭",
    min: 4, max: 10, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Contás una anécdota tuya, la de otra persona como si fuera tuya, o una inventada. El grupo interroga y adivina cuál es.",
    rules: [
      "Antes de jugar, escribí dos anécdotas reales y breves. Elegí algo que estés cómodo compartiendo con esta mesa.",
      "Cuando te toque contar, la app te indica en privado si usás una tuya, una prestada o una inventada. Si es prestada, narrala en primera persona. El grupo puede hacer preguntas durante un minuto.",
      "En la votación, elegí Propia, Prestada o Inventada. Si marcás Prestada, indicá de quién creés que es. La persona que aportó esa anécdota queda fuera de esa votación.",
      "Quien cuenta suma por cada error de la mesa. Quienes votan pueden sumar por acertar la categoría y la autoría. El resultado también premia al dueño si su anécdota prestada pasó desapercibida."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.anec = []; s.burned = {}; s.turn = 0; s.phase = "write"; s.cursor = 0;
      s.spark = Kit.take(s, "arranque-de-mesa", storyCues);
      return s;
    },

    view(s) {
      const n = s.players.length, t = s.turn % n;
      if (s.phase === "write") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tus anécdotas", private: seat,
          body: Kit.form("write", Kit.helper("Escribí " + NA + " anécdotas reales y raras, livianas, que no te incomode que otras personas cuenten.") +
            (s.spark ? Kit.callout("Si te trabás, pensá en esto", s.spark) : "") + Array.from({ length: NA }, (_, i) => Kit.area("a" + i, "Anécdota " + (i + 1), "required")).join(""), "Guardar")
        };
      }
      const progress = { cur: Math.min(s.turn + 1, n), total: n, label: "Turno" };
      if (s.phase === "tell") {
        return {
          title: s.players[t], tag: "Tu historia", progress, private: t,
          body: s.kind === 2
            ? `${Kit.callout("Inventá una historia", s.story)}${Kit.helper("Contala como si te hubiera pasado.")}<div>${Kit.btn("Listo, voy a contarla", "told")}</div>`
            : `${Kit.callout(s.kind === 0 ? "Contá esta anécdota (es tuya)" : "Contala en primera persona como si fuera tuya (es de otra persona)", s.story)}<div>${Kit.btn("Listo, voy a contarla", "told")}</div>`
        };
      }
      if (s.phase === "ask") {
        return { title: "Interrogatorio", tag: s.players[t] + " cuenta y el grupo pregunta", progress, body: `${Kit.callout("A preguntar", s.check || "60 segundos para repreguntar detalles. Después votan en secreto.")}${Kit.timer(60, "Interrogar")}<div>${Kit.btn("A votar", "ask")}</div>` };
      }
      if (s.phase === "vote") {
        const seat = s.voters[s.cursor];
        const owners = s.players.map((p, i) => ({ i, p })).filter(o => o.i !== t);
        return {
          title: s.players[seat], tag: "Tu voto sobre " + s.players[t], progress, private: seat,
          body: Kit.form("vote", Kit.choices("k", "¿Qué fue?", KIND.map((x, i) => ({ value: i, label: x })), undefined, true) + `<label class="field">Si fue prestada, ¿de quién?<select name="o">${owners.map(o => `<option value="${o.i}">${Kit.esc(o.p)}</option>`).join("")}</select></label>`, "Votar")
        };
      }
      return {
        title: "Revelación", tag: s.players[t] + " contó una historia " + KIND[s.kind].toLowerCase(), progress,
        body: `${s.kind === 1 ? Kit.helper("Era de " + s.players[s.owner] + ".") : ""}<ul>${s.voters.map(i => `<li>${Kit.esc(s.players[i])}: ${KIND[s.votes[i].kind]}${s.votes[i].kind === 1 ? " de " + Kit.esc(s.players[s.votes[i].owner]) : ""}</li>`).join("")}</ul>${Kit.scoreList(s.players, s.scores)}<div>${Kit.btn(s.turn + 1 >= n ? "Terminar" : "Siguiente", "next")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length, t = s.turn % n;
      if (s.phase === "write" && name === "write") {
        const arr = Array.from({ length: NA }, (_, i) => (v["a" + i] || "").trim());
        if (arr.some(x => x.length < 3)) return "Escribí las dos anécdotas.";
        s.anec[s.cursor] = arr; s.cursor++;
        if (s.cursor >= n) startTurn(s);
        return "";
      }
      if (s.phase === "tell" && name === "told") { s.phase = "ask"; return ""; }
      if (s.phase === "ask" && name === "ask") { s.phase = "vote"; s.cursor = 0; return ""; }
      if (s.phase === "vote" && name === "vote") {
        const seat = s.voters[s.cursor], k = Number(v.k), o = Number(v.o);
        if (!(k >= 0 && k < 3)) return "Elegí una opción.";
        if (k === 1 && !(o >= 0 && o < n && o !== t)) return "Elegí de quién.";
        s.votes[seat] = { kind: k, owner: k === 1 ? o : -1 }; s.cursor++;
        if (s.cursor >= s.voters.length) tally(s);
        return "";
      }
      if (s.phase === "reveal" && name === "next") {
        s.turn++;
        if (s.turn >= n) { s.done = true; return ""; }
        startTurn(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Las anécdotas usadas quedan «quemadas». Si siguen jugando, carguen nuevas."); },

    auto(s, r) {
      if (s.phase === "write") return ["write", { a0: "Una anécdota " + Kit.int(r, 99), a1: "Otra anécdota " + Kit.int(r, 99) }];
      if (s.phase === "tell") return ["told", ""];
      if (s.phase === "ask") return ["ask", ""];
      if (s.phase === "vote") { const t = s.turn % s.players.length; return ["vote", { k: String(Kit.int(r, 3)), o: String(Kit.pick(Kit.others(s.players.length, t), r)) }]; }
      return ["next", ""];
    }
  });
})();

"use strict";

/* All In: póker donde se apuesta sobre una respuesta numérica. Pistas privadas de calidad desigual, pistas públicas en escalera y reescritura pagada. */
(() => {
  // Datos estables y ampliamente documentados; deben verificarse contra una fuente antes de publicar.
  const QS = [
    { q: "¿En qué año se inauguró el Obelisco de Buenos Aires?", a: 1936, lo: 1800, hi: 2025, src: "Gobierno de la Ciudad de Buenos Aires" },
    { q: "¿En qué año fue la Revolución de Mayo?", a: 1810, lo: 1700, hi: 1900, src: "Historia argentina" },
    { q: "¿En qué año se declaró la Independencia argentina?", a: 1816, lo: 1700, hi: 1900, src: "Historia argentina" },
    { q: "¿Cuántos metros mide el Aconcagua, aprox. (en metros)?", a: 6961, lo: 4000, hi: 9000, src: "Instituto Geográfico Nacional" },
    { q: "¿En qué año se jugó el primer Mundial de fútbol?", a: 1930, lo: 1880, hi: 1960, src: "FIFA" },
    { q: "¿En qué año llegó el ser humano a la Luna?", a: 1969, lo: 1900, hi: 2025, src: "NASA" },
    { q: "¿En qué año cayó el Muro de Berlín?", a: 1989, lo: 1900, hi: 2025, src: "Historia universal" },
    { q: "¿En qué año se hundió el Titanic?", a: 1912, lo: 1850, hi: 1960, src: "Historia universal" },
    { q: "¿Cuántos huesos tiene un cuerpo humano adulto?", a: 206, lo: 50, hi: 500, src: "Anatomía" },
    { q: "¿En qué año se refundó Buenos Aires (Juan de Garay)?", a: 1580, lo: 1400, hi: 1700, src: "Historia argentina" }
  ];
  const HANDS = 6, PRIV = 3, ANTE = [5, 10, 20], BB = [10, 20, 40];
  const rewriteCost = s => s.rewriteCost ?? 15;
  const range = q => q.hi - q.lo + 1;
  const dsum = n => String(n).split("").reduce((a, d) => a + Number(d), 0);

  function clueFor(q, r) {
    const a = q.a, span = range(q);
    const kinds = ["par", "digs", "last", "gt", "dsum", "between", "rest"];
    const k = Kit.pick(kinds, r);
    const gtT = q.lo + Math.floor(span * (0.25 + r() * 0.5));
    const width = Math.max(4, Math.floor(span * (0.3 + r() * 0.5)));
    const bLo = Math.max(q.lo, a - Math.floor(r() * width)), bHi = Math.min(q.hi, bLo + width);
    const def = {
      par: { t: a % 2 === 0 ? "Es un número par." : "Es un número impar.", f: x => x % 2 === a % 2 },
      digs: { t: "Tiene " + String(a).length + " cifras.", f: x => String(x).length === String(a).length },
      last: { t: "Termina en " + (a % 10) + ".", f: x => x % 10 === a % 10 },
      gt: a > gtT ? { t: "Es mayor que " + gtT + ".", f: x => x > gtT } : { t: "Es menor o igual que " + gtT + ".", f: x => x <= gtT },
      dsum: { t: "Sus cifras suman " + dsum(a) + ".", f: x => dsum(x) === dsum(a) },
      between: { t: "Está entre " + bLo + " y " + bHi + ".", f: x => x >= bLo && x <= bHi },
      rest: { t: "Al dividir por 7, el resto es " + a % 7 + ".", f: x => x % 7 === a % 7 }
    }[k];
    let keep = 0;
    for (let x = q.lo; x <= q.hi; x++) if (def.f(x)) keep++;
    const frac = keep / span;
    return { t: def.t, f: def.f, frac, label: frac <= 0.05 ? "excelente" : frac <= 0.35 ? "buena" : frac <= 0.75 ? "media" : "basura" };
  }

  function dealHand(s) {
    const r = Kit.rng(s);
    const q = s.questions?.[s.order[s.hand]] || QS[s.order[s.hand]];
    Kit.showDraw(s, "preguntas", s.hand);
    s.q = q;
    s.active = s.players.map(() => true);
    s.put = s.players.map(() => 0);
    s.total = s.players.map(() => 0);
    s.pot = 0;
    s.clues = s.players.map(() => { const c = clueFor(q, r); return { t: c.t, label: c.label }; });
    s.answers = s.players.map(() => null);
    s.rewrote = s.players.map(() => false);
    const lvl = Math.min(2, Math.floor(s.hand / 2));
    s.ante = ANTE[lvl]; s.bb = BB[lvl];
    const [widthFraction, modulus, fee] = Kit.scenario(s, "pistas-y-comision", [[0.22, 0.32, 0.42], [3, 5, 7, 11], [12, 18, 24]]);
    s.rewriteCost = fee;
    const width = Math.floor(range(q) * widthFraction);
    const lower = Math.min(q.hi - width, Math.max(q.lo, q.a - Kit.int(r, width + 1)));
    s.pub = [
      "Está entre " + lower + " y " + (lower + width) + ".",
      "Al dividir por " + modulus + ", el resto es " + q.a % modulus + ".",
      "La suma de sus cifras tiene resto " + dsum(q.a) % 4 + " al dividirla por 4."
    ];
    s.players.forEach((_, i) => pay(s, i, s.ante));
    s.bet = 0; s.stage = 0; s.phase = "seal"; s.cursor = 0;
  }

  function pay(s, i, amount) {
    while (s.chips[i] < amount) { s.chips[i] += 60; s.loans[i]++; }
    s.chips[i] -= amount; s.pot += amount; s.total[i] += amount;
  }

  function startBet(s) {
    s.phase = "bet";
    s.cur = 0; s.curBet = 0; s.raises = 0;
    s.put = s.players.map(() => 0);
    s.queue = s.players.map((_, i) => i).filter(i => s.active[i]);
    s.cursor = s.queue[0];
  }

  function showdown(s) {
    const alive = s.players.map((_, i) => i).filter(i => s.active[i]);
    let winners;
    if (alive.length === 1) { winners = alive; s.sd = { alone: true }; }
    else {
      const d = alive.map(i => Math.abs(s.answers[i] - s.q.a));
      const best = Math.min(...d);
      if (s.adaptive) Kit.recordSkill(s, "estimacion/" + s.id, d.filter(error => error <= Math.max(1, range(s.q) * 0.035)).length, alive.length);
      winners = alive.filter((_, k) => d[k] === best);
      const exact = alive.filter(i => s.answers[i] === s.q.a);
      s.sd = { alone: false, exact };
      if (exact.length) exact.forEach(i => { s.chips[i] += 20; });
    }
    const share = Math.floor(s.pot / winners.length);
    winners.forEach(i => { s.chips[i] += share; s.pots[i]++; });
    s.chips[winners[0]] += s.pot - share * winners.length;
    s.sd.winners = winners;
    s.phase = "result";
    syncScores(s);
  }

  const syncScores = s => { s.scores = s.chips.map((c, i) => c - 80 * s.loans[i]); };

  function advanceBet(s) {
    const alive = s.players.map((_, i) => i).filter(i => s.active[i]);
    if (alive.length <= 1) { showdown(s); return; }
    s.queue.shift();
    if (s.queue.length) { s.cursor = s.queue[0]; return; }
    s.stage++;
    if (s.stage > 3) { showdown(s); return; }
    startBet(s);
  }

  const stageName = ["Antes de las pistas", "Pista pública 1", "Pista pública 2", "Pista pública 3"];

  Kit.register({
    id: "all-in", parallel: s => s.phase === "seal", title: "All In", category: "Conocimiento", color: "#ffd0d8", glyph: "🃏",
    min: 3, max: 8, time: "20–30 min", device: "1 celu que se pasa",
    summary: "Póker donde la mano es una pregunta numérica: pistas privadas de calidad desigual, pistas públicas y reescritura pagada.",
    rules: [
      "En cada mano hay una pregunta numérica. Todos aportan al pozo, miran una pista privada de precisión variable y guardan una primera estimación.",
      "En las calles de apuestas, decidí si pasás, igualás, subís o te retirás, según las opciones disponibles. Entre calles se publican pistas nuevas. Si querés cambiar la cifra, revisá el costo de reescribirla antes de pagar.",
      "Al revelar gana el pozo la estimación más cercana entre quienes quedaron en juego. Si todas las demás personas se retiran, la última cobra sin mostrar su cifra. Un exacto con al menos dos personas en juego recibe un bono.",
      "Son seis manos. Si te quedás sin fichas, podés seguir con un préstamo que se descuenta al final. Gana quien termine con más fichas después de los descuentos."
    ],
    fmt: v => v + " fichas",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const bank = [...QS, ...Kit.numericalCases("allIn")];
      s.adaptive = true;
      const selected = Kit.planIndexes(s, "preguntas", bank, HANDS, undefined, undefined, Kit.numericalPriority(s));
      s.questions = selected.map(index => bank[index]);
      s.order = s.questions.map((_, index) => index);
      s.chips = players.map(() => 200); s.loans = players.map(() => 0); s.pots = players.map(() => 0);
      s.hand = 0;
      dealHand(s);
      syncScores(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.hand + 1, total: HANDS, label: "Mano" };
      const head = `${Kit.callout("Pregunta", s.q.q)}${Kit.helper("Rango válido: " + s.q.lo + " a " + s.q.hi)}`;
      const pubs = s.pub.slice(0, s.phase === "seal" ? 0 : Math.max(0, (s.stage || 0))).map((t, i) => `<li>Pista ${i + 1}: ${Kit.esc(t)}</li>`).join("");
      if (s.phase === "seal") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu pista privada: " + s.clues[seat].label, progress, private: seat,
          body: `${head}${Kit.callout("Tu pista (" + s.clues[seat].label + ")", s.clues[seat].t)}${Kit.form("seal", Kit.field("a", "Tu respuesta sellada", `type="number" inputmode="numeric" min="${s.q.lo}" max="${s.q.hi}" required`), "Sellar")}`
        };
      }
      if (s.phase === "bet") {
        const seat = s.cursor;
        const need = s.curBet - s.put[seat];
        const opts = [{ value: "fold", label: "Retirarme" }, { value: "call", label: need > 0 ? "Igualar (" + need + ")" : "Pasar" }];
        if (s.raises < 3) opts.push({ value: "raise", label: "Subir " + betSize(s) });
        return {
          title: s.players[seat], tag: stageName[s.stage] + " · pozo " + s.pot, progress, private: seat,
          body: `${head}${pubs ? "<ul>" + pubs + "</ul>" : ""}${Kit.helper("Tu respuesta sellada: " + s.answers[seat] + " · Tu pista: " + s.clues[seat].t + " · Fichas: " + s.chips[seat])}
            ${Kit.form("bet", Kit.choices("a", "Tu jugada", opts, "call", false) + Kit.field("rw", "Reescribir respuesta (cuesta " + rewriteCost(s) + " fichas)", `type="number" inputmode="numeric"`), "Confirmar")}
            ${Kit.helper("Rondas anteriores: " + s.players.filter((_, i) => s.rewrote[i]).map(p => p + " reescribió").join(", "))}`
        };
      }
      return {
        title: "Resultado de la mano", tag: s.sd.alone ? "Victoria por retiros" : "Respuesta: " + s.q.a, progress,
        body: `${head}${Kit.helper(s.sd.alone ? "Todos se retiraron menos uno: cobra sin mostrar la respuesta." : "Respuestas de quienes llegaron: " + s.players.map((p, i) => s.active[i] ? p + " " + s.answers[i] : "").filter(Boolean).join(" · "))}
          ${s.sd.alone ? "" : Kit.helper(s.q.src)}
          ${Kit.helper("Ganó el pozo: " + s.sd.winners.map(i => s.players[i]).join(", ") + (s.sd.exact && s.sd.exact.length ? ". Clavada de " + s.sd.exact.map(i => s.players[i]).join(", ") + " (+20)." : "."))}
          ${Kit.scoreList(s.players, s.chips, v => v + " fichas")}<div>${Kit.btn(s.hand + 1 >= HANDS ? "Terminar" : "Siguiente mano", "next")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "seal" && name === "seal") {
        const a = Number(v.a);
        if (!Number.isFinite(a) || v.a === "" || a < s.q.lo || a > s.q.hi) return "Poné un número entre " + s.q.lo + " y " + s.q.hi + ".";
        s.answers[s.cursor] = Math.round(a);
        s.cursor++;
        if (s.cursor >= n) startBet(s);
        return "";
      }
      if (s.phase === "bet" && name === "bet") {
        const seat = s.cursor;
        const rw = String(v.rw || "").trim();
        if (rw !== "") {
          const x = Number(rw);
          if (!Number.isFinite(x) || x < s.q.lo || x > s.q.hi) return "La reescritura debe estar entre " + s.q.lo + " y " + s.q.hi + ".";
          if (v.a !== "fold") { pay(s, seat, rewriteCost(s)); s.answers[seat] = Math.round(x); s.rewrote[seat] = true; }
        }
        if (v.a === "fold") { s.active[seat] = false; advanceBet(s); return ""; }
        if (v.a === "call") { const need = s.curBet - s.put[seat]; if (need > 0) { pay(s, seat, need); s.put[seat] += need; } advanceBet(s); return ""; }
        if (v.a === "raise") {
          if (s.raises >= 3) return "Ya hubo 3 subidas.";
          s.curBet += betSize(s); s.raises++;
          const need = s.curBet - s.put[seat];
          pay(s, seat, need); s.put[seat] += need;
          s.queue = s.players.map((_, i) => i).filter(i => s.active[i] && i !== seat && s.put[i] < s.curBet);
          const after = s.queue.filter(i => i > seat).concat(s.queue.filter(i => i < seat));
          s.queue = [seat].concat(after);
          advanceBet(s);
          return "";
        }
        return "Elegí una jugada.";
      }
      if (s.phase === "result" && name === "next") {
        s.hand++;
        if (s.hand >= HANDS) { syncScores(s); s.done = true; return ""; }
        dealHand(s); syncScores(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) {
      return Kit.helper("Puntaje = fichas finales menos 80 por cada préstamo. Pozos ganados: " + s.players.map((p, i) => p + " " + s.pots[i] + " (préstamos " + s.loans[i] + ")").join(" · ") + ".");
    },

    auto(s, r) {
      if (s.phase === "result") return ["next", ""];
      if (s.phase === "seal") return ["seal", { a: String(s.q.lo + Kit.int(r, range(s.q))) }];
      const roll = r();
      const a = roll < 0.2 ? "fold" : roll < 0.4 && s.raises < 3 ? "raise" : "call";
      const rw = r() < 0.15 ? String(s.q.lo + Kit.int(r, range(s.q))) : "";
      return ["bet", { a, rw }];
    }
  });

  function betSize(s) { return s.stage <= 1 ? s.bb : 2 * s.bb; }
})();

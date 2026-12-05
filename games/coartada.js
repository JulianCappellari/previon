"use strict";

/* Coartada: dos sospechosos arman una coartada, la fiscalía los interroga por separado y después deciden entre bancar o delatar (dilema del prisionero). */
(() => {
  /* Los casos (acusación, coartada declarada y bancos de preguntas por escenario) viven en coartada-casos.js. */
  const CASES = Kit.coartadaCases || [];
  const KINDS = ["t", "e", "n", "s", "r"];
  const KIND_NAME = { t: "Horarios", e: "Lugar", n: "Lo que pasó", s: "Sentidos", r: "Responsabilidades" };
  const KIND_RULE = {
    t: "Coinciden si las horas son parecidas (unos 15 minutos de diferencia) y el orden no se contradice.",
    e: "Coinciden si describen el mismo lugar, aunque lo vean desde ángulos distintos.",
    n: "Coinciden si cuentan los mismos hechos en el mismo orden, aunque uno dé más detalle.",
    s: "Coinciden si lo que cada uno vio u oyó es compatible con el lugar y el momento.",
    r: "Coinciden si el reparto de quién hizo qué es el mismo o se complementa."
  };
  const PATTERNS = { suave: [1, 1, 1, 2, 2], mixto: [1, 1, 2, 2, 3], exigente: [1, 2, 2, 3, 3] };
  const ROUNDS = 3, NQ = 5, SCHEMA = 2;

  /* Banco completo de un caso: las preguntas propias más las que se derivan de su acusación y su coartada. */
  function bank(c) {
    const out = { t: [...c.q.t], e: [...c.q.e], n: [...c.q.n], s: [...c.q.s], r: [...c.q.r] };
    out.t.push([2, "La acusación dice que " + c.cuando + ". Mientras tanto, ¿qué estaban haciendo ustedes en " + c.donde + "?"]);
    out.t.push([3, "Dicen que estuvieron " + c.franja + ". ¿Qué momento de ese lapso pueden señalar con una hora concreta?"]);
    if (!out.e.some(item => item[0] === 3 && /tarda|cuadras|lejos|traslado/.test(item[1]))) out.e.push([3, "¿Cuánto se tarda en ir desde " + c.donde + " hasta " + c.lugar + " y cómo se hace el camino?"]);
    out.r.push([2, "Si hubiera que confirmar con otra persona que estuvieron en " + c.donde + ", ¿a quién le preguntarían y qué diría?"]);
    return out;
  }
  const total = c => KINDS.reduce((n, k) => n + bank(c)[k].length, 0);

  /* Elige una pregunta por eje, con una mezcla de niveles según la dificultad y sin repetir las vistas en la partida. */
  function pickQuestions(s, c) {
    const r = Kit.rng(s), all = bank(c);
    const levels = [...(PATTERNS[s.opts?.nivel] || PATTERNS.mixto)];
    for (let i = levels.length - 1; i > 0; i--) { const j = Kit.int(r, i + 1); [levels[i], levels[j]] = [levels[j], levels[i]]; }
    const order = KINDS.map((kind, i) => ({ kind, level: levels[i] })).sort(() => r() - 0.5);
    const seen = new Set(s.seenQ || []);
    const picked = order.map(({ kind, level }) => {
      const ranked = [0, 1, 2].map(d => all[kind].filter(item => Math.abs(item[0] - level) === d));
      let pool = ranked.map(group => group.filter(item => !seen.has(item[1]))).find(group => group.length);
      pool = pool || ranked.find(group => group.length);
      const [lv, text] = Kit.draw(s, "coartada-" + c.id + "-" + kind, pool, 1, item => item[1])[0];
      return { kind, level: lv, text };
    });
    s.seenQ = [...seen, ...picked.map(item => item.text)];
    return picked;
  }

  function startRound(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    s.a = s.round % n; s.b = (s.a + 1 + Kit.int(r, n - 1)) % n;
    if (s.b === s.a) s.b = (s.a + 1) % n;
    s.sch = SCHEMA;
    s.caso = Kit.drawIndexes(s, "casos", CASES, 1)[0];
    const picked = pickQuestions(s, CASES[s.caso]);
    s.qs = picked.map(item => item.text); s.qk = picked.map(item => item.kind); s.ql = picked.map(item => item.level);
    s.ansA = []; s.ansB = []; s.choice = {};
    s.phase = "prep";
  }

  Kit.register({
    id: "coartada", title: "Coartada", category: "Historias", color: "#e5dcff", glyph: "🔍",
    min: 4, max: 12, time: "10 min", device: "1 celu que se pasa",
    summary: "Dos sospechosos arman una coartada, la fiscalía los interroga por separado y cada uno decide en secreto si banca o delata.",
    rules: [
      "La app elige a dos sospechosos y lee la acusación. Ellos se apartan y tienen 90 segundos para inventar una versión común. La fiscalía recibe cinco preguntas que los sospechosos no ven.",
      "Interroguen a una persona a la vez y anoten sus respuestas breves. La otra espera sin escuchar. Antes de ver la comparación, cada sospechoso elige en privado si banca la historia o delata.",
      "La fiscalía compara las respuestas y marca qué detalles coinciden. Con cuatro o cinco coincidencias, la coartada es sólida. Si ambos la bancan, cada sospechoso suma 2 y pierde puntos la fiscalía. Si alguien delata, pierde puntos quien delató.",
      "Con menos coincidencias, la fiscalía suma. Si solo un sospechoso delata, se salva de perder puntos y la penalidad recae en su pareja. Si eligen lo mismo, pierden un punto cada uno."
    ],
    fmt: v => v + " pts",
    tools: { cases: CASES, bank, KINDS, PATTERNS, pickQuestions },
    options: [{ name: "nivel", legend: "Dificultad del interrogatorio", default: "mixto", choices: [
      { value: "suave", label: "Suave", hint: "Preguntas fáciles de anticipar" }, { value: "mixto", label: "Mixto" }, { value: "exigente", label: "Exigente", hint: "Más preguntas de detalle" }] }],

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.round = 0; startRound(s);
      return s;
    },

    view(s) {
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Caso" };
      const A = s.players[s.a], B = s.players[s.b];
      if (s.sch !== SCHEMA || !CASES[s.caso]) {
        return { title: "Caso de una versión anterior", tag: "Coartada", progress, body: `${Kit.helper("Este caso se guardó con un formato viejo de Coartada. Arrancá uno nuevo; los puntos ya ganados se conservan.")}<div>${Kit.btn("Empezar un caso nuevo", "reset")}</div>` };
      }
      const c = CASES[s.caso];
      const qHtml = `<ol>${s.qs.map((q, i) => `<li><small>${Kit.esc(KIND_NAME[s.qk[i]])}</small> ${Kit.esc(q)}</li>`).join("")}</ol>`;
      if (s.phase === "prep") {
        const ficha = `${Kit.callout("Acusación", c.acusacion)}${Kit.callout("Lo que dicen " + A + " y " + B, c.dicen + " Estuvieron " + c.franja + ".")}${Kit.helper("Para la acusación, " + c.cuando + ".")}`;
        const ejes = `<p>La fiscalía va a preguntar sobre cinco aspectos de su coartada. Armen una versión común de cada uno:</p><ul>${c.ejes.map(e => `<li>${Kit.esc(e)}</li>`).join("")}</ul>`;
        return {
          title: "Los sospechosos: " + A + " y " + B, tag: "Preparación", progress,
          body: `${ficha}${Kit.helper(A + " y " + B + ": tienen 90 segundos a solas, lejos de la fiscalía, para inventar los detalles que falten.")}${ejes}${Kit.timer(90, "Preparar coartada")}<details><summary>Preguntas de la fiscalía (sólo para quienes interrogan)</summary>${qHtml}</details><div>${Kit.btn("Empieza el interrogatorio", "go")}</div>`
        };
      }
      const forms = who => Kit.form(who, `${Kit.helper("Recordá: " + c.dicen + " Estuvieron " + c.franja + ".")}` + s.qs.map((q, i) => Kit.field("q" + i, q)).join(""), "Guardar respuestas");
      if (s.phase === "ansA") return { title: "Interrogan a " + A, tag: "Respuestas de " + A + " (" + B + " espera afuera)", progress, body: forms("ansA") };
      if (s.phase === "ansB") return { title: "Interrogan a " + B, tag: "Respuestas de " + B + " (" + A + " espera afuera)", progress, body: forms("ansB") };
      if (s.phase === "choose") {
        const seat = s.choice[s.a] ? s.b : s.a;
        return {
          title: s.players[seat], tag: "Bancar o delatar", progress, private: seat,
          body: Kit.form("choose", Kit.choices("c", "Tu decisión", [{ value: "bank", label: "Bancar", hint: "Confío en mi compañero" }, { value: "tell", label: "Delatar", hint: "Cuento que la coartada es falsa" }], undefined, false), "Confirmar")
        };
      }
      if (s.phase === "judge") {
        return {
          title: "La fiscalía decide", tag: "¿Qué respuestas coinciden?", progress,
          body: Kit.form("judge", s.qs.map((q, i) => Kit.checks("m", q, [{ value: i, label: A + ": " + (s.ansA[i] || "—") + " · " + B + ": " + (s.ansB[i] || "—") + " → coinciden", hint: KIND_NAME[s.qk[i]] + ": " + KIND_RULE[s.qk[i]] }])).join(""), "Calcular")
        };
      }
      return {
        title: "Veredicto", tag: s.matches + " coincidencias", progress,
        body: `${Kit.helper(s.matches >= 4 ? "Coartada sólida." : "Coartada rota.")}${Kit.helper(A + ": " + (s.choice[s.a] === "tell" ? "delató" : "bancó") + " · " + B + ": " + (s.choice[s.b] === "tell" ? "delató" : "bancó"))}${Kit.scoreList(s.players, s.delta, v => (v > 0 ? "+" : "") + v)}<div>${Kit.btn(s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente caso", "next")}</div>`
      };
    },

    act(s, name, v) {
      if (name === "reset" && (s.sch !== SCHEMA || !CASES[s.caso])) { startRound(s); return ""; }
      if (s.sch !== SCHEMA || !CASES[s.caso]) return "Ese paso no está disponible.";
      if (s.phase === "prep" && name === "go") { s.phase = "ansA"; return ""; }
      if ((s.phase === "ansA" || s.phase === "ansB") && name === s.phase) {
        const arr = s.qs.map((_, i) => (v["q" + i] || "").trim());
        if (arr.some(x => !x)) return "Anotá una respuesta corta para cada pregunta.";
        if (s.phase === "ansA") { s.ansA = arr; s.phase = "ansB"; } else { s.ansB = arr; s.phase = "choose"; }
        return "";
      }
      if (s.phase === "choose" && name === "choose") {
        if (!["bank", "tell"].includes(v.c)) return "Elegí una opción.";
        const seat = s.choice[s.a] ? s.b : s.a;
        s.choice[seat] = v.c;
        if (s.choice[s.a] && s.choice[s.b]) s.phase = "judge";
        return "";
      }
      if (s.phase === "judge" && name === "judge") {
        const m = Array.isArray(v.m) ? v.m : v.m ? [v.m] : [];
        s.matches = new Set(m.map(Number).filter(x => x >= 0 && x < NQ)).size;
        const delta = s.players.map(() => 0);
        const ta = s.choice[s.a] === "tell", tb = s.choice[s.b] === "tell";
        if (s.matches >= 4) {
          if (!ta && !tb) s.players.forEach((_, i) => { if (i === s.a || i === s.b) delta[i] += 2; else delta[i] -= 2; });
          else if (ta && tb) { delta[s.a] -= 2; delta[s.b] -= 2; }
          else if (ta) delta[s.a] -= 4; else delta[s.b] -= 4;
        } else {
          s.players.forEach((_, i) => { if (i !== s.a && i !== s.b) delta[i] += 1; });
          if (!ta && !tb) { delta[s.a] -= 1; delta[s.b] -= 1; }
          else if (ta && tb) { delta[s.a] -= 1; delta[s.b] -= 1; }
          else if (ta) delta[s.b] -= 2; else delta[s.a] -= 2;
        }
        s.delta = delta; delta.forEach((d, i) => { s.scores[i] += d; });
        s.phase = "result";
        return "";
      }
      if (s.phase === "result" && name === "next") {
        s.round++;
        if (s.round >= ROUNDS) { s.done = true; return ""; }
        startRound(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Los puntos negativos son castigos: se pagan como decida el grupo (puntos, prendas o un brindis opcional)."); },

    auto(s, r) {
      if (s.sch !== SCHEMA || !CASES[s.caso]) return ["reset", ""];
      if (s.phase === "prep") return ["go", ""];
      if (s.phase === "ansA" || s.phase === "ansB") { const o = {}; s.qs.forEach((_, i) => { o["q" + i] = "resp " + Kit.int(r, 9); }); return [s.phase, o]; }
      if (s.phase === "choose") return ["choose", { c: Kit.pick(["bank", "tell"], r) }];
      if (s.phase === "judge") return ["judge", { m: [0, 1, 2, 3, 4].filter(() => r() < 0.6).map(String) }];
      return ["next", ""];
    }
  });
})();

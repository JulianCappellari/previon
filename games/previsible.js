"use strict";

/* Previsible: ganás si algunos te predicen, pero no todos. Cada persona elige y además predice lo que elegirán los demás. */
(() => {
  const PROMPTS = [
    ["Si solo pudieras comer una cosa toda la vida…", ["Pizza", "Milanesa", "Asado", "Empanadas"]],
    ["Vacaciones de ensueño:", ["Playa", "Montaña", "Ciudad", "Campo"]],
    ["Superpoder:", ["Volar", "Invisibilidad", "Leer mentes", "Viajar en el tiempo"]],
    ["Un domingo ideal es…", ["Dormir", "Asado con amigos", "Peli en casa", "Salir a caminar"]],
    ["Para una cena importante, llevás…", ["Vino", "Postre", "Flores", "Nada"]],
    ["En un viaje en auto, ¿qué sos?", ["Copiloto", "Dueño del volante", "Durmiente", "DJ"]]
  ];
  const ROUNDS = 4;

  Kit.register({
    id: "previsible", title: "Previsible", category: "Psicología", color: "#ffd9ec", glyph: "🔮",
    min: 4, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Ganás si algunos te predicen, pero no todos: hay que ser conocido sin ser transparente.",
    rules: [
      "En cada ronda hay una pregunta con cuatro opciones. Cada persona elige su respuesta y, además, predice lo que eligió cada una de las demás, todo en secreto.",
      "Si entre 1 y (n − 2) personas acertaron tu elección, ganás 2 puntos. Si nadie te predijo o si todos te predijeron, ganás 0.",
      "Cada predicción correcta que hacés suma 1 punto. Son 4 preguntas."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.order = Kit.shuffle([...Array(PROMPTS.length).keys()], Kit.rng(s));
      s.round = 0; s.cursor = 0; s.picks = []; s.preds = [];
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const [q, opts] = PROMPTS[s.order[s.round]];
      if (s.phase === "result") {
        return {
          title: "Resultado", tag: q, progress,
          body: `<ul>${s.players.map((p, i) => `<li>${Kit.esc(p)}: ${Kit.esc(opts[s.picks[i]])} · te acertaron ${s.hits[i]}</li>`).join("")}</ul>${Kit.scoreList(s.players, s.scores)}<div>${Kit.btn(s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente", "next")}</div>`
        };
      }
      const seat = s.cursor;
      const field = Kit.choices("pick", "Tu respuesta", opts.map((o, i) => ({ value: i, label: o })), undefined, true);
      const predicts = Kit.others(n, seat).map(i => `<label class="field">${Kit.esc("¿Qué eligió " + s.players[i] + "?")}<select name="p${i}">${opts.map((o, k) => `<option value="${k}">${Kit.esc(o)}</option>`).join("")}</select></label>`).join("");
      return {
        title: s.players[seat], tag: q, progress, private: seat,
        body: Kit.form("turn", `${Kit.callout("Pregunta", q)}${field}${predicts}`, "Confirmar")
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase !== "result" && name === "turn") {
        const pick = Number(v.pick);
        if (!(pick >= 0 && pick < 4) || v.pick === undefined) return "Elegí tu respuesta.";
        const pr = {};
        for (const i of Kit.others(n, s.cursor)) { const x = Number(v["p" + i]); if (!(x >= 0 && x < 4)) return "Predecí a todos."; pr[i] = x; }
        s.picks[s.cursor] = pick; s.preds[s.cursor] = pr; s.cursor++;
        if (s.cursor >= n) {
          s.hits = s.players.map((_, i) => s.players.filter((__, j) => j !== i && s.preds[j][i] === s.picks[i]).length);
          s.players.forEach((_, i) => {
            if (s.hits[i] >= 1 && s.hits[i] <= n - 2) s.scores[i] += 2;
            s.scores[i] += Kit.others(n, i).filter(j => s.preds[i][j] === s.picks[j]).length;
          });
          s.phase = "result";
        }
        return "";
      }
      if (s.phase === "result" && name === "next") {
        s.round++;
        if (s.round >= ROUNDS) { s.done = true; return ""; }
        s.cursor = 0; s.picks = []; s.preds = []; s.phase = undefined;
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Quien suma más equilibra ser legible para algunos y misterioso para el resto."); },

    auto(s, r) {
      if (s.phase === "result") return ["next", ""];
      const o = { pick: String(Kit.int(r, 4)) };
      Kit.others(s.players.length, s.cursor).forEach(i => { o["p" + i] = String(Kit.int(r, 4)); });
      return ["turn", o];
    }
  });
})();

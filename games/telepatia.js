"use strict";

/* Telepatía: todos escriben una palabra a la vez y buscan converger en la misma sin hablar. */
(() => {
  const OPPOSITES = [["Riquelme", "Ornitorrinco"], ["Helado", "Tormenta"], ["Pelota", "Ballena"], ["Mate", "Astronauta"], ["Colectivo", "Pingüino"], ["Asado", "Biblioteca"]];
  const MAX_ROUNDS = 8;
  const canon = w => { const x = Kit.norm(w).replace(/[^a-z0-9ñ]/g, ""); return x.length > 3 && x.endsWith("s") ? x.slice(0, -1) : x; };

  Kit.register({
    id: "telepatia", title: "Telepatía", category: "Cooperación", color: "#dff7f0", glyph: "🧠",
    min: 2, max: 12, time: "5 min", device: "1 celu que se pasa",
    summary: "Todos escriben una palabra a la vez, se revelan, y en la ronda siguiente cada uno escribe una que conecte las anteriores. Hay que converger en la misma.",
    rules: [
      "La app da dos palabras iniciales muy distintas. Todos escriben en secreto una palabra que conecte ambas.",
      "Se revelan todas. En cada ronda siguiente cada persona escribe una palabra que conecte las que aparecieron antes. Se repite hasta que todas escriban la misma (se ignoran mayúsculas, tildes y plurales).",
      "Si convergen, todos suman más puntos cuantas menos rondas hayan necesitado (hasta 8 rondas). Récord del grupo: se muestra al terminar."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.seeds = Kit.pick(OPPOSITES, Kit.rng(s));
      s.rounds = []; s.cur = []; s.cursor = 0; s.phase = "write";
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.rounds.length + (s.phase === "write" ? 1 : 0) || 1, total: MAX_ROUNDS, label: "Ronda" };
      const hist = s.rounds.map((r, i) => `<li>Ronda ${i + 1}: ${r.map((w, k) => Kit.esc(s.players[k] + ": " + w)).join(" · ")}</li>`).join("");
      if (s.phase === "reveal") {
        const last = s.rounds[s.rounds.length - 1];
        return {
          title: s.converged ? "¡Telepatía total!" : "Todavía no coinciden", tag: "Ronda " + s.rounds.length, progress,
          body: `<ul>${last.map((w, i) => `<li>${Kit.esc(s.players[i])}: <strong>${Kit.esc(w)}</strong></li>`).join("")}</ul>${Kit.helper(s.converged ? "Convergieron en " + s.rounds.length + " rondas." : "Escriban una palabra que conecte todas estas.")}<div>${Kit.btn(s.converged ? "Ver resultado" : "Siguiente ronda", "next")}</div>`
        };
      }
      const seat = s.cursor;
      const prompt = s.rounds.length === 0 ? "Conectá estas dos: " + s.seeds.join(" y ") : "Conectá las palabras de la ronda anterior: " + s.rounds[s.rounds.length - 1].join(", ");
      return {
        title: s.players[seat], tag: "Tu palabra", progress, private: seat,
        body: `${Kit.callout("Consigna", prompt)}${Kit.form("word", Kit.field("w", "Tu palabra"), "Enviar")}`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "write" && name === "word") {
        const w = (v.w || "").trim();
        if (!w || /\s/.test(w)) return "Escribí una sola palabra.";
        s.cur[s.cursor] = w; s.cursor++;
        if (s.cursor >= n) {
          s.rounds.push(s.cur.slice()); s.cur = []; s.cursor = 0;
          s.converged = new Set(s.rounds[s.rounds.length - 1].map(canon)).size === 1;
          s.phase = "reveal";
        }
        return "";
      }
      if (s.phase === "reveal" && name === "next") {
        if (s.converged || s.rounds.length >= MAX_ROUNDS) {
          const pts = s.converged ? Math.max(1, MAX_ROUNDS + 1 - s.rounds.length) : 0;
          s.scores = s.players.map(() => pts);
          s.done = true; return "";
        }
        s.phase = "write";
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper(s.converged ? "Sincronía total en " + s.rounds.length + " rondas." : "No lograron converger: la próxima sale."); },

    auto(s, r) {
      if (s.phase === "reveal") return ["next", ""];
      return ["word", { w: Kit.pick(["mar", "sol", "casa", "luz"], r) }];
    }
  });
})();

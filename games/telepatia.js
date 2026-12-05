"use strict";

/* Telepatía: todos escriben una palabra a la vez y buscan converger en la misma sin hablar. */
(() => {
  const MAX_ROUNDS = 8;
  const canon = w => { const x = Kit.norm(w).replace(/[^a-z0-9ñ]/g, ""); return x.length > 3 && x.endsWith("s") ? x.slice(0, -1) : x; };
  const sampleWords = ["luz", "mar", "bruma", "marea", "camino", "brillo", "brisa", "puente", "lluvia", "siesta", "amigo", "abrigar", "calor", "piedra", "volver", "parque", "abrigo", "anhelo", "aceite", "orilla", "isla", "esquina", "umbral", "espejo"];
  const prompts = [
    ["Cualquier vocal inicial y al menos cuatro letras", word => /^[aeiou]/.test(word) && word.length >= 4],
    ["Consonante inicial y al menos cinco letras", word => /^[^aeiou]/.test(word) && word.length >= 5],
    ["Entre cuatro y seis letras", word => word.length >= 4 && word.length <= 6],
    ["Al menos cinco letras y contiene una «a»", word => word.length >= 5 && word.includes("a")]
  ];
  /* En mesas grandes exigir a todos la misma palabra era casi imposible: se admite que una cuarta parte de la mesa quede afuera. */
  const need = n => n <= 4 ? n : n - Math.floor(n / 4);
  const biggestGroup = words => { const counts = new Map(); words.forEach(w => counts.set(canon(w), (counts.get(canon(w)) || 0) + 1)); return Math.max(...counts.values()); };
  const ruleFor = s => s.rulesOfRound && prompts[s.rulesOfRound[s.rounds.length % s.rulesOfRound.length]];
  const prohibited = s => s.rounds.length ? s.rounds.at(-1) : s.seeds;
  const allowed = (s, word) => !ruleFor(s) || (ruleFor(s)[1](Kit.norm(word)) && !prohibited(s).some(item => canon(item) === canon(word)));

  Kit.register({
    id: "telepatia", title: "Telepatía", category: "Cooperación", color: "#dff7f0", glyph: "🧠", coop: true,
    min: 2, max: 12, time: "5 min", device: "1 celu que se pasa",
    summary: "Todos escriben una palabra a la vez, se revelan, y en la ronda siguiente cada uno escribe una que conecte las anteriores. Hay que converger en la misma.",
    rules: [
      "Lean las dos palabras iniciales. En secreto, cada persona escribe una sola palabra que pueda conectar las dos.",
      "Se revelan todas las respuestas juntas. Si no coincidieron, esas palabras se convierten en el nuevo punto de partida. Buscá una que las conecte respetando la condición de letras de la ronda.",
      "No podés volver a cargar tal cual una de las palabras que te toca conectar. Elegí pensando también en cómo puede estar asociando el resto.",
      "El objetivo es que todos escriban lo mismo. Con más de cuatro personas alcanza con que coincida toda la mesa menos una cuarta parte. El puntaje es compartido y sube cuanto antes coincidan, con un máximo de ocho rondas para lograrlo."
    ],
    fmt: v => v + " pts",
    parallel: s => s.phase === "write",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const from = ["Riquelme", "Helado", "Pelota", "Mate", "Colectivo", "Asado", "Semáforo", "Valija"];
      const to = ["Ornitorrinco", "Tormenta", "Ballena", "Astronauta", "Pingüino", "Biblioteca", "Parque", "Otoño"];
      s.seeds = Kit.scenario(s, "pares-cruzados", [from, to]);
      s.rulesOfRound = Kit.draw(s, "letras-de-enlace", prompts.map((_, i) => i), prompts.length);
      s.rounds = []; s.cur = []; s.cursor = 0; s.phase = "write";
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.rounds.length + (s.phase === "write" ? 1 : 0) || 1, total: MAX_ROUNDS, label: "Ronda" };
      const hist = s.rounds.map((r, i) => `<li>Ronda ${i + 1}: ${r.map((w, k) => Kit.esc(s.players[k] + ": " + w)).join(" · ")}</li>`).join("");
      if (s.phase === "reveal") {
        const last = s.rounds[s.rounds.length - 1];
        return {
          title: s.converged ? (s.complete ? "¡Telepatía total!" : "¡Casi todos!") : "Todavía no coinciden", tag: "Ronda " + s.rounds.length, progress,
          body: `<ul>${last.map((w, i) => `<li>${Kit.esc(s.players[i])}: <strong>${Kit.esc(w)}</strong></li>`).join("")}</ul>${Kit.helper(s.converged ? (s.complete ? "Convergieron en " : "Coincidió casi toda la mesa en ") + s.rounds.length + (s.rounds.length === 1 ? " ronda." : " rondas.") : "Escriban una palabra que conecte todas estas." + (n > 4 ? " Falta que coincidan " + need(n) + " de " + n + "." : ""))}<div>${Kit.btn(s.converged ? "Ver resultado" : "Siguiente ronda", "next")}</div>`
        };
      }
      const seat = s.cursor;
      const prompt = s.rounds.length === 0 ? "Conectá estas dos: " + s.seeds.join(" y ") : "Conectá las palabras de la ronda anterior: " + s.rounds[s.rounds.length - 1].join(", ");
      return {
        title: s.players[seat], tag: "Tu palabra", progress, private: seat,
        body: `${Kit.callout("Consigna", prompt)}${ruleFor(s) ? Kit.helper(ruleFor(s)[0] + ". Elegí una palabra nueva.") : ""}${Kit.form("word", Kit.field("w", "Tu palabra"), "Enviar")}`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "write" && name === "word") {
        const w = String(v.w ?? "").trim();
        if (!/^\p{L}{1,40}$/u.test(w)) return "Escribí una sola palabra.";
        if (!allowed(s, w)) return "Elegí una palabra nueva que cumpla la restricción indicada.";
        s.cur[s.cursor] = w; s.cursor++;
        if (s.cursor >= n) {
          s.rounds.push(s.cur.slice()); s.cur = []; s.cursor = 0;
          const group = biggestGroup(s.rounds[s.rounds.length - 1]);
          s.best = Math.max(s.best || 0, group);
          s.converged = group >= need(n);
          s.complete = group === n;
          s.phase = "reveal";
        }
        return "";
      }
      if (s.phase === "reveal" && name === "next") {
        if (s.converged || s.rounds.length >= MAX_ROUNDS) {
          const pts = s.converged ? Math.max(1, MAX_ROUNDS + 1 - s.rounds.length) : 0;
          s.scores = s.players.map(() => pts);
          s.won = Boolean(s.converged);
          s.done = true; return "";
        }
        s.phase = "write";
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper(s.converged ? (s.complete ? "Sincronía total en " : "Casi toda la mesa coincidió en ") + s.rounds.length + (s.rounds.length === 1 ? " ronda." : " rondas.") : "No lograron converger: la próxima sale."); },

    auto(s, r) {
      if (s.phase === "reveal") return ["next", ""];
      const pool = sampleWords.filter(word => allowed(s, word));
      return ["word", { w: Kit.pick(pool, r) || "artesanal" }];
    }
  });
})();

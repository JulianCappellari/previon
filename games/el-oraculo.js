"use strict";

/* El Oráculo: una máquina aprende tus patrones e intenta predecir lo que vas a elegir. */
(() => {
  const PICKS = 12;

  function predict(hist, r) {
    // Contexto de las últimas 2 jugadas; si no hay datos, frecuencia global; si no, azar.
    const ctx = hist.slice(-2).join("");
    const count = { L: 0, R: 0 };
    if (hist.length >= 3) for (let i = 2; i < hist.length; i++) if (hist.slice(i - 2, i).join("") === ctx) count[hist[i]]++;
    if (count.L !== count.R) return count.L > count.R ? "L" : "R";
    const g = { L: hist.filter(x => x === "L").length, R: hist.filter(x => x === "R").length };
    if (g.L !== g.R) return g.L > g.R ? "L" : "R";
    return r() < 0.5 ? "L" : "R";
  }

  Kit.register({
    id: "el-oraculo", title: "El Oráculo", category: "Experimental", color: "#dcdcf5", glyph: "🔮",
    min: 1, max: 20, time: "3–5 min", device: "1 celu que se pasa",
    summary: "Una máquina aprende tus patrones e intenta predecir tu próxima elección. Ganás cada vez que lográs sorprenderla.",
    rules: [
      "Cada persona hace 12 elecciones, una por vez: Izquierda o Derecha. Antes de cada elección el Oráculo predice lo que vas a elegir a partir de tus jugadas anteriores (patrones de las últimas dos y frecuencias).",
      "Cada vez que el Oráculo falla, sumás 1 punto. Si acierta, no sumás. La máquina empieza sin datos: sus primeras predicciones son azarosas.",
      "Gana quien más veces sorprenda al Oráculo. Intentar «ser aleatorio» es más difícil de lo que parece."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.hist = players.map(() => []); s.hits = players.map(() => 0);
      s.seat = 0; s.pred = null; s.last = null;
      s.pred = predict([], Kit.rng(s));
      return s;
    },

    view(s) {
      const n = s.players.length, seat = s.seat, k = s.hist[seat].length;
      const progress = { cur: Math.min(k + 1, PICKS), total: PICKS, label: "Elección" };
      const last = s.last ? Kit.helper(s.last) : "";
      return {
        title: s.players[seat], tag: "Elegí contra el Oráculo", progress,
        body: `${last}${Kit.callout("El Oráculo ya hizo su predicción", "Elegí sin pensarlo demasiado… o pensándolo mucho.")}<div>${Kit.btn("Izquierda", "pick", "L", "dark")}</div><div>${Kit.btn("Derecha", "pick", "R", "dark")}</div>`
      };
    },

    act(s, name, v) {
      if (name !== "pick" || !["L", "R"].includes(v)) return "Elegí Izquierda o Derecha.";
      const seat = s.seat, h = s.hist[seat];
      const ok = s.pred === v;
      h.push(v);
      if (ok) s.hits[seat]++; else s.scores[seat]++;
      s.last = s.players[seat] + ": el Oráculo predijo " + (s.pred === "L" ? "Izquierda" : "Derecha") + " y " + (ok ? "acertó." : "falló.");
      if (h.length >= PICKS) { s.seat++; if (s.seat >= s.players.length) { s.done = true; return ""; } }
      s.step++;
      s.pred = predict(s.hist[s.seat], Kit.rng(s));
      return "";
    },

    final(s) { return Kit.helper("El Oráculo acertó: " + s.players.map((p, i) => p + " " + s.hits[i] + "/" + PICKS).join(" · ") + "."); },

    auto(s, r) { return ["pick", r() < 0.5 ? "L" : "R"]; }
  });
})();

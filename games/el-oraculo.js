"use strict";

/* El Oráculo: una máquina aprende tus patrones e intenta predecir lo que vas a elegir. */
(() => {
  const PICKS = 12;

  function predict(hist, r, profile = [4, 0, 1]) {
    const votes = { L: 0, R: 0 };
    const [depth, rhythm, recency] = profile;
    for (let i = 0; i < hist.length; i++) {
      let match = 0;
      while (match < depth && i > match && hist[i - 1 - match] === hist[hist.length - 1 - match]) match++;
      let pattern = (1 << match) * (i + 2) / (hist.length + 1);
      if (rhythm && (hist.length - i) % rhythm === 0) pattern *= 2;
      votes[hist[i]] += pattern + (i === hist.length - 1 ? recency - 1 : 0);
    }
    if (Math.abs(votes.L - votes.R) > 0.001) return votes.L > votes.R ? "L" : "R";
    return r() < 0.5 ? "L" : "R";
  }

  Kit.register({
    id: "el-oraculo", title: "El Oráculo", category: "Experimental", color: "#dcdcf5", glyph: "🔮",
    min: 1, max: 20, time: "3–5 min", device: "1 celu que se pasa",
    summary: "Una máquina aprende tus patrones e intenta predecir tu próxima elección. Ganás cada vez que lográs sorprenderla.",
    rules: [
      "Cada persona juega doce elecciones. Cuando te toque, elegí Izquierda o Derecha y mirá qué había predicho el Oráculo antes de que eligieras.",
      "La máquina ajusta sus predicciones según las elecciones de cada persona. Tiene en cuenta la frecuencia con que elegís cada lado, lo último que hiciste y ritmos que se repiten.",
      "Cada vez que elige el lado contrario al tuyo, sumás un punto. Si te anticipa, esa elección no suma.",
      "Después de las doce elecciones, gana quien más veces sorprendió al Oráculo."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.hist = players.map(() => []); s.hits = players.map(() => 0);
      s.profile = Kit.scenario(s, "memoria-y-ritmo", [[3, 4, 5, 6], [2, 3, 4, 5], [1, 2, 3]]);
      s.seat = 0; s.pred = null; s.last = null;
      s.pred = predict([], Kit.rng(s), s.profile);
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
      s.pred = predict(s.hist[s.seat], Kit.rng(s), s.profile);
      return "";
    },

    final(s) { return Kit.helper("El Oráculo acertó: " + s.players.map((p, i) => p + " " + s.hits[i] + "/" + PICKS).join(" · ") + ". Al azar se espera cerca de " + PICKS / 2 + "/" + PICKS + ": por encima de eso, el Oráculo te leyó."); },

    auto(s, r) { return ["pick", r() < 0.5 ? "L" : "R"]; }
  });
})();

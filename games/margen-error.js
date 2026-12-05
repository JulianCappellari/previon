"use strict";

/* Margen de Error: respondés con un rango y podés apostar contra el rango de otra persona. Gana quien conoce los límites de lo que sabe. */
(() => {
  // Datos estables; verificar con fuente antes de publicar.
  const QS = [
    ["¿Cuántos metros mide el Obelisco de Buenos Aires?", 67.5, "m", "GCBA"],
    ["¿En qué año se fundó el Club Atlético Boca Juniors?", 1905, "año", "Club Atlético Boca Juniors"],
    ["¿En qué año se fundó el Club Atlético River Plate?", 1901, "año", "Club Atlético River Plate"],
    ["¿Cuántos metros mide el Aconcagua (aprox.)?", 6961, "m", "Instituto Geográfico Nacional"],
    ["¿Cuántos huesos tiene un cuerpo humano adulto?", 206, "huesos", "Anatomía"],
    ["¿En qué año llegó el ser humano a la Luna?", 1969, "año", "NASA"],
    ["¿En qué año cayó el Muro de Berlín?", 1989, "año", "Historia universal"],
    ["¿Cuántos kilómetros mide la Tierra de diámetro en el ecuador (aprox.)?", 12756, "km", "NASA"],
    ["¿En qué año se hundió el Titanic?", 1912, "año", "Historia universal"],
    ["¿Cuántas teclas tiene un piano estándar?", 88, "teclas", "Organología"]
  ];
  const ROUNDS = 5;
  const stakes = s => s.stakes || [1, 1, 2];

  function startQ(s) {
    s.q = s.questions?.[s.order[s.round]] || QS[s.order[s.round]];
    Kit.showDraw(s, "estimaciones", s.round);
    s.stakes = Kit.scenario(s, "riesgos-contrarios", [[2, 3, 4], [1, 2, 3], [1, 2]]);
    s.ranges = []; s.bets = []; s.cursor = 0; s.phase = "range";
  }

  function resolve(s) {
    const a = s.q[1], n = s.players.length;
    const inside = s.ranges.map(([lo, hi]) => a >= lo && a <= hi);
    const span = Math.max(1, Math.abs(a) * 0.1);
    const widths = s.ranges.map(([lo, hi]) => hi - lo);
    const best = Math.min(...widths.filter((_, i) => inside[i]), Infinity);
    if (s.adaptive) Kit.recordSkill(s, "estimacion/" + s.id, widths.filter((width, i) => inside[i] && width <= 2 * span).length, n);
    const delta = s.players.map(() => 0);
    s.ranges.forEach(([lo, hi], i) => {
      if (inside[i]) delta[i] += widths[i] === best ? 3 : 1;
      else { const dist = a < lo ? lo - a : a - hi; delta[i] -= dist > span ? 2 : 1; }
    });
    const [reward, loss, penalty] = stakes(s);
    s.bets.forEach((target, i) => {
      if (target < 0) return;
      if (!inside[target]) { delta[i] += reward; delta[target] -= penalty; } else delta[i] -= loss;
    });
    s.delta = delta; s.inside = inside;
    delta.forEach((d, i) => { s.scores[i] += d; });
    s.phase = "result";
  }

  Kit.register({
    id: "margen-error", parallel: s => s.phase === "range", title: "Margen de Error", category: "Conocimiento", color: "#e0f0ff", glyph: "🎯",
    min: 3, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Respondés con un rango en vez de un número. Un rango angosto da mucho, uno enorme es seguro pero da poco, y podés apostar contra el rango de otra persona.",
    rules: [
      "Lean la misma pregunta numérica. En privado, escribí un mínimo y un máximo que creas que encierran la respuesta. El valor verdadero todavía no se muestra.",
      "Cuando todos cargan su rango, se publican los intervalos. Ahora podés apostar a que el de otra persona deja la cifra afuera, o pasar. Mirá lo que paga esa apuesta antes de elegir.",
      "Entre los rangos que sí contienen la cifra, el más angosto suma tres y los demás suman uno. Quedar afuera resta uno, o dos si te alejaste demasiado.",
      "La ronda muestra la cifra y resuelve los rangos y las apuestas juntos. Gana quien sume más en las cinco preguntas."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const bank = [...QS, ...Kit.numericalCases("interval")];
      s.adaptive = true;
      const selected = Kit.planIndexes(s, "estimaciones", bank, ROUNDS, undefined, undefined, Kit.numericalPriority(s));
      s.questions = selected.map(index => bank[index]);
      s.order = s.questions.map((_, index) => index);
      s.round = 0;
      startQ(s);
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.round + 1, total: ROUNDS, label: "Pregunta" };
      const q = Kit.callout("Pregunta (" + s.q[2] + ")", s.q[0]);
      const [reward, loss, penalty] = stakes(s);
      const risk = Kit.helper("Apuesta en contra · +" + reward + " si acertás, −" + loss + " si fallás. Si acertás, el rango cuestionado pierde " + penalty + ".");
      if (s.phase === "range") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu rango", progress, private: seat,
          body: `${q}${risk}${Kit.form("range", Kit.field("lo", "Mínimo", `type="number" step="any" required`) + Kit.field("hi", "Máximo", `type="number" step="any" required`), "Sellar")}`
        };
      }
      if (s.phase === "bet") {
        const seat = s.cursor;
        const list = s.ranges.map(([lo, hi], i) => `<li>${Kit.esc(s.players[i])}: ${lo} a ${hi}</li>`).join("");
        const opts = [{ value: -1, label: "No apuesto" }, ...s.players.map((p, i) => ({ value: i, label: p + " (" + s.ranges[i][0] + " a " + s.ranges[i][1] + ")" })).filter(o => o.value !== seat)];
        return {
          title: "Apuestas en contra", tag: "Turno de " + s.players[seat], progress,
          body: `${q}${risk}<ul>${list}</ul>${Kit.form("bet", Kit.choices("t", s.players[seat] + ": ¿contra qué rango apostás que NO contiene la respuesta?", opts, "-1", false), "Confirmar")}`
        };
      }
      return {
        title: "Resultado", tag: "Respuesta: " + s.q[1] + " " + s.q[2], progress,
        body: `${Kit.helper(s.q[3])}<ul>${s.players.map((p, i) => `<li>${Kit.esc(p)}: ${s.ranges[i][0]} a ${s.ranges[i][1]} ${s.inside[i] ? "✔" : "✘"} ${s.bets[i] >= 0 ? "· apostó contra " + Kit.esc(s.players[s.bets[i]]) : ""}</li>`).join("")}</ul>
          ${Kit.scoreList(s.players, s.delta, v => (v > 0 ? "+" : "") + v)}<div>${Kit.btn(s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente", "next")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "range" && name === "range") {
        const lo = Number(v.lo), hi = Number(v.hi);
        if (v.lo === "" || v.hi === "" || !Number.isFinite(lo) || !Number.isFinite(hi)) return "Cargá mínimo y máximo.";
        if (lo > hi) return "El mínimo no puede ser mayor que el máximo.";
        s.ranges[s.cursor] = [lo, hi]; s.cursor++;
        if (s.cursor >= n) { s.phase = "bet"; s.cursor = 0; }
        return "";
      }
      if (s.phase === "bet" && name === "bet") {
        const t = Number(v.t);
        if (!Number.isInteger(t) || !(t === -1 || (t >= 0 && t < n && t !== s.cursor))) return "Elegí una opción válida.";
        s.bets[s.cursor] = t; s.cursor++;
        if (s.cursor >= n) resolve(s);
        return "";
      }
      if (s.phase === "result" && name === "next") {
        s.round++;
        if (s.round >= ROUNDS) { s.done = true; return ""; }
        startQ(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Los puntos negativos son los «castigos»: se pagan como acuerde el grupo (o no se pagan)."); },

    auto(s, r) {
      if (s.phase === "result") return ["next", ""];
      if (s.phase === "range") { const a = s.q[1], w = Math.abs(a) * (0.05 + r()); return ["range", { lo: String(a - w * r()), hi: String(a + w * r()) }]; }
      const others = Kit.others(s.players.length, s.cursor);
      return ["bet", { t: String(r() < 0.5 ? -1 : Kit.pick(others, r)) }];
    }
  });
})();

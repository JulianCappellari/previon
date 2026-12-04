"use strict";

/* Paciente Cero: contagio con traidores que se propaga con los brindis reales de la noche. */
(() => {
  const ROUNDS = 3, RATE = 0.5, FALSE_NEG = 0.2;

  Kit.register({
    id: "paciente-cero", title: "Paciente Cero", category: "Experimental", color: "#d9f5e3", glyph: "🦠",
    min: 6, max: 15, time: "45–60 min (de fondo)", device: "1 celu que se pasa",
    summary: "Un contagio se propaga con los brindis reales de la noche. Se deduce quién es el Paciente Cero a partir del registro público.",
    rules: [
      "Un jugador al azar es el Paciente Cero y lo sabe. Durante la noche la gente brinda de verdad (con lo que tenga en el vaso, agua incluida: el alcohol es opcional). Cada tanto la mesa registra en el celu qué pares brindaron.",
      "Cada brindis entre una persona infectada y una sana contagia con 50 % de probabilidad. Cada tanda hay un momento en que cada persona mira su estado en privado (si está infectada pasa al equipo infectado) y puede usar su único test sobre otra persona: el resultado es privado y tiene 20 % de falsos negativos.",
      "El registro de brindis es público, pero nunca quién está infectado. Después de 3 tandas, todos votan quién fue el Paciente Cero. Si lo encuentran (mayoría) ganan los sanos; si no, o si los infectados superan los dos tercios, ganan los infectados. El equipo perdedor «toma» (castigo configurable)."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.p0 = Kit.int(r, players.length);
      s.inf = players.map((_, i) => i === s.p0);
      s.log = []; s.tests = players.map(() => true); s.testLog = [];
      s.round = 0; s.phase = "log"; s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: Math.min(s.round + 1, ROUNDS), total: ROUNDS, label: "Tanda" };
      const sel = (name, label) => `<label class="field">${Kit.esc(label)}<select name="${name}">${s.players.map((p, i) => `<option value="${i}">${Kit.esc(p)}</option>`).join("")}</select></label>`;
      const logHtml = s.log.length ? `<ol>${s.log.map(l => `<li>${Kit.esc(l)}</li>`).join("")}</ol>` : Kit.helper("Todavía no hay brindis registrados.");
      if (s.phase === "log") {
        return { title: "Registro de brindis", tag: "Tanda " + (s.round + 1), progress, body: `<h2>Registro público</h2>${logHtml}${Kit.helper("Registren cada brindis real. Cuando termine la tanda, cierren el registro.")}${Kit.form("toast", sel("a", "Brindó…") + sel("b", "…con"), "Registrar brindis", Kit.btn("Cerrar tanda", "close", "", "outline"))}` };
      }
      if (s.phase === "check") {
        const seat = s.cursor;
        return { title: s.players[seat], tag: "Tu estado", progress, private: seat, body: `${Kit.callout("Estado", s.inf[seat] ? "Estás INFECTADO." : "Estás sano.")}${s.tests[seat] ? Kit.form("test", `<label class="field">Usar tu test sobre<select name="t"><option value="-1">No usar ahora</option>${s.players.map((p, i) => i !== seat ? `<option value="${i}">${Kit.esc(p)}</option>` : "").join("")}</select></label>`, "Confirmar") : `<div>${Kit.btn("Entendido", "ack")}</div>`}` };
      }
      if (s.phase === "testres") {
        const seat = s.cursor;
        return { title: s.players[seat], tag: "Resultado del test", progress, private: seat, body: `${Kit.callout("Test sobre " + s.players[s.tgt], s.testResult ? "POSITIVO" : "NEGATIVO")}${Kit.helper("El test tiene un 20 % de falsos negativos.")}<div>${Kit.btn("Entendido", "ack")}</div>` };
      }
      const seat = s.cursor;
      return { title: s.players[seat], tag: "¿Quién fue el Paciente Cero?", private: seat, body: `<h2>Registro público</h2>${logHtml}${Kit.form("vote", Kit.choices("p", "Tu voto", s.players.map((p, i) => ({ value: i, label: p })).filter(o => o.value !== seat), undefined, false), "Votar")}` };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "log" && name === "toast") {
        const a = Number(v.a), b = Number(v.b);
        if (!(a >= 0 && a < n && b >= 0 && b < n) || a === b) return "Elegí dos personas distintas.";
        s.log.push("Tanda " + (s.round + 1) + ": " + s.players[a] + " brindó con " + s.players[b]);
        if (s.inf[a] !== s.inf[b] && Kit.rng(s)() < RATE) { s.inf[s.inf[a] ? b : a] = true; }
        s.step++;
        return "";
      }
      if (s.phase === "log" && name === "close") { s.phase = "check"; s.cursor = 0; return ""; }
      const next = () => {
        s.cursor++;
        if (s.cursor >= n) {
          s.round++; s.cursor = 0;
          if (s.round >= ROUNDS) s.phase = "vote"; else s.phase = "log";
        } else s.phase = "check";
      };
      if (s.phase === "check" && (name === "ack" || name === "test")) {
        if (name === "test") {
          const t = Number(v.t);
          if (t === -1) { next(); return ""; }
          if (!(t >= 0 && t < n) || t === s.cursor) return "Elegí a alguien más.";
          s.tests[s.cursor] = false; s.tgt = t;
          s.testResult = s.inf[t] && Kit.rng(s)() >= FALSE_NEG;
          s.step++;
          s.phase = "testres";
          return "";
        }
        next(); return "";
      }
      if (s.phase === "testres" && name === "ack") { next(); return ""; }
      if (s.phase === "vote" && name === "vote") {
        const p = Number(v.p);
        if (!(p >= 0 && p < n && p !== s.cursor)) return "Elegí a alguien.";
        (s.votes = s.votes || []).push(p); s.cursor++;
        if (s.cursor >= n) {
          const c = {}; s.votes.forEach(x => { c[x] = (c[x] || 0) + 1; });
          const top = Math.max(...Object.values(c)); const tied = Object.keys(c).filter(k => c[k] === top);
          s.found = tied.length === 1 && Number(tied[0]) === s.p0;
          const infN = s.inf.filter(Boolean).length;
          s.healthyWin = s.found && infN <= (2 * n) / 3;
          s.players.forEach((_, i) => { const mine = s.inf[i] ? !s.healthyWin : s.healthyWin; s.scores[i] = mine ? 4 : -2; });
          s.done = true;
        }
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper((s.healthyWin ? "Ganaron los sanos. " : "Ganaron los infectados. ") + "El Paciente Cero era " + s.players[s.p0] + ". Infectados al final: " + s.players.filter((_, i) => s.inf[i]).join(", ") + "."); },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "log") { if (r() < 0.5 && s.log.length < 12) { const a = Kit.int(r, n); return ["toast", { a: String(a), b: String((a + 1 + Kit.int(r, n - 1)) % n) }]; } return ["close", ""]; }
      if (s.phase === "check") return s.tests[s.cursor] && r() < 0.5 ? ["test", { t: String(Kit.pick(Kit.others(n, s.cursor), r)) }] : s.tests[s.cursor] ? ["test", { t: "-1" }] : ["ack", ""];
      if (s.phase === "testres") return ["ack", ""];
      return ["vote", { p: String(Kit.pick(Kit.others(n, s.cursor), r)) }];
    }
  });
})();

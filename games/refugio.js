"use strict";

/* Refugio: el grupo sobrevive seis noches con raciones limitadas. Cada noche dos exploradores informan, pero hay un saboteador. */
(() => {
  const NIGHTS = 6;
  const defaultNight = [4, -2, 0, .25];
  const nightPlan = s => s.terrain || defaultNight;

  function startNight(s) {
    const r = Kit.rng(s), n = s.players.length;
    s.terrain = Kit.scenario(s, "terreno-v2", [[4, 5, 6, 7], [-2, -3, -4, -5], [0, 1, 2], [.15, .25, .35, .45]]);
    s.safe = Kit.int(r, 2);
    s.fog = r() < .35;
    s.spotters = Kit.take(s, "distribucion-sondeos", [1, 2, 3]);
    const first = (s.night * 2) % n;
    s.scouts = [first, (first + s.spotters) % n];
    s.reports = []; s.cursor = 0; s.phase = "scout";
    s.votes = [];
  }

  function endNight(s) {
    const r = Kit.rng(s), n = s.players.length;
    const c = [0, 0];
    s.votes.forEach(v => { c[v]++; });
    s.route = c[0] === c[1] ? Kit.int(r, 2) : Number(c[1] > c[0]);
    s.goodRoute = s.route === s.safe;
    const [gain, loss, extra] = nightPlan(s);
    s.rations += s.goodRoute ? gain : loss;
    s.rations -= Math.ceil(n / 2) + extra;
    s.phase = "result";
  }

  Kit.register({
    id: "refugio", parallel: s => ["role", "vote", "accuse"].includes(s.phase), title: "Refugio", category: "Cooperación", color: "#e4ead8", glyph: "🏚️",
    min: 5, max: 10, time: "40–60 min", device: "1 celu que se pasa",
    summary: "El grupo sobrevive seis noches con raciones limitadas. Cada noche dos exploradores informan por qué ruta salir, pero uno del grupo es saboteador.",
    rules: [
      "El grupo tiene una reserva de raciones para seis noches. Miren cuánto consume la mesa y cuántas raciones quedan. Una persona recibe en secreto el rol de saboteador.",
      "Cada noche hay dos rutas. Los exploradores del turno ven información privada y cuentan qué ruta recomiendan. Con niebla hasta un explorador honesto puede tener un dato equivocado.",
      "Todos votan en secreto qué ruta tomar. Lean el costo y lo que puede aportar cada ruta antes de decidir. El resultado se aplica a la reserva del refugio.",
      "Los honestos cobran si el refugio llega al final y tienen un bono si identifican al saboteador en la votación. Si el refugio cae, cobra el saboteador."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.saboteur = Kit.int(r, players.length);
      s.rations = players.length * 2; s.night = 0; s.fell = false;
      s.phase = "role"; s.cursor = 0;
      startNight(s); s.phase = "role";
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: Math.min(s.night + 1, NIGHTS), total: NIGHTS, label: "Noche" };
      const [gain, loss, extra] = nightPlan(s);
      const state = Kit.helper("Raciones: " + s.rations + " · Consumo de hoy: " + (Math.ceil(n / 2) + extra) +
        " · Ruta segura +" + gain + " · Peligrosa " + loss);
      if (s.phase === "role") {
        const seat = s.cursor;
        return { title: s.players[seat], tag: "Tu rol", private: seat, body: `${Kit.callout(seat === s.saboteur ? "Sos el saboteador" : "Sos del refugio", seat === s.saboteur ? "Querés que el refugio se quede sin raciones. Como explorador, informá la ruta equivocada." : "Querés que el refugio sobreviva y descubrir al saboteador.")}<div>${Kit.btn("Entendido", "ack")}</div>` };
      }
      if (s.phase === "scout") {
        const seat = s.scouts[s.cursor];
        const lie = seat === s.saboteur;
        const shown = lie ? 1 - s.safe : (s.fog && s.noise && s.noise[s.cursor] ? 1 - s.safe : s.safe);
        return {
          title: s.players[seat], tag: "Explorador de la noche " + (s.night + 1), progress, private: seat,
          body: `${s.fog ? Kit.helper("Niebla. Probabilidad de error por informe honesto · " + Math.round(nightPlan(s)[3] * 100) + " %.") : ""}${Kit.callout("Lo que ves", "La ruta " + (shown === 0 ? "A" : "B") + " parece la segura.")}${lie ? Kit.helper("Sabés la verdad: la segura es la " + (s.safe === 0 ? "A" : "B") + ".") : ""}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "talk") {
        return { title: "Informe de los exploradores", tag: s.scouts.map(i => s.players[i]).join(" y "), progress, body: `${state}${s.fog ? Kit.helper("Hay niebla: los informes pueden estar equivocados.") : ""}${Kit.callout("Discutan", "Los exploradores cuentan en voz alta qué ruta ven segura. Después se vota.")}${Kit.timer(45, "Debatir")}<div>${Kit.btn("A votar", "ack")}</div>` };
      }
      if (s.phase === "vote") {
        const seat = s.cursor;
        return { title: s.players[seat], tag: "Tu voto de ruta", progress, private: seat, body: Kit.form("vote", Kit.choices("r", "Ruta", [{ value: 0, label: "Ruta A" }, { value: 1, label: "Ruta B" }], undefined, true), "Votar") };
      }
      if (s.phase === "result") {
        return { title: s.goodRoute ? "Ruta segura" : "Ruta peligrosa", tag: "Noche " + (s.night + 1), progress, body: `${state}<div>${Kit.btn(s.rations < 0 || s.night + 1 >= NIGHTS ? "Al juicio final" : "Siguiente noche", "next")}</div>` };
      }
      const seat = s.cursor;
      return { title: s.players[seat], tag: "¿Quién era el saboteador?", progress, private: seat, body: Kit.form("accuse", Kit.choices("p", "Tu voto", s.players.map((p, i) => ({ value: i, label: p })).filter(o => o.value !== seat), undefined, false), "Acusar") };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "role" && name === "ack") { s.cursor++; if (s.cursor >= n) { s.phase = "scout"; s.cursor = 0; s.noise = [0, 1].map(() => Kit.rng(s)() < nightPlan(s)[3]); } return ""; }
      if (s.phase === "scout" && name === "ack") { s.cursor++; if (s.cursor >= 2) s.phase = "talk"; return ""; }
      if (s.phase === "talk" && name === "ack") { s.phase = "vote"; s.cursor = 0; return ""; }
      if (s.phase === "vote" && name === "vote") {
        const x = Number(v.r);
        if (!(x === 0 || x === 1)) return "Elegí una ruta.";
        s.votes.push(x); s.cursor++;
        if (s.cursor >= n) endNight(s);
        return "";
      }
      if (s.phase === "result" && name === "next") {
        if (s.rations < 0) { s.fell = true; s.phase = "accuse"; s.cursor = 0; s.acc = []; return ""; }
        s.night++;
        if (s.night >= NIGHTS) { s.phase = "accuse"; s.cursor = 0; s.acc = []; return ""; }
        startNight(s); s.noise = [0, 1].map(() => Kit.rng(s)() < nightPlan(s)[3]);
        return "";
      }
      if (s.phase === "accuse" && name === "accuse") {
        const p = Number(v.p);
        if (!(p >= 0 && p < n && p !== s.cursor)) return "Elegí a alguien.";
        s.acc.push(p); s.cursor++;
        if (s.cursor >= n) {
          s.caught = s.acc.filter(a => a === s.saboteur).length > (n - 1) / 2;
          s.players.forEach((_, i) => {
            if (i === s.saboteur) s.scores[i] = s.fell ? 5 : 0;
            else s.scores[i] = (s.fell ? 0 : 3) + (s.caught ? 3 : 0);
          });
          s.done = true;
        }
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper((s.fell ? "El refugio cayó. " : "El refugio sobrevivió. ") + "El saboteador era " + s.players[s.saboteur] + (s.caught ? " y lo descubrieron." : " y no lo descubrieron.")); },

    auto(s, r) {
      if (["role", "scout", "talk", "result"].includes(s.phase)) return [s.phase === "result" ? "next" : "ack", ""];
      if (s.phase === "vote") return ["vote", { r: String(Kit.int(r, 2)) }];
      return ["accuse", { p: String(Kit.pick(Kit.others(s.players.length, s.cursor), r)) }];
    }
  });
})();

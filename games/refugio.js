"use strict";

/* Refugio: el grupo sobrevive seis noches con raciones limitadas. Cada noche dos exploradores informan, pero hay un saboteador. */
(() => {
  const NIGHTS = 6;

  function startNight(s) {
    const r = Kit.rng(s), n = s.players.length;
    s.safe = Kit.int(r, 2);
    s.fog = r() < 0.3;
    s.scouts = [(s.night * 2) % n, (s.night * 2 + 1) % n];
    s.reports = []; s.cursor = 0; s.phase = "scout";
    s.votes = [];
  }

  function endNight(s) {
    const r = Kit.rng(s), n = s.players.length;
    const c = [0, 0];
    s.votes.forEach(v => { c[v]++; });
    s.route = c[0] >= c[1] ? 0 : 1;
    s.goodRoute = s.route === s.safe;
    s.rations += s.goodRoute ? 4 : -2;
    s.rations -= Math.ceil(n / 2);
    s.phase = "result";
  }

  Kit.register({
    id: "refugio", title: "Refugio", category: "Cooperación", color: "#e4ead8", glyph: "🏚️",
    min: 5, max: 10, time: "40–60 min", device: "1 celu que se pasa",
    summary: "El grupo sobrevive seis noches con raciones limitadas. Cada noche dos exploradores informan por qué ruta salir, pero uno del grupo es saboteador.",
    rules: [
      "Hay un Refugio con raciones. Cada noche se consumen la mitad de las personas (redondeado hacia arriba). Sobreviven si después de 6 noches las raciones no bajaron de 0. En secreto, una persona es el saboteador.",
      "Cada noche hay dos rutas, una segura y una peligrosa. Dos exploradores (rotan) ven en privado cuál es la segura y la informan en voz alta. Si hay niebla, el informe de un explorador honesto puede estar equivocado. Después todos votan en secreto una ruta.",
      "La ruta segura suma 4 raciones y la peligrosa resta 2. Al final votan quién era el saboteador: si el refugio sobrevivió ganan los honestos (3), y si además lo descubrieron suman 3 más; si cayó, gana el saboteador (5)."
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
      const state = Kit.helper("Raciones: " + s.rations + " · Consumo por noche: " + Math.ceil(n / 2));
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
          body: `${s.fog ? Kit.helper("Hay niebla: lo que ves puede estar equivocado.") : ""}${Kit.callout("Lo que ves", "La ruta " + (shown === 0 ? "A" : "B") + " parece la segura.")}${lie ? Kit.helper("Sabés la verdad: la segura es la " + (s.safe === 0 ? "A" : "B") + ".") : ""}<div>${Kit.btn("Entendido", "ack")}</div>`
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
      if (s.phase === "role" && name === "ack") { s.cursor++; if (s.cursor >= n) { s.phase = "scout"; s.cursor = 0; s.noise = [Kit.rng(s)() < 0.25, Kit.rng(s)() < 0.25]; } return ""; }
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
        startNight(s); s.noise = [Kit.rng(s)() < 0.25, Kit.rng(s)() < 0.25];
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

"use strict";

/* El Congreso: leyes, agendas secretas y votos que se compran con favores. */
(() => {
  const TYPES = ["Economía", "Seguridad", "Cultura", "Ambiente"];
  const BILLS = [
    ["Reducción de impuestos a los comercios", 0], ["Fondo para pymes", 0], ["Nuevo impuesto a las apuestas online", 0], ["Subsidio al transporte", 0],
    ["Más patrulleros en los barrios", 1], ["Cámaras en las plazas", 1], ["Reforma del código de tránsito", 1], ["Línea de emergencia vecinal", 1],
    ["Festival nacional de cine", 2], ["Becas para artistas jóvenes", 2], ["Feriado para el cumpleaños del mate", 2], ["Museo del fútbol", 2],
    ["Prohibición de bolsas plásticas", 3], ["Plan de forestación urbana", 3], ["Energía solar en escuelas", 3], ["Limpieza de arroyos", 3],
    ["Rebaja de aranceles a insumos productivos", 0], ["Crédito para talleres familiares", 0], ["Impuesto a la compra de dólares", 0], ["Exención para comercios de barrio", 0], ["Policía comunitaria por cuadras", 1], ["Alarmas vecinales conectadas", 1], ["Iluminación en pasos peatonales", 1], ["Registro de bicicletas", 1], ["Biblioteca ambulante nacional", 2], ["Semana del teatro independiente", 2], ["Orquestas escolares en cada provincia", 2], ["Murales en estaciones de tren", 2], ["Reciclaje obligatorio en edificios", 3], ["Techos verdes en escuelas", 3], ["Prohibición de globos de helio", 3], ["Protección de humedales urbanos", 3]
  ];
  const ROUNDS = 6, START = 5, MAXSPEND = 3;
  const defaultQuorum = [1, 2, MAXSPEND];
  const rulesOf = s => s.quorum || defaultQuorum;
  const voteLimit = (s, i) => Math.min(rulesOf(s)[2], s.fav[i]);
  const quorumText = s => {
    const [numerator, denominator, limit] = rulesOf(s);
    return "El Sí necesita superar " + Math.floor(numerator * 100 / denominator) + " % del peso total. Podés gastar hasta " + limit + " favores.";
  };

  function startRound(s) {
    s.bill = s.order[s.round];
    Kit.showDraw(s, "proyectos", s.round);
    s.quorum = Kit.scenario(s, "quorums", [[[1, 2], [3, 5], [2, 3], [3, 4]], [2, 3, 4]]).flat();
    s.cursor = 0; s.commits = []; s.phase = "talk";
  }

  Kit.register({
    id: "congreso", title: "El Congreso", category: "Estrategia", color: "#e8e0f5", glyph: "🏛️",
    min: 4, max: 8, time: "25–35 min", device: "1 celu que se pasa",
    summary: "Cada persona es un legislador con una agenda secreta. Se aprueban leyes con votos, favores y promesas que se pueden romper.",
    rules: [
      "Cada legislador recibe en secreto una agenda: dos tipos de ley que quiere aprobar (+3 cada una) y un tipo que quiere frenar (−3 si se aprueba). Todos arrancan con 5 favores.",
      "Cada ronda se debate un proyecto de un tipo (Economía, Seguridad, Cultura o Ambiente). Se negocia en voz alta, se prometen cosas, y después cada persona vota en secreto Sí o No y puede gastar hasta 3 favores para darle más peso a su voto (peso = 1 + favores gastados).",
      "Cada proyecto anuncia la proporción que el Sí tiene que superar y el tope de favores por persona. Si pasa, quienes quieren ese tipo suman 3 y quienes lo odian restan 3. Si se rechaza, quienes lo querían restan 1. Cada favor sobrante vale 1."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.order = Kit.planIndexes(s, "proyectos", BILLS, ROUNDS);
      s.agenda = players.map(() => { const t = Kit.shuffle([0, 1, 2, 3], r); return { like: [t[0], t[1]], hate: t[2] }; });
      s.fav = players.map(() => START);
      s.round = 0; s.view = 0; s.phase = "agenda"; s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: Math.min(s.round + 1, ROUNDS), total: ROUNDS, label: "Proyecto" };
      if (s.phase === "agenda") {
        const seat = s.cursor, a = s.agenda[seat];
        return { title: s.players[seat], tag: "Tu agenda secreta", private: seat, body: `${Kit.callout("Querés aprobar", TYPES[a.like[0]] + " y " + TYPES[a.like[1]])}${Kit.callout("Querés frenar", TYPES[a.hate])}<div>${Kit.btn("Entendido", "ack")}</div>` };
      }
      const b = BILLS[s.bill];
      const status = Kit.helper(quorumText(s)) + Kit.helper("Favores: " + s.players.map((p, i) => p + " " + s.fav[i]).join(" · "));
      if (s.phase === "talk") {
        return { title: b[0], tag: "Tipo: " + TYPES[b[1]], progress, body: `${status}${Kit.callout("Negocien", "Prometan, convenzan, amenacen (con humor). Después cada persona vota en secreto.")}${Kit.timer(60, "Negociar")}<div>${Kit.btn("A votar", "ack")}</div>` };
      }
      if (s.phase === "vote") {
        const seat = s.cursor;
        return { title: s.players[seat], tag: b[0] + " (" + TYPES[b[1]] + ")", progress, private: seat, body: `${Kit.helper(quorumText(s) + " Tenés " + s.fav[seat] + " favores.")}${Kit.form("vote", Kit.choices("v", "Tu voto", [{ value: "yes", label: "Sí" }, { value: "no", label: "No" }], undefined, true) + Kit.field("f", "Favores a gastar (0 a " + voteLimit(s, seat) + ")", `type="number" min="0" max="${voteLimit(s, seat)}" value="0" inputmode="numeric"`), "Votar")}` };
      }
      return { title: s.passed ? "Ley aprobada" : "Proyecto rechazado", tag: b[0], progress, body: `${Kit.helper("Peso Sí: " + s.w[0] + " · Peso No: " + s.w[1])}${status}${Kit.scoreList(s.players, s.scores)}<div>${Kit.btn(s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente proyecto", "next")}</div>` };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "agenda" && name === "ack") { s.cursor++; if (s.cursor >= n) startRound(s); return ""; }
      if (s.phase === "talk" && name === "ack") { s.phase = "vote"; s.cursor = 0; return ""; }
      if (s.phase === "vote" && name === "vote") {
        const f = v.f === "" || v.f == null ? 0 : Number(v.f);
        if (!["yes", "no"].includes(v.v)) return "Elegí Sí o No.";
        if (!Number.isInteger(f) || f < 0 || f > voteLimit(s, s.cursor)) return "Favores inválidos.";
        s.commits[s.cursor] = { v: v.v, f }; s.fav[s.cursor] -= f; s.cursor++;
        if (s.cursor >= n) {
          s.w = [0, 0];
          s.commits.forEach(c => { s.w[c.v === "yes" ? 0 : 1] += 1 + c.f; });
          const [numerator, denominator] = rulesOf(s);
          s.passed = denominator * s.w[0] > numerator * (s.w[0] + s.w[1]);
          const t = BILLS[s.bill][1];
          s.agenda.forEach((a, i) => {
            if (s.passed) { if (a.like.includes(t)) s.scores[i] += 3; if (a.hate === t) s.scores[i] -= 3; }
            else if (a.like.includes(t)) s.scores[i] -= 1;
          });
          s.phase = "result";
        }
        return "";
      }
      if (s.phase === "result" && name === "next") {
        s.round++;
        if (s.round >= ROUNDS) { s.players.forEach((_, i) => { s.scores[i] += s.fav[i]; }); s.done = true; return ""; }
        startRound(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return `<h2>Agendas reveladas</h2><ul>${s.players.map((p, i) => `<li><strong>${Kit.esc(p)}</strong>: quería ${TYPES[s.agenda[i].like[0]]} y ${TYPES[s.agenda[i].like[1]]}; frenar ${TYPES[s.agenda[i].hate]}.</li>`).join("")}</ul>`; },

    auto(s, r) {
      if (s.phase === "agenda" || s.phase === "talk") return ["ack", ""];
      if (s.phase === "vote") return ["vote", { v: r() < 0.5 ? "yes" : "no", f: String(Kit.int(r, voteLimit(s, s.cursor) + 1)) }];
      return ["next", ""];
    }
  });
})();

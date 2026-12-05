"use strict";

/* Previsible: ganás si algunos te predicen, pero no todos. Cada persona elige y además predice lo que elegirán los demás. */
(() => {
  const PROMPTS = [
    ["Si solo pudieras comer una cosa toda la vida…", ["Pizza", "Milanesa", "Asado", "Empanadas"]],
    ["Vacaciones de ensueño:", ["Playa", "Montaña", "Ciudad", "Campo"]],
    ["Superpoder:", ["Volar", "Invisibilidad", "Leer mentes", "Viajar en el tiempo"]],
    ["Un domingo ideal es…", ["Dormir", "Asado con amigos", "Peli en casa", "Salir a caminar"]],
    ["Para una cena importante, llevás…", ["Vino", "Postre", "Flores", "Nada"]],
    ["En un viaje en auto, ¿qué sos?", ["Copiloto", "Dueño del volante", "Durmiente", "DJ"]],
    ["Un amigo cancela un plan hace cinco minutos. ¿Qué hacés primero?", ["Busco reemplazo", "Propongo otra fecha", "Me quedo y cocino", "Salgo igual"]],
    ["En una discusión de dos amigos, ¿qué harías?", ["Pregunto por separado", "Pido que se escuchen", "Espero que se arreglen", "Cambio de tema"]],
    ["¿Qué tarea agarrás cuando hay que ordenar?", ["Platos", "Mesa", "Piso", "Guardar sobras"]],
    ["Si el grupo tiene una tarde libre, ¿qué proponés?", ["Algo al aire libre", "Un juego de mesa", "Ir a comer", "Visitar un lugar nuevo"]],
    ["¿Qué perdonás más fácil en una juntada?", ["Una llegada tarde", "Que falte comida", "Una mala playlist", "Un cambio de lugar"]],
    ["Un asado sin…", ["Chimichurri", "Ensalada", "Pan", "Vino"]],
    ["Una salida con amigos:", ["Cine", "Bar", "Plaza", "Casa de alguien"]],
    ["Un animal para ser:", ["Perro", "Gato", "Águila", "Delfín"]],
    ["Si pudieras vivir en otra época:", ["Medieval", "Años 80", "Futuro", "Antigua Roma"]],
    ["Un domingo ideal:", ["Siesta", "Fútbol", "Cocinar", "Salir de paseo"]],
    ["Superhéroe favorito:", ["Batman", "Spider-Man", "Superman", "Mujer Maravilla"]],
    ["Una bebida para brindar:", ["Fernet", "Cerveza", "Vino", "Champagne"]],
    ["Un deporte para practicar:", ["Fútbol", "Tenis", "Natación", "Básquet"]],
    ["Estación del año:", ["Verano", "Otoño", "Invierno", "Primavera"]],
    ["Un viaje en tren por:", ["Europa", "Patagonia", "Japón", "Norteamérica"]],
    ["Un postre irresistible:", ["Flan", "Chocotorta", "Helado", "Torta de chocolate"]],
    ["Para no aburrirte:", ["Música", "Series", "Libros", "Videojuegos"]],
    ["Un super sentido:", ["Vista", "Oído", "Olfato", "Tacto"]],
    ["Mascota ideal:", ["Perro grande", "Gato", "Tortuga", "Pez"]],
    ["Elegí un color:", ["Azul", "Rojo", "Verde", "Amarillo"]],
    ["Una comida de madrugada:", ["Pizza", "Sándwich", "Medialunas", "Hamburguesa"]],
    ["Una película para ver mil veces:", ["Comedia", "Terror", "Acción", "Animación"]],
    ["Para perder el tiempo:", ["Redes", "Dormir", "Caminar", "Jugar a las cartas"]],
    ["Una ciudad para visitar:", ["Roma", "Nueva York", "Tokio", "Río de Janeiro"]],
    ["Un talento escondido:", ["Cantar", "Cocinar", "Dibujar", "Bailar"]]
  ];
  const ROUNDS = 4;
  const aim = s => s.targets?.[s.round];

  Kit.register({
    id: "previsible", title: "Previsible", category: "Psicología", color: "#ffd9ec", glyph: "🔮",
    min: 4, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Ganás si algunos te predicen, pero no todos: hay que ser conocido sin ser transparente.",
    rules: [
      "Cada ronda plantea una pregunta con cuatro opciones y te dice cuántas personas sería ideal que te adivinen.",
      "Elegí tu respuesta en privado. En el mismo turno, pronosticá cuál de las cuatro va a elegir cada una de las otras personas.",
      "Cada predicción tuya correcta suma un punto. Además, si la cantidad de personas que acertó tu elección coincide con el objetivo, sumás cuatro.",
      "Quedar a uno del objetivo puede dar un punto si todavía dividiste a la mesa. La app compara las predicciones al final de cada pregunta. Gana quien sume más en las cuatro."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.order = Kit.drawIndexes(s, "situaciones", PROMPTS, ROUNDS);
      s.targets = Kit.draw(s, "objetivos-de-prediccion", Array.from({ length: players.length - 2 }, (_, i) => i + 1), Math.min(ROUNDS, players.length - 2));
      if (s.targets.length < ROUNDS) s.targets = Array.from({ length: ROUNDS }, (_, i) => s.targets[i % s.targets.length]);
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
        body: Kit.form("turn", `${Kit.callout("Pregunta", q)}${aim(s) ? Kit.helper("Para sumar 4, buscá que te acierten " + aim(s) + " de " + (n - 1) + " rivales.") : ""}${field}${predicts}`, "Confirmar")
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
            const target = aim(s);
            if (s.hits[i] >= 1 && s.hits[i] <= n - 2) {
              s.scores[i] += target ? s.hits[i] === target ? 4 : Number(Math.abs(s.hits[i] - target) === 1) : 2;
            }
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

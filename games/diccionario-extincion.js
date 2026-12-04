"use strict";

/* Diccionario en Extinción: Tabú donde cada palabra que dice el explicador queda enterrada para el resto de la partida. */
(() => {
  const WORDS = ["Heladera", "Colectivo", "Mate", "Pelota", "Guitarra", "Paraguas", "Ascensor", "Bufanda", "Cumpleaños", "Bicicleta", "Teléfono", "Almohada", "Espejo", "Semáforo", "Dentista",
    "Panadería", "Microondas", "Zapatillas", "Vacaciones", "Escalera", "Reloj", "Billetera", "Linterna", "Cafetera", "Terraza", "Mochila", "Peluquero", "Fogón", "Pasaporte", "Despertador", "Cuaderno", "Taxi", "Champú", "Cuchara", "Heladería", "Estufa", "Rompecabezas", "Sombrero", "Alfombra", "Termo", "Colchón", "Maceta", "Tijera", "Lapicera", "Escritorio", "Abanico", "Ventana", "Cartero", "Panchería", "Candado", "Brújula", "Mapa", "Auriculares", "Cargador", "Calesita", "Piscina", "Garrafa", "Farmacia", "Cortina", "Tostadora"];
  const TURNS_EACH = 2;
  const FREE = new Set(["el", "la", "los", "las", "un", "una", "de", "del", "al", "a", "en", "y", "o", "que", "es", "se", "lo", "con", "por", "para", "no", "si", "su", "mi", "tu", "como", "pero", "te", "me"]);
  const stem = w => { const x = Kit.norm(w).replace(/[^a-z0-9ñ]/g, ""); return x.length > 4 ? x.replace(/(ando|iendo|ados|adas|ado|ada|os|as|es|ar|er|ir|an|en|s)$/, "") : x; };

  function nextWord(s) {
    const r = Kit.rng(s);
    const alive = s.words.filter(w => !s.grave.includes(stem(w)));
    s.cur = Kit.take(s, "palabras", alive.length ? alive : s.words);
    s.words = s.words.filter(w => w !== s.cur);
    if (!s.words.length) s.words = WORDS.slice();
  }

  Kit.register({
    id: "diccionario-extincion", title: "Diccionario en Extinción", category: "Creatividad", color: "#e7e0cf", glyph: "🪦",
    min: 4, max: 12, time: "20 min", device: "1 celu que se pasa",
    summary: "Tabú por equipos donde cada palabra que usás para explicar queda enterrada para siempre en el Cementerio.",
    rules: [
      "Dos equipos alternan turnos de 60 segundos. El explicador ve una palabra y hace que su equipo la adivine sin decir la palabra ni ninguna del Cementerio.",
      "Si el explicador dice una palabra enterrada, la mesa toca «Bocinazo» y se pierde la tarjeta. Al terminar el turno se anotan los sustantivos, verbos y adjetivos que usó (no artículos ni preposiciones) y pasan al Cementerio para todos, hasta el final.",
      "Cada tarjeta adivinada suma 1 al equipo. Con cada turno el idioma se achica: quemar a propósito palabras muy útiles para dejar sin vocabulario al rival es una estrategia válida. Gana el equipo con más tarjetas después de 2 turnos por persona."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.words = Kit.shuffle(WORDS, Kit.rng(s));
      s.grave = []; s.shown = []; s.team = [0, 0]; s.turn = 0; s.total = players.length * TURNS_EACH;
      s.phase = "ready"; s.hits = 0;
      return s;
    },

    view(s) {
      const n = s.players.length, seat = s.turn % n, t = seat % 2;
      const progress = { cur: Math.min(s.turn + 1, s.total), total: s.total, label: "Turno" };
      const graveHtml = s.shown.length ? Kit.helper("Cementerio (" + s.shown.length + "): " + s.shown.join(", ")) : Kit.helper("El Cementerio está vacío.");
      if (s.phase === "ready") {
        return { title: s.players[seat], tag: "Explicador del equipo " + (t + 1), progress, private: seat, body: `${graveHtml}${Kit.helper("Equipo 1: " + s.team[0] + " · Equipo 2: " + s.team[1])}<div>${Kit.btn("¡Empezar los 60 segundos!", "start")}</div>` };
      }
      if (s.phase === "play") {
        return {
          title: s.cur, tag: "Explicá sin decir esta palabra · " + s.players[seat], progress,
          body: `${Kit.timer(60, "Reloj")}${graveHtml}<div>${Kit.btn("¡Adivinaron!", "hit", "", "dark")}</div><div>${Kit.btn("Bocinazo (dijo una enterrada)", "buzz", "", "outline")}</div><div>${Kit.btn("Pasar", "pass", "", "outline")}</div><div>${Kit.btn("Terminó el tiempo", "end", "", "clear")}</div>`
        };
      }
      return {
        title: "Al cementerio", tag: "Palabras que usó " + s.players[seat], progress,
        body: Kit.form("grave", Kit.area("w", "Sustantivos, verbos y adjetivos que dijo (separados por coma o espacio)") , "Enterrar")
      };
    },

    act(s, name, v) {
      const n = s.players.length, seat = s.turn % n, t = seat % 2;
      if (s.phase === "ready" && name === "start") { nextWord(s); s.phase = "play"; return ""; }
      if (s.phase === "play") {
        if (name === "hit") { s.team[t]++; nextWord(s); return ""; }
        if (name === "buzz" || name === "pass") { nextWord(s); return ""; }
        if (name === "end") { s.phase = "grave"; return ""; }
      }
      if (s.phase === "grave" && name === "grave") {
        String(v.w || "").split(/[\s,.;]+/).map(x => x.trim()).filter(x => x && !FREE.has(Kit.norm(x))).forEach(w => {
          const k = stem(w);
          if (k && !s.grave.includes(k)) { s.grave.push(k); s.shown.push(w.toLowerCase()); }
        });
        s.turn++; s.phase = "ready";
        if (s.turn >= s.total) { s.done = true; s.scores = s.players.map((_, i) => s.team[i % 2]); }
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper("Equipo 1: " + s.team[0] + " · Equipo 2: " + s.team[1] + ". Cementerio final: " + s.shown.length + " palabras."); },

    auto(s, r) {
      if (s.phase === "ready") return ["start", ""];
      if (s.phase === "play") return [Kit.pick(["hit", "hit", "buzz", "pass", "end"], r), ""];
      return ["grave", { w: "cosa redonda comer " + Kit.int(r, 99) }];
    }
  });
})();

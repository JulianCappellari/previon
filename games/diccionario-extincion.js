"use strict";

/* Diccionario en Extinción: Tabú donde cada palabra que dice el explicador queda enterrada para el resto de la partida. */
(() => {
  const WORDS = ["Heladera", "Colectivo", "Mate", "Pelota", "Guitarra", "Paraguas", "Ascensor", "Bufanda", "Cumpleaños", "Bicicleta", "Teléfono", "Almohada", "Espejo", "Semáforo", "Dentista",
    "Panadería", "Microondas", "Zapatillas", "Vacaciones", "Escalera", "Reloj", "Billetera", "Linterna", "Cafetera", "Terraza", "Mochila", "Peluquero", "Fogón", "Pasaporte", "Despertador", "Cuaderno", "Taxi", "Champú", "Cuchara", "Heladería", "Estufa", "Rompecabezas", "Sombrero", "Alfombra", "Termo", "Colchón", "Maceta", "Tijera", "Lapicera", "Escritorio", "Abanico", "Ventana", "Cartero", "Panchería", "Candado", "Brújula", "Mapa", "Auriculares", "Cargador", "Calesita", "Piscina", "Garrafa", "Farmacia", "Cortina", "Tostadora"];
  const TURNS_EACH = 2;
  const FREE = new Set(["el", "la", "los", "las", "un", "una", "de", "del", "al", "a", "en", "y", "o", "que", "es", "se", "lo", "con", "por", "para", "no", "si", "su", "mi", "tu", "como", "pero", "te", "me"]);
  const stem = w => { const x = Kit.norm(w).replace(/[^a-z0-9ñ]/g, ""); return x.length > 4 ? x.replace(/(ando|iendo|ados|adas|ado|ada|os|as|es|ar|er|ir|an|en|s)$/, "") : x; };

  // Cada equipo juega la misma cantidad de turnos aunque la mesa sea impar: las personas del equipo más chico explican más veces.
  const rosters = s => [0, 1].map(t => s.players.map((_, i) => i).filter(i => i % 2 === t));
  const turnsPerTeam = n => TURNS_EACH * Math.ceil(n / 2);
  const explainer = (s, turn = s.turn) => { const r = rosters(s)[turn % 2]; return r[Math.floor(turn / 2) % r.length]; };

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
      "Armen dos equipos y alternen turnos de un minuto. Quien explica lee la palabra objetivo en privado y da pistas en voz alta para que el equipo la adivine.",
      "Podés explicar de cualquier forma sin decir el objetivo ni las palabras del Cementerio. Si se te escapa una prohibida, la mesa toca «Bocinazo» y pierden esa tarjeta.",
      "Al final de tu turno, registren los sustantivos, verbos y adjetivos que usaste en las pistas. Desde entonces quedan bloqueados para ambos equipos.",
      "Cada tarjeta adivinada vale un punto. Gana el equipo que acumule más después de que cada persona haya tenido sus turnos."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.words = Kit.shuffle(WORDS, Kit.rng(s));
      s.grave = []; s.shown = []; s.team = [0, 0]; s.turn = 0; s.total = 2 * turnsPerTeam(players.length);
      s.phase = "ready"; s.hits = 0; s.watch = null;
      return s;
    },

    view(s) {
      const seat = explainer(s), t = s.turn % 2;
      const progress = { cur: Math.min(s.turn + 1, s.total), total: s.total, label: "Turno" };
      const graveHtml = s.shown.length ? Kit.helper("Cementerio (" + s.shown.length + "): " + s.shown.join(", ")) : Kit.helper("El Cementerio está vacío.");
      if (s.phase === "ready") {
        return { title: s.players[seat], tag: "Explicador del equipo " + (t + 1), progress, private: seat, body: `${graveHtml}${Kit.helper("Equipo 1: " + s.team[0] + " · Equipo 2: " + s.team[1])}<div>${Kit.btn("¡Empezar los 60 segundos!", "start")}</div>` };
      }
      if (s.phase === "play") {
        return {
          title: s.cur, tag: "Explicá sin decir esta palabra · " + s.players[seat], progress,
          body: `<p class="helper">Tiempo: <span data-until="${s.watch ? s.watch.until : 0}"></span></p>${graveHtml}<div>${Kit.btn("¡Adivinaron!", "hit", "", "dark")}</div><div>${Kit.btn("Bocinazo (dijo una enterrada)", "buzz", "", "outline")}</div><div>${Kit.btn("Pasar", "pass", "", "outline")}</div><div>${Kit.btn("Terminó el tiempo", "end", "", "clear")}</div>`
        };
      }
      return {
        title: "Al cementerio", tag: "Palabras que usó " + s.players[seat], progress,
        body: Kit.form("grave", Kit.area("w", "Sustantivos, verbos y adjetivos que dijo (separados por coma o espacio)") , "Enterrar")
      };
    },

    act(s, name, v) {
      const t = s.turn % 2;
      // El reloj vive en el estado: acertar, pasar o cambiar de tarjeta no lo reinicia y al vencer cierra el turno.
      if (s.phase === "ready" && name === "start") { nextWord(s); s.phase = "play"; s.watch = { until: Date.now() + 60000, expire: "end" }; return ""; }
      if (s.phase === "play") {
        if (name === "hit") { s.team[t]++; nextWord(s); return ""; }
        if (name === "buzz" || name === "pass") { nextWord(s); return ""; }
        if (name === "end") { s.phase = "grave"; s.watch = null; return ""; }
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

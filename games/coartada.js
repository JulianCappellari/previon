"use strict";

/* Coartada: dos sospechosos arman una coartada, la fiscalía los interroga por separado y después deciden entre bancar o delatar (dilema del prisionero). */
(() => {
  const CRIMES = [
    "El sábado a las 3 AM desapareció el cartel del bar «El Tano». Dicen que estaban juntos en un cumpleaños.",
    "Alguien se llevó el último fernet de la heladera del club. Ellos aseguran que estuvieron mirando una película.",
    "Desapareció el gnomo del jardín del vecino. Los sospechosos juran que pasaron la tarde en una pizzería.",
    "Se esfumó la bandera del club de la terraza. Dicen que estaban en una reunión de consorcio.",
    "Alguien dibujó un bigote en la estatua de la plaza. Los dos dicen que estaban jugando al truco.",
    "En el festejo sobraron diez cajas vacías y faltó el regalo. Los dos dicen que salieron un rato a buscar hielo.",
    "El premio del torneo apareció en el lugar de la copa de un cumple. Los dos sostienen que ayudaban a acomodar sillas.",
    "Se intercambiaron las etiquetas de dos tortas. Los dos dicen que esperaban su pedido en la vereda.",
    "El proyector mostró las fotos de un viaje en lugar de la película. Los dos aseguran que estaban haciendo fila para comprar pochoclo.",
    "Una valija idéntica quedó en el hall del club. Los dos dicen que acompañaban a un amigo a buscar la suya.",
    "Apareció pintada de verde la puerta del kiosco del barrio. Los dos juran que estaban en un casamiento.",
    "Faltó una torta entera en el cumpleaños de la abuela. Los dos dicen que estaban buscando velitas.",
    "Alguien cambió todas las fotos de la pared del club por selfies. Los dos aseguran que estaban en una clase de cerámica.",
    "Desapareció la pelota firmada que se exhibía en el buffet. Los dos dicen que habían ido a comprar empanadas.",
    "El timbre del edificio sonó toda la noche. Los dos sostienen que estaban en un cine, viendo una película larga.",
    "Se llevaron las sillas de la plaza durante la feria. Los dos cuentan que ayudaban a un amigo con la mudanza.",
    "Alguien le puso un sombrero al busto del fundador. Los dos dicen que estaban en un karaoke.",
    "Desaparecieron las llaves de la sede la noche antes de la asamblea. Los dos afirman que cenaban en lo de un familiar.",
    "El cartel de «Prohibido pisar el pasto» amaneció del otro lado de la reja. Los dos dicen que estaban en una clínica por una torcedura.",
    "Se vaciaron las bolsas de hielo del evento benéfico. Los dos aseguran que repartían volantes en la esquina.",
    "Alguien reemplazó la música del casamiento por cumbia sin que nadie lo notara. Los dos dicen que estaban sacándose fotos en el jardín.",
    "Faltó el trofeo del campeonato de truco. Los dos dicen que estaban acomodando mesas en el salón de al lado.",
    "La cartelera de anuncios amaneció con mensajes escritos al revés. Los dos dicen que estaban viendo un partido en un bar.",
    "Se esfumó la guitarra del rincón de música del club. Los dos juran que estaban en una charla de vecinos.",
    "Alguien cortó la luz de la fiesta justo cuando salía la torta. Los dos dicen que estaban en la terraza mirando las estrellas.",
    "Apareció un disfraz de pingüino en la oficina del presidente del consorcio. Los dos dicen que estaban en un bingo."
  ];
  const QS = [
    "¿Qué música sonaba cuando llegaron?", "¿Quién pagó la última ronda?", "¿De qué color era el mantel (o la mesa)?", "¿Alguien lloró o gritó?",
    "¿Qué comieron primero?", "¿Cómo volvieron?", "¿Quién llegó último?", "¿Qué clima hacía?", "¿Cuánta gente había, más o menos?",
    "¿Qué pasó a la medianoche?", "¿Había alguna mascota?", "¿Quién contó el chiste más malo?", "¿Qué había en la tele?", "¿Qué se rompió o se cayó?",
    "¿Qué estaba haciendo tu compañero justo antes de que alguien los interrumpiera?", "¿Qué objeto dejaron en un lugar y después movieron?",
    "¿En qué orden pasaron las dos cosas más inesperadas?", "¿Qué habrían visto desde el lugar donde estaba tu compañero?",
    "¿Quién propuso cambiar el plan y qué estaba haciendo la otra persona?", "¿Qué detalle de la llegada se puede corroborar con otra persona?",
    "¿Qué fue lo primero que hicieron al reencontrarse?", "¿Qué indicio usarías para saber cuánto tiempo estuvieron ahí?"
  ];
  const ROUNDS = 3, NQ = 5;

  function startRound(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    s.a = s.round % n; s.b = (s.a + 1 + Kit.int(r, n - 1)) % n;
    if (s.b === s.a) s.b = (s.a + 1) % n;
    s.crime = Kit.drawIndexes(s, "casos", CRIMES, 1)[0];
    s.qs = [...Kit.drawIndexes(s, "interrogatorio", QS, NQ - 2, Array.from({ length: 14 }, (_, i) => i)),
      ...Kit.drawIndexes(s, "coherencia", QS, 2, QS.flatMap((_, i) => i >= 14 ? [i] : []))];
    s.ansA = []; s.ansB = []; s.choice = {};
    s.phase = "prep";
  }

  Kit.register({
    id: "coartada", title: "Coartada", category: "Historias", color: "#e5dcff", glyph: "🔍",
    min: 4, max: 12, time: "10 min", device: "1 celu que se pasa",
    summary: "Dos sospechosos arman una coartada, la fiscalía los interroga por separado y cada uno decide en secreto si banca o delata.",
    rules: [
      "La app elige a dos sospechosos y lee la acusación. Ellos se apartan y tienen 90 segundos para inventar una versión común. La fiscalía recibe cinco preguntas que los sospechosos no ven.",
      "Interroguen a una persona a la vez y anoten sus respuestas breves. La otra espera sin escuchar. Antes de ver la comparación, cada sospechoso elige en privado si banca la historia o delata.",
      "La fiscalía compara las respuestas y marca qué detalles coinciden. Con cuatro o cinco coincidencias, la coartada es sólida. Si ambos la bancan, cada sospechoso suma 2 y pierde puntos la fiscalía. Si alguien delata, pierde puntos quien delató.",
      "Con menos coincidencias, la fiscalía suma. Si solo un sospechoso delata, se salva de perder puntos y la penalidad recae en su pareja. Si eligen lo mismo, pierden un punto cada uno."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.round = 0; startRound(s);
      return s;
    },

    view(s) {
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Caso" };
      const A = s.players[s.a], B = s.players[s.b];
      const qHtml = `<ol>${s.qs.map(q => `<li>${Kit.esc(QS[q])}</li>`).join("")}</ol>`;
      if (s.phase === "prep") {
        return {
          title: "Los sospechosos: " + A + " y " + B, tag: "Preparación", progress,
          body: `${Kit.callout("Acusación", CRIMES[s.crime])}${Kit.helper(A + " y " + B + ": tienen 90 segundos a solas, lejos de la fiscalía, para armar la coartada. La fiscalía mira estas preguntas: ")}${qHtml}${Kit.timer(90, "Preparar coartada")}<div>${Kit.btn("Empieza el interrogatorio", "go")}</div>`
        };
      }
      const forms = who => Kit.form(who, s.qs.map((q, i) => Kit.field("q" + i, QS[q])).join(""), "Guardar respuestas");
      if (s.phase === "ansA") return { title: "Interrogan a " + A, tag: "Respuestas de " + A + " (" + B + " espera afuera)", progress, body: forms("ansA") };
      if (s.phase === "ansB") return { title: "Interrogan a " + B, tag: "Respuestas de " + B + " (" + A + " espera afuera)", progress, body: forms("ansB") };
      if (s.phase === "choose") {
        const seat = s.choice[s.a] ? s.b : s.a;
        return {
          title: s.players[seat], tag: "Bancar o delatar", progress, private: seat,
          body: Kit.form("choose", Kit.choices("c", "Tu decisión", [{ value: "bank", label: "Bancar", hint: "Confío en mi compañero" }, { value: "tell", label: "Delatar", hint: "Cuento que la coartada es falsa" }], undefined, false), "Confirmar")
        };
      }
      if (s.phase === "judge") {
        return {
          title: "La fiscalía decide", tag: "¿Qué respuestas coinciden?", progress,
          body: Kit.form("judge", s.qs.map((q, i) => Kit.checks("m", QS[q], [{ value: i, label: A + ": " + (s.ansA[i] || "—") + " · " + B + ": " + (s.ansB[i] || "—") + " → coinciden" }])).join(""), "Calcular")
        };
      }
      return {
        title: "Veredicto", tag: s.matches + " coincidencias", progress,
        body: `${Kit.helper(s.matches >= 4 ? "Coartada sólida." : "Coartada rota.")}${Kit.helper(A + ": " + (s.choice[s.a] === "tell" ? "delató" : "bancó") + " · " + B + ": " + (s.choice[s.b] === "tell" ? "delató" : "bancó"))}${Kit.scoreList(s.players, s.delta, v => (v > 0 ? "+" : "") + v)}<div>${Kit.btn(s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente caso", "next")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "prep" && name === "go") { s.phase = "ansA"; return ""; }
      if ((s.phase === "ansA" || s.phase === "ansB") && name === s.phase) {
        const arr = s.qs.map((_, i) => (v["q" + i] || "").trim());
        if (arr.some(x => !x)) return "Anotá una respuesta corta para cada pregunta.";
        if (s.phase === "ansA") { s.ansA = arr; s.phase = "ansB"; } else { s.ansB = arr; s.phase = "choose"; }
        return "";
      }
      if (s.phase === "choose" && name === "choose") {
        if (!["bank", "tell"].includes(v.c)) return "Elegí una opción.";
        const seat = s.choice[s.a] ? s.b : s.a;
        s.choice[seat] = v.c;
        if (s.choice[s.a] && s.choice[s.b]) s.phase = "judge";
        return "";
      }
      if (s.phase === "judge" && name === "judge") {
        const m = Array.isArray(v.m) ? v.m : v.m ? [v.m] : [];
        s.matches = new Set(m.map(Number).filter(x => x >= 0 && x < NQ)).size;
        const delta = s.players.map(() => 0);
        const ta = s.choice[s.a] === "tell", tb = s.choice[s.b] === "tell";
        if (s.matches >= 4) {
          if (!ta && !tb) s.players.forEach((_, i) => { if (i === s.a || i === s.b) delta[i] += 2; else delta[i] -= 2; });
          else if (ta && tb) { delta[s.a] -= 2; delta[s.b] -= 2; }
          else if (ta) delta[s.a] -= 4; else delta[s.b] -= 4;
        } else {
          s.players.forEach((_, i) => { if (i !== s.a && i !== s.b) delta[i] += 1; });
          if (!ta && !tb) { delta[s.a] -= 1; delta[s.b] -= 1; }
          else if (ta && tb) { delta[s.a] -= 1; delta[s.b] -= 1; }
          else if (ta) delta[s.b] -= 2; else delta[s.a] -= 2;
        }
        s.delta = delta; delta.forEach((d, i) => { s.scores[i] += d; });
        s.phase = "result";
        return "";
      }
      if (s.phase === "result" && name === "next") {
        s.round++;
        if (s.round >= ROUNDS) { s.done = true; return ""; }
        startRound(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Los puntos negativos son castigos: se pagan como decida el grupo (puntos, prendas o un brindis opcional)."); },

    auto(s, r) {
      if (s.phase === "prep") return ["go", ""];
      if (s.phase === "ansA" || s.phase === "ansB") { const o = {}; s.qs.forEach((_, i) => { o["q" + i] = "resp " + Kit.int(r, 9); }); return [s.phase, o]; }
      if (s.phase === "choose") return ["choose", { c: Kit.pick(["bank", "tell"], r) }];
      if (s.phase === "judge") return ["judge", { m: [0, 1, 2, 3, 4].filter(() => r() < 0.6).map(String) }];
      return ["next", ""];
    }
  });
})();

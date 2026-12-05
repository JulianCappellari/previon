"use strict";

/* Abogado del Diablo S.A.: pitch de 45 segundos de un producto indefendible, con palabras inyectadas por el directorio. */
(() => {
  const THINGS = ["Paraguas de papel higiénico", "Gimnasio en el quinto piso sin ascensor", "Zapatillas con suela de jabón", "Heladera que solo guarda cosas calientes",
    "Despertador que suena una hora después", "Anteojos de sol para usar de noche", "Colchón de cemento premium", "App para avisarte que ya sabías lo que ibas a olvidar",
    "Bicicleta sin ruedas", "Cuchara con agujeros", "Seguro contra la mala suerte de los lunes", "Calefón que enfría", "Paraguas que solo funciona cuando no llueve",
    "Servicio de abrazos a domicilio para plantas", "Reloj que marca la hora de ayer", "Mochila sin espacio adentro", "Escuela de natación en seco",
    "Perfume con olor a fotocopiadora", "Sillón con respaldo de erizo", "Ascensor que baja solo cuando no lo llamás", "Ventilador para días de frío",
    "Casa sin puertas ni ventanas", "Café descafeinado con cafeína", "Linterna para usar de día", "Pastillas para dormir más despierto"];
  const TWISTS = ["para jubilados", "para astronautas", "para tu suegra", "para la primera cita", "para el verano", "hecho con materiales reciclados",
    "con garantía de por vida (de la empresa)", "pensado para carpinchos", "edición limitada del Mundial", "con suscripción mensual", "para el consorcio", "para el campo"];
  const MUST = ["Carpincho", "Inflación", "Abuela", "Suegra", "Colectivo", "Asado", "Feriado", "Dólar blue", "Mate", "Ascensor", "Jubilación", "Nutria", "Alfajor",
    "Bondi", "Mundial", "Profesor", "Vecino", "Cumbia", "Sorteo", "Heladera", "Paraguas", "Fernet", "Hormiga", "Semáforo", "Pochoclo", "Siesta", "Tobogán"];
  const BANNED = ["Barato", "Bueno", "Increíble", "Calidad", "Único", "Genial", "Mejor", "Fácil", "Gratis", "Perfecto"];
  const AMOUNTS = [0, 5, 10, 20];
  const BUDGET = 100;

  const K = value => "$" + value + ".000";

  function pitchOrder(s) {
    const n = s.players.length;
    const order = [];
    for (let pass = 0; pass < s.passes; pass++) for (let seat = 0; seat < n; seat++) order.push((seat + pass) % n);
    return order;
  }

  function startPitch(s) {
    const r = Kit.rng(s);
    s.phase = "prep";
    s.product = Kit.scenario(s, "productos", [THINGS, TWISTS]).join(" ");
    s.banned = Kit.draw(s, "prohibidas", BANNED, 3);
    s.words = [];
    s.sabotaged = [];
    s.strikes = 0;
    s.until = 0;
    s.result = null;
  }

  Kit.register({
    id: "abogado-diablo-sa", title: "Abogado del Diablo S.A.", category: "Creatividad", color: "#f4cce1", glyph: "🎤",
    min: 3, max: 12, time: "15–20 min", device: "1 celu en el centro",
    summary: "Vendé un producto indefendible en 45 segundos mientras el directorio te dispara palabras obligatorias.",
    rules: [
      "En cada turno una persona recibe un producto absurdo y tiene 45 segundos para vendérselo al directorio. Antes de hablar, leé las palabras que tenés que evitar.",
      "Durante la presentación, las demás personas pueden gastar fichas de sabotaje para lanzar palabras obligatorias. Quien vende trata de incorporarlas de forma que tengan sentido en su discurso. Es una apuesta: si la integra, suma quien vende; si no la logra integrar, cobra $10.000 quien la disparó.",
      "Al cerrar, el directorio marca cuáles se integraron y cuántas palabras prohibidas se dijeron. Cada palabra integrada suma $15.000 y cada prohibida resta $10.000.",
      "Cada integrante del directorio registra cuánto invertiría de su presupuesto, según cuánto le convenció la presentación. Gana quien más recaude después de que todos hayan vendido."
    ],
    options: [{ name: "passes", legend: "Presentaciones por persona", default: 2, choices: [{ value: 1, label: "1 producto" }, { value: 2, label: "2 productos" }] }],
    fmt: value => K(value),

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.passes = opts.passes === 1 ? 1 : 2;
      s.order = pitchOrder(s);
      s.round = 0;
      s.budget = players.map(() => BUDGET);
      s.tokens = players.map(() => 2);
      startPitch(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const seat = s.order[s.round];
      const progress = { cur: s.round + 1, total: s.order.length, label: "Pitch" };
      if (s.phase === "prep") {
        return {
          title: s.players[seat], tag: "Tu producto", progress,
          body: `${Kit.callout("Tenés que vender", s.product)}<p class="helper">Palabras prohibidas: <strong>${s.banned.map(Kit.esc).join(", ")}</strong>.</p>
            ${Kit.timer(15, "Respirar")}<div>${Kit.btn("Empezar el pitch", "start")}</div>`
        };
      }
      if (s.phase === "pitch") {
        const left = s.until - Date.now();
        const active = s.words.length ? s.words[s.words.length - 1].word : "";
        const buttons = s.players.map((name, i) => i === seat ? "" :
          `<div class="dialog-actions"><span class="token">${Kit.esc(name)} · fichas ${s.tokens[i]}</span>
          ${s.tokens[i] > 0 ? Kit.btn("Disparar palabra", "inject", i, "outline") : ""}
          <button class="button button-outline" type="button" data-g="strike" data-v="${i}">Dijo una prohibida</button></div>`).join("");
        return {
          title: s.product, tag: s.players[seat] + " presenta · quedan", progress, wide: true,
          body: `<p class="big-number"><span data-until="${s.until}" data-expire="end">${Math.floor(Math.max(0, left) / 60000)}:${String(Math.ceil(Math.max(0, left) / 1000) % 60).padStart(2, "0")}</span></p>
            ${active ? `<p class="big-word">${Kit.esc(active.toUpperCase())}</p>` : Kit.helper("El directorio todavía no disparó ninguna palabra.")}
            <p class="helper">Prohibidas: ${s.banned.map(Kit.esc).join(", ")} · Palabras disparadas: ${s.words.length} · Prohibidas dichas: ${s.strikes}</p>${buttons}
            <div>${Kit.btn("Terminar el pitch", "end", "", "outline")}</div>`
        };
      }
      if (s.phase === "judge") {
        return {
          title: "¿Integró las palabras?", tag: "El directorio decide", progress,
          body: Kit.form("judge", s.words.map((w, i) => Kit.choices("w" + i, "«" + w.word + "»", [{ value: 1, label: "La integró" }, { value: 0, label: "No" }])).join(""), "Confirmar")
        };
      }
      if (s.phase === "invest") {
        const board = s.players.map((name, i) => i === seat ? "" :
          Kit.choices("a" + i, name + " invierte (le quedan " + K(s.budget[i]) + ")", AMOUNTS.map(a => ({ value: a, label: a ? K(a) : "Nada" })), 0)).join("");
        return {
          title: "Inversión del directorio", tag: s.players[seat] + " recauda", progress,
          body: Kit.form("invest", `${Kit.helper("Cada persona del directorio elige cuánto invertir según cuánto la convenció. Una sola persona toca el celu por vez.")}${board}`, "Cerrar inversión")
        };
      }
      const r = s.result;
      return {
        title: s.players[seat] + " recaudó " + K(r.total), tag: "Resultado", progress,
        body: `<ul class="panel-lines"><li>Inversión del directorio: ${K(r.invested)}</li><li>Palabras integradas: ${r.ok} × $15.000 = ${K(r.ok * 15)}</li>
          <li>Palabras prohibidas: ${r.strikes} × −$10.000 = ${r.strikes ? "−" + K(r.strikes * 10) : "$0"}</li>${r.sabotaged.length ? `<li>Sabotajes logrados: ${r.sabotaged.map(i => Kit.esc(s.players[i])).join(", ")} (+$10.000 cada uno)</li>` : ""}</ul>${Kit.ranking(s.players, s.scores, K)}
          <div>${Kit.btn(s.round + 1 === s.order.length ? "Ver resultado final" : "Siguiente pitch", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      const seat = s.order[s.round];
      if (name === "start" && s.phase === "prep") {
        s.phase = "pitch";
        s.until = Date.now() + 45000;
      } else if (name === "inject" && s.phase === "pitch") {
        const i = Number(value);
        if (!(i >= 0 && i < n) || i === seat || s.tokens[i] < 1) return "Esa persona no puede disparar una palabra.";
        if (s.words.length >= 4) return "Ya hay muchas palabras: alcanza con integrar las que hay.";
        s.tokens[i]--;
        const r = Kit.rng(s);
        const used = s.words.map(w => w.word);
        const word = Kit.take(s, "inyecciones", MUST.filter(w => !used.includes(w)));
        s.words.push({ word, by: i });
        s.stay = true;
      } else if (name === "strike" && s.phase === "pitch") {
        if (s.strikes >= 3) return "Ya se anotaron tres palabras prohibidas.";
        s.strikes++;
        s.stay = true;
      } else if (name === "end" && s.phase === "pitch") {
        s.phase = s.words.length ? "judge" : "invest";
      } else if (name === "judge" && s.phase === "judge") {
        s.ok = 0;
        s.sabotaged = [];
        // Disparar una palabra es una apuesta: si la integran, suma quien vende; si no la integra, cobra $10.000 quien la disparó.
        s.words.forEach((w, i) => {
          if (Number(value["w" + i]) === 1) s.ok++;
          else { s.scores[w.by] += 10; s.sabotaged.push(w.by); }
        });
        s.phase = "invest";
      } else if (name === "invest" && s.phase === "invest") {
        let invested = 0;
        const give = [];
        for (let i = 0; i < n; i++) {
          if (i === seat) { give.push(0); continue; }
          const amount = Number(value["a" + i] ?? 0);
          if (!AMOUNTS.includes(amount)) return "Elegí un monto para cada persona del directorio.";
          if (amount > s.budget[i]) return s.players[i] + " no tiene presupuesto para invertir " + K(amount) + ".";
          give.push(amount);
          invested += amount;
        }
        give.forEach((amount, i) => { s.budget[i] -= amount; });
        const ok = s.ok || 0;
        const total = invested + ok * 15 - s.strikes * 10;
        s.scores[seat] += total;
        s.result = { invested, ok, strikes: s.strikes, total, sabotaged: (s.sabotaged || []).slice() };
        s.ok = 0;
        s.phase = "result";
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === s.order.length) s.done = true;
        else {
          s.round++;
          startPitch(s);
        }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("La recaudación suma inversión del directorio, palabras integradas y descuenta las prohibidas."); },

    auto(s, r) {
      const seat = s.order[s.round];
      if (s.phase === "prep") return ["start", ""];
      if (s.phase === "pitch") {
        const candidates = s.players.map((_, i) => i).filter(i => i !== seat && s.tokens[i] > 0);
        if (candidates.length && s.words.length < 2 && r() < 0.5) return ["inject", Kit.pick(candidates, r)];
        if (s.strikes < 1 && r() < 0.2) return ["strike", seat === 0 ? 1 : 0];
        return ["end", ""];
      }
      if (s.phase === "judge") return ["judge", Object.fromEntries(s.words.map((w, i) => ["w" + i, String(Kit.int(r, 2))]))];
      if (s.phase === "invest") {
        const data = {};
        s.players.forEach((_, i) => { if (i !== seat) data["a" + i] = String(s.budget[i] >= 10 && r() < 0.5 ? 10 : 0); });
        return ["invest", data];
      }
      return ["next", ""];
    }
  });
})();

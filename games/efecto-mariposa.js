"use strict";

/* Efecto Mariposa: reconstruir una cadena causal de 6 eslabones con cartas repartidas y agendas ocultas. */
(() => {
  const ROUNDS = 5;
  const CASES = [
    {
      title: "El perro salchicha del shopping", start: "Martes 16:00, patio de comidas de un shopping.",
      end: "Un guardia terminó encerrado en el techo y el shopping quedó evacuado.", factors: ["El perro", "El técnico", "El nene", "El guardia"],
      chain: [
        ["Una medialuna cae al piso y el perro salchicha se suelta de la correa para perseguirla.", 0],
        ["El perro cruza corriendo por debajo de una escalera donde un técnico trabaja.", 0],
        ["El técnico se sobresalta, suelta la llave inglesa y esta golpea el panel de incendios.", 1],
        ["El panel activa los rociadores del primer piso y empapa la central eléctrica.", 1],
        ["Sin luz, el guardia sube corriendo a la azotea a reiniciar el generador.", 3],
        ["La puerta de la azotea se traba con el viento y el guardia queda encerrado en el techo.", 3]
      ],
      decoys: [["Un nene suelta un globo de helio cerca de un sensor.", 2], ["Un cartel de ofertas se cae sobre el mostrador de una tienda.", 2], ["Un empleado de limpieza cambia de turno antes de lo previsto.", 1],
        ["Un cumpleaños infantil canta fuerte en el patio.", 2], ["El guardia se toma un café en la entrada.", 3], ["El perro se hace amigo de un chico de la juguetería.", 0]]
    },
    {
      title: "La fuente del intendente", start: "Martes 18:00, plaza central de un pueblo.",
      end: "El intendente quedó dentro de la fuente, con una camiseta de otro club, abrazado a un maniquí.", factors: ["El intendente", "El vendedor", "El hincha", "El fotógrafo"],
      chain: [
        ["Un vendedor ambulante deja su carrito de camisetas en la plaza para ir al baño.", 1],
        ["Un hincha cambia su camiseta mojada por una del carrito y sale corriendo sin pagar.", 2],
        ["El intendente, apurado por la foto oficial, se apoya en el carrito y su saco se engancha en una camiseta.", 0],
        ["El fotógrafo grita su nombre; el intendente se da vuelta y tropieza con un maniquí de vidriera.", 3],
        ["Al caer abraza al maniquí para no golpearse y ambos ruedan hacia el borde de la fuente.", 0],
        ["Los dos terminan dentro de la fuente, con la camiseta del carrito puesta.", 0]
      ],
      decoys: [["Unos chicos juegan a la pelota cerca del kiosco.", 2], ["El fotógrafo cambia el lente de su cámara.", 3], ["El intendente saluda a una vecina en la puerta del municipio.", 0],
        ["Un vendedor cuenta las monedas de la caja.", 1], ["Suena una banda de música en la otra esquina.", 2], ["Un perro se acuesta junto a la fuente.", 3]]
    },
    {
      title: "El ascensor del consorcio", start: "Sábado 21:00, edificio de departamentos.",
      end: "Todo el consorcio terminó en la terraza, a oscuras, festejando un cumpleaños con la torta rescatada.", factors: ["El portero", "El vecino del 3°", "El cumpleañero", "El electricista"],
      chain: [
        ["El cumpleañero del 6° encarga una torta enorme a escondidas.", 2],
        ["El portero recibe la torta y, para ocultarla, la sube en el ascensor de servicio.", 0],
        ["El vecino del 3° llama al ascensor justo y lo traba entre pisos con la torta adentro.", 1],
        ["El electricista corta la luz del edificio para destrabar el ascensor.", 3],
        ["Los vecinos salen a los pasillos con linternas a buscar qué pasó.", 1],
        ["El cumpleañero los guía a la terraza, donde festejan a oscuras con la torta rescatada.", 2]
      ],
      decoys: [["Un gato se escapa por la escalera.", 0], ["Llega una factura de expensas atrasada.", 1], ["Suena una alarma de auto en la calle.", 3],
        ["Un vecino se queja por el ruido del 4°.", 2], ["El portero barre la vereda.", 0], ["Se rompe una bombita del hall.", 3]]
    }
  ];

  function startRound(s) {
    s.signal = Kit.take(s, "lecturas-del-oraculo", ["exactitud", "cantidad", "pares", "completa"]);
    s.phase = "talk";
    s.cursor = 0;
    s.props = [];
    s.conf = [];
  }

  function placeCard(s, seat, cardId, slot) {
    const old = s.board.findIndex(b => b && b.card === cardId);
    if (old >= 0) s.board[old] = null;
    s.board[slot] = { card: cardId, seat };
  }

  function oracle(s) {
    const cards = s.board.map(b => (b ? s.cards[b.card] : null));
    const realCount = cards.filter(c => c && c.real >= 0).length;
    const exact = cards.filter((c, i) => c && c.real === i).length;
    const links = [];
    for (let i = 0; i < 5; i++) {
      const a = cards[i], b = cards[i + 1];
      if (!a || !b) { links.push("—"); continue; }
      if (a.real < 0 || b.real < 0) links.push("ROJO");
      else links.push(b.real === a.real + 1 ? "VERDE" : "AMARILLO");
    }
    s.diag = { realCount, exact, links };
    s.hist0.push(s.board[0] ? s.board[0].card : -1);
    s.solved = exact === 6;
  }

  function finish(s) {
    s.done = true;
    const deltas = s.players.map(() => 0);
    s.board.forEach((b, i) => { if (b && s.cards[b.card].real === i) deltas[b.seat] += 50; });
    if (s.solved) deltas.forEach((_, i) => { deltas[i] += 100 + 40 * (ROUNDS - (s.round + 1)); });
    const top = s.board[0] ? s.cards[s.board[0].card].factor : -1;
    s.agendaOk = s.players.map((_, i) => top === s.agenda[i]);
    s.players.forEach((_, i) => {
      if (s.agendaOk[i]) deltas[i] += 180;
      const early = s.hist0[3] != null ? s.cards[s.hist0[3]] : null;
      if (early && early.real < 0 && early.factor === s.agenda[i]) deltas[i] += 70;
    });
    s.scores = deltas;
  }

  Kit.register({
    id: "efecto-mariposa", parallel: s => ["hand", "plan"].includes(s.phase), title: "Efecto Mariposa", category: "Lógica", color: "#c9d9ff", glyph: "🦋",
    min: 4, max: 10, time: "20–25 min", device: "1 celu que se pasa",
    summary: "Ordenen los 6 eslabones que llevan de un martes tranquilo a un final delirante. Algunos tienen agenda oculta.",
    rules: [
      "Lean cómo empieza y cómo termina la historia. Hay seis lugares intermedios. Cada persona recibe cartas de hechos y una agenda secreta sobre quién debería aparecer en el primer eslabón.",
      "Debatan qué hechos pueden haber causado el siguiente paso. Propongan en privado una carta y su lugar. Si eligen el mismo espacio, la mesa decide cuál queda.",
      "El Oráculo devuelve evidencia diferente según la ronda. A veces señala posiciones o enlaces y a veces solo una cantidad. Usen esa devolución para corregir la cadena.",
      "Sumás por cartas propias en la posición exacta y por tu agenda. Si arman toda la secuencia a tiempo, cobra un bono toda la mesa, con más puntos cuanto antes la resuelvan."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      s.caseIdx = Kit.drawIndexes(s, "causas", CASES, 1)[0];
      const c = CASES[s.caseIdx];
      s.cards = [...c.chain.map((x, i) => ({ text: x[0], factor: x[1], real: i })), ...c.decoys.map(x => ({ text: x[0], factor: x[1], real: -1 }))];
      const ids = Kit.shuffle(s.cards.map((_, i) => i), r);
      s.hands = players.map(() => []);
      ids.forEach((id, k) => s.hands[k % n].push(id));
      s.agenda = players.map(() => Kit.int(r, c.factors.length));
      s.board = Array(6).fill(null);
      s.hist0 = [];
      s.round = 0;
      s.solved = false;
      s.phase = "intro";
      s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const c = CASES[s.caseIdx];
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const boardHtml = `<ol class="panel-lines">${s.board.map((b, i) => `<li>Eslabón ${i + 1}: ${b ? Kit.esc(s.cards[b.card].text) : "<em>vacío</em>"}</li>`).join("")}</ol>`;
      if (s.phase === "intro") {
        return {
          title: c.title, tag: "El caso",
          body: `${Kit.callout("Inicio", c.start)}${Kit.callout("Desenlace", c.end)}${Kit.helper("Hay 6 eslabones en el medio. Posibles protagonistas: " + c.factors.join(", ") + ".")}<div>${Kit.btn("Repartir cartas", "intro")}</div>`
        };
      }
      if (s.phase === "hand") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tus cartas y tu agenda", private: seat,
          body: `${Kit.callout("Agenda oculta", "Lograr que el primer eslabón apunte a: " + c.factors[s.agenda[seat]])}<ul class="panel-lines">${s.hands[seat].map(id => `<li>${Kit.esc(s.cards[id].text)}</li>`).join("") || "<li>No te tocaron cartas.</li>"}</ul>${Kit.helper("Algunas pueden ser distractores. Describilas de palabra, sin mostrar la pantalla.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "talk") {
        return {
          title: "Debate", tag: "Ronda " + (s.round + 1), progress,
          body: `${Kit.callout("Inicio → Desenlace", c.start + " → " + c.end)}${boardHtml}${Kit.timer(90, "Debatir")}<div>${Kit.btn("Proponer cartas", "plan-start")}</div>`
        };
      }
      if (s.phase === "plan") {
        const seat = s.cursor;
        const hand = s.hands[seat];
        const slots = [1, 2, 3, 4, 5, 6].map(v => ({ value: v - 1, label: "Eslabón " + v }));
        return {
          title: s.players[seat], tag: "Tu propuesta", progress, private: seat,
          body: (hand.length
            ? Kit.form("plan", `${Kit.choices("card", "Carta", [...hand.map(id => ({ value: id, label: s.cards[id].text })), { value: "pass", label: "Paso este turno" }], undefined, false)}${Kit.choices("slot", "Ranura", slots)}`, "Confirmar")
            : `<p class="helper">No tenés cartas.</p><div>${Kit.btn("Pasar", "plan-pass")}</div>`) + boardHtml
        };
      }
      if (s.phase === "conflict") {
        const slot = s.conf[0];
        const list = s.props.filter(p => p.slot === slot);
        return {
          title: "Dos propuestas para el Eslabón " + (slot + 1), tag: "La mesa decide", progress,
          body: `${list.map((p, i) => Kit.callout("Propuesta " + (i + 1), s.cards[p.card].text)).join("")}<div class="dialog-actions">${list.map((p, i) => Kit.btn("Entra la propuesta " + (i + 1), "pick", p.card, "outline")).join("")}</div>`
        };
      }
      const d = s.diag;
      const signal = s.signal || "completa";
      const line = signal === "exactitud" ? d.exact + " cartas en su posición exacta." :
        signal === "cantidad" ? d.realCount + " cartas reales en el tablero." :
          signal === "pares" ? d.links.filter(link => link === "VERDE").length + " enlaces correctos." :
            d.realCount + " cartas reales en el tablero, " + d.exact + " en su posición exacta.";
      return {
        title: s.solved ? "¡Caso resuelto!" : "Simulación del Oráculo", tag: "Ronda " + (s.round + 1), progress,
        body: `${boardHtml}${Kit.helper(line)}${signal === "completa" ? Kit.list(d.links.map((link, i) => "Enlace " + (i + 1) + " → " + (i + 2) + " · " + link)) : ""}
          <div>${Kit.btn(s.solved || s.round + 1 === ROUNDS ? "Ver resultado final" : "Siguiente ronda", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "intro" && s.phase === "intro") { s.phase = "hand"; s.cursor = 0; }
      else if (name === "ack" && s.phase === "hand") {
        s.cursor++;
        if (s.cursor >= n) startRound(s);
      } else if (name === "plan-start" && s.phase === "talk") { s.phase = "plan"; s.cursor = 0; }
      else if ((name === "plan" || name === "plan-pass") && s.phase === "plan") {
        if (name === "plan") {
          if (value.card !== "pass") {
            const card = Number(value.card), slot = Number(value.slot);
            if (!s.hands[s.cursor].includes(card) || !(slot >= 0 && slot < 6)) return "Elegí una carta tuya y una ranura.";
            s.props.push({ seat: s.cursor, card, slot });
          }
        }
        s.cursor++;
        if (s.cursor >= n) {
          const bySlot = {};
          s.props.forEach(p => { (bySlot[p.slot] = bySlot[p.slot] || []).push(p); });
          s.conf = [];
          Object.entries(bySlot).forEach(([slot, list]) => {
            if (list.length === 1) placeCard(s, list[0].seat, list[0].card, Number(slot));
            else s.conf.push(Number(slot));
          });
          if (s.conf.length) s.phase = "conflict";
          else { oracle(s); s.phase = "oracle"; }
        }
      } else if (name === "pick" && s.phase === "conflict") {
        const slot = s.conf[0];
        const chosen = s.props.find(p => p.slot === slot && p.card === Number(value));
        if (!chosen) return "Elegí una de las propuestas.";
        placeCard(s, chosen.seat, chosen.card, slot);
        s.conf.shift();
        if (!s.conf.length) { oracle(s); s.phase = "oracle"; }
      } else if (name === "next" && s.phase === "oracle") {
        if (s.solved || s.round + 1 === ROUNDS) finish(s);
        else { s.round++; startRound(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      const c = CASES[s.caseIdx];
      return `${Kit.helper(s.solved ? "Resolvieron el caso." : "No lograron ordenar todos los eslabones.")}${Kit.callout("La cadena real", c.chain.map((x, i) => (i + 1) + ". " + x[0]).join(" ")) }
        ${Kit.helper("Agendas: " + s.players.map((name, i) => name + " (" + c.factors[s.agenda[i]] + (s.agendaOk[i] ? ", cumplida" : "") + ")").join(" · "))}`;
    },

    auto(s, r) {
      if (s.phase === "intro") return ["intro", ""];
      if (s.phase === "hand") return ["ack", ""];
      if (s.phase === "talk") return ["plan-start", ""];
      if (s.phase === "plan") {
        const hand = s.hands[s.cursor];
        if (!hand.length) return ["plan-pass", ""];
        return ["plan", { card: r() < 0.15 ? "pass" : String(Kit.pick(hand, r)), slot: String(Kit.int(r, 6)) }];
      }
      if (s.phase === "conflict") return ["pick", String(s.props.filter(p => p.slot === s.conf[0])[0].card)];
      return ["next", ""];
    }
  });
})();

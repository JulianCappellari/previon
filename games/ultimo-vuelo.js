"use strict";

/* Último Vuelo a Ezeiza: varados en una terminal, reúnan fondos para un chárter o peleen por los 3 asientos. */
(() => {
  const CHAPTERS = 4;
  const OBJECTS = ["botiquín", "pasaporte diplomático", "caja de herramientas", "botella de whisky premium", "cargador portátil", "valija misteriosa", "termo con mate", "paraguas roto"];
  const ROLES = ["El Diplomático", "La Médica sin presupuesto", "El Empresario apurado", "La Influencer con contactos", "El Mecánico", "El Turista de la valija misteriosa", "La Jubilada con millas", "El Estudiante sin plata", "El Chef viajero", "La Periodista de guardia"];
  const MOTIVES = [
    { id: "company", text: "Queda satisfecho si el vuelo sale con todos (Chárter completo)." },
    { id: "first", text: "Querés ser quien más pujó por un asiento y subir al avión." },
    { id: "saver", text: "Querés subir y conservar al menos 3 de valor sin gastar." },
    { id: "generous", text: "Querés aportar al fondo común al menos el 30 % de tu riqueza inicial." },
    { id: "saboteur", text: "Sos un inspector encubierto: querés que el Chárter fracase: +250 si te quedás en tierra, solo +25 si igual conseguís un asiento." }
  ];
  const EVENTS = [
    { t: "Se corta la luz de la terminal.", a: { label: "Reparar el generador entre todos (cada uno −1, fondo +2)", all: -1, fund: 2 }, b: { label: "Esperar a oscuras (fondo −2)", fund: -2 } },
    { t: "Un empleado vende pases en el mercado negro.", a: { label: "Aceptar el trato (fondo +5, la meta sube +4)", fund: 5, target: 4 }, b: { label: "Rechazarlo", fund: 0 } },
    { t: "Un pasajero enfermo necesita ayuda.", a: { label: "Ayudarlo (cada uno −1, fondo +3)", all: -1, fund: 3 }, b: { label: "Ignorarlo (la meta sube +2)", target: 2 } },
    { t: "Ofrecen un descuento del chárter si se paga ya.", a: { label: "Pagar ya (cada uno −2, fondo +4)", all: -2, fund: 4 }, b: { label: "Esperar", fund: 0 } },
    { t: "Llegan más pasajeros y los precios suben.", a: { label: "Hacer un fondo de emergencia (cada uno −1)", all: -1, fund: 2 }, b: { label: "Resignarse (la meta sube +3)", target: 3 } },
    { t: "Un pasajero perdió su equipaje y pide ayuda.", a: { label: "Colaborar (cada uno −1)", all: -1 }, b: { label: "Cada uno a lo suyo (fondo −1)", fund: -1 } },
    { t: "Se cancela un vuelo y hay que decidir cómo reorganizarse.", a: { label: "Compartir un hotel (cada uno −2, fondo +3)", all: -2, fund: 3 }, b: { label: "Dormir en la terminal (fondo −2)", fund: -2 } },
    { t: "Aparece un revendedor con pasajes a mitad de precio.", a: { label: "Comprar ya (cada uno −2, fondo +5)", all: -2, fund: 5 }, b: { label: "Desconfiar (la meta sube +2)", target: 2 } },
    { t: "Un grupo ofrece compartir el taxi al aeropuerto.", a: { label: "Sumarse (cada uno −1, fondo +2)", all: -1, fund: 2 }, b: { label: "Ir por separado (fondo −1)", fund: -1 } },
    { t: "Cambian la puerta de embarque a último momento.", a: { label: "Correr juntos (cada uno −1)", all: -1 }, b: { label: "Esperar un aviso (la meta sube +2)", target: 2 } },
    { t: "Alguien olvidó los documentos de todo el grupo.", a: { label: "Pagar un trámite exprés (cada uno −2, fondo +3)", all: -2, fund: 3 }, b: { label: "Volver a buscarlos (fondo −3)", fund: -3 } },
    { t: "Una tormenta retrasa todos los vuelos.", a: { label: "Alquilar una sala común (cada uno −1, fondo +2)", all: -1, fund: 2 }, b: { label: "Esperar sentados (la meta sube +3)", target: 3 } },
    { t: "Una familia pide que alguien le preste dinero.", a: { label: "Ayudarla (cada uno −1)", all: -1 }, b: { label: "No prestar (fondo −1)", fund: -1 } },
    { t: "Se ofrece un seguro de viaje a precio especial.", a: { label: "Contratarlo (cada uno −2, fondo +4)", all: -2, fund: 4 }, b: { label: "Arriesgarse sin seguro (la meta sube +2)", target: 2 } }
  ];
  const clampNum = v => Math.max(0, v);

  function startChapter(s) {
    s.phase = "intro";
    s.event = s.events[s.chapter];
    s.cursor = 0;
  }

  function resolve(s) {
    const n = s.players.length;
    const charter = s.fund >= s.target;
    s.charter = charter;
    let boarded = s.players.map(() => charter);
    if (!charter) {
      const r = Kit.rng(s);
      const ranked = s.players.map((_, i) => ({ i, bid: s.bidTotal[i], t: r() })).filter(x => x.bid > 0).sort((a, b) => b.bid - a.bid || a.t - b.t).slice(0, s.seatsAvailable ?? 3);
      boarded = s.players.map((_, i) => ranked.some(x => x.i === i));
    }
    s.boarded = boarded;
    const topBid = Math.max(...s.bidTotal);
    s.motiveOk = s.players.map((_, i) => {
      switch (s.motive[i]) {
        case "company": return charter;
        case "first": return boarded[i] && s.bidTotal[i] === topBid && topBid > 0;
        case "saver": return boarded[i] && s.w[i] >= 3;
        case "generous": return s.given[i] >= 0.3 * s.w0[i];
        default: return !charter;
      }
    });
    s.scores = s.players.map((_, i) => {
      let v = boarded[i] ? 200 : 0;
      if (s.motive[i] === "saboteur") { if (s.motiveOk[i]) v += boarded[i] ? 25 : 250; }
      else if (s.motiveOk[i]) v += 150;
      return v;
    });
    s.done = true;
  }

  Kit.register({
    id: "ultimo-vuelo", parallel: s => ["read", "alloc"].includes(s.phase), title: "Último Vuelo a Ezeiza", category: "Historias", color: "#e7c7ff", glyph: "✈️",
    min: 4, max: 10, time: "25–35 min", device: "1 celu que se pasa",
    summary: "Varados por una tormenta con 3 asientos disponibles: ¿juntan un chárter para todos o se pelean cada lugar?",
    rules: [
      "Cada pasajero empieza con recursos y un motivo secreto para subir o quedarse. Mirá qué te conviene antes de negociar con el grupo.",
      "A lo largo de cuatro capítulos, resuelvan el evento y usen la negociación para transferirse valor. Los acuerdos pueden cambiar qué plan le sirve a cada persona.",
      "Repartí tu aporte en privado entre el fondo del chárter y tu puja individual. Si el fondo llega a la meta, suben todos. Si queda corto, los asientos se asignan a las pujas más altas.",
      "Al cierre suman embarcar y cumplir el motivo propio. Si te tocó inspeccionar de incógnito, tu objetivo tiene sus propias condiciones y premio."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      const roles = Kit.shuffle(ROLES, r);
      s.roleOf = players.map((_, i) => roles[i % roles.length]);
      s.objs = players.map(() => Kit.sample(OBJECTS, 2, r));
      s.w = players.map(() => 3 + Kit.int(r, 4) + 1 + Kit.int(r, 4) + 2);
      s.w0 = s.w.slice();
      s.given = players.map(() => 0);
      s.bidTotal = players.map(() => 0);
      s.motive = players.map((_, i) => MOTIVES[(Kit.int(r, 5) + i) % MOTIVES.length].id);
      const [rate, seats] = Kit.scenario(s, "condiciones-de-embarque", [[0.54, 0.57, 0.6, 0.63, 0.66], [2, 3]]);
      s.seatsAvailable = seats;
      s.target = Math.round(rate * s.w.reduce((a, b) => a + b, 0));
      s.fund = 0;
      s.events = Kit.draw(s, "eventos", EVENTS, CHAPTERS);
      s.chapter = 0;
      s.phase = "read";
      s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: Math.min(s.chapter + 1, CHAPTERS), total: CHAPTERS, label: "Capítulo" };
      const pct = Math.min(100, Math.round(100 * s.fund / s.target));
      const names = s.players.map((name, i) => ({ value: i, label: name }));
      if (s.phase === "read") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: s.roleOf[seat], coverTag: "Turno privado", private: seat,
          body: `${Kit.callout("Tu valor inicial", s.w[seat] + " puntos (efectivo, influencia y equipaje)")}${Kit.helper("Equipaje: " + s.objs[seat].join(" y ") + ".")}${Kit.callout("Tu motivo urgente secreto", MOTIVES.find(m => m.id === s.motive[seat]).text)}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "intro") {
        return {
          title: "Capítulo " + (s.chapter + 1), tag: "La terminal", progress,
          body: `${Kit.callout("Situación", s.event.t)}${Kit.helper("Fondo del chárter: " + s.fund + " de " + s.target + " (" + pct + " %). Asientos individuales disponibles · " + (s.seatsAvailable ?? 3) + ".")}
            <div class="dialog-actions">${Kit.btn(s.event.a.label, "event", "a", "outline")}${Kit.btn(s.event.b.label, "event", "b", "outline")}</div>`
        };
      }
      if (s.phase === "talk") {
        return {
          title: "Negociación", tag: "Capítulo " + (s.chapter + 1), progress,
          body: `${Kit.helper("Fondo: " + s.fund + " de " + s.target + " (" + pct + " %).")}${Kit.timer(120, "Negociar")}
            <details><summary>Transferir valor a otra persona</summary>${Kit.form("give", `${Kit.choices("from", "Quién entrega", names)}${Kit.choices("to", "A quién", names)}${Kit.field("amount", "Cantidad", 'type="number" min="1" inputmode="numeric" value="1" required')}`, "Transferir")}</details>
            <div>${Kit.btn("Reparto secreto", "alloc-start")}</div>`
        };
      }
      if (s.phase === "alloc") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu reparto secreto", progress, private: seat,
          body: `${Kit.helper("Tenés " + s.w[seat] + " de valor. Lo que no repartas lo conservás.")}${Kit.form("alloc", `${Kit.field("fund", "Al fondo del chárter", `type="number" min="0" max="${s.w[seat]}" value="0" inputmode="numeric" required`)}${Kit.field("bid", "A tu puja por un asiento individual", `type="number" min="0" max="${s.w[seat]}" value="0" inputmode="numeric" required`)}`, "Confirmar")}`
        };
      }
      const last = s.chapter + 1 === CHAPTERS;
      return {
        title: "Fin del capítulo " + (s.chapter + 1), tag: "Situación", progress,
        body: `${Kit.helper("El fondo del chárter está en " + s.fund + " de " + s.target + " (" + pct + " %).")}<div>${Kit.btn(last ? "Llamado final de embarque" : "Siguiente capítulo", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "read") {
        s.cursor++;
        if (s.cursor >= n) startChapter(s);
      } else if (name === "event" && s.phase === "intro") {
        const o = value === "a" ? s.event.a : value === "b" ? s.event.b : null;
        if (!o) return "Elegí una opción.";
        if (o.fund) s.fund = clampNum(s.fund + o.fund);
        if (o.target) s.target += o.target;
        if (o.all) s.w = s.w.map(v => clampNum(v + o.all));
        s.phase = "talk";
      } else if (name === "give" && s.phase === "talk") {
        const from = Number(value.from), to = Number(value.to), amount = Math.floor(Number(value.amount));
        if (![from, to].every(x => x >= 0 && x < n) || from === to) return "Elegí a dos personas distintas.";
        if (!(amount >= 1) || amount > s.w[from]) return "Esa cantidad no es válida.";
        s.w[from] -= amount;
        s.w[to] += amount;
      } else if (name === "alloc-start" && s.phase === "talk") { s.phase = "alloc"; s.cursor = 0; }
      else if (name === "alloc" && s.phase === "alloc") {
        const seat = s.cursor;
        const fund = Math.floor(Number(value.fund)), bid = Math.floor(Number(value.bid));
        if (![fund, bid].every(x => Number.isFinite(x) && x >= 0) || fund + bid > s.w[seat]) return "No te alcanza el valor para ese reparto.";
        s.w[seat] -= fund + bid;
        s.fund += fund;
        s.given[seat] += fund;
        s.bidTotal[seat] += bid;
        s.cursor++;
        if (s.cursor >= n) s.phase = "result";
      } else if (name === "next" && s.phase === "result") {
        if (s.chapter + 1 === CHAPTERS || s.fund >= s.target) resolve(s);
        else { s.chapter++; startChapter(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return `${Kit.helper(s.charter ? "El fondo alcanzó la meta: el chárter salió con todos a bordo." : "El chárter fracasó: solo subieron quienes ganaron un asiento individual.")}
        <ul class="result-list">${s.players.map((name, i) => `<li><span><strong>${Kit.esc(name)}</strong><small>${Kit.esc(s.roleOf[i])} · ${s.boarded[i] ? "subió" : "se quedó en tierra"} · motivo ${s.motiveOk[i] ? "cumplido" : "no cumplido"}: ${Kit.esc(MOTIVES.find(m => m.id === s.motive[i]).text)}</small></span><span class="points">${s.scores[i]}</span></li>`).join("")}</ul>`;
    },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "read") return ["ack", ""];
      if (s.phase === "intro") return ["event", r() < 0.5 ? "a" : "b"];
      if (s.phase === "talk") {
        const from = Kit.int(r, n);
        if (r() < 0.3 && s.w[from] > 0) return ["give", { from: String(from), to: String(Kit.pick(Kit.others(n, from), r)), amount: "1" }];
        return ["alloc-start", ""];
      }
      if (s.phase === "alloc") {
        const w = s.w[s.cursor];
        const fund = Kit.int(r, w + 1);
        return ["alloc", { fund: String(fund), bid: String(Kit.int(r, w - fund + 1)) }];
      }
      return ["next", ""];
    }
  });
})();

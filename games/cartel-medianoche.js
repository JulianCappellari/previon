"use strict";

/* Cártel de Medianoche: oligopolio, precios pactados y traición comercial. */
(() => {
  const ROUNDS = 6;
  const PRICES = [10, 20, 30, 40];
  const UNIT_COST = 10;
  const EVENTS = [
    { name: "Mercado normal", demand: 1, tax: 0, text: "Nada fuera de lo común." },
    { name: "Boom de consumo", demand: 1.5, tax: 0, text: "La demanda sube un 50 %." },
    { name: "Mercado flojo", demand: 0.7, tax: 0, text: "La demanda baja un 30 %." },
    { name: "Impuesto de lujo", demand: 1, tax: 0.1, text: "El fisco se queda con el 10 % de lo que vendas." }
  ];
  for (const [name, cost] of [["Insumos baratos", 6], ["Proveedores caros", 16], ["Flete urgente", 22]]) {
    for (const [demand, demandText] of [[0.8, "baja un 20 %"], [1.15, "sube un 15 %"], [1.4, "sube un 40 %"]]) {
      for (const ceiling of [30, 40]) {
        EVENTS.push({
          name, cost, demand, ceiling, tax: ceiling === 40 ? 0.15 : 0,
          text: "La demanda " + demandText + ". Producir cuesta $" + cost + " por unidad. " +
            (ceiling === 30 ? "Nadie compra a $40." : "Se cobra un 15 % de cada venta.")
        });
      }
    }
  }
  const costOf = s => s.event.cost ?? UNIT_COST;
  const levy = s => s.waste ?? 0;
  const wasteText = s => levy(s) ? " Retirar sobrantes cuesta $" + levy(s) + " por unidad sin vender." : "";
  const money = v => (v < 0 ? "−$" : "$") + Math.abs(v);

  function startRound(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    s.event = Kit.take(s, "eventos", EVENTS);
    s.waste = Kit.take(s, "costo-sobrantes", [0, 2, 4, 6, 8, 10]);
    const base = Math.round(n * (1.3 + r() * 0.9));
    s.demand = Math.max(3, Math.round(base * s.event.demand));
    s.phase = "demand";
    s.cursor = 0;
    s.sets = [];
    s.result = null;
  }

  function settle(s) {
    const sold = s.sets.map(() => 0);
    let demand = s.demand;
    const levels = [...new Set(s.sets.map(x => x.price))].sort((a, b) => a - b);
    for (const price of levels) {
      if (price > (s.event.ceiling ?? 40)) break;
      const group = s.sets.map((x, i) => ({ i, units: x.units, price: x.price })).filter(x => x.price === price);
      const total = group.reduce((sum, x) => sum + x.units, 0);
      if (demand <= 0) break;
      if (demand >= total) {
        group.forEach(x => { sold[x.i] = x.units; });
        demand -= total;
      } else {
        let given = 0;
        group.forEach(x => { sold[x.i] = Math.min(x.units, Math.floor(demand * x.units / total)); given += sold[x.i]; });
        let rest = demand - given;
        for (const x of group.slice().sort((a, b) => b.units - a.units || a.i - b.i)) {
          if (rest > 0 && sold[x.i] < x.units) { sold[x.i]++; rest--; }
        }
        demand = 0;
      }
    }
    const rows = s.sets.map((x, i) => {
      const revenue = sold[i] * x.price;
      const tax = Math.round(revenue * s.event.tax);
      return { units: x.units, price: x.price, sold: sold[i], profit: revenue - tax - x.units * costOf(s) - (x.units - sold[i]) * levy(s) };
    });
    rows.forEach((row, i) => { s.scores[i] += row.profit; });
    const prices = rows.map(row => row.price);
    s.result = { rows, broke: prices.some(p => p < Math.max(...prices)) };
    s.phase = "result";
  }

  Kit.register({
    id: "cartel-medianoche", title: "Cártel de Medianoche", category: "Estrategia", color: "#ffe48a", glyph: "🥃",
    min: 4, max: 10, time: "20–25 min", device: "1 celu",
    summary: "Todos venden el mismo elixir. Pacten un precio alto… y fíjense quién baja el suyo por abajo de la mesa.",
    rules: [
      "Al abrir el mercado, lean cuántas unidades compra la gente, cuánto cuesta producir, el precio máximo y los gastos anunciados. Tienen un minuto para negociar precios y cuotas.",
      "Después cada persona carga en secreto cuántas unidades fabrica y a qué precio las ofrece. Podés sostener tu promesa o cambiarla.",
      "El mercado compra de menor a mayor precio hasta llenar la demanda. Entre ofertas al mismo precio, reparte en proporción. Si superás el precio máximo, no te compran.",
      "Producir cuesta aunque parte quede sin vender. Al resultado de las ventas se le descuentan los gastos de la ronda. Después de seis rondas gana quien tenga más plata."
    ],
    fmt: money,

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.scores = players.map(() => 500);
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const tag = "Ronda " + (s.round + 1);
      if (s.phase === "demand") {
        return {
          title: "El mercado compra " + s.demand + " unidades", tag, progress,
          body: `${Kit.callout(s.event.name, s.event.text + wasteText(s))}${Kit.ranking(s.players, s.scores, money)}<div>${Kit.btn("Abrir la cumbre", "summit")}</div>`
        };
      }
      if (s.phase === "summit") {
        return {
          title: "La cumbre del cártel", tag, progress,
          body: `${Kit.callout("Demanda acordada", s.demand + " unidades.")}${Kit.callout(s.event.name, s.event.text + wasteText(s))}${Kit.timer(60, "Iniciar cumbre")}<div>${Kit.btn("Pasar a fijar precios", "set-start")}</div>`
        };
      }
      if (s.phase === "set") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Fijación secreta", progress, private: seat,
          body: Kit.form("set", `${Kit.callout("Mercado", "Demanda " + s.demand + " · costo " + money(costOf(s)) + " por unidad · máximo vendible " + money(s.event.ceiling ?? 40) + " · impuesto " + Math.round(s.event.tax * 100) + " %." + wasteText(s))}
            ${Kit.choices("units", "Unidades a producir", [1, 2, 3, 4, 5].map(u => ({ value: u, label: u + (u === 1 ? " unidad" : " unidades"), hint: "Costo " + money(u * costOf(s)) })))}
            ${Kit.choices("price", "Precio de venta", PRICES.map(p => ({ value: p, label: "$" + p })))}`, "Confirmar")
        };
      }
      const r = s.result;
      return {
        title: r.broke ? "Hubo precios por debajo del pacto" : "Todos fijaron el mismo precio", tag: "Liquidación", progress,
        body: `<ul class="result-list">${r.rows.map((row, i) => `<li><span><strong>${Kit.esc(s.players[i])}</strong><small>Produjo ${row.units} a $${row.price} · vendió ${row.sold}</small></span>
          <span class="points ${row.profit >= 0 ? "gain" : "loss"}">${money(row.profit)}</span></li>`).join("")}</ul>${Kit.helper("Capital: " + s.players.map((name, i) => name + " " + money(s.scores[i])).join(" · "))}
          <div>${Kit.btn(s.round + 1 === ROUNDS ? "Ver resultado final" : "Siguiente ronda", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "summit" && s.phase === "demand") s.phase = "summit";
      else if (name === "set-start" && s.phase === "summit") { s.phase = "set"; s.cursor = 0; }
      else if (name === "set" && s.phase === "set") {
        const units = Number(value.units), price = Number(value.price);
        if (![1, 2, 3, 4, 5].includes(units) || !PRICES.includes(price)) return "Elegí unidades y precio.";
        s.sets[s.cursor] = { units, price };
        s.cursor++;
        if (s.cursor >= n) settle(s);
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === ROUNDS) s.done = true;
        else { s.round++; startRound(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Capital final tras 6 ciclos. Lo que no se vendió fue plata perdida."); },

    auto(s, r) {
      if (s.phase === "demand") return ["summit", ""];
      if (s.phase === "summit") return ["set-start", ""];
      if (s.phase === "set") return ["set", { units: String(1 + Kit.int(r, 5)), price: String(Kit.pick(PRICES, r)) }];
      return ["next", ""];
    }
  });
})();

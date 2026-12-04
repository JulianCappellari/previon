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
  const money = v => (v < 0 ? "−$" : "$") + Math.abs(v);

  function startRound(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    s.event = Kit.pick(EVENTS, r);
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
      return { units: x.units, price: x.price, sold: sold[i], profit: revenue - tax - x.units * UNIT_COST };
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
      "Cada ronda el mercado compra una cantidad limitada de unidades. Tenés 60 segundos de cumbre para pactar precios y cuotas. Producir cada unidad cuesta $10.",
      "Después cada persona elige en secreto cuántas unidades produce (1 a 5) y a qué precio las vende ($10, $20, $30 o $40). El mercado compra primero al más barato, luego al siguiente, hasta agotar la demanda.",
      "Lo que no se vende es plata perdida. Si dos venden al mismo precio y no alcanza, se reparte en proporción. Hay eventos de mercado: boom, mercado flojo e impuesto. Gana quien termina la ronda 6 con más plata."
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
          body: `${Kit.callout(s.event.name, s.event.text)}${Kit.ranking(s.players, s.scores, money)}<div>${Kit.btn("Abrir la cumbre", "summit")}</div>`
        };
      }
      if (s.phase === "summit") {
        return {
          title: "La cumbre del cártel", tag, progress,
          body: `${Kit.callout("A pactar", "Demanda de hoy: " + s.demand + " unidades. Cada unidad cuesta $10 producirla. Vale prometer lo que quieran.")}${Kit.timer(60, "Iniciar cumbre")}<div>${Kit.btn("Pasar a fijar precios", "set-start")}</div>`
        };
      }
      if (s.phase === "set") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Fijación secreta", progress, private: seat,
          body: Kit.form("set", `${Kit.callout("Mercado", "Demanda " + s.demand + " · producir cuesta $10 por unidad.")}
            ${Kit.choices("units", "Unidades a producir", [1, 2, 3, 4, 5].map(u => ({ value: u, label: u + (u === 1 ? " unidad" : " unidades"), hint: "Costo " + money(u * 10) })))}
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

"use strict";

/* La Subasta del Tiempo: la única moneda es tu reloj. Con un celu en el centro, cada persona toca su botón para retirarse. */
(() => {
  const LOTS = [{ stars: 1 }, { stars: 2 }, { stars: 2 }, { stars: 3 }, { bomb: true, stars: 1 }, { stars: 3 }, { stars: 4 }, { bomb: true, stars: 2 }, { stars: 5 }, { stars: 6 }];
  const secs = ms => Math.max(0, Math.ceil(ms / 1000));
  const clock = ms => Math.floor(secs(ms) / 60) + ":" + String(secs(ms) % 60).padStart(2, "0");
  const cost = lot => lot.base ?? lot.stars * 4;

  // Cada estrella equivale a 30 s de reserva final: pasado ese punto de espera, ganar el lote ya no deja ganancia neta.
  const worth = lot => lot.stars * 30;
  const breakeven = lot => Math.max(0, worth(lot) - cost(lot));
  const bank = ms => Math.floor(ms / 30000);

  function eligible(s) {
    return s.players.map((_, i) => i).filter(i => s.ms[i] > 0);
  }

  function finish(s) {
    s.done = true;
    s.watch = null;
    s.report = s.players.map((_, i) => {
      const dead = s.ms[i] <= 0;
      const stars = dead ? s.stars[i] - Math.floor(s.stars[i] / 2) : s.stars[i];
      const bonus = Math.floor(s.ms[i] / 30000);
      return { stars: s.stars[i], kept: stars, bonus, dead, total: stars + bonus };
    });
    s.scores = s.report.map(row => row.total);
  }

  function openLot(s) {
    if (s.lot >= s.lots.length || eligible(s).length < 2) { finish(s); return; }
    s.phase = "ready";
    s.left = s.players.map(() => false);
  }

  function setWatch(s) {
    const live = s.players.map((_, i) => i).filter(i => !s.left[i] && s.ms[i] > 0);
    const soon = live.length ? Math.min(...live.map(i => s.t0 + s.ms[i])) : 0;
    s.watch = soon ? { until: soon, expire: "zero" } : null;
  }

  function leave(s, seat, elapsed) {
    s.left[seat] = true;
    s.ms[seat] = Math.max(0, s.ms[seat] - elapsed);
    s.quit = elapsed;
    const remaining = s.players.map((_, i) => i).filter(i => !s.left[i] && eligibleAtOpen(s, i));
    if (remaining.length > 1) { setWatch(s); return; }
    s.watch = null;
    if (remaining.length === 0) { s.phase = "result"; s.result = { winner: null, text: "Nadie quedó en la subasta." }; return; }
    const winner = remaining[0];
    if (s.quit < 3000) {
      s.ms = s.ms.map(v => Math.max(0, v - 10000));
      s.result = { winner: null, text: "Todos se retiraron antes de los 3 segundos: lote descartado y −10 s para cada uno por inactividad." };
      s.phase = "result";
      return;
    }
    const lot = s.lots[s.lot];
    s.ms[winner] = Math.max(0, s.ms[winner] - elapsedFor(s) - cost(lot) * 1000);
    s.stars[winner] += lot.stars;
    s.scores[winner] = s.stars[winner];
    s.result = { winner, text: s.players[winner] + " se lleva " + lot.stars + " ★ y paga " + secs(elapsedFor(s)) + " s de espera + " + cost(lot) + " s del lote." };
    s.phase = lot.bomb ? "bomb" : "result";
  }

  const eligibleAtOpen = (s, i) => s.entered[i];
  const elapsedFor = s => s.quit;

  Kit.register({
    id: "subasta-tiempo", title: "La Subasta del Tiempo", category: "Estrategia", color: "#ffe48a", glyph: "⏳",
    min: 3, max: 10, time: "10–15 min", device: "1 celu en el centro",
    summary: "Sin puntos ni monedas: tu moneda es tu propio reloj. Aguantá en la puja, pero cada segundo te sale caro.",
    rules: [
      "Cada persona tiene un reloj de vida y empieza sin estrellas. Elijan la duración y dejen el celu al centro para que todos puedan tocar sus controles cuando se abre un lote.",
      "Mientras estás en una puja, tu reloj corre. Al tocar Pasar se congela. Quien queda al final se lleva el lote y paga el tiempo que aguantó más el costo anunciado.",
      "Miren qué trae cada lote y si puede descontarle segundos a un rival. Si todos pasan antes de tres segundos, se descarta el lote y cada reloj pierde diez segundos.",
      "Al final cuentan las estrellas y un punto por cada treinta segundos de vida que sobren. Si tu reloj llegó a cero, perdés la mitad de las estrellas."
    ],
    options: [{ name: "life", legend: "Modo", default: 300, choices: [{ value: 300, label: "5 minutos de vida" }, { value: 150, label: "Relámpago · 2:30" }] }],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const life = opts.life === 150 ? 150 : 300;
      s.ms = players.map(() => life * 1000);
      s.stars = players.map(() => 0);
      s.lots = Kit.scenario(s, "costos-de-los-lotes", LOTS.map(lot =>
        [2, 4, 6, 8].map(seconds => ({ ...lot, base: seconds * lot.stars,
          ...(lot.bomb ? { impact: 12 + 3 * seconds } : {}) }))));
      s.lot = 0;
      s.t0 = 0;
      s.watch = null;
      openLot(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const lot = s.lots[s.lot];
      const progress = { cur: Math.min(s.lot + 1, s.lots.length), total: s.lots.length, label: "Lote" };
      const lotName = (lot.bomb ? "Bomba de tiempo + " : "") + lot.stars + " ★";
      if (s.phase === "ready") {
        return {
          title: lotName, tag: "Se abre un lote", progress, wide: true,
          body: `<p class="helper">Cuesta ${cost(lot)} s de base. Vale ${lot.stars} ★ = ${worth(lot)} s de reserva final: si esperás más de ${breakeven(lot)} s antes de ganar, perdés más de lo que sumás. ${lot.bomb ? "Quien gane puede restarle " + (lot.impact ?? 30) + " s a un rival. " : ""}Los relojes corren juntos.</p>
            <ul class="result-list">${s.players.map((name, i) => `<li><span><strong>${Kit.esc(name)}</strong><small>${s.stars[i]} ★</small></span><span class="points">${s.ms[i] > 0 ? clock(s.ms[i]) : "0:00"}</span></li>`).join("")}</ul>
            <div>${Kit.btn("Abrir el lote", "open")}</div>`
        };
      }
      if (s.phase === "bid") {
        const rows = s.players.map((name, i) => {
          const live = s.entered[i] && !s.left[i];
          const shown = live ? `<span data-until="${s.t0 + s.ms[i]}" data-expire="zero" data-v="${i}">${clock(s.t0 + s.ms[i] - Date.now())}</span>` : clock(s.ms[i]);
          return `<li><span><strong>${Kit.esc(name)}</strong><small>${s.stars[i]} ★ · reserva ${bank(s.ms[i])} pts · ${live ? "en la puja" : s.entered[i] ? "se retiró" : "sin tiempo"}</small></span>
            <span class="points">${shown}</span>${live ? `<button class="button button-outline" type="button" data-g="pass" data-v="${i}">PASAR</button>` : ""}</li>`;
        }).join("");
        return {
          title: lotName, tag: "En puja · costo " + cost(lot) + " s", progress, wide: true,
          body: `<ul class="result-list">${rows}</ul>${Kit.helper("Cada uno toca solo su PASAR. El último que queda gana el lote. Más de " + breakeven(lot) + " s de espera ya no conviene a nadie para este lote.")}`
        };
      }
      if (s.phase === "bomb") {
        const w = s.result.winner;
        return {
          title: "Bomba de tiempo", tag: s.players[w], progress,
          body: `${Kit.callout("", s.result.text)}${Kit.form("bomb", Kit.choices("target", s.players[w] + " le resta " + (lot.impact ?? 30) + " s a…", Kit.others(n, w).map(i => ({ value: i, label: s.players[i] + " (" + clock(s.ms[i]) + ")" }))), "Aplicar descuento")}`
        };
      }
      const r = s.result;
      return {
        title: r.winner == null ? "Lote sin dueño" : "Ganó " + s.players[r.winner], tag: "Resultado", progress, wide: true,
        body: `${Kit.callout("", r.text)}<ul class="result-list">${s.players.map((name, i) => `<li><span><strong>${Kit.esc(name)}</strong><small>${s.stars[i]} ★</small></span><span class="points">${clock(s.ms[i])}</span></li>`).join("")}</ul>
          <div>${Kit.btn(s.lot + 1 >= s.lots.length ? "Ver resultado final" : "Siguiente lote", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "open" && s.phase === "ready") {
        s.entered = s.players.map((_, i) => s.ms[i] > 0);
        s.left = s.players.map(() => false);
        s.t0 = Date.now();
        s.phase = "bid";
        setWatch(s);
        s.quit = 0;
      } else if (name === "pass" && s.phase === "bid") {
        const seat = Number(value);
        if (!(seat >= 0 && seat < n) || !s.entered[seat] || s.left[seat]) return "Esa persona ya no está en la puja.";
        leave(s, seat, Date.now() - s.t0);
        s.stay = s.phase === "bid";
      } else if (name === "zero" && s.phase === "bid") {
        const seat = Number(value);
        if (!(seat >= 0 && seat < n) || !s.entered[seat] || s.left[seat]) return "";
        leave(s, seat, s.ms[seat]);
        s.stay = s.phase === "bid";
      } else if (name === "bomb" && s.phase === "bomb") {
        const target = Number(value.target);
        if (!(target >= 0 && target < n) || target === s.result.winner) return "Elegí a otro jugador.";
        const impact = s.lots[s.lot].impact ?? 30;
        s.ms[target] = Math.max(0, s.ms[target] - 1000 * impact);
        s.result.text += " " + s.players[target] + " pierde " + impact + " s.";
        s.phase = "result";
      } else if (name === "next" && s.phase === "result") {
        s.lot++;
        openLot(s);
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return `<ul class="result-list">${s.players.map((name, i) => {
        const row = s.report[i];
        return `<li><span><strong>${Kit.esc(name)}</strong><small>${row.stars} ★${row.dead ? " · llegó a 0:00 y perdió la mitad" : ""} · +${row.bonus} por tiempo sobrante</small></span><span class="points">${row.total}</span></li>`;
      }).join("")}</ul>`;
    },

    auto(s, r) {
      if (s.phase === "ready") return ["open", ""];
      if (s.phase === "bid") {
        s.t0 -= 5000 + Kit.int(r, 20000);
        const live = s.players.map((_, i) => i).filter(i => s.entered[i] && !s.left[i]);
        return ["pass", Kit.pick(live, r)];
      }
      if (s.phase === "bomb") return ["bomb", { target: String(s.result.winner === 0 ? 1 : 0) }];
      return ["next", ""];
    }
  });
})();

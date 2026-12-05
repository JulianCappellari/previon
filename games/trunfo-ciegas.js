"use strict";

/* Trunfo a Ciegas: draft de futbolistas con las estadísticas ocultas. Gana la batalla quien sabe más de fútbol. */
(() => {
  // [nombre, posición, año de nacimiento, altura (cm), Copas del Mundo ganadas, Balones de Oro]. Datos a diciembre de 2024, aproximados: verificar con fuente.
  const P = [
    ["Lionel Messi", "Delantero", 1987, 170, 1, 8], ["Diego Maradona", "Enganche", 1960, 165, 1, 0], ["Cristiano Ronaldo", "Delantero", 1985, 187, 0, 5],
    ["Zinedine Zidane", "Mediocampista", 1972, 185, 1, 1], ["Ronaldo Nazário", "Delantero", 1976, 183, 2, 2], ["Juan Román Riquelme", "Enganche", 1978, 182, 0, 0],
    ["Gabriel Batistuta", "Delantero", 1969, 185, 0, 0], ["Ángel Di María", "Extremo", 1988, 180, 1, 0], ["Kylian Mbappé", "Delantero", 1998, 178, 1, 0],
    ["Johan Cruyff", "Delantero", 1947, 180, 0, 3], ["Michel Platini", "Mediocampista", 1955, 179, 0, 3], ["Marco van Basten", "Delantero", 1964, 188, 0, 3],
    ["Franz Beckenbauer", "Defensor", 1945, 181, 1, 2], ["Luka Modrić", "Mediocampista", 1985, 172, 0, 1], ["Ronaldinho", "Enganche", 1980, 182, 1, 1],
    ["Kaká", "Mediocampista", 1982, 186, 1, 1], ["Karim Benzema", "Delantero", 1987, 185, 0, 1], ["Neymar", "Extremo", 1992, 175, 0, 0],
    ["Erling Haaland", "Delantero", 2000, 194, 0, 0], ["Xavi Hernández", "Mediocampista", 1980, 170, 1, 0], ["Andrés Iniesta", "Mediocampista", 1984, 171, 1, 0],
    ["Iker Casillas", "Arquero", 1981, 185, 1, 0], ["Gianluigi Buffon", "Arquero", 1978, 192, 1, 0], ["Andrea Pirlo", "Mediocampista", 1979, 177, 1, 0],
    ["Zlatan Ibrahimović", "Delantero", 1981, 195, 0, 0], ["Robert Lewandowski", "Delantero", 1988, 185, 0, 0], ["Toni Kroos", "Mediocampista", 1990, 183, 1, 0],
    ["Thierry Henry", "Delantero", 1977, 188, 1, 0]
  ];
  const STATS = [
    { k: 2, n: "Año de nacimiento", hi: true }, { k: 3, n: "Altura en cm", hi: true },
    { k: 4, n: "Copas del Mundo ganadas", hi: true }, { k: 5, n: "Balones de Oro", hi: true }
  ];
  const BATTLES = 10, PER = 4;

  function draftPack(s, r) {
    s.pack = Kit.draw(s, "jugadores-del-draft", s.pool, Math.min(6, s.pool.length), i => P[i][0]);
  }

  function startBattle(s) {
    s.active = s.bat % s.players.length;
    while (s.hands[s.active].length === 0) s.active = (s.active + 1) % s.players.length;
    s.phase = "lead"; s.plays = {}; s.dbl = {}; s.order = []; s.cursor = 0;
    if (s.rulesOfBattle) s.trump = s.rulesOfBattle[s.bat];
  }

  const val = (s, c, st) => {
    if (!s.trump) return st.k === 2 ? 3000 - P[c][2] : P[c][st.k];
    return (s.trump[0] ? -1 : 1) * P[c][st.k];
  };
  const statsFor = s => STATS.flatMap((stat, i) => s.trump?.[1] === i ? [] : [{ value: i, label: stat.n }]);
  const ruleLine = s => s.trump ? Kit.helper("Gana el valor " + (s.trump[0] ? "más bajo" : "más alto") + ". Estadística vetada · " + STATS[s.trump[1]].n + ".") : "";

  function resolve(s) {
    const st = STATS[s.stat];
    const seats = Object.keys(s.plays).map(Number);
    const vals = seats.map(i => val(s, s.plays[i], st));
    const best = Math.max(...vals);
    const top = seats.filter((_, k) => vals[k] === best);
    const cards = seats.map(i => s.plays[i]);
    s.res = { seats, vals, top };
    if (top.length === 1) {
      const w = top[0];
      seats.forEach(i => { s.hands[i] = s.hands[i].filter(c => c !== s.plays[i]); });
      s.hands[w].push(...cards);
      seats.filter(i => i !== w && s.dbl[i]).forEach(l => { /* quien dobló y perdió entrega una carta más */
        if (s.hands[l].length) { s.hands[w].push(s.hands[l].shift()); }
      });
      if (s.dbl[w]) seats.filter(i => i !== w).forEach(l => { if (s.hands[l].length) s.hands[w].push(s.hands[l].shift()); });
      s.res.winner = w;
    }
    s.players.forEach((_, i) => { s.scores[i] = s.hands[i].length; });
    s.phase = "result";
  }

  Kit.register({
    id: "trunfo-ciegas", title: "Trunfo a Ciegas", category: "Fútbol", color: "#d0f0d0", glyph: "🃏",
    min: 2, max: 6, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Supertrunfo con las estadísticas ocultas: draft de futbolistas por nombre y batalla donde gana el que sabe de fútbol.",
    rules: [
      "Antes de las batallas, elijan futbolistas de a uno hasta tener cuatro por persona. En el draft se muestran nombres y posiciones, con los valores todavía ocultos.",
      "En cada batalla lean qué dato está vetado y si conviene el valor mayor o el menor. Quien lidera elige carta y estadística. El resto juega su carta en secreto.",
      "Al revelar se aplica el criterio de esa ronda y la carta ganadora se lleva las jugadas. Si usaste «¡Doblo!», podés ganar más cartas o ceder una extra al perder.",
      "La partida tiene hasta diez batallas. Gana quien termina con más cartas. Los valores de las cartas corresponden al banco del juego."
    ],
    fmt: v => v + " cartas",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.pool = Kit.shuffle([...Array(P.length).keys()], r);
      s.hands = players.map(() => []);
      s.rulesOfBattle = Array.from({ length: BATTLES }, () => Kit.scenario(s, "condiciones-de-batalla", [[0, 1], [0, 1, 2, 3]]));
      s.draftPick = 0; s.bat = 0;
      draftPack(s, r);
      s.phase = "draft";
      return s;
    },

    view(s) {
      const n = s.players.length;
      if (s.phase === "draft") {
        const k = s.draftPick, round = Math.floor(k / n);
        const seat = round % 2 === 0 ? k % n : n - 1 - (k % n);
        return {
          title: s.players[seat], tag: "Draft · cartas " + (s.hands[seat].length + 1) + " de " + PER, progress: { cur: k + 1, total: n * PER, label: "Elección" },
          body: `${Kit.helper("Elegí por nombre y posición: los números están ocultos.")}${Kit.form("draft", Kit.choices("c", "Futbolista", s.pack.map(c => ({ value: c, label: P[c][0], hint: P[c][1] })), undefined, false), "Elegir")}`
        };
      }
      const progress = { cur: Math.min(s.bat + 1, BATTLES), total: BATTLES, label: "Batalla" };
      const handTxt = i => s.players[i] + ": " + s.hands[i].map(c => P[c][0]).join(", ");
      if (s.phase === "lead") {
        const a = s.active;
        return {
          title: s.players[a], tag: "Liderás la batalla", progress,
          body: `${ruleLine(s)}${Kit.helper("Manos: " + s.players.map((_, i) => handTxt(i)).join(" · "))}${Kit.form("lead", Kit.choices("c", "Tu carta", s.hands[a].map(c => ({ value: c, label: P[c][0] })), undefined, false) + Kit.choices("st", "Estadística", statsFor(s), undefined, false), "Lanzar")}`
        };
      }
      if (s.phase === "follow") {
        const seat = s.order[s.cursor];
        return {
          title: s.players[seat], tag: "Jugá una carta · " + STATS[s.stat].n, progress, private: seat,
          body: `${ruleLine(s)}${Kit.form("follow", Kit.choices("c", "Tu carta", s.hands[seat].map(c => ({ value: c, label: P[c][0] })), undefined, false) + Kit.checks("d", "¡Doblo!", [{ value: "1", label: "Doblar la apuesta" }]), "Jugar")}`
        };
      }
      const st = STATS[s.stat];
      return {
        title: s.res.winner != null ? "Gana " + s.players[s.res.winner] : "Empate: cada uno se queda con su carta", tag: st.n, progress,
        body: `<ul>${s.res.seats.map((i, k) => `<li>${Kit.esc(s.players[i])}: ${Kit.esc(P[s.plays[i]][0])} → ${P[s.plays[i]][st.k]}${s.dbl[i] ? " (¡Doblo!)" : ""}</li>`).join("")}</ul>${Kit.helper("Datos a verificar con fuente (corte diciembre de 2024).")}<div>${Kit.btn(s.bat + 1 >= BATTLES ? "Terminar" : "Siguiente batalla", "next")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "draft" && name === "draft") {
        const c = Number(v.c);
        if (!s.pack.includes(c)) return "Elegí una carta del paquete.";
        const k = s.draftPick, round = Math.floor(k / n);
        const seat = round % 2 === 0 ? k % n : n - 1 - (k % n);
        s.hands[seat].push(c);
        s.pool = s.pool.filter(x => x !== c);
        s.draftPick++;
        if (s.draftPick >= n * PER) { s.players.forEach((_, i) => { s.scores[i] = s.hands[i].length; }); startBattle(s); }
        else draftPack(s, Kit.rng(s));
        return "";
      }
      if (s.phase === "lead" && name === "lead") {
        const c = Number(v.c), st = Number(v.st);
        if (!s.hands[s.active].includes(c) || !statsFor(s).some(option => option.value === st)) return "Elegí una carta y una estadística disponible.";
        s.plays[s.active] = c; s.stat = st;
        s.order = s.players.map((_, i) => i).filter(i => i !== s.active && s.hands[i].length);
        s.cursor = 0;
        if (s.order.length) s.phase = "follow"; else resolve(s);
        return "";
      }
      if (s.phase === "follow" && name === "follow") {
        const seat = s.order[s.cursor], c = Number(v.c);
        if (!s.hands[seat].includes(c)) return "Elegí una de tus cartas.";
        s.plays[seat] = c;
        s.dbl[seat] = Array.isArray(v.d) ? v.d.includes("1") : v.d === "1";
        s.cursor++;
        if (s.cursor >= s.order.length) resolve(s);
        return "";
      }
      if (s.phase === "result" && name === "next") {
        s.bat++;
        const holders = s.hands.filter(h => h.length).length;
        if (s.bat >= BATTLES || holders <= 1) { s.done = true; return ""; }
        s.bat = s.bat; startBattle(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Ganó quien terminó con más cartas. Las estadísticas son aproximadas; conviene confirmar cada dato antes de zanjar discusiones."); },

    auto(s, r) {
      if (s.phase === "draft") return ["draft", { c: String(Kit.pick(s.pack, r)) }];
      if (s.phase === "lead") return ["lead", { c: String(Kit.pick(s.hands[s.active], r)), st: String(Kit.pick(statsFor(s), r).value) }];
      if (s.phase === "follow") { const seat = s.order[s.cursor]; return ["follow", { c: String(Kit.pick(s.hands[seat], r)), d: r() < 0.2 ? ["1"] : [] }]; }
      return ["next", ""];
    }
  });
})();

"use strict";

/* El Laberinto de Pareto: movimiento simultáneo en una grilla 5×5 donde la sala se divide entre dos y colapsa con tres. */
(() => {
  const ROUNDS = 8;
  const SIZE = 5;
  const DIRS = { N: [0, -1, "Norte"], S: [0, 1, "Sur"], E: [1, 0, "Este"], O: [-1, 0, "Oeste"], Q: [0, 0, "Quedarse"] };

  const sensorOf = (s, seat) => (seat + (s.sensor ?? (s.round >= 4 ? s.players.length - 1 : 1))) % s.players.length;

  function genCells(s) {
    const r = Kit.rng(s);
    const [trapChance, emptyChance, penalty, bias] = Kit.scenario(s, "regiones",
      [[.10, .18, .24, .30], [.23, .30, .33], [4, 6, 8, 10], [0, 1, 2]]);
    [s.sensor, s.collapse] = Kit.scenario(s, "sensores-y-colapsos-" + s.players.length,
      [Array.from({ length: s.players.length - 1 }, (_, i) => i + 1), [8, 10, 12, 14]]);
    s.cells = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => {
      const x = r();
      return x < trapChance ? -penalty : x < trapChance + emptyChance ? 0 : 4 * (1 + bias + Kit.int(r, 5));
    }));
  }

  function borderCells() {
    const out = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1) out.push({ x, y });
    return out;
  }

  const cellText = v => (v < 0 ? "trampa " + v : v === 0 ? "vacía" : "+" + v + " cristales");

  function radarOf(s, seat) {
    const t = sensorOf(s, seat);
    const p = s.pos[t];
    return { target: t, lines: ["N", "S", "E", "O"].map(d => {
      const x = p.x + DIRS[d][0], y = p.y + DIRS[d][1];
      return DIRS[d][2] + ": " + (x < 0 || y < 0 || x >= SIZE || y >= SIZE ? "pared" : cellText(s.cells[y][x]));
    }) };
  }

  function gridHtml(s) {
    const initials = s.players.map(name => name.trim().charAt(0).toUpperCase() || "?");
    let rows = "";
    for (let y = 0; y < SIZE; y++) {
      let cols = "";
      for (let x = 0; x < SIZE; x++) {
        const here = s.pos.map((p, i) => (p.x === x && p.y === y ? initials[i] : "")).filter(Boolean).join("");
        cols += `<td style="border:1px solid #888;width:2.6em;height:2.6em;text-align:center;font-weight:700">${Kit.esc(here)}</td>`;
      }
      rows += `<tr>${cols}</tr>`;
    }
    return `<table style="border-collapse:collapse;margin:8px auto" aria-label="Tablero de 5 por 5">${rows}</table>`;
  }

  function resolve(s) {
    const n = s.players.length;
    const before = s.pos.map(p => ({ ...p }));
    const next = s.pos.map((p, i) => {
      const d = DIRS[s.moves[i].dir];
      return { x: Math.min(SIZE - 1, Math.max(0, p.x + d[0])), y: Math.min(SIZE - 1, Math.max(0, p.y + d[1])) };
    });
    const groups = {};
    next.forEach((p, i) => { (groups[p.x + "," + p.y] = groups[p.x + "," + p.y] || []).push(i); });
    const deltas = s.players.map(() => 0);
    const notes = [];
    Object.entries(groups).forEach(([key, list]) => {
      const [x, y] = key.split(",").map(Number);
      const v = s.cells[y][x];
      if (list.length === 1) deltas[list[0]] += v;
      else if (list.length === 2) list.forEach(i => { deltas[i] += Math.trunc(v / 2); });
      else {
        notes.push("Colapso en la sala " + "ABCDE"[x] + (y + 1) + " con " + list.length + " personas.");
        list.forEach(i => {
          if (s.moves[i].shield) { s.shields[i]--; s.streak[i] = 0; return; }
          deltas[i] -= s.collapse ?? 8;
          s.streak[i]++;
        });
      }
    });
    next.forEach((p, i) => {
      const stayed = p.x === before[i].x && p.y === before[i].y;
      s.still[i] = stayed ? s.still[i] + 1 : 0;
      if (s.still[i] >= 2) deltas[i] -= 6;
      if (!Object.values(groups).some(l => l.length >= 3 && l.includes(i))) s.streak[i] = 0;
    });
    s.players.forEach((_, i) => {
      s.scores[i] = Math.max(0, s.scores[i] + deltas[i]);
      if (s.streak[i] >= 2) { s.scores[i] = Math.floor(s.scores[i] / 2); s.streak[i] = 0; notes.push(s.players[i] + " sufrió sobrecarga y pierde la mitad."); }
    });
    s.pos = next;
    s.result = { deltas, notes };
    s.phase = "result";
  }

  function startRound(s) {
    genCells(s);
    s.phase = "talk";
    s.cursor = 0;
    s.moves = [];
    s.result = null;
  }

  Kit.register({
    id: "laberinto-pareto", title: "El Laberinto de Pareto", category: "Lógica", color: "#c9d9ff", glyph: "🧭",
    min: 4, max: 12, time: "12–15 min", device: "1 celu que se pasa",
    summary: "Todos se mueven a la vez por una grilla. Solo ves el entorno de otro jugador. Si entran tres a la misma sala, colapsa.",
    rules: [
      "Cada persona es un explorador en una grilla de 5×5 y empieza con 20 cristales y 2 Pulso-Escudos. Todos ven dónde está cada uno, pero no qué hay en las salas: el radar de cada persona muestra las 4 salas vecinas de otro jugador (su sensor).",
      "Cada ronda hay 30 segundos de charla y después cada persona elige en secreto Norte, Sur, Este, Oeste o Quedarse. Solo en una sala: cobrás todo. Dos: se reparte 50 y 50. Tres o más: colapso, todos pierden 8 (el Pulso-Escudo lo evita). Trampa: −6.",
      "En la ronda 5 los sensores se invierten. Quedarte dos rondas seguidas en la misma sala cuesta −6. Dos colapsos seguidos vacían la mitad de tu reserva. Son 8 rondas y gana quien termine con más cristales."
    ],
    fmt: value => value + " cristales",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.scores = players.map(() => 20);
      s.pos = Kit.sample(borderCells(), players.length, r);
      s.shields = players.map(() => 2);
      s.streak = players.map(() => 0);
      s.still = players.map(() => 0);
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const links = s.players.map((name, i) => name + " ve a " + s.players[sensorOf(s, i)]).join(" · ");
      if (s.phase === "talk") {
        return {
          title: "Charla abierta", tag: "Ronda " + (s.round + 1), progress, wide: true,
          body: `${gridHtml(s)}${Kit.helper("Sensores: " + links + ". Colapso · −" + (s.collapse ?? 8) + " cristales sin escudo.")}${Kit.timer(30, "Charlar")}<ul class="result-list">${s.players.map((name, i) => `<li><span><strong>${Kit.esc(name)}</strong><small>Sala ${"ABCDE"[s.pos[i].x]}${s.pos[i].y + 1} · ${s.shields[i]} escudos</small></span><span class="points">${s.scores[i]}</span></li>`).join("")}</ul>
            <div>${Kit.btn("Elegir movimientos", "go")}</div>`
        };
      }
      if (s.phase === "move") {
        const seat = s.cursor;
        const radar = radarOf(s, seat);
        const p = s.pos[radar.target];
        return {
          title: s.players[seat], tag: "Tu radar y tu movimiento", progress, private: seat,
          body: `${Kit.callout("Ves a " + s.players[radar.target] + " en la sala " + "ABCDE"[p.x] + (p.y + 1), radar.lines.join(" · "))}
            ${Kit.form("move", `${Kit.choices("dir", "Mover " + s.players[seat] + " (estás en " + "ABCDE"[s.pos[seat].x] + (s.pos[seat].y + 1) + ")", Object.entries(DIRS).map(([k, v]) => ({ value: k, label: v[2] })))}
              ${s.shields[seat] > 0 ? Kit.checks("shield", "Pulso-Escudo (te quedan " + s.shields[seat] + ")", [{ value: 1, label: "Activar contra colapso" }]) : ""}`, "Confirmar")}`
        };
      }
      const r = s.result;
      return {
        title: "Resolución", tag: "Ronda " + (s.round + 1), progress, wide: true,
        body: `${gridHtml(s)}${r.notes.length ? `<ul class="panel-lines">${r.notes.map(t => `<li>${Kit.esc(t)}</li>`).join("")}</ul>` : ""}${Kit.scoreList(s.players, r.deltas, v => (v > 0 ? "+" : "") + v)}
          <div>${Kit.btn(s.round + 1 === ROUNDS ? "Ver resultado final" : "Siguiente ronda", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "go" && s.phase === "talk") { s.phase = "move"; s.cursor = 0; }
      else if (name === "move" && s.phase === "move") {
        const dir = value.dir;
        if (!DIRS[dir]) return "Elegí una dirección.";
        const shield = !!value.shield && s.shields[s.cursor] > 0;
        s.moves[s.cursor] = { dir, shield };
        s.cursor++;
        if (s.cursor >= n) resolve(s);
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === ROUNDS) s.done = true;
        else { s.round++; startRound(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien mejor leyó cuándo cooperar y cuándo no entrar a la sala de todos."); },

    auto(s, r) {
      if (s.phase === "talk") return ["go", ""];
      if (s.phase === "move") return ["move", { dir: Kit.pick(["N", "S", "E", "O", "Q"], r), shield: r() < 0.2 && s.shields[s.cursor] > 0 ? "1" : undefined }];
      return ["next", ""];
    }
  });
})();

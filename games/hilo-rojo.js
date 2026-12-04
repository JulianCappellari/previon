"use strict";

/* El Hilo Rojo del Vestuario: conectar dos futbolistas con compañeros de club o selección, con vetos y nombres quemados. */
(() => {
  /* Grafo manual de compañeros (club o selección) de figuras muy conocidas. Verificar antes de publicar. */
  const LINKS = {
    "Barcelona": [["Messi", "Iniesta"], ["Messi", "Xavi"], ["Messi", "Suárez"], ["Messi", "Neymar"], ["Messi", "Piqué"], ["Messi", "Mascherano"], ["Messi", "Ronaldinho"], ["Messi", "Eto'o"],
      ["Messi", "Henry"], ["Messi", "Villa"], ["Messi", "Dani Alves"], ["Xavi", "Iniesta"], ["Xavi", "Ronaldinho"], ["Xavi", "Henry"], ["Xavi", "Eto'o"], ["Xavi", "Piqué"], ["Iniesta", "Neymar"],
      ["Iniesta", "Suárez"], ["Neymar", "Suárez"], ["Neymar", "Dani Alves"], ["Suárez", "Mascherano"], ["Riquelme", "Xavi"], ["Riquelme", "Saviola"], ["Romário", "Bebeto"]],
    "PSG": [["Messi", "Neymar"], ["Messi", "Mbappé"], ["Neymar", "Mbappé"], ["Di María", "Neymar"], ["Di María", "Mbappé"], ["Di María", "Messi"], ["Dani Alves", "Neymar"], ["Ramos", "Messi"],
      ["Ramos", "Neymar"], ["Ramos", "Mbappé"], ["Ramos", "Di María"]],
    "Real Madrid": [["Cristiano Ronaldo", "Modrić"], ["Cristiano Ronaldo", "Benzema"], ["Cristiano Ronaldo", "Ramos"], ["Cristiano Ronaldo", "Di María"], ["Cristiano Ronaldo", "Higuaín"],
      ["Cristiano Ronaldo", "Kaká"], ["Cristiano Ronaldo", "Xabi Alonso"], ["Cristiano Ronaldo", "Marcelo"], ["Cristiano Ronaldo", "Casillas"], ["Modrić", "Benzema"], ["Modrić", "Ramos"], ["Modrić", "Di María"],
      ["Modrić", "Kaká"], ["Modrić", "Marcelo"], ["Di María", "Benzema"], ["Di María", "Higuaín"], ["Di María", "Ramos"], ["Zidane", "Ronaldo Nazário"], ["Zidane", "Figo"], ["Zidane", "Raúl"], ["Zidane", "Beckham"],
      ["Zidane", "Roberto Carlos"], ["Zidane", "Makélélé"], ["Ronaldo Nazário", "Roberto Carlos"], ["Ronaldo Nazário", "Raúl"], ["Ronaldo Nazário", "Beckham"], ["Beckham", "Raúl"], ["Beckham", "Figo"],
      ["Beckham", "Roberto Carlos"], ["Roberto Carlos", "Figo"], ["Roberto Carlos", "Raúl"], ["Figo", "Raúl"], ["Casillas", "Ramos"], ["Casillas", "Xabi Alonso"], ["Kaká", "Benzema"], ["Kaká", "Ramos"]],
    "Manchester United": [["Cristiano Ronaldo", "Rooney"], ["Cristiano Ronaldo", "Tevez"], ["Cristiano Ronaldo", "Van Nistelrooy"], ["Cristiano Ronaldo", "Ferdinand"], ["Cristiano Ronaldo", "Giggs"],
      ["Cristiano Ronaldo", "Scholes"], ["Rooney", "Tevez"], ["Rooney", "Van Nistelrooy"], ["Rooney", "Ferdinand"], ["Rooney", "Giggs"], ["Ferdinand", "Giggs"], ["Giggs", "Scholes"], ["Beckham", "Giggs"],
      ["Beckham", "Scholes"], ["Beckham", "Van Nistelrooy"]],
    "Juventus": [["Tevez", "Pirlo"], ["Tevez", "Buffon"], ["Tevez", "Pogba"], ["Tevez", "Dybala"], ["Pirlo", "Buffon"], ["Pirlo", "Pogba"], ["Pirlo", "Chiellini"], ["Buffon", "Dybala"], ["Buffon", "Cristiano Ronaldo"],
      ["Cristiano Ronaldo", "Dybala"], ["Cristiano Ronaldo", "Chiellini"], ["Cristiano Ronaldo", "Higuaín"], ["Higuaín", "Dybala"], ["Higuaín", "Buffon"], ["Del Piero", "Zidane"], ["Del Piero", "Buffon"],
      ["Del Piero", "Pirlo"], ["Zidane", "Buffon"], ["Zidane", "Thuram"], ["Thuram", "Buffon"], ["Thuram", "Del Piero"], ["Di María", "Dybala"]],
    "Milan": [["Kaká", "Ronaldinho"], ["Kaká", "Ronaldo Nazário"], ["Kaká", "Pirlo"], ["Kaká", "Maldini"], ["Kaká", "Beckham"], ["Kaká", "Cafú"], ["Ronaldinho", "Beckham"], ["Ronaldinho", "Pirlo"], ["Ronaldinho", "Maldini"],
      ["Ronaldinho", "Ronaldo Nazário"], ["Ronaldinho", "Cafú"], ["Ronaldo Nazário", "Maldini"], ["Ronaldo Nazário", "Pirlo"], ["Maldini", "Pirlo"], ["Maldini", "Beckham"], ["Cafú", "Maldini"], ["Cafú", "Pirlo"]],
    "Napoli": [["Maradona", "Careca"], ["Maradona", "Zola"], ["Maradona", "Ferrara"]],
    "Argentina": [["Messi", "Di María"], ["Messi", "Agüero"], ["Messi", "Mascherano"], ["Messi", "Tevez"], ["Messi", "Riquelme"], ["Messi", "Higuaín"], ["Messi", "Dybala"], ["Maradona", "Caniggia"], ["Maradona", "Batistuta"],
      ["Maradona", "Burruchaga"], ["Maradona", "Valdano"], ["Maradona", "Passarella"], ["Maradona", "Kempes"], ["Kempes", "Passarella"], ["Batistuta", "Simeone"], ["Batistuta", "Crespo"], ["Batistuta", "Ortega"],
      ["Batistuta", "Zanetti"], ["Simeone", "Zanetti"], ["Simeone", "Ortega"], ["Riquelme", "Tevez"], ["Riquelme", "Aimar"], ["Tevez", "Mascherano"], ["Tevez", "Agüero"], ["Tevez", "Di María"], ["Tevez", "Higuaín"],
      ["Agüero", "Di María"], ["Agüero", "Higuaín"], ["Agüero", "Mascherano"], ["Mascherano", "Di María"], ["Mascherano", "Higuaín"], ["Di María", "Higuaín"]],
    "Manchester City": [["Tevez", "Agüero"]],
    "Boca Juniors": [["Riquelme", "Palermo"], ["Tevez", "Palermo"], ["Riquelme", "Tevez"]],
    "Villarreal": [["Riquelme", "Forlán"], ["Riquelme", "Cazorla"], ["Cazorla", "Forlán"]],
    "Uruguay": [["Forlán", "Suárez"]],
    "Brasil": [["Ronaldo Nazário", "Ronaldinho"], ["Ronaldo Nazário", "Rivaldo"], ["Ronaldo Nazário", "Cafú"], ["Ronaldo Nazário", "Roberto Carlos"], ["Ronaldo Nazário", "Kaká"], ["Romário", "Bebeto"], ["Romário", "Cafú"],
      ["Bebeto", "Cafú"], ["Rivaldo", "Ronaldinho"], ["Rivaldo", "Cafú"], ["Rivaldo", "Roberto Carlos"], ["Rivaldo", "Kaká"], ["Roberto Carlos", "Ronaldinho"], ["Roberto Carlos", "Kaká"], ["Cafú", "Roberto Carlos"],
      ["Kaká", "Ronaldinho"], ["Neymar", "Dani Alves"], ["Neymar", "Kaká"], ["Neymar", "Ronaldinho"], ["Neymar", "Marcelo"], ["Dani Alves", "Marcelo"], ["Dani Alves", "Kaká"], ["Dani Alves", "Ronaldinho"]],
    "Francia": [["Zidane", "Henry"], ["Zidane", "Thuram"], ["Zidane", "Trezeguet"], ["Zidane", "Makélélé"], ["Henry", "Trezeguet"], ["Henry", "Thuram"], ["Benzema", "Mbappé"], ["Benzema", "Pogba"], ["Mbappé", "Pogba"]],
    "España": [["Xavi", "Iniesta"], ["Xavi", "Casillas"], ["Xavi", "Ramos"], ["Xavi", "Xabi Alonso"], ["Xavi", "Villa"], ["Xavi", "Piqué"], ["Iniesta", "Casillas"], ["Iniesta", "Villa"], ["Iniesta", "Ramos"], ["Iniesta", "Piqué"],
      ["Iniesta", "Xabi Alonso"], ["Casillas", "Ramos"], ["Casillas", "Piqué"], ["Casillas", "Xabi Alonso"], ["Ramos", "Piqué"], ["Ramos", "Villa"], ["Raúl", "Casillas"]],
    "Italia": [["Buffon", "Pirlo"], ["Buffon", "Maldini"], ["Pirlo", "Del Piero"], ["Pirlo", "Maldini"], ["Del Piero", "Maldini"], ["Del Piero", "Buffon"], ["Chiellini", "Buffon"], ["Chiellini", "Pirlo"]],
    "Portugal": [["Cristiano Ronaldo", "Figo"]],
    "Roma": [["Batistuta", "Totti"]],
    "Inglaterra": [["Beckham", "Rooney"], ["Beckham", "Ferdinand"], ["Rooney", "Ferdinand"]]
  };
  const TARGET = 300;
  const PUZZLES = 6;
  const EDGES = [];
  const ADJ = {};
  Object.entries(LINKS).forEach(([via, list]) => list.forEach(([a, b]) => {
    EDGES.push({ a, b, via });
    (ADJ[a] = ADJ[a] || []).push({ to: b, via });
    (ADJ[b] = ADJ[b] || []).push({ to: a, via });
  }));
  const NODES = Object.keys(ADJ).sort((x, y) => x.localeCompare(y, "es"));
  const VIAS = Object.keys(LINKS);

  function dist(from, to, burned) {
    if (from === to) return 0;
    const seen = new Set([from, ...burned.filter(x => x !== to)]);
    seen.delete(from);
    seen.add(from);
    let layer = [from];
    let d = 0;
    while (layer.length) {
      d++;
      const nextLayer = [];
      for (const node of layer) for (const e of ADJ[node] || []) {
        if (e.to === to) return d;
        if (!seen.has(e.to)) { seen.add(e.to); nextLayer.push(e.to); }
      }
      layer = nextLayer;
    }
    return Infinity;
  }

  const edgeVia = (a, b) => (ADJ[a] || []).filter(e => e.to === b).map(e => e.via);

  function pickPuzzle(s) {
    const r = Kit.rng(s);
    for (let tries = 0; tries < 200; tries++) {
      const a = Kit.pick(NODES, r), b = Kit.pick(NODES, r);
      if (a === b || s.usedPairs.includes(a + "|" + b)) continue;
      const d = dist(a, b, []);
      if (d >= 3 && d <= 4) { s.usedPairs.push(a + "|" + b); return { a, b, d }; }
    }
    return { a: "Messi", b: "Cristiano Ronaldo", d: 2 };
  }

  function startPuzzle(s) {
    const p = pickPuzzle(s);
    s.origin = p.a;
    s.dest = p.b;
    s.optimal = p.d;
    s.chain = [p.a];
    s.burned = [p.a];
    s.pool = 0;
    s.fails = 0;
    s.vetoes = [];
    s.hintText = "";
    s.phase = "play";
    s.result = null;
  }

  const opts = (list, selected) => list.map(x => `<option value="${Kit.esc(x)}">${Kit.esc(x)}</option>`).join("");
  const sel = (name, label, list) => `<label class="field" for="h-${name}">${Kit.esc(label)}<select id="h-${name}" name="${name}" required><option value="">Elegí…</option>${opts(list)}</select></label>`;

  Kit.register({
    id: "hilo-rojo", title: "El Hilo Rojo del Vestuario", category: "Fútbol", color: "#b7e3a5", glyph: "🧵",
    min: 3, max: 10, time: "12–18 min", device: "1 celu que se pasa",
    summary: "Conecten dos futbolistas con compañeros de club o selección. Cada nombre usado se quema y los vetos complican el camino.",
    rules: [
      "Se sortea un futbolista de origen y uno de destino. Por turnos, cada persona agrega a la cadena un jugador que haya sido compañero (en un club o en la selección) del último eslabón. Cada eslabón válido suma 20 al pozo y quema ese nombre para el resto de la partida.",
      "Quien conecta con el destino cobra todo el pozo, más 60 si lo hizo en la cantidad óptima de eslabones o menos. Un eslabón inválido resta 15 y pasa el turno. Cada persona tiene 2 Vetos (bloquean un club o selección durante una vuelta) y 1 Atajo (muestra hasta 3 candidatos). Tras 3 fallos seguidos se puede retroceder un eslabón por 10 del pozo.",
      "Gana quien llega primero a 300 puntos o quien lidera tras 6 cadenas. El grafo de compañeros es una selección manual de figuras muy conocidas y puede tener omisiones."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.cards = players.map(() => ({ veto: 2, hint: 1 }));
      s.usedPairs = [];
      s.puzzle = 0;
      s.turn = 0;
      startPuzzle(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.puzzle + 1, total: PUZZLES, label: "Cadena" };
      const chainHtml = Kit.callout("De " + s.origin + " a " + s.dest, s.chain.join(" → ") + (s.chain[s.chain.length - 1] === s.dest ? "" : " → …") + " (óptimo: " + s.optimal + " pasos)");
      if (s.phase === "closed") {
        const r = s.result;
        return {
          title: s.players[r.winner] + " cerró la cadena", tag: "Cobró " + r.gain, progress,
          body: `${Kit.callout("Cadena", s.chain.join(" → "))}${Kit.helper(r.bonus ? "Incluye +60 por cerrar en la cantidad óptima de pasos." : "No llegó a la cantidad óptima de pasos.")}${Kit.ranking(s.players, s.scores)}<div>${Kit.btn(s.scores.some(v => v >= TARGET) || s.puzzle + 1 >= PUZZLES ? "Ver resultado final" : "Siguiente cadena", "next")}</div>`
        };
      }
      const seat = s.turn;
      const last = s.chain[s.chain.length - 1];
      const vetoText = s.vetoes.length ? Kit.helper("Vetos activos: " + s.vetoes.map(v => v.via).join(", ") + ".") : "";
      return {
        title: "Turno de " + s.players[seat], tag: "Pozo " + s.pool, progress,
        body: `${chainHtml}${vetoText}${s.hintText ? Kit.callout("Atajo", s.hintText) : ""}
          ${Kit.form("link", sel("name", "Compañero de " + last, NODES.filter(x => !s.burned.includes(x) || x === s.dest)), "Conectar")}
          <details><summary>Cartas tácticas (${s.cards[seat].veto} vetos · ${s.cards[seat].hint} atajo)</summary>
            ${s.cards[seat].veto > 0 ? Kit.form("veto", sel("via", "Vetar club o selección", VIAS), "Vetar") : ""}
            ${s.cards[seat].hint > 0 ? `<div>${Kit.btn("Usar atajo", "hint", "", "outline")}</div>` : ""}</details>
          ${s.fails >= 3 && s.chain.length > 1 ? `<div>${Kit.btn("Retroceder un eslabón (−10 al pozo)", "retreat", "", "outline")}</div>` : ""}
          ${Kit.helper("Puntos: " + s.players.map((name, i) => name + " " + s.scores[i]).join(" · ") + " · quemados: " + s.burned.length)}`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "link" && s.phase === "play") {
        const pick = String(value.name ?? "");
        const last = s.chain[s.chain.length - 1];
        if (!NODES.includes(pick)) return "Elegí un futbolista de la lista.";
        const vias = edgeVia(last, pick).filter(v => !s.vetoes.some(x => x.via === v));
        const valid = vias.length > 0 && (!s.burned.includes(pick) || pick === s.dest);
        if (!valid) {
          s.scores[s.turn] = Math.max(0, s.scores[s.turn] - 15);
          s.fails++;
          s.turn = (s.turn + 1) % n;
          tick(s);
          return "";
        }
        s.chain.push(pick);
        s.burned.push(pick);
        s.pool += 20;
        s.fails = 0;
        s.hintText = "";
        if (pick === s.dest) {
          const bonus = s.chain.length - 1 <= s.optimal ? 60 : 0;
          const gain = s.pool + bonus;
          s.scores[s.turn] += gain;
          s.result = { winner: s.turn, gain, bonus };
          s.phase = "closed";
          return "";
        }
        s.turn = (s.turn + 1) % n;
        tick(s);
      } else if (name === "veto" && s.phase === "play") {
        if (!VIAS.includes(value.via)) return "Elegí un club o selección.";
        if (s.cards[s.turn].veto <= 0) return "No te quedan vetos.";
        s.cards[s.turn].veto--;
        s.vetoes.push({ via: value.via, left: n });
      } else if (name === "hint" && s.phase === "play") {
        if (s.cards[s.turn].hint <= 0) return "Ya usaste tu atajo.";
        const last = s.chain[s.chain.length - 1];
        const cand = [...new Set((ADJ[last] || []).filter(e => !s.burned.includes(e.to) || e.to === s.dest).map(e => e.to))];
        s.cards[s.turn].hint--;
        s.hintText = cand.length ? "Desde " + last + ": " + Kit.shuffle(cand, Kit.rng(s)).slice(0, 3).join(", ") + "." : "No quedan candidatos desde " + last + ".";
      } else if (name === "retreat" && s.phase === "play") {
        if (s.fails < 3 || s.chain.length <= 1) return "Todavía no podés retroceder.";
        s.chain.pop();
        s.pool = Math.max(0, s.pool - 10);
        s.fails = 0;
      } else if (name === "next" && s.phase === "closed") {
        if (s.scores.some(v => v >= TARGET) || s.puzzle + 1 >= PUZZLES) s.done = true;
        else { s.puzzle++; startPuzzle(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien mejor conectó los vestuarios sin dejar el puente servido para el siguiente."); },

    auto(s, r) {
      if (s.phase === "closed") return ["next", ""];
      if (s.fails >= 3 && s.chain.length > 1) return ["retreat", ""];
      const last = s.chain[s.chain.length - 1];
      const valid = (ADJ[last] || []).filter(e => (!s.burned.includes(e.to) || e.to === s.dest) && !s.vetoes.some(v => v.via === e.via));
      if (r() < 0.1 && s.cards[s.turn].veto > 0) return ["veto", { via: Kit.pick(VIAS, r) }];
      if (!valid.length || r() < 0.1) return ["link", { name: Kit.pick(NODES, r) }];
      const best = valid.map(e => ({ e, d: dist(e.to, s.dest, s.burned) })).sort((x, y) => x.d - y.d)[0];
      return ["link", { name: r() < 0.7 && best.d < Infinity ? best.e.to : Kit.pick(valid, r).to }];
    }
  });

  function tick(s) {
    s.vetoes = s.vetoes.map(v => ({ via: v.via, left: v.left - 1 })).filter(v => v.left > 0);
  }
})();

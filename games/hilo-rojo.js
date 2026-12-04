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
  const ADJ = Object.create(null);
  Object.entries(LINKS).forEach(([via, list]) => list.forEach(([a, b]) => {
    (ADJ[a] = ADJ[a] || []).push({ to: b, via });
    (ADJ[b] = ADJ[b] || []).push({ to: a, via });
  }));
  const NODES = Object.keys(ADJ).sort((x, y) => x.localeCompare(y, "es"));
  const VIAS = Object.keys(LINKS);

  const neighbors = name => ADJ[name] || [];
  const edgeVia = (a, b) => (ADJ[a] || []).filter(e => e.to === b).map(e => e.via);

  function viableMoves(s, ignoreVetoes = false) {
    const last = s.chain.at(-1);
    const blocked = new Set(s.burned);
    blocked.delete(s.dest);
    const prohibited = new Set(ignoreVetoes ? [] : s.vetoes.map(item => item.via));
    const routes = Kit.routesFrom(neighbors, s.dest, { blocked, prohibited });
    const choices = new Map();
    for (const { to, via } of neighbors(last)) {
      if (prohibited.has(via) || choices.has(to)) continue;
      const distance = routes.distanceTo(to);
      if (Number.isFinite(distance)) choices.set(to, { name: to, via, steps: distance + 1 });
    }
    return [...choices.values()].sort((a, b) => a.steps - b.steps || a.name.localeCompare(b.name, "es"));
  }

  function recovery(s) {
    if (viableMoves(s).length) return "";
    if (s.vetoes.length && viableMoves(s, true).length) return "wait";
    return s.chain.length > 1 ? "retreat" : "abandon-chain";
  }

  let puzzlePairs;
  function pickPuzzle(s) {
    puzzlePairs ||= NODES.flatMap((a, i) => {
      const routes = Kit.routesFrom(neighbors, a);
      return NODES.slice(i + 1).flatMap(b => {
        const d = routes.distanceTo(b);
        return d >= 3 && d <= 5 ? [{ a, b, d }] : [];
      });
    });
    const pair = Kit.take(s, "cadenas", puzzlePairs);
    return Kit.rng(s)() < 0.5 ? pair : { a: pair.b, b: pair.a, d: pair.d };
  }

  function startPuzzle(s) {
    const p = pickPuzzle(s);
    s.origin = p.a;
    s.dest = p.b;
    const route = Kit.routesFrom(neighbors, p.a).routeTo(p.b);
    const blocks = route.steps.slice(0, -1).map(({ to }) => to)
      .map(name => ({ name, distance: Kit.routesFrom(neighbors, p.a, { blocked: new Set([name]) }).distanceTo(p.b) }))
      .filter(row => row.distance <= 7 && row.distance > p.d);
    const block = blocks.length ? Kit.take(s, "salidas-bloqueadas", blocks) : null;
    s.optimal = block?.distance ?? p.d;
    s.chain = [p.a];
    s.burned = block ? [p.a, block.name] : [p.a];
    s.closedNode = block?.name;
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
      "Se sortea un futbolista de origen y uno de destino. Por turnos, cada persona agrega a la cadena un jugador que haya sido compañero (en un club o en la selección) del último eslabón. Cada eslabón válido suma 20 al pozo y quema ese nombre para el resto de la cadena.",
      "Quien conecta con el destino cobra todo el pozo, más 60 si lo hizo en la cantidad óptima de eslabones o menos. Un eslabón inválido resta 15 y pasa el turno. Cada persona tiene 2 Vetos y 1 Atajo, que muestra hasta 3 candidatos con ruta abierta al destino.",
      "Si un veto cierra todas las rutas, podés pasar el turno. Si los nombres quemados dejan un callejón, podés retroceder por 10 del pozo o cerrar la cadena sin ganador si ya estás en el origen. También podés retroceder tras 3 fallos seguidos.",
      "Gana quien llega primero a 300 puntos o quien lidera tras 6 cadenas. El grafo de compañeros es una selección manual de figuras muy conocidas y puede tener omisiones."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.cards = players.map(() => ({ veto: 2, hint: 1 }));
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
        const hasWinner = Number.isInteger(r.winner);
        const blocked = new Set(s.closedNode ? [s.closedNode] : []);
        const proof = Kit.routesFrom(neighbors, s.origin, { blocked }).routeTo(s.dest);
        return {
          title: hasWinner ? s.players[r.winner] + " cerró la cadena" : "Cadena agotada", tag: hasWinner ? "Cobró " + r.gain : "Pozo sin ganador", progress,
          body: `${Kit.callout("Cadena", s.chain.join(" → "))}${hasWinner && r.bonus ? Kit.helper("Incluye +60 por cerrar en la cantidad óptima de pasos.") : ""}
          ${proof ? "<details><summary>Ver una ruta al inicio de la cadena</summary>" + Kit.list(proof.steps.map(({ from, via, to }) => from + " — " + via + " — " + to)) + "</details>" : ""}
          ${Kit.ranking(s.players, s.scores)}<div>${Kit.btn(s.scores.some(v => v >= TARGET) || s.puzzle + 1 >= PUZZLES ? "Ver resultado final" : "Siguiente cadena", "next")}</div>`
        };
      }
      const seat = s.turn;
      const last = s.chain[s.chain.length - 1];
      const vetoText = s.vetoes.length ? Kit.helper("Vetos activos: " + s.vetoes.map(v => v.via).join(", ") + ".") : "";
      const escape = recovery(s);
      return {
        title: "Turno de " + s.players[seat], tag: "Pozo " + s.pool, progress,
        body: `${chainHtml}${s.closedNode ? Kit.helper(s.closedNode + " queda fuera de esta cadena.") : ""}${vetoText}${s.hintText ? Kit.callout("Atajo", s.hintText) : ""}
          ${Kit.form("link", sel("name", "Compañero de " + last, NODES.filter(x => !s.burned.includes(x) || x === s.dest)), "Conectar")}
          <details><summary>Cartas tácticas (${s.cards[seat].veto} vetos · ${s.cards[seat].hint} atajo)</summary>
            ${s.cards[seat].veto > 0 ? Kit.form("veto", sel("via", "Vetar club o selección", VIAS), "Vetar") : ""}
            ${s.cards[seat].hint > 0 && !escape ? `<div>${Kit.btn("Usar atajo", "hint", "", "outline")}</div>` : ""}</details>
          ${escape === "wait" ? Kit.helper("Los vetos activos cierran todas las rutas.") + Kit.btn("Pasar turno", "wait", "", "outline") : ""}
          ${escape === "abandon-chain" ? Kit.helper("Los nombres quemados dejaron el destino sin conexión.") + Kit.btn("Cerrar cadena sin ganador", "abandon-chain", "", "outline") : ""}
          ${s.chain.length > 1 && (s.fails >= 3 || escape === "retreat") ? `<div>${Kit.btn("Retroceder un eslabón (−10 al pozo)", "retreat", "", "outline")}</div>` : ""}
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
        s.hintText = "";
      } else if (name === "hint" && s.phase === "play") {
        if (s.cards[s.turn].hint <= 0) return "Ya usaste tu atajo.";
        const moves = viableMoves(s).slice(0, 3);
        if (!moves.length) return "Con esas restricciones no queda una ruta abierta.";
        s.cards[s.turn].hint--;
        s.hintText = moves.map(({ name, via, steps }) => name + " por " + via + " (" + steps + (steps === 1 ? " paso)" : " pasos)")).join(" · ");
      } else if (name === "wait" && s.phase === "play" && recovery(s) === "wait") {
        s.turn = (s.turn + 1) % n;
        s.hintText = "";
        tick(s);
      } else if (name === "abandon-chain" && s.phase === "play" && recovery(s) === "abandon-chain") {
        s.result = {};
        s.phase = "closed";
      } else if (name === "retreat" && s.phase === "play") {
        if (s.chain.length <= 1 || (s.fails < 3 && recovery(s) !== "retreat")) return "Todavía no podés retroceder.";
        s.chain.pop();
        s.pool = Math.max(0, s.pool - 10);
        s.fails = 0;
        s.hintText = "";
      } else if (name === "next" && s.phase === "closed") {
        if (s.scores.some(v => v >= TARGET) || s.puzzle + 1 >= PUZZLES) s.done = true;
        else { s.puzzle++; startPuzzle(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien mejor conectó los vestuarios sin dejar el puente servido para el siguiente."); },

    auto(s, r) {
      if (s.phase === "closed") return ["next", ""];
      const escape = recovery(s);
      if (escape) return [escape, ""];
      if (s.fails >= 3 && s.chain.length > 1) return ["retreat", ""];
      const moves = viableMoves(s);
      if (r() < 0.1 && s.cards[s.turn].veto > 0) return ["veto", { via: Kit.pick(VIAS, r) }];
      if (r() < 0.1) return ["link", { name: Kit.pick(NODES, r) }];
      return ["link", { name: (r() < 0.7 ? moves[0] : Kit.pick(moves, r)).name }];
    }
  });

  function tick(s) {
    s.vetoes = s.vetoes.map(v => ({ via: v.via, left: v.left - 1 })).filter(v => v.left > 0);
  }
})();

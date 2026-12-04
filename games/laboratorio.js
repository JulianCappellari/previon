"use strict";

/* Laboratorio: experimentos clásicos de teoría de juegos en microjuegos, con un perfil de reputación de cada persona. */
(() => {
  const KINDS = ["tercios", "unico", "pozo", "gallina", "billete", "confianza"];
  const NAME = {
    tercios: ["Dos Tercios", "Elegí un número de 0 a 100. Gana quien se acerque más a 2/3 del promedio de todos (+3)."],
    unico: ["El Único", "Elegí un número de 1 a 20. Gana (+3) el número más bajo que nadie más eligió."],
    pozo: ["El Pozo y el Escarmiento", "Tenés 5 fichas: ponés entre 0 y 5 en el pozo. El pozo se duplica y se reparte parejo. Después podés pagar 1 para quitarle 3 a otra persona."],
    gallina: ["Gallina", "En parejas: «Me la juego» o «Freno». Los dos se la juegan: −3 cada uno. Uno frena: el que frenó −1 y el otro +2. Frenan los dos: 0."],
    billete: ["Subasta del Billete", "Se subastan 10 puntos. Ofrecé entre 0 y 15. Gana quien más ofrece y paga lo que ofreció; el segundo también paga lo que ofreció."],
    confianza: ["Confianza", "En parejas: la primera persona manda de 0 a 5 fichas, se triplican, y la segunda decide cuántas devolver."]
  };
  const PER_NIGHT = 4;

  const num = (v, lo, hi) => { const x = Number(v); return v !== "" && v != null && Number.isInteger(x) && x >= lo && x <= hi ? x : null; };
  const numField = (label, lo, hi) => Kit.field("x", label, `type="number" min="${lo}" max="${hi}" inputmode="numeric" required`);

  function startExp(s) {
    const r = Kit.rng(s), n = s.players.length;
    s.kind = s.exps[s.ei];
    s.vals = []; s.vals2 = []; s.cursor = 0; s.stage = 0;
    const order = Kit.shuffle([...Array(n).keys()], r);
    s.pairs = [];
    for (let i = 0; i + 1 < n; i += 2) s.pairs.push([order[i], order[i + 1]]);
    s.solo = n % 2 ? order[n - 1] : -1;
    s.delta = s.players.map(() => 0);
    s.phase = "input";
    s.who = whoList(s);
  }

  function whoList(s) {
    const n = s.players.length, all = [...Array(n).keys()];
    if (s.kind === "gallina") return all.filter(i => i !== s.solo);
    if (s.kind === "confianza") return s.stage === 0 ? s.pairs.map(p => p[0]) : s.pairs.map(p => p[1]);
    return all;
  }

  const partner = (s, i) => { const p = s.pairs.find(x => x.includes(i)); return p ? p[0] === i ? p[1] : p[0] : -1; };

  function finishInput(s) {
    const n = s.players.length, d = s.delta, v = s.vals;
    const prof = s.prof;
    if (s.kind === "tercios") {
      const t = 2 / 3 * (v.reduce((a, b) => a + b, 0) / n), best = Math.min(...v.map(x => Math.abs(x - t)));
      v.forEach((x, i) => { if (Math.abs(x - t) === best) d[i] += 3; });
    } else if (s.kind === "unico") {
      const uniq = v.filter(x => v.filter(y => y === x).length === 1);
      if (uniq.length) { const m = Math.min(...uniq); d[v.indexOf(m)] += 3; }
    } else if (s.kind === "pozo") {
      if (s.stage === 0) {
        const sum = v.reduce((a, b) => a + b, 0), share = 2 * sum / n;
        v.forEach((x, i) => { d[i] += 5 - x + share - 5; prof[i].pozoN++; if (x === 0) prof[i].pozoCero++; });
        s.stage = 1; s.cursor = 0; s.vals2 = []; return;
      }
      s.vals2.forEach((t, i) => { if (t >= 0 && t !== i) { d[i] -= 1; d[t] -= 3; prof[i].castigos++; } });
    } else if (s.kind === "gallina") {
      s.pairs.forEach(([a, b]) => {
        const pa = v[a] === 1, pb = v[b] === 1;
        [a, b].forEach(i => { prof[i].gallinaN++; if (v[i] === 1) prof[i].juega++; });
        if (pa && pb) { d[a] -= 3; d[b] -= 3; } else if (pa) { d[a] += 2; d[b] -= 1; } else if (pb) { d[b] += 2; d[a] -= 1; }
      });
    } else if (s.kind === "billete") {
      const order = v.map((x, i) => i).sort((a, b) => v[b] - v[a] || a - b);
      d[order[0]] += 10 - v[order[0]];
      if (order[1] !== undefined) d[order[1]] -= v[order[1]];
    } else if (s.kind === "confianza") {
      if (s.stage === 0) { s.stage = 1; s.cursor = 0; s.vals2 = []; return; }
      s.pairs.forEach(([a, b]) => {
        const sent = v[a], back = s.vals2[b];
        d[a] += -sent + back; d[b] += 3 * sent - back;
        prof[a].confN++; prof[b].recibio++; if (sent > 0 && back < sent) prof[b].traiciones++;
        if (sent > 0) prof[b].conf2++;
      });
    }
    d.forEach((x, i) => { s.scores[i] = Math.round((s.scores[i] + x) * 10) / 10; });
    s.phase = "result";
  }

  Kit.register({
    id: "laboratorio", title: "Laboratorio", category: "Estrategia", color: "#d7e8ff", glyph: "🧪",
    min: 4, max: 15, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Experimentos clásicos de teoría de juegos en microjuegos de dos minutos, con un perfil de reputación de cada persona.",
    rules: [
      "La app elige 4 de 6 experimentos: Dos Tercios, El Único, El Pozo con Escarmiento, Gallina, Subasta del Billete y Confianza. Cada persona decide en secreto, pasándose el celu.",
      "Cada experimento se resuelve al instante y suma o resta puntos (los negativos son castigos configurables). Algunos son en parejas al azar.",
      "El Laboratorio lleva un perfil de cada jugador (por ejemplo «nunca pone en el Pozo» o «traicionó en las Confianzas») que se muestra al final: las reputaciones cambian cómo te juegan los demás."
    ],
    fmt: v => (Math.round(v * 10) / 10) + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.exps = Kit.sample(KINDS, PER_NIGHT, Kit.rng(s));
      s.prof = players.map(() => ({ pozoN: 0, pozoCero: 0, castigos: 0, gallinaN: 0, juega: 0, confN: 0, recibio: 0, traiciones: 0, conf2: 0 }));
      s.ei = 0; startExp(s);
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.ei + 1, total: PER_NIGHT, label: "Experimento" };
      const [title, rule] = NAME[s.kind];
      if (s.phase === "result") {
        return { title: title + ": resultado", tag: "Experimento " + (s.ei + 1), progress, body: `${Kit.helper(summary(s))}${Kit.scoreList(s.players, s.delta, v => (v > 0 ? "+" : "") + (Math.round(v * 10) / 10))}<div>${Kit.btn(s.ei + 1 >= PER_NIGHT ? "Terminar" : "Siguiente experimento", "next")}</div>` };
      }
      const seat = s.who[s.cursor];
      let form;
      if (s.kind === "tercios") form = numField("Tu número (0 a 100)", 0, 100);
      else if (s.kind === "unico") form = numField("Tu número (1 a 20)", 1, 20);
      else if (s.kind === "billete") form = numField("Tu oferta (0 a 15)", 0, 15);
      else if (s.kind === "gallina") form = Kit.choices("x", "Tu decisión", [{ value: 1, label: "Me la juego" }, { value: 0, label: "Freno" }], undefined, true) + Kit.helper("Tu pareja: " + s.players[partner(s, seat)]);
      else if (s.kind === "pozo") form = s.stage === 0 ? numField("Fichas al pozo (0 a 5)", 0, 5) : `<label class="field">${Kit.esc("Pagás 1 para quitarle 3 a…")}<select name="x"><option value="-1">Nadie</option>${s.players.map((p, i) => i !== seat ? `<option value="${i}">${Kit.esc(p)}</option>` : "").join("")}</select></label>`;
      else form = s.stage === 0 ? numField("Fichas que le mandás a " + s.players[partner(s, seat)] + " (0 a 5)", 0, 5) : Kit.helper("Te mandaron " + s.vals[partner(s, seat)] + " fichas, que se triplican a " + 3 * s.vals[partner(s, seat)] + ".") + numField("¿Cuántas devolvés? (0 a " + 3 * s.vals[partner(s, seat)] + ")", 0, 3 * s.vals[partner(s, seat)]);
      return { title: s.players[seat], tag: title, progress, private: seat, body: `${Kit.callout(title, rule)}${Kit.form("in", form, "Confirmar")}` };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "input" && name === "in") {
        const seat = s.who[s.cursor];
        let x;
        if (s.kind === "tercios") x = num(v.x, 0, 100);
        else if (s.kind === "unico") x = num(v.x, 1, 20);
        else if (s.kind === "billete") x = num(v.x, 0, 15);
        else if (s.kind === "gallina") x = v.x === "1" ? 1 : v.x === "0" ? 0 : null;
        else if (s.kind === "pozo") x = s.stage === 0 ? num(v.x, 0, 5) : num(v.x, -1, n - 1);
        else x = s.stage === 0 ? num(v.x, 0, 5) : num(v.x, 0, 3 * s.vals[partner(s, seat)]);
        if (x === null) return "Ingresá un valor válido.";
        const target = (s.kind === "pozo" && s.stage === 1) || (s.kind === "confianza" && s.stage === 1) ? s.vals2 : s.vals;
        target[seat] = x; s.cursor++;
        if (s.cursor >= s.who.length) { finishInput(s); if (s.phase === "input") s.who = whoList(s); }
        return "";
      }
      if (s.phase === "result" && name === "next") {
        s.ei++;
        if (s.ei >= PER_NIGHT) { s.done = true; return ""; }
        startExp(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) {
      const lines = s.players.map((p, i) => {
        const f = s.prof[i], notes = [];
        if (f.pozoN && f.pozoCero === f.pozoN) notes.push("nunca puso en el Pozo");
        if (f.castigos) notes.push("escarmentó " + f.castigos + " vez/veces");
        if (f.gallinaN) notes.push("se la jugó en " + f.juega + " de " + f.gallinaN + " Gallinas");
        if (f.recibio && f.traiciones) notes.push("devolvió de menos en " + f.traiciones + " de " + f.recibio + " Confianzas");
        return `<li><strong>${Kit.esc(p)}</strong>: ${Kit.esc(notes.join(", ") || "sin datos llamativos")}</li>`;
      }).join("");
      return `<h2>Perfiles de la noche</h2><ul>${lines}</ul>`;
    },

    auto(s, r) {
      if (s.phase === "result") return ["next", ""];
      const seat = s.who[s.cursor], n = s.players.length;
      let x;
      if (s.kind === "tercios") x = Kit.int(r, 101);
      else if (s.kind === "unico") x = 1 + Kit.int(r, 20);
      else if (s.kind === "billete") x = Kit.int(r, 16);
      else if (s.kind === "gallina") x = Kit.int(r, 2);
      else if (s.kind === "pozo") x = s.stage === 0 ? Kit.int(r, 6) : (r() < 0.5 ? -1 : Kit.pick(Kit.others(n, seat), r));
      else x = s.stage === 0 ? Kit.int(r, 6) : Kit.int(r, 3 * s.vals[partner(s, seat)] + 1);
      return ["in", { x: String(x) }];
    }
  });

  function summary(s) {
    const v = s.vals;
    if (s.kind === "tercios") return "Promedio: " + (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) + " → objetivo " + (2 / 3 * v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) + ". Números: " + s.players.map((p, i) => p + " " + v[i]).join(", ");
    if (s.kind === "unico") return "Números: " + s.players.map((p, i) => p + " " + v[i]).join(", ");
    if (s.kind === "billete") return "Ofertas: " + s.players.map((p, i) => p + " " + v[i]).join(", ");
    if (s.kind === "pozo") return "Pusieron: " + s.players.map((p, i) => p + " " + v[i]).join(", ");
    if (s.kind === "gallina") return s.pairs.map(([a, b]) => s.players[a] + " " + (v[a] ? "se la jugó" : "frenó") + " · " + s.players[b] + " " + (v[b] ? "se la jugó" : "frenó")).join(" | ");
    return s.pairs.map(([a, b]) => s.players[a] + " mandó " + v[a] + " y " + s.players[b] + " devolvió " + s.vals2[b]).join(" | ");
  }
})();

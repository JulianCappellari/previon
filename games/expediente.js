"use strict";

/* Expediente: caso con evidencia repartida entre todos, una carta falsificada por el Encubridor (80 % de las veces) y una contaminada por accidente. */
(() => {
  const THEMES = [
    {
      title: "El Fernet de la Abuela", intro: "En el cumpleaños 90 de la Abuela Tita desapareció la botella reservada para el brindis.",
      s: ["Tío Raúl", "Prima Vale", "Martín", "Coco el vecino", "Tía Norma"], m: ["en la mochila", "en el ponche", "en el baúl del auto", "en un termo"],
      o: ["un truco perdido", "una apuesta", "un regalo", "pura sed"]
    },
    {
      title: "La torta de la oficina", intro: "Desapareció la torta que la jefa trajo para festejar el cierre del trimestre.",
      s: ["Gerardo", "Lorena", "Pablo", "Sandra", "Ismael"], m: ["en un cajón", "en el ascensor", "en la fotocopiadora", "en una caja de archivos"],
      o: ["una dieta rota", "una venganza", "una sorpresa", "un olvido"]
    }
  ];
  const KIND = { s: "sospechoso", m: "método", o: "motivo" };
  const HOURS = 4;
  const TXT = {
    s: [x => `${x} estuvo toda la noche rodeado de gente.`, x => `Hay testigos que ubican a ${x} lejos del lugar.`, x => `${x} tiene coartada firme.`],
    m: [x => `Nadie vio nada raro ${x}.`, x => `Se revisó lo que había ${x}: estaba intacto.`, x => `El peritaje descarta lo que pasó ${x}.`],
    o: [x => `Nada indica que la razón fuera ${x}.`, x => `Se descartó ${x} como motivo.`, x => `Los presentes juran que no fue por ${x}.`]
  };
  const mk = (th, k, x, v, t) => ({ k, x, t, txt: TXT[k][v](th[k][x]) });

  function build(s, r) {
    const th = THEMES[s.theme];
    const n = s.players.length;
    s.sol = Kit.scenario(s, "solucion-" + s.theme, [[0, 1, 2, 3, 4], [0, 1, 2, 3], [0, 1, 2, 3]]);
    const keys = ["s", "m", "o"], size = { s: 5, m: 4, o: 4 };
    const truth = { s: s.sol[0], m: s.sol[1], o: s.sol[2] };
    const wrong = [];
    keys.forEach(k => { for (let x = 0; x < size[k]; x++) if (x !== truth[k]) wrong.push([k, x]); });
    s.enc = r() < 0.8 ? Kit.int(r, n) : -1;
    let cards = [];
    wrong.forEach(([k, x]) => { cards.push(mk(th, k, x, 0, true)); cards.push(mk(th, k, x, 1, true)); });
    const [forgedKind, contaminatedKind, forgedStyle] = Kit.take(s, "patrones-de-evidencia", keys.flatMap(key =>
      keys.filter(other => other !== key).flatMap(other => [0, 1, 2].map(style => [key, other, style]))));
    const forged = mk(th, forgedKind, truth[forgedKind], forgedStyle, false);
    const contam = mk(th, contaminatedKind, truth[contaminatedKind], (forgedStyle + 1) % 3, false);
    const cpp = Math.ceil((cards.length + (s.enc >= 0 ? 2 : 1)) / n);
    s.cpp = cpp;
    const slots = n * cpp;
    while (cards.length + (s.enc >= 0 ? 2 : 1) < slots) { const [k, x] = Kit.pick(wrong, r); cards.push(mk(th, k, x, 2, true)); }
    s.contam = Kit.int(r, n);
    if (s.contam === s.enc) s.contam = (s.contam + 1) % n;
    let hands = null;
    for (let tries = 0; tries < 80; tries++) {
      const deck = Kit.shuffle(cards, r);
      const h = s.players.map(() => []);
      if (s.enc >= 0) h[s.enc].push(forged);
      h[s.contam].push(contam);
      let i = 0;
      deck.forEach(c => { while (h[i % n].length >= cpp) i++; h[i % n].push(c); i++; });
      const clash = h.some(hand => new Set(hand.filter(c => c.t).map(c => c.k + c.x)).size !== hand.filter(c => c.t).length);
      hands = h;
      if (!clash) break;
    }
    s.hands = hands.map(h => Kit.shuffle(h, r).map(c => ({ ...c })));
    s.hours = HOURS; s.pub = []; s.auth = []; s.cursor = 0; s.phase = "read"; s.votes = []; s.unm = [];
    s.chief = Kit.int(r, n);
  }

  const nm = (th, k, x) => THEMES[th][k][x];

  const plurality = (arr, tieBreak) => {
    const c = {};
    arr.forEach(v => { c[v] = (c[v] || 0) + 1; });
    const top = Math.max(...Object.values(c));
    const tied = Object.keys(c).filter(k => c[k] === top);
    if (tied.length === 1) return tied[0];
    return tied.includes(String(tieBreak)) ? String(tieBreak) : tied.sort()[0];
  };

  function score(s) {
    const n = s.players.length, sc = s.players.map(() => 0);
    const ind = s.votes;
    const grp = [0, 1, 2].map(e => Number(plurality(ind.map(v => v[e]), ind[s.chief][e])));
    const right = grp.map((g, e) => g === s.sol[e]);
    const nright = right.filter(Boolean).length;
    const det = s.players.map((_, i) => i).filter(i => i !== s.enc);
    det.forEach(i => { sc[i] += 2 * nright + (nright === 3 ? 2 : 0); ind[i].forEach((v, e) => { if (v === s.sol[e]) sc[i] += 1; }); });
    if (s.enc >= 0) sc[s.enc] += 3 * (3 - nright);
    const acc = Number(plurality(s.unm, s.unm[s.chief]));
    s.out = { grp, right, acc };
    if (s.enc >= 0) {
      if (acc === s.enc) { det.forEach(i => { sc[i] += 3; }); sc[s.enc] -= 2; }
      else if (acc === -1) sc[s.enc] += 4;
      else { sc[s.enc] += 2; sc[acc] += 2; }
    } else if (acc === -1) det.forEach(i => { sc[i] += 3; });
    else sc[acc] += 2;
    s.scores = sc;
    s.done = true;
  }

  const sel = (name, label, opts) => `<label class="field">${Kit.esc(label)}<select name="${name}">${opts.map(([v, t]) => `<option value="${v}">${Kit.esc(t)}</option>`).join("")}</select></label>`;
  const listHtml = items => items.length ? `<ul>${items.map(i => `<li>${Kit.esc(i)}</li>`).join("")}</ul>` : Kit.helper("Todavía nada.");

  Kit.register({
    id: "expediente", parallel: s => ["read", "vote", "unmask"].includes(s.phase), title: "Expediente", category: "Lógica", color: "#ffd9b8", glyph: "🗂️",
    min: 4, max: 12, time: "25–35 min", device: "1 celu que se pasa",
    summary: "Caso policial con evidencia repartida entre todos. Puede haber un Encubridor con una carta falsa y alguien con una pista contaminada.",
    rules: [
      "Cada persona lee en privado sus cartas. Cada evidencia descarta algo de la lista de sospechosos, métodos o motivos. Contala con tus palabras sin mostrar tu pantalla.",
      "Puede haber una persona Encubridora que conoce el caso y recibe una carta falsa. Además, un detective tiene una carta contaminada sin saberlo. Que una pista sea falsa no alcanza para identificar a quien la contó.",
      "Decidan en qué gastar las cuatro horas de investigación. Pueden comprobar si una carta es auténtica, hacer un careo para ver una carta ajena al azar o pedir evidencia nueva verdadera.",
      "Al terminar, voten en privado a quién acusan, el método y el motivo. También indiquen quién creen que encubre, o si creen que no hay nadie.",
      "Los detectives suman por los aciertos propios y los de la mesa. Al Encubridor le sirve que fallen partes de la solución o que no lo descubran."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.theme = Kit.drawIndexes(s, "temas", THEMES, 1)[0];
      build(s, r);
      return s;
    },

    view(s) {
      const th = THEMES[s.theme], n = s.players.length, seat = s.cursor;
      const names = k => th[k].map((x, i) => `${i + 1}. ${x}`).join(" · ");
      const info = `${Kit.callout(th.title, th.intro)}${Kit.helper("Sospechosos: " + names("s"))}${Kit.helper("Métodos: " + names("m"))}${Kit.helper("Motivos: " + names("o"))}`;
      if (s.phase === "read") {
        const role = seat === s.enc ? `Sos el ENCUBRIDOR. La solución es: ${nm(s.theme, "s", s.sol[0])} · ${nm(s.theme, "m", s.sol[1])} · ${nm(s.theme, "o", s.sol[2])}. Una de tus cartas es falsa: la que apunta al culpable real.` : "Sos detective. Alguna carta podría ser falsa sin que lo sepas.";
        return {
          title: s.players[seat], tag: "Tus cartas", private: seat,
          body: `${info}${Kit.helper(role)}<ol>${s.hands[seat].map(c => `<li>${Kit.esc(c.txt)}</li>`).join("")}</ol>${Kit.helper("Contalas con tus palabras. No muestres la pantalla.")}<div>${Kit.btn("Las memoricé", "ack")}</div>`
        };
      }
      if (s.phase === "careo") {
        return {
          title: s.players[s.careo.viewer], tag: "Careo", private: s.careo.viewer,
          body: `${Kit.callout("Una carta de " + s.players[s.careo.target], s.careo.txt)}${Kit.helper("Comparala con lo que esa persona contó. La carta puede ser falsa.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "invest") {
        const players = s.players.map((p, i) => [i, p]);
        const cardsOpts = Array.from({ length: s.cpp }, (_, i) => [i, "Carta " + (i + 1)]);
        return {
          title: "Investigación", tag: s.hours + " Horas",
          body: `${info}<h2>Autenticadas</h2>${listHtml(s.auth)}<h2>Evidencia nueva</h2>${listHtml(s.pub)}${Kit.helper("Comisario/a (desempata): " + s.players[s.chief])}
            ${Kit.form("invest",
              Kit.choices("a", "¿Qué hacen?", [{ value: "auth", label: "Autenticar una carta", hint: "1 Hora" }, { value: "careo", label: "Careo", hint: "1 Hora" }, { value: "nueva", label: "Evidencia nueva", hint: "1 Hora" }, { value: "votar", label: "Pasar a la votación" }], "votar", false) +
              sel("p", "Persona (autenticar o careo)", players) + sel("q", "Carta (autenticar)", cardsOpts) + sel("w", "Quién ve el careo", players), "Confirmar")}`
        };
      }
      if (s.phase === "vote") {
        const opt = k => th[k].map((x, i) => ({ value: i, label: x }));
        return {
          title: s.players[seat], tag: "Tu solución (Olfato)", private: seat,
          body: Kit.form("vote", Kit.choices("s", "Culpable", opt("s"), undefined, false) + Kit.choices("m", "Método", opt("m"), undefined, false) + Kit.choices("o", "Motivo", opt("o"), undefined, false), "Sellar")
        };
      }
      return {
        title: s.players[seat], tag: "¿Quién es el Encubridor?", private: seat,
        body: Kit.form("unmask", Kit.choices("e", "Tu voto", [{ value: -1, label: "No hay Encubridor" }, ...s.players.map((p, i) => ({ value: i, label: p })).filter(o => o.value !== seat)], undefined, false), "Votar")
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (s.phase === "read" && name === "ack") { s.cursor++; if (s.cursor >= n) s.phase = "invest"; return ""; }
      if (s.phase === "careo" && name === "ack") { s.phase = "invest"; return ""; }
      if (s.phase === "invest" && name === "invest") {
        if (v.a === "votar") { s.phase = "vote"; s.cursor = 0; return ""; }
        if (s.hours <= 0) return "No quedan Horas: pasen a la votación.";
        const p = Number(v.p), q = Number(v.q), w = Number(v.w);
        const r = Kit.rng(s);
        if (v.a === "auth") {
          const c = s.hands[p] && s.hands[p][q];
          if (!c) return "Esa persona no tiene esa carta.";
          s.auth.push(`${s.players[p]}, carta ${q + 1}: «${c.txt}» → ${c.t ? "AUTÉNTICA" : "FALSA"}`);
        } else if (v.a === "careo") {
          if (!(w >= 0 && w < n) || w === p) return "Elegí a alguien distinto para el careo.";
          const hand = s.hands[p];
          s.careo = { viewer: w, target: p, txt: hand[Kit.int(r, hand.length)].txt };
          s.phase = "careo";
        } else if (v.a === "nueva") {
          const th = THEMES[s.theme];
          const pool = [];
          ["s", "m", "o"].forEach(k => th[k].forEach((_, x) => { if (x !== s.sol[["s", "m", "o"].indexOf(k)]) pool.push([k, x]); }));
          const [k, x] = Kit.pick(pool, r);
          s.pub.push(mk(th, k, x, 1, true).txt + " (peritaje: verdadero)");
        } else return "Elegí una acción.";
        s.hours--;
        return "";
      }
      if (s.phase === "vote" && name === "vote") {
        const a = [Number(v.s), Number(v.m), Number(v.o)];
        if (!(a[0] >= 0 && a[0] < 5 && a[1] >= 0 && a[1] < 4 && a[2] >= 0 && a[2] < 4)) return "Elegí las tres opciones.";
        s.votes[s.cursor] = a; s.cursor++;
        if (s.cursor >= n) { s.phase = "unmask"; s.cursor = 0; }
        return "";
      }
      if (s.phase === "unmask" && name === "unmask") {
        const e = Number(v.e);
        if (!(e === -1 || (e >= 0 && e < n && e !== s.cursor))) return "Elegí una opción válida.";
        s.unm[s.cursor] = e; s.cursor++;
        if (s.cursor >= n) score(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) {
      const th = THEMES[s.theme], o = s.out;
      const acc = o.acc === -1 ? "«No hay Encubridor»" : s.players[o.acc];
      const falsas = [];
      s.hands.forEach((h, i) => h.forEach(c => { if (!c.t) falsas.push(`${s.players[i]}: «${c.txt}»`); }));
      return `${Kit.callout("Solución", th.s[s.sol[0]] + " · " + th.m[s.sol[1]] + " · " + th.o[s.sol[2]])}
        ${Kit.helper("Acusación del grupo: " + [0, 1, 2].map(e => th[["s", "m", "o"][e]][o.grp[e]] + (o.right[e] ? " ✔" : " ✘")).join(" · "))}
        ${Kit.helper("Encubridor: " + (s.enc >= 0 ? s.players[s.enc] : "no había") + ". El grupo votó: " + acc + ". Persona con la carta contaminada: " + s.players[s.contam] + ".")}
        ${Kit.helper("Cartas falsas: " + falsas.join(" | "))}`;
    },

    auto(s, r) {
      if (s.phase === "read" || s.phase === "careo") return ["ack", ""];
      if (s.phase === "invest") {
        if (s.hours > 0 && r() < 0.6) {
          const p = Kit.int(r, s.players.length);
          const kind = Kit.pick(["auth", "careo", "nueva"], r);
          return ["invest", { a: kind, p: String(p), q: String(Kit.int(r, s.hands[p].length)), w: String((p + 1) % s.players.length) }];
        }
        return ["invest", { a: "votar" }];
      }
      if (s.phase === "vote") return ["vote", { s: String(Kit.int(r, 5)), m: String(Kit.int(r, 4)), o: String(Kit.int(r, 4)) }];
      const others = Kit.others(s.players.length, s.cursor);
      return ["unmask", { e: String(r() < 0.3 ? -1 : Kit.pick(others, r)) }];
    }
  });
})();

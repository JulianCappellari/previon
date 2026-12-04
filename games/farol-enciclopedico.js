"use strict";

/* El Farol Enciclopédico: póker de cultura general con pistas progresivas, pistas privadas reales y cartadas de humo. */
(() => {
  const HANDS = 6;
  const SB = 25;
  const BB = 50;
  const START = 1000;
  const REBUY = 300;
  const ITEMS = [
    { answer: "La Gioconda", aka: ["mona lisa", "la mona lisa", "gioconda", "la joconde"], cat: "Obra de arte",
      pub: ["Es una pintura al óleo.", "Fue pintada en el Renacimiento.", "Su autor también diseñó máquinas voladoras.", "Se exhibe en el Louvre, en París.", "Su retrato muestra una sonrisa enigmática."],
      real: ["Fue robada en 1911 por un empleado italiano.", "Está pintada sobre un panel de madera de álamo.", "Se suele identificar a su modelo como Lisa Gherardini."],
      bluff: ["Mide más de 2 metros de alto.", "Es una escultura de mármol.", "Fue pintada en el siglo XIX."] },
    { answer: "Albert Einstein", aka: ["einstein"], cat: "Personaje",
      pub: ["Fue un científico.", "Nació en Alemania.", "Revolucionó la física del siglo XX.", "Su fórmula más famosa relaciona energía y masa.", "Recibió el Premio Nobel de Física en 1921."],
      real: ["Formuló la teoría de la relatividad.", "Trabajó en una oficina de patentes en Suiza.", "Su cerebro fue estudiado tras su muerte."],
      bluff: ["Descubrió la penicilina.", "Fue presidente de Israel.", "Nació en Francia."] },
    { answer: "Machu Picchu", aka: ["machupicchu", "machu pichu"], cat: "Lugar",
      pub: ["Es un sitio arqueológico.", "Está en Sudamérica.", "Fue construido en lo alto de una montaña.", "Pertenece a una antigua civilización andina.", "Está en el Perú, cerca de Cusco."],
      real: ["Es una de las nuevas siete maravillas del mundo (2007).", "Hiram Bingham lo dio a conocer al mundo en 1911.", "Se lo conoce como la ciudad perdida de los incas."],
      bluff: ["Está en Bolivia.", "Fue construido por los mayas.", "Está al nivel del mar."] },
    { answer: "Titanic", aka: ["el titanic", "rms titanic"], cat: "Hecho histórico",
      pub: ["Fue un barco.", "Se hundió en el océano Atlántico.", "Su viaje inaugural partió de Inglaterra.", "Se hundió tras chocar con un iceberg.", "Ocurrió en abril de 1912."],
      real: ["Se dirigía a Nueva York.", "Fue construido en Belfast.", "Se lo consideraba casi insumergible."],
      bluff: ["Se hundió en el Pacífico.", "Era un submarino.", "Ocurrió en 1950."] },
    { answer: "Don Quijote de la Mancha", aka: ["don quijote", "el quijote", "quijote"], cat: "Obra literaria",
      pub: ["Es una novela.", "Está escrita en español.", "Es considerada una de las obras más importantes de la literatura.", "Su protagonista es un hidalgo que lee demasiados libros de caballería.", "Su autor es Miguel de Cervantes."],
      real: ["Su primera parte se publicó en 1605.", "El escudero se llama Sancho Panza.", "Los molinos de viento son un episodio famoso."],
      bluff: ["Se publicó en el siglo XIX.", "Su autor es Lope de Vega.", "Es una obra de teatro."] },
    { answer: "Mundial de México 1986", aka: ["mundial 1986", "mexico 86", "mundial del 86", "mundial de mexico 86", "mundial de mexico", "mundial 86"], cat: "Evento deportivo",
      pub: ["Fue un campeonato mundial de fútbol.", "Se jugó en América del Norte.", "Argentina salió campeón.", "Un jugador marcó dos goles famosos en cuartos de final.", "La final fue contra Alemania Federal."],
      real: ["Se jugó en 1986.", "El estadio de la final fue el Azteca.", "Argentina ganó la final 3 a 2."],
      bluff: ["Se jugó en Estados Unidos.", "Brasil salió campeón.", "La final fue en 1990."] },
    { answer: "Gran Pirámide de Guiza", aka: ["piramide de keops", "gran piramide", "piramide de giza", "piramide de guiza", "piramide de keops", "gran piramide de giza"], cat: "Lugar",
      pub: ["Es un monumento antiguo.", "Está en África.", "Fue una tumba.", "Es la más grande de su tipo.", "Se encuentra cerca de El Cairo."],
      real: ["Fue construida para el faraón Keops.", "Es la única de las siete maravillas antiguas que sigue en pie.", "Tiene unos 4500 años."],
      bluff: ["Está en México.", "Fue construida en el siglo X.", "Se hizo de hierro."] },
    { answer: "Marie Curie", aka: ["curie", "madame curie"], cat: "Personaje",
      pub: ["Fue una científica.", "Nació en Polonia.", "Trabajó en Francia.", "Estudió la radiactividad.", "Ganó dos premios Nobel."],
      real: ["Ganó premios Nobel en Física y en Química.", "Descubrió el polonio y el radio.", "Fue la primera mujer en ganar un Nobel."],
      bluff: ["Descubrió la penicilina.", "Nació en Italia.", "Inventó el teléfono."] }
  ];

  function lev(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }

  const matches = (item, text) => {
    const t = Kit.norm(text);
    if (!t) return false;
    return [item.answer, ...item.aka].some(x => {
      const k = Kit.norm(x);
      return k === t || (k.length > 5 && lev(k, t) <= Math.max(1, Math.floor(k.length / 6)));
    });
  };

  const order = (s, from) => Array.from({ length: s.players.length }, (_, i) => (from + i) % s.players.length);
  const active = s => s.players.map((_, i) => i).filter(i => !s.folded[i]);

  function startHand(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    s.dealer = s.hand % n;
    s.item = s.items[s.hand];
    s.stack.forEach((v, i) => { if (v < 100) { s.stack[i] += REBUY; s.debt[i] += REBUY; } });
    const it = ITEMS[s.item];
    s.realClue = s.players.map(() => Kit.pick(it.real, r));
    s.bluffClue = s.players.map(() => Kit.pick(it.bluff, r));
    s.put = s.players.map(() => 0);
    s.folded = s.players.map(() => false);
    s.allin = s.players.map(() => false);
    s.street = 0;
    s.lastRaiser = -1;
    s.cursor = 0;
    s.phase = "deal";
    const post = (seat, amount) => { const pay = Math.min(amount, s.stack[seat]); s.stack[seat] -= pay; s.put[seat] += pay; };
    post((s.dealer + 1) % n, SB);
    post((s.dealer + 2) % n, BB);
    s.bet = Math.max(...s.put);
    s.result = null;
  }

  function startBetRound(s) {
    const n = s.players.length;
    const first = s.street === 0 ? (s.dealer + 3) % n : (s.dealer + 1) % n;
    s.need = order(s, first).filter(i => !s.folded[i] && !s.allin[i]);
    const live = s.need.length;
    const matched = s.need.every(i => s.put[i] === s.bet);
    if (live === 0 || (live === 1 && matched)) { s.need = []; return advance(s); }
    s.phase = "bet";
  }

  function advance(s) {
    if (active(s).length === 1) return award(s, [active(s)[0]], "Todos los demás se retiraron.", 0);
    if (s.street >= 3) {
      s.sdQueue = active(s);
      s.sdIndex = 0;
      s.answers = {};
      s.phase = "show";
      return undefined;
    }
    s.street++;
    return startBetRound(s);
  }

  const pot = s => s.put.reduce((a, b) => a + b, 0);

  function award(s, winners, text, bonus) {
    const total = pot(s);
    const share = Math.floor((total + bonus) / winners.length);
    winners.forEach((w, k) => { s.stack[w] += share + (k === 0 ? (total + bonus) - share * winners.length : 0); });
    s.result = { winners, text, total, bonus };
    s.phase = "result";
  }

  function cap(s) {
    return Math.min(...active(s).map(i => s.stack[i] + s.put[i]));
  }

  function afterAction(s) {
    if (active(s).length === 1) return advance(s);
    if (!s.need.length) return advance(s);
    return undefined;
  }

  Kit.register({
    id: "farol-enciclopedico", title: "El Farol Enciclopédico", category: "Conocimiento", color: "#ffc6a6", glyph: "🃏",
    min: 3, max: 10, time: "20–25 min", device: "1 celu que se pasa",
    summary: "Póker de cultura general: pistas que se destapan de a una, una pista real y una falsa en cada mano. Apostá, farolea y adiviná.",
    rules: [
      "En cada mano se esconde una respuesta (un personaje, lugar, obra o evento). Cada persona ve en privado una pista real y una cartada de humo (un dato falso). Las pistas comunes se destapan de a poco: solo la categoría, luego tres pistas, la cuarta y la quinta. Hay una ronda de apuestas en cada etapa.",
      "En cada ronda de apuestas podés retirarte, igualar o subir. Si todos menos uno se retiran, esa persona cobra el pozo. Si hay showdown, quienes siguen escriben la respuesta: si acierta una sola persona se lleva el pozo más 150 fichas de bono; si aciertan varias, se reparte; si nadie acierta, cobra quien hizo la última subida.",
      "Son 6 manos con 1000 fichas y ciegas de 25 y 50. Quien queda con menos de 100 recompra 300 fichas, que se descuentan al final. Gana quien termine con más fichas."
    ],
    fmt: value => value + " fichas",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.items = Kit.sample(ITEMS.map((_, i) => i), HANDS, Kit.rng(s));
      s.stack = players.map(() => START);
      s.debt = players.map(() => 0);
      s.scores = players.map(() => START);
      s.hand = 0;
      startHand(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const it = ITEMS[s.item];
      const progress = { cur: s.hand + 1, total: HANDS, label: "Mano" };
      const clues = (s.street >= 1 ? it.pub.slice(0, 3) : []).concat(s.street >= 2 ? [it.pub[3]] : [], s.street >= 3 ? [it.pub[4]] : []);
      const table = `${Kit.callout("Categoría", it.cat)}${clues.length ? `<ul class="panel-lines">${clues.map(c => `<li>${Kit.esc(c)}</li>`).join("")}</ul>` : ""}`;
      if (s.phase === "deal") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tus pistas privadas", progress, private: seat,
          body: `${Kit.callout("Categoría", it.cat)}${Kit.callout("Pista real", s.realClue[seat])}${Kit.callout("Cartada de humo (FALSA)", s.bluffClue[seat])}${Kit.helper("Podés usar la falsa para engañar a la mesa. Tenés " + s.stack[seat] + " fichas.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "bet") {
        const seat = s.need[0];
        const toCall = s.bet - s.put[seat];
        const maxTo = cap(s);
        const canRaise = maxTo > s.bet;
        const streetName = ["Preflop", "Flop", "Turn", "River"][s.street];
        return {
          title: s.players[seat], tag: streetName + " · pozo " + pot(s), progress,
          body: `${table}${Kit.helper("Apuesta actual: " + s.bet + " · te falta poner " + toCall + " · tenés " + s.stack[seat] + " fichas.")}
            <div class="dialog-actions">${Kit.btn("Retirarme", "fold", "", "outline")}${Kit.btn(toCall > 0 ? "Igualar " + toCall : "Pasar", "call")}</div>
            ${canRaise ? `<div class="dialog-actions">${[50, 100, 250].filter(a => s.bet + a <= maxTo).map(a => Kit.btn("Subir +" + a, "raise", a, "outline")).join("")}${Kit.btn("All-in " + maxTo, "raise", maxTo - s.bet, "outline")}</div>` : ""}
            ${Kit.helper("Fichas: " + s.players.map((name, i) => name + " " + s.stack[i] + (s.folded[i] ? " (fuera)" : "")).join(" · "))}`
        };
      }
      if (s.phase === "show") {
        const seat = s.sdQueue[s.sdIndex];
        return {
          title: s.players[seat], tag: "Showdown: tu respuesta", progress, private: seat,
          body: `${table}${Kit.form("answer", Kit.field("a", "¿Qué es?", "required"), "Confirmar respuesta")}`
        };
      }
      const r = s.result;
      return {
        title: r.winners.map(w => s.players[w]).join(" y ") + " cobra" + (r.winners.length > 1 ? "n" : ""), tag: "Era " + it.answer, progress,
        body: `${Kit.callout("Respuesta", it.answer)}${Kit.helper(r.text + " Pozo: " + r.total + (r.bonus ? " + " + r.bonus + " de bono." : "."))}${Kit.ranking(s.players, s.stack, v => v + " fichas")}<div>${Kit.btn(s.hand + 1 === HANDS ? "Ver resultado final" : "Siguiente mano", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "deal") {
        s.cursor++;
        if (s.cursor >= n) startBetRound(s);
      } else if (s.phase === "bet" && ["fold", "call", "raise"].includes(name)) {
        const seat = s.need[0];
        s.need.shift();
        if (name === "fold") s.folded[seat] = true;
        else {
          if (name === "raise") {
            const to = Math.min(s.bet + Number(value), cap(s));
            if (!(to > s.bet)) return "No podés subir tanto.";
            const pay = to - s.put[seat];
            s.stack[seat] -= pay;
            s.put[seat] += pay;
            s.bet = to;
            s.lastRaiser = seat;
            s.need = order(s, (seat + 1) % n).filter(i => i !== seat && !s.folded[i] && !s.allin[i]);
          } else {
            const pay = Math.min(s.bet - s.put[seat], s.stack[seat]);
            s.stack[seat] -= pay;
            s.put[seat] += pay;
          }
          if (s.stack[seat] === 0) s.allin[seat] = true;
        }
        afterAction(s);
      } else if (name === "answer" && s.phase === "show") {
        const text = String(value.a ?? "").trim();
        if (!text) return "Escribí una respuesta.";
        s.answers[s.sdQueue[s.sdIndex]] = matches(ITEMS[s.item], text);
        s.sdIndex++;
        if (s.sdIndex >= s.sdQueue.length) {
          const right = s.sdQueue.filter(i => s.answers[i]);
          if (right.length === 1) award(s, right, s.players[right[0]] + " fue el único que acertó.", 150);
          else if (right.length > 1) award(s, right, "Acertaron varias personas: se reparte el pozo.", 0);
          else {
            const w = s.lastRaiser >= 0 && !s.folded[s.lastRaiser] ? s.lastRaiser : s.sdQueue[0];
            award(s, [w], "Nadie acertó: cobra quien hizo la última subida.", 0);
          }
        }
      } else if (name === "next" && s.phase === "result") {
        if (s.hand + 1 === HANDS) {
          s.done = true;
          s.scores = s.stack.map((v, i) => v - s.debt[i]);
        } else { s.hand++; startHand(s); }
      } else return "Ese paso no está disponible.";
      s.scores = s.stack.map((v, i) => v - s.debt[i]);
      return "";
    },

    final(s) { return Kit.helper("Fichas finales menos las recompras de emergencia."); },

    auto(s, r) {
      if (s.phase === "deal") return ["ack", ""];
      if (s.phase === "bet") {
        const x = r();
        if (x < 0.15) return ["fold", ""];
        if (x < 0.4 && cap(s) > s.bet + 50) return ["raise", 50];
        return ["call", ""];
      }
      if (s.phase === "show") return ["answer", { a: r() < 0.5 ? ITEMS[s.item].answer : "no sé" }];
      return ["next", ""];
    }
  });
})();

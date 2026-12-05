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
      bluff: ["Descubrió la penicilina.", "Nació en Italia.", "Inventó el teléfono."] },
    { answer: "Torre Eiffel", aka: ["la torre eiffel", "eiffel", "torre de paris"], cat: "Monumento",
      pub: ["Es una estructura de metal.", "Está en Europa.", "Es uno de los monumentos más visitados del mundo.", "Se inauguró para una exposición universal.", "Se levanta a orillas del río Sena, en París."],
      real: ["Se inauguró en 1889.", "Lleva el nombre del ingeniero cuya empresa la construyó.", "Durante décadas fue la estructura más alta del mundo."],
      bluff: ["Está hecha de piedra.", "Fue construida en el siglo XVII.", "Está en Roma."] },
    { answer: "Leonardo da Vinci", aka: ["da vinci", "leonardo"], cat: "Personaje",
      pub: ["Fue un hombre del Renacimiento.", "Nació en el actual territorio de Italia.", "Fue pintor, inventor y científico.", "Escribía en espejo en sus cuadernos.", "Pintó una famosa cena y un retrato de sonrisa enigmática."],
      real: ["Nació en 1452 cerca de Vinci.", "Pintó «La última cena».", "Dibujó el Hombre de Vitruvio."],
      bluff: ["Nació en España.", "Inventó la imprenta de tipos móviles.", "Vivió en el siglo XVIII."] },
    { answer: "Muralla China", aka: ["la gran muralla china", "gran muralla", "muralla"], cat: "Monumento",
      pub: ["Es una construcción defensiva.", "Está en Asia.", "Se levantó a lo largo de muchos siglos.", "Atraviesa montañas y desiertos.", "Se dice que es una de las construcciones más largas jamás hechas."],
      real: ["Sus tramos más conocidos se reconstruyeron durante la dinastía Ming.", "Es Patrimonio de la Humanidad desde 1987.", "Tiene torres de vigilancia a lo largo de su recorrido."],
      bluff: ["Se construyó en una sola década.", "Se ve a simple vista desde la Luna sin ayuda.", "Está en Mongolia."] },
    { answer: "Mundial de Qatar 2022", aka: ["qatar 2022", "mundial 2022", "mundial de qatar", "mundial de catar"], cat: "Evento deportivo",
      pub: ["Fue un campeonato de fútbol.", "Se jugó en Asia.", "Se disputó casi al final de un año calendario.", "La final terminó empatada y se definió por penales.", "Argentina salió campeona."],
      real: ["Se jugó entre noviembre y diciembre de 2022.", "La final fue en el estadio Lusail.", "Argentina venció a Francia en la final."],
      bluff: ["Se jugó en verano.", "Brasil fue campeón.", "Se disputó en 2018."] },
    { answer: "Llegada de Colón a América", aka: ["colon", "cristobal colon", "1492", "descubrimiento de america"], cat: "Hecho histórico",
      pub: ["Fue un viaje por mar.", "Salió de un puerto de Europa.", "Ocurrió a fines del siglo XV.", "Los reyes de Castilla y Aragón lo financiaron.", "El primer desembarco fue en una isla del Caribe."],
      real: ["Ocurrió en 1492.", "Se usaron tres naves: la Pinta, la Niña y la Santa María.", "El navegante buscaba una ruta a Asia."],
      bluff: ["Ocurrió en 1592.", "Salió de Lisboa con cinco barcos.", "Llegó directamente a Buenos Aires."] },
    { answer: "El Principito", aka: ["principito", "el principe pequeno"], cat: "Obra literaria",
      pub: ["Es un libro corto.", "Fue escrito en francés.", "Su autor era piloto.", "Se lo suele leer a niños pero habla a los adultos.", "Un aviador conoce a un niño que viene de otro planeta."],
      real: ["Lo escribió Antoine de Saint-Exupéry.", "Tiene una rosa y un zorro como personajes.", "Se publicó en 1943."],
      bluff: ["Lo escribió Julio Verne.", "Transcurre en un submarino.", "Se publicó en el siglo XIX."] },
    { answer: "Isaac Newton", aka: ["newton"], cat: "Personaje",
      pub: ["Fue un científico.", "Nació en Inglaterra.", "Vivió entre los siglos XVII y XVIII.", "Una manzana forma parte de la leyenda sobre su descubrimiento.", "Formuló la ley de gravitación universal."],
      real: ["Publicó los «Principia» en 1687.", "Fue presidente de la Royal Society.", "Formuló tres leyes del movimiento."],
      bluff: ["Nació en Alemania.", "Inventó el telescopio.", "Ganó el Premio Nobel de Física."] },
    { answer: "Cataratas del Iguazú", aka: ["iguazu", "cataratas", "cataratas del iguazu"], cat: "Lugar",
      pub: ["Es un accidente natural.", "Está en Sudamérica.", "Es un sitio muy visitado por turistas.", "Se encuentra en la frontera entre dos países.", "Su salto más famoso se llama Garganta del Diablo."],
      real: ["Están entre Argentina y Brasil.", "Son una de las siete maravillas naturales del mundo elegidas en 2011.", "Hay cientos de saltos que forman el conjunto."],
      bluff: ["Están en Chile.", "Se forman sobre el río Paraná, pero en Paraguay.", "Son más altas que el Salto Ángel."] },
    { answer: "Revolución de Mayo", aka: ["mayo de 1810", "1810", "cabildo abierto de 1810"], cat: "Hecho histórico",
      pub: ["Fue un proceso político.", "Ocurrió en América del Sur.", "Pasó a comienzos del siglo XIX.", "Comenzó con un cabildo abierto.", "Se celebra cada 25 de mayo en la Argentina."],
      real: ["Ocurrió en 1810.", "Se formó la Primera Junta de gobierno.", "Ocurrió en el Virreinato del Río de la Plata."],
      bluff: ["Ocurrió en 1816.", "Se firmó en Tucumán ese día.", "Declaró la independencia total ese mismo mes."] },
    { answer: "Diego Maradona", aka: ["maradona", "diego", "el diez"], cat: "Personaje",
      pub: ["Fue un deportista.", "Nació en Argentina.", "Fue campeón del mundo.", "Llevaba el número 10.", "Hizo un gol con la mano y otro tras gambetear a media defensa en el mismo partido."],
      real: ["Nació en Lanús en 1960.", "Salió campeón del Mundo en 1986.", "Ganó dos scudettos con el Napoli."],
      bluff: ["Nació en Rosario.", "Jugó en River Plate.", "Ganó tres Mundiales."] },
    { answer: "Cien años de soledad", aka: ["100 anos de soledad", "cien anos de soledad", "macondo"], cat: "Obra literaria",
      pub: ["Es una novela.", "Está escrita en español.", "Su autor ganó un Premio Nobel.", "Transcurre en un pueblo ficticio.", "Narra varias generaciones de la familia Buendía."],
      real: ["La escribió Gabriel García Márquez.", "Se publicó en 1967.", "El pueblo se llama Macondo."],
      bluff: ["La escribió Jorge Luis Borges.", "Se publicó en 1867.", "Transcurre en Buenos Aires."] },
    { answer: "Río Amazonas", aka: ["amazonas", "el amazonas", "rio amazonas"], cat: "Lugar",
      pub: ["Es un río.", "Está en Sudamérica.", "Atraviesa una selva muy extensa.", "Es de los más caudalosos del planeta.", "Desemboca en el océano Atlántico."],
      real: ["Pasa por Brasil, Perú y Colombia.", "Es el río con mayor caudal del mundo.", "Su cuenca contiene la selva tropical más grande del planeta."],
      bluff: ["Desemboca en el Pacífico.", "Pasa por Argentina.", "Nace en Venezuela."] }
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
    Kit.showDraw(s, "objetos", s.hand);
    s.stack.forEach((v, i) => { if (v < 100) { s.stack[i] += REBUY; s.debt[i] += REBUY; } });
    const it = ITEMS[s.item];
    const [first, second, bonus] = Kit.scenario(s, "gradientes-de-pistas", [[1, 2], [3, 4], [120, 150, 180, 200]]);
    s.release = [0, first, second, it.pub.length];
    s.bonus = bonus;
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
      "Empezás con fichas y jugás seis manos. Cada mano tiene una respuesta escondida. En tu turno inicial, mirá las dos pistas privadas: una es real y la otra, falsa.",
      "Apuesten antes de abrir la tanda siguiente de pistas públicas. Podés igualar, subir o retirarte. Tené en cuenta qué información conocen todos y cuál viste solo vos.",
      "Quienes siguen al final arriesgan una respuesta. Un acierto único cobra el pozo y el bono anunciado. Si aciertan varias personas, se lo reparten. Sin aciertos, cobra quien hizo la última subida.",
      "Si quedás con menos de cien fichas, la recompra te da trescientas para seguir y se descuenta al final. Gana quien termine con más fichas después del descuento."
    ],
    fmt: value => value + " fichas",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.items = Kit.planIndexes(s, "objetos", ITEMS, HANDS);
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
      const clues = it.pub.slice(0, (s.release || [0, 3, 4, 5])[s.street]);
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
          if (right.length === 1) award(s, right, s.players[right[0]] + " fue el único que acertó.", s.bonus ?? 150);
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

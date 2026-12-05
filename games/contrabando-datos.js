"use strict";

/* Contrabando de Datos: agentes y saboteadores intercambian datos a ciegas para armar un dossier verdadero. */
(() => {
  const ROUNDS = 3;
  const THEMES = [
    {
      name: "Biología",
      truth: ["Los pulpos tienen tres corazones.", "Las abejas se comunican mediante danzas.", "El ADN tiene forma de doble hélice.", "Los tiburones tienen el esqueleto de cartílago, no de hueso.",
        "Las plantas hacen fotosíntesis y liberan oxígeno.", "El corazón humano tiene cuatro cavidades.", "Los murciélagos son los únicos mamíferos que vuelan de verdad.", "La ballena azul es el animal más grande que existe.",
        "Los hongos forman un reino aparte: no son plantas ni animales.", "El colibrí puede volar hacia atrás.", "Las arañas tienen ocho patas.", "Los delfines son mamíferos.", "Las mariposas empiezan su vida como orugas.",
        "La sangre humana es roja por la hemoglobina.", "Los pingüinos son aves que no vuelan.", "El cuerpo humano adulto tiene 206 huesos.", "Los koalas duermen la mayor parte del día.", "Los pulmones humanos son dos y el izquierdo es algo más chico.",
        "En el caballito de mar, el macho lleva las crías en una bolsa.", "Las vacas tienen un estómago con varias cámaras.", "Los árboles absorben agua por las raíces.", "Las ballenas son mamíferos y respiran aire con pulmones.", "Los gatos ven mejor que los humanos en la oscuridad.", "Los camellos guardan grasa en sus jorobas."],
      lies: [["Los pulpos tienen cuatro corazones y sangre verde.", "Los pulpos tienen tres corazones y su sangre es azul por la hemocianina."], ["Los humanos usan solo el 10 % de su cerebro.", "Se usa todo el cerebro; es un mito muy extendido."],
        ["Los murciélagos son ciegos.", "Los murciélagos ven; además usan ecolocalización."], ["Los camellos guardan agua en sus jorobas.", "Guardan grasa, no agua."],
        ["Las vacas tienen cuatro estómagos separados.", "Tienen un solo estómago dividido en cuatro compartimientos."], ["Los avestruces entierran la cabeza en la arena cuando tienen miedo.", "Es un mito: no lo hacen."],
        ["Los perros ven solo en blanco y negro.", "Ven algunos colores, aunque menos que los humanos."], ["Las ballenas respiran por branquias.", "Respiran con pulmones y salen a la superficie."],
        ["Los gatos siempre caen de pie sin sufrir daño.", "Suelen girar en el aire, pero pueden lastimarse."], ["La sangre humana es azul dentro de las venas.", "Siempre es roja; las venas se ven azuladas por cómo pasa la luz."],
        ["Los pandas son carnívoros estrictos.", "Comen casi solo bambú."], ["Las mariposas viven un solo día.", "Viven desde unos días hasta varios meses, según la especie."]]
    },
    {
      name: "Historia y geografía",
      truth: ["El río Amazonas atraviesa Perú, Colombia y Brasil.", "La Revolución de Mayo ocurrió en 1810 en Buenos Aires.", "La Independencia argentina se declaró en 1816 en Tucumán.", "El Aconcagua es la montaña más alta de América.",
        "El canal de Panamá une el Atlántico con el Pacífico.", "La Gran Muralla China se construyó a lo largo de muchos siglos.", "Australia es a la vez un país y un continente.", "El Sáhara es el desierto cálido más grande del mundo.",
        "El Muro de Berlín cayó en 1989.", "El Everest está en la frontera entre Nepal y el Tíbet.", "La Revolución Francesa comenzó en 1789.", "Cristóbal Colón llegó a América en 1492.", "El idioma oficial de Brasil es el portugués.",
        "Japón está formado por islas.", "La Patagonia se reparte entre Argentina y Chile.", "El Mar Muerto tiene una salinidad altísima.", "El Mundial de fútbol de 1978 se jugó en Argentina.", "El Titanic se hundió en 1912.",
        "El Nilo desemboca en el mar Mediterráneo.", "El Cabo de Hornos está en el extremo sur de Sudamérica.", "Marruecos queda en África.", "Roma fue la capital de un imperio.", "Finlandia y Suecia están en el norte de Europa.", "El Danubio atraviesa varias capitales europeas."],
      lies: [["La capital de Australia es Sídney.", "La capital es Canberra."], ["La Gran Muralla China se ve a simple vista desde la Luna.", "No se distingue a simple vista desde la Luna."],
        ["Napoleón era extremadamente bajo.", "Medía algo más que el promedio de su época."], ["Colón fue el primer europeo en llegar a América.", "Los vikingos llegaron siglos antes."],
        ["El río más largo de Sudamérica es el Paraná.", "El más largo es el Amazonas."], ["El Everest está en los Alpes.", "Está en el Himalaya."],
        ["Brasil tiene como idioma oficial el español.", "El idioma oficial es el portugués."], ["La Revolución de Mayo ocurrió en 1816.", "Fue en 1810; 1816 es la Independencia."],
        ["Canadá es el país más poblado de América del Norte.", "Estados Unidos tiene más población."], ["El Muro de Berlín cayó en 1975.", "Cayó en 1989."],
        ["El Sáhara está en Asia.", "Está en África."], ["Egipto es el único país con pirámides.", "También hay pirámides en Sudán, México y otros países."]]
    }
  ];
  const sabCount = n => (n >= 9 ? 3 : n >= 6 ? 2 : 1);
  const dossierSize = s => s.targetSize ?? Math.min(5, Math.max(3, s.players.length - 1));
  const handSize = n => (n <= 6 ? 5 : 4);

  function makeDeck(theme, r) {
    let truth = Kit.shuffle(theme.truth, r);
    let lies = Kit.shuffle(theme.lies, r);
    return {
      truth: () => { if (!truth.length) truth = Kit.shuffle(theme.truth, r); return truth.shift(); },
      lie: () => { if (!lies.length) lies = Kit.shuffle(theme.lies, r); return lies.shift(); }
    };
  }

  function startRound(s) {
    s.phase = "debate";
    s.cursor = 0;
  }

  function audit(s) {
    const n = s.players.length;
    const cards = s.dossier.map(i => s.noms[i]);
    const falseCount = cards.filter(c => c.c).length;
    const agentsWin = falseCount <= 1;
    const accused = s.players.map(() => 0);
    s.accuse.forEach(a => { accused[a.target]++; });
    const deltas = s.players.map((_, seat) => {
      let d = 0;
      if (s.role[seat] === 0) {
        if (agentsWin) d += 100 * (cards.length - falseCount);
        if (s.role[s.accuse[seat].target] === 1) d += 50;
      } else if (!agentsWin) {
        d += 150 * falseCount;
        if (accused[seat] < n / 2) d += 100;
      }
      return d;
    });
    s.scores = deltas;
    s.report = { falseCount, agentsWin, cards };
    s.phase = "audit";
  }

  Kit.register({
    id: "contrabando-datos", parallel: s => ["role", "nominate", "vote", "accuse"].includes(s.phase), title: "Contrabando de Datos", category: "Conocimiento", color: "#ffc6a6", glyph: "📦",
    min: 4, max: 10, time: "15–20 min", device: "1 celu que se pasa",
    summary: "Agentes y saboteadores trafican datos. Armen un dossier de datos verdaderos sin que se cuelen los contaminados.",
    rules: [
      "Mirá tus cartas y tu rol en privado. Los agentes quieren que el dossier quede limpio. Los saboteadores se conocen y ven cuáles de sus cartas son falsas. Un agente puede tener información falsa sin saberlo.",
      "En las rondas de intercambio, debatan y entreguen una carta a otra persona. A cambio reciben una al azar de su mano.",
      "Después cada persona propone un dato. La mesa vota cuáles entran al dossier y en la última revisión puede reemplazar uno.",
      "La auditoría revela qué datos eran falsos. Con hasta uno falso ganan los agentes y con dos o más ganan los saboteadores. También puntúa detectar a un saboteador o pasar inadvertido, según el bando."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      const theme = Kit.take(s, "temas", THEMES);
      s.targetSize = Kit.take(s, "cupos-del-dossier-" + players.length,
        Array.from({ length: Math.min(6, players.length - 1) - 2 }, (_, i) => i + 3));
      s.theme = theme.name;
      const deck = makeDeck(theme, r);
      const sabs = Kit.sample(players.map((_, i) => i), sabCount(n), r);
      s.role = players.map((_, i) => (sabs.includes(i) ? 1 : 0));
      const size = handSize(n);
      s.hands = players.map((_, i) => {
        const falseN = s.role[i] === 1 ? 2 : 1;
        const cards = [];
        for (let k = 0; k < size - falseN; k++) cards.push({ t: deck.truth(), c: false, e: "" });
        for (let k = 0; k < falseN; k++) { const lie = deck.lie(); cards.push({ t: lie[0], c: true, e: lie[1] }); }
        return Kit.shuffle(cards, r);
      });
      s.round = 0;
      s.phase = "role";
      s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: Math.min(s.round + 1, ROUNDS), total: ROUNDS, label: "Ronda" };
      const handList = seat => `<ul class="panel-lines">${s.hands[seat].map(c => `<li>${Kit.esc(c.t)}${s.role[seat] === 1 && c.c ? ' <strong class="alert-line">(CONTAMINADO)</strong>' : ""}</li>`).join("")}</ul>`;
      if (s.phase === "role") {
        const seat = s.cursor;
        const mates = s.players.map((_, i) => i).filter(i => i !== seat && s.role[i] === 1 && s.role[seat] === 1);
        return {
          title: s.players[seat], tag: "Tu rol: " + (s.role[seat] ? "Saboteador" : "Agente"), coverTag: "Turno privado", private: seat,
          body: `${Kit.callout("Tema", s.theme)}${handList(seat)}${s.role[seat] ? Kit.helper("Compañeros saboteadores: " + (mates.map(i => s.players[i]).join(", ") || "ninguno") + ".") : Kit.helper("Uno de tus datos es falso, pero no sabés cuál.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "debate") {
        return {
          title: "Debate y contrabando", tag: "Ronda " + (s.round + 1), progress,
          body: `${Kit.callout("Tema", s.theme)}${Kit.helper("Debatan en voz alta qué datos son confiables. Después cada persona puede hacer un intercambio ciego.")}${Kit.timer(90, "Debatir")}<div>${Kit.btn("Pasar a los intercambios", "swap-start")}</div>`
        };
      }
      if (s.phase === "swap") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Intercambio ciego", progress, private: seat,
          body: `${handList(seat)}${Kit.form("swap", `${Kit.choices("mine", "Carta que entregás", s.hands[seat].map((c, i) => ({ value: i, label: c.t })), undefined, false)}${Kit.choices("who", "A quién", Kit.others(n, seat).map(i => ({ value: i, label: s.players[i] })))}`, "Intercambiar", Kit.btn("No intercambio", "swap-skip", "", "outline"))}`
        };
      }
      if (s.phase === "got") {
        const seat = s.cursor;
        return { title: s.players[seat], tag: "Recibiste un dato", progress, private: seat, body: `${Kit.callout("Nuevo dato", s.got)}<div>${Kit.btn("Entendido", "ack")}</div>` };
      }
      if (s.phase === "nominate") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu aporte al dossier", progress, private: seat,
          body: Kit.form("nominate", Kit.choices("c", "Dato que proponés", s.hands[seat].map((c, i) => ({ value: i, label: c.t })), undefined, false), "Proponer")
        };
      }
      if (s.phase === "vote") {
        const seat = s.cursor;
        const need = dossierSize(s);
        return {
          title: s.players[seat], tag: "Armado del dossier", progress, private: seat,
          body: Kit.form("vote", Kit.checks("pick", "Elegí exactamente " + need + " datos", s.order.map(i => ({ value: i, label: s.noms[i].t }))), "Votar")
        };
      }
      if (s.phase === "review") {
        const need = dossierSize(s);
        const spare = s.spare;
        return {
          title: "Última revisión", tag: "Dossier provisorio", progress,
          body: `<ol class="panel-lines">${s.dossier.map(i => `<li>${Kit.esc(s.noms[i].t)}</li>`).join("")}</ol>${spare != null ? Kit.callout("Dato de reserva", s.noms[spare].t) : ""}${Kit.helper("Pueden reemplazar un dato por el de reserva, por votación a mano alzada.")}
            <div class="dialog-actions">${spare != null ? s.dossier.map((id, k) => Kit.btn("Reemplazar el " + (k + 1), "replace", k, "outline")).join("") : ""}${Kit.btn("Dejar el dossier así", "keep")}</div>`
        };
      }
      if (s.phase === "accuse") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "¿Quién es un Saboteador?", progress, private: seat,
          body: Kit.form("accuse", Kit.choices("t", "Tu sospechoso", Kit.others(n, seat).map(i => ({ value: i, label: s.players[i] }))), "Acusar")
        };
      }
      const rep = s.report;
      return {
        title: rep.agentsWin ? "Ganaron los Agentes" : "Ganaron los Saboteadores", tag: "Auditoría", progress,
        body: `<ul class="result-list">${rep.cards.map(c => `<li><span><strong>${c.c ? "CONTAMINADO" : "VERIFICADO"}</strong><small>${Kit.esc(c.t)}${c.c ? " — " + Kit.esc(c.e) : ""}</small></span></li>`).join("")}</ul>
          <div>${Kit.btn("Ver resultado final", "finish")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "role") {
        s.cursor++;
        if (s.cursor >= n) startRound(s);
      } else if (name === "swap-start" && s.phase === "debate") { s.phase = "swap"; s.cursor = 0; }
      else if ((name === "swap" || name === "swap-skip") && s.phase === "swap") {
        const seat = s.cursor;
        if (name === "swap") {
          const mine = Number(value.mine), who = Number(value.who);
          if (!(mine >= 0 && mine < s.hands[seat].length) || !(who >= 0 && who < n) || who === seat) return "Elegí una carta tuya y a otra persona.";
          const j = Kit.int(Kit.rng(s), s.hands[who].length);
          const given = s.hands[seat][mine];
          s.got = s.hands[who][j].t;
          s.hands[seat][mine] = s.hands[who][j];
          s.hands[who][j] = given;
          s.phase = "got";
          return "";
        }
        s.cursor++;
        if (s.cursor >= n) afterSwaps(s);
      } else if (name === "ack" && s.phase === "got") {
        s.cursor++;
        s.phase = "swap";
        if (s.cursor >= n) afterSwaps(s);
      } else if (name === "nominate" && s.phase === "nominate") {
        const c = Number(value.c);
        if (!(c >= 0 && c < s.hands[s.cursor].length)) return "Elegí un dato.";
        s.noms[s.cursor] = s.hands[s.cursor][c];
        s.cursor++;
        if (s.cursor >= n) {
          s.order = Kit.shuffle(s.players.map((_, i) => i), Kit.rng(s));
          s.phase = "vote";
          s.cursor = 0;
          s.tally = s.players.map(() => 0);
        }
      } else if (name === "vote" && s.phase === "vote") {
        const picks = [].concat(value.pick ?? []).map(Number);
        const need = dossierSize(s);
        if (new Set(picks).size !== need || picks.some(i => !s.order.includes(i))) return "Elegí exactamente " + need + " datos.";
        picks.forEach(i => { s.tally[i]++; });
        s.cursor++;
        if (s.cursor >= n) {
          const ranked = s.order.slice().sort((a, b) => s.tally[b] - s.tally[a] || s.order.indexOf(a) - s.order.indexOf(b));
          s.dossier = ranked.slice(0, need);
          s.spare = ranked[need] != null ? ranked[need] : null;
          s.phase = "review";
        }
      } else if ((name === "replace" || name === "keep") && s.phase === "review") {
        if (name === "replace") {
          const k = Number(value);
          if (!(k >= 0 && k < s.dossier.length) || s.spare == null) return "Elegí qué dato reemplazar.";
          s.dossier[k] = s.spare;
        }
        s.phase = "accuse";
        s.cursor = 0;
        s.accuse = [];
      } else if (name === "accuse" && s.phase === "accuse") {
        const t = Number(value.t);
        if (!(t >= 0 && t < n) || t === s.cursor) return "Elegí a otra persona.";
        s.accuse[s.cursor] = { target: t };
        s.cursor++;
        if (s.cursor >= n) audit(s);
      } else if (name === "finish" && s.phase === "audit") s.done = true;
      else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return `<p class="helper">${s.report.falseCount} de ${s.report.cards.length} datos del dossier eran contaminados.</p><p class="helper">Saboteadores: ${s.players.filter((_, i) => s.role[i] === 1).map(Kit.esc).join(", ")}.</p>`;
    },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "role" || s.phase === "got") return ["ack", ""];
      if (s.phase === "debate") return ["swap-start", ""];
      if (s.phase === "swap") return r() < 0.5 ? ["swap-skip", ""] : ["swap", { mine: String(Kit.int(r, s.hands[s.cursor].length)), who: String(Kit.pick(Kit.others(n, s.cursor), r)) }];
      if (s.phase === "nominate") return ["nominate", { c: String(Kit.int(r, s.hands[s.cursor].length)) }];
      if (s.phase === "vote") return ["vote", { pick: Kit.sample(s.order, dossierSize(s), r).map(String) }];
      if (s.phase === "review") return r() < 0.5 || s.spare == null ? ["keep", ""] : ["replace", String(Kit.int(r, s.dossier.length))];
      if (s.phase === "accuse") return ["accuse", { t: String(Kit.pick(Kit.others(n, s.cursor), r)) }];
      return ["finish", ""];
    }
  });

  function afterSwaps(s) {
    if (s.round + 1 < ROUNDS) { s.round++; startRound(s); return; }
    s.phase = "nominate";
    s.cursor = 0;
    s.noms = [];
  }
})();

"use strict";

/* Bomba de Reglas: una bomba con mecha oculta pasa de mano en mano mientras todos cumplen reglas secretas. */
(() => {
  const ROUNDS = 3;
  const RULES = [
    "No podés decir «sí» ni «no».", "Tenés que hablar mirando al techo.", "Respondé siempre en forma de pregunta.", "No podés cruzar los brazos.",
    "Cada vez que alguien diga un nombre propio, aplaudí una vez.", "Terminá cada frase con «¿viste?».", "Hablá susurrando.", "Tocate la oreja cada vez que hables.",
    "No podés mostrar los dientes.", "No podés decir tu propio nombre.", "Hablá como locutor de radio.", "No podés señalar con el dedo.",
    "Empezá cada frase con «Mirá…».", "Hablá sin usar la letra «o» en tu primera palabra.", "Mantené una mano sobre la mesa mientras hablás.",
    "No podés mirar a quien te habla.", "Cada vez que digas «yo», hacé una reverencia.", "Hablá con acento de otro país, el que quieras.",
    "No podés decir «che».", "Terminá cada frase moviendo la cabeza."
  ];
  const TASKS = ["Nombrá 3 cosas frías.", "Nombrá 3 comidas que empiecen con M.", "Nombrá 3 equipos de fútbol argentinos.", "Nombrá 3 cosas que se rompen.",
    "Nombrá 3 animales con cuatro patas.", "Nombrá 3 cosas rojas.", "Nombrá 3 películas de dibujos.", "Nombrá 3 lugares donde hay que hacer fila.",
    "Nombrá 3 cosas que hay en una cocina.", "Nombrá 3 palabras que rimen con «ación».", "Nombrá 3 países de Sudamérica.", "Nombrá 3 cosas que suenan.", "Nombrá 3 cosas que se pueden abrir y cerrar.", "Nombrá 3 jugadores que hayan ganado un Mundial.", "Nombrá 3 cosas que se usan en el baño.", "Nombrá 3 ríos del mundo.", "Nombrá 3 cosas que empiecen con la letra T.", "Nombrá 3 profesiones que usen uniforme.", "Nombrá 3 marcas de gaseosas.", "Nombrá 3 cosas que huelen fuerte.", "Nombrá 3 canciones de rock nacional.", "Nombrá 3 cosas que se pueden doblar.", "Nombrá 3 instrumentos musicales de viento.", "Nombrá 3 ciudades de España.", "Nombrá 3 animales que viven en el agua.", "Nombrá 3 cosas que se llevan en una mochila escolar.", "Nombrá 3 comidas que se comen con la mano.", "Nombrá 3 deportes que no usen pelota.", "Nombrá 3 cosas que hay en una plaza.", "Nombrá 3 palabras de cuatro letras que terminen en A.", "Nombrá 3 cosas que se enchufan.", "Nombrá 3 directores técnicos de la Selección Argentina.", "Nombrá 3 cosas que se guardan bajo llave.", "Nombrá 3 estadios de fútbol famosos.", "Nombrá 3 capitales de Europa.", "Nombrá 3 cosas que se usan para escribir."];

  function giveRule(state, seat) {
    const used = state.rules.flat();
    const pool = RULES.map((_, i) => i).filter(i => !used.includes(i));
    state.rules[seat].push(Kit.pick(pool.length ? pool : RULES.map((_, i) => i), Kit.rng(state)));
  }

  function startRound(s) {
    const r = Kit.rng(s);
    const n = s.players.length;
    s.phase = "pass";
    s.holder = Kit.int(r, n);
    s.boomAt = Date.now() + (60 + Kit.int(r, 41)) * 1000;
    s.watch = { until: s.boomAt, expire: "boom" };
    if (!s.opts.keep) s.rules = s.players.map(() => []);
    s.passes = 0;
    giveRule(s, s.holder);
    s.task = Kit.take(s, "tareas", TASKS);
  }

  const lifeLine = s => Kit.helper("Vidas: " + s.players.map((name, i) => name + " " + "★".repeat(s.lives[i]) + "☆".repeat(3 - s.lives[i])).join(" · "));

  Kit.register({
    id: "bomba-reglas", title: "Bomba de Reglas", category: "Caos", color: "#ffad97", glyph: "🧨",
    min: 3, max: 12, time: "4–6 min", device: "1 celu que se pasa",
    summary: "Una bomba con mecha secreta pasa de mano en mano. Cada portador recibe una regla oculta: cazá a los que la rompen.",
    rules: [
      "El celu hace de bomba con un tiempo oculto. Quien lo recibe mira en privado su regla y la consigna de turno, cumple la consigna en voz alta y elige a quién pasárselo.",
      "Las reglas siguen afectando cómo juega la mesa. En la edición acumulativa pasan de una ronda a la siguiente. En la otra edición se borran y se reparten nuevas.",
      "Si creés que alguien rompió su regla, cantá «¡Infracción!». La app muestra la regla y la mesa decide. Si fue real, la bomba pasa a quien la rompió. Si no, la recibe quien acusó.",
      "En cada explosión, quien tiene el celu pierde una vida. Después de tres rondas se puntúan las vidas que quedan y las infracciones que detectó cada persona."
    ],
    options: [{ name: "keep", legend: "Reglas", default: 0, choices: [{ value: 0, label: "Se borran en cada ronda" }, { value: 1, label: "Acumulativo", hint: "Se arrastran toda la partida" }] }],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.lives = players.map(() => 3);
      s.caught = players.map(() => 0);
      s.rules = players.map(() => []);
      s.round = 0;
      s.passes = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      if (s.phase === "pass") {
        const h = s.holder;
        return {
          title: s.players[h], tag: "Tenés la bomba", progress, private: h,
          body: `${Kit.callout("Tu consigna relámpago", s.task)}
            <ul class="panel-lines">${s.rules[h].map(i => `<li>Regla secreta: ${Kit.esc(RULES[i])}</li>`).join("")}</ul>
            <p class="helper">Cumplí tus reglas mientras respondés. Después elegí a quién le pasás la bomba.</p>
            <div class="dialog-actions">${s.players.map((name, i) => i === h ? "" : Kit.btn("Pasar a " + name, "pass", i, "outline")).join("")}</div>
            <details><summary>¡Infracción!</summary>${Kit.form("accuse", `${Kit.choices("accuser", "Quién grita", s.players.map((name, i) => ({ value: i, label: name })))}${Kit.choices("accused", "Contra quién", s.players.map((name, i) => ({ value: i, label: name })))}`, "Acusar")}</details>`
        };
      }
      if (s.phase === "judge") {
        const { accuser, accused } = s.pend;
        return {
          title: "¡Infracción contra " + s.players[accused] + "!", tag: s.players[accuser] + " acusa", progress,
          body: `${Kit.callout("Sus reglas secretas", s.rules[accused].map(i => RULES[i]).join(" · "))}${Kit.helper("La mesa decide si rompió alguna.")}
            <div class="dialog-actions">${Kit.btn("La rompió", "broke")}${Kit.btn("No la rompió", "clean", "", "outline")}</div>`
        };
      }
      if (s.phase === "boom") {
        return {
          title: "¡BOOM!", tag: s.players[s.holder] + " pierde una vida", progress,
          body: `${lifeLine(s)}<div>${Kit.btn(s.round + 1 === ROUNDS ? "Ver resultado final" : "Otra ronda", "next")}</div>`
        };
      }
      return { title: "", tag: "", body: "" };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "pass" && s.phase === "pass") {
        const to = Number(value);
        if (!(to >= 0 && to < n) || to === s.holder) return "Elegí a otra persona.";
        s.holder = to;
        giveRule(s, to);
        s.passes++;
      } else if (name === "accuse" && s.phase === "pass") {
        const accuser = Number(value.accuser), accused = Number(value.accused);
        if (![accuser, accused].every(x => x >= 0 && x < n) || accuser === accused) return "Elegí dos personas distintas.";
        if (!s.rules[accused].length) return "Esa persona todavía no tiene reglas: la acusación no vale.";
        s.pend = { accuser, accused };
        s.phase = "judge";
      } else if ((name === "broke" || name === "clean") && s.phase === "judge") {
        const { accuser, accused } = s.pend;
        if (name === "broke") { s.caught[accuser]++; s.holder = accused; }
        else s.holder = accuser;
        giveRule(s, s.holder);
        s.phase = "pass";
      } else if (name === "boom" && ["pass", "judge"].includes(s.phase)) {
        if (Date.now() < s.boomAt - 800) return "Todavía no explotó.";
        s.lives[s.holder]--;
        s.watch = null;
        s.phase = "boom";
      } else if (name === "next" && s.phase === "boom") {
        if (s.round + 1 === ROUNDS) {
          s.done = true;
          s.scores = s.lives.map((life, i) => ({ 3: 200, 2: 120, 1: 60, 0: 0 })[life] + s.caught[i] * 30);
        } else { s.round++; startRound(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return lifeLine(s) + Kit.helper("Infracciones cazadas: " + s.players.map((name, i) => name + " " + s.caught[i]).join(" · ") + ".");
    },

    auto(s, r) {
      if (s.phase === "pass") {
        if (s.passes > 0 && s.passes % 4 === 3 && r() < 0.3) { s.boomAt = Date.now() - 1000; return ["boom", ""]; }
        if (r() < 0.2) return ["accuse", { accuser: String((s.holder + 1) % s.players.length), accused: String(s.holder) }];
        if (s.passes >= 8) { s.boomAt = Date.now() - 1000; return ["boom", ""]; }
        return ["pass", String((s.holder + 1 + Kit.int(r, s.players.length - 1)) % s.players.length)];
      }
      if (s.phase === "judge") return [r() < 0.5 ? "broke" : "clean", ""];
      if (s.phase === "boom") { s.passes = 0; return ["next", ""]; }
      return ["next", ""];
    }
  });
})();

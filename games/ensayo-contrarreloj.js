"use strict";

(() => {
  const rounds = 3;
  const crews = 2;
  const skillDomain = "ensayo/refuerzos";
  const levels = ["Inicial", "Intermedio", "Experto"];
  const sets = [
    ["Prueba de luces", [["Consola", []], ["Focos", []], ["Guion", []], ["Escenas", [0, 1]], ["Marcas", [2]], ["Prueba", [3, 4]]]],
    ["Función de estreno", [["Orden", []], ["Vestuario", []], ["Audio", []], ["Entrada", [0]], ["Escena", [0, 1]], ["Ensayo", [2, 3, 4]]]],
    ["Grabación en vivo", [["Cámaras", []], ["Micrófonos", []], ["Baterías", []], ["Encuadres", [0, 2]], ["Mezcla", [1]], ["Toma", [3, 4]]]],
    ["Sala abierta", [["Inventario", []], ["Telón", []], ["Programa", []], ["Montaje", [0, 1]], ["Carteles", [2]], ["Recorrido", [3, 4]]]],
    ["Show de cierre", [["Selección", []], ["Copias", []], ["Proyector", []], ["Montaje", [0]], ["Pantalla", [1, 2]], ["Proyección", [3, 4]]]]
  ];
  let cached;

  function cases() {
    if (cached) return cached;
    const random = Kit.rng({ seed: 210131 });
    const entries = new Map();
    for (const [name, layout] of sets) {
      for (let attempt = 0; attempt < 90; attempt++) {
        const tasks = layout.map(([label, needs]) => ({ label, needs, minutes: 3 + Kit.int(random, 5) }));
        const savings = tasks.map(task => Math.min(task.minutes - 1, 1 + Kit.int(random, 3)));
        const id = name + "/" + tasks.map(task => task.minutes).join("") + "/" + savings.join("");
        if (entries.has(id)) continue;
        const options = tasks.map((_, index) => ({ index, minutes: savings[index],
          result: Kit.solveSchedule(tasks.map((task, i) => i === index ? { ...task, minutes: task.minutes - savings[i] } : task), crews) }));
        const sorted = options.slice().sort((a, b) => a.result.total - b.result.total);
        if (sorted[0].result.total === sorted[1].result.total) continue;
        const baseline = Kit.solveSchedule(tasks, crews);
        if (sorted[0].result.total >= baseline.total) continue;
        const [best, runnerUp] = sorted;
        const margin = runnerUp.result.total - best.result.total;
        const misleading = options.some(option => option.minutes > best.minutes);
        const level = margin >= 2 ? 1 : misleading && baseline.critical < baseline.total ? 3 : 2;
        entries.set(id, { id, name, tasks, options, baseline, level, winner: best.index });
      }
    }
    cached = [...entries.values()];
    return cached;
  }

  function openRound(s) {
    if (s.adaptive) {
      const opened = new Set(s.deck.map(card => card.id));
      s.deck[s.round] = Kit.planDraw(s, "ensayos", cases().filter(card => !opened.has(card.id)), 1, card => card.id,
        card => -Math.abs(card.level - s.level))[0];
      Kit.showDraw(s, "ensayos", 0);
      s.feedback = { choices: 0, estimates: 0 };
    } else {
      Kit.showDraw(s, "ensayos", s.round);
    }
    const card = s.deck[s.round];
    s.positions = Kit.shuffle(card.options.map(option => option.index), Kit.rng(s));
    s.phase = "brief";
    s.cursor = 0;
    s.points = s.players.map(() => 0);
  }

  function table(caption, headings, rows) {
    return `<table class="mini-table football-table"><caption>${Kit.esc(caption)}</caption>
      <thead><tr>${headings.map(label => `<th scope="col">${Kit.esc(label)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${Kit.esc(label)}</th>
        ${values.map(value => `<td>${Kit.esc(value)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }

  function showResult(card) {
    const { tasks, winner, options, baseline } = card;
    const best = options[winner].result;
    const timeline = table("Un cronograma óptimo", ["Tarea", "Inicio", "Fin"],
      best.plan.map(({ index, start, end }) => [tasks[index].label, start, end]));
    const comparison = table("Comparación de refuerzos", ["Tarea reforzada", "Tiempo total"],
      options.map(option => [tasks[option.index].label, option.result.total + " min"]));
    const largest = options.reduce((current, option) => option.minutes > current.minutes ? option : current);
    return Kit.callout("Refuerzo en " + tasks[winner].label,
      "El ensayo termina en " + best.total + " minutos. Sin refuerzo tarda " + baseline.total + ".") +
      (largest.minutes > options[winner].minutes ? Kit.helper("Reforzar " + tasks[largest.index].label +
        " recorta más en esa tarea, pero el ensayo termina en " + largest.result.total + " minutos.") : "") +
      `<details><summary>Ver cronograma y otros refuerzos</summary>${timeline}${comparison}</details>`;
  }

  function planningHint(card) {
    const work = card.tasks.reduce((total, task) => total + task.minutes, 0);
    return `<details><summary>Ver pista de planificación</summary>${Kit.list([
      "Sin refuerzo, repartir " + work + " minutos de trabajo entre dos equipos requiere al menos " + Math.ceil(work / crews) + " minutos.",
      "La cadena de requisitos más larga tarda " + card.baseline.critical + " minutos. El final tiene que respetar los dos límites."
    ])}</details>`;
  }

  function finishRound(s) {
    if (s.adaptive) {
      const size = s.players.length;
      const { choices, estimates } = s.feedback;
      Kit.recordSkill(s, skillDomain, choices, size);
      if (choices / size >= 0.75 && estimates / size >= 0.5) s.level = Math.min(3, s.level + 1);
      if (choices / size <= 0.25) s.level = Math.max(1, s.level - 1);
    }
    s.phase = "result";
  }

  Kit.rehearsalCases = cases;
  Kit.register(Kit.flow({
    id: "ensayo-contrarreloj", parallel: s => s.phase === "answer", title: "Ensayo contrarreloj", category: "Lógica", color: "#c9d9ff", glyph: "⏱️",
    min: 2, max: 12, time: "12–18 min",
    summary: "Dos equipos, tareas encadenadas y un solo refuerzo. Descubrí dónde ahorrará más tiempo.",
    rules: [
      "En cada ensayo hay seis tareas y dos equipos iguales. Cada equipo puede hacer una tarea por vez. Una tarea se hace de corrido y solo puede empezar cuando terminan sus requisitos.",
      "Leé la duración de cada tarea y qué otras necesita antes. Podés usar un solo refuerzo para acortar una tarea la cantidad que indica la tarjeta.",
      "En privado, elegí dónde usarías el refuerzo y estimá el minuto en que terminarían todas las tareas. Tené en cuenta que dos tareas independientes pueden avanzar en paralelo.",
      "El refuerzo que permite terminar antes da dos puntos. Si además acertás el minuto final, cobrás uno más. Cada ensayo revela un cronograma óptimo.",
      "Juegan tres ensayos. La dificultad puede cambiar según los aciertos de la mesa."
    ],
    start(s) {
      s.round = 0;
      s.adaptive = true;
      s.level = Kit.skillTier(s, skillDomain);
      s.deck = [];
      openRound(s);
    },
    screen(s) {
      const card = s.deck[s.round];
      const progress = { cur: s.round + 1, total: rounds, label: "Ensayo" };
      const body = Kit.helper("Dos equipos pueden trabajar en paralelo. Buscá el refuerzo que más adelanta el final.") +
        planningHint(card) +
        table("Tareas del ensayo", ["Tarea", "Min", "Requiere"], card.tasks.map(task =>
          [task.label, task.minutes, task.needs.map(index => card.tasks[index].label).join(" y ") || "—"]));
      if (s.phase === "brief") return { title: card.name, tag: card.level ? levels[card.level - 1] : "", body, progress,
        buttons: ["Empezar respuestas"], choose() { s.phase = "answer"; } };
      if (s.phase === "result") return { title: "El mejor cronograma", progress,
        body: showResult(card) + (s.feedback ? Kit.helper("La mesa acertó el refuerzo en " + s.feedback.choices + " de " + s.players.length +
          " turnos y calculó bien el final de su propia opción en " + s.feedback.estimates + ".") : "") + Kit.scoreList(s.players, s.points),
        buttons: [s.round + 1 === rounds ? "Ver resultado final" : "Siguiente ensayo"],
        choose() { if (++s.round === rounds) s.done = true; else openRound(s); } };
      const person = (s.cursor + s.round) % s.players.length;
      return {
        private: person, tag: "Elegí el refuerzo", progress, body,
        fields: [
          Kit.pickField("area", "Dónde usás el refuerzo", s.positions.map(index =>
            ({ value: index, label: card.tasks[index].label + " · ahorra " + card.options[index].minutes + " min en esa tarea" })), true),
          Kit.numField("finish", "Minuto en que termina todo", 1, card.tasks.reduce((total, task) => total + task.minutes, 0))
        ],
        accept({ area, finish }) {
          const bestChoice = area === card.winner;
          const exactTime = finish === card.options[area].result.total;
          const points = bestChoice ? 2 + Number(exactTime) : 0;
          if (s.feedback) {
            s.feedback.choices += Number(bestChoice);
            s.feedback.estimates += Number(exactTime);
          }
          s.points[person] = points;
          s.scores[person] += points;
          if (++s.cursor === s.players.length) finishRound(s);
        }
      };
    }
  }));
})();

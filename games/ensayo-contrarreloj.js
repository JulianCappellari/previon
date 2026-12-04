"use strict";

(() => {
  const rounds = 3;
  const crews = 2;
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
        entries.set(id, { id, name, tasks, options, baseline, winner: sorted[0].index });
      }
    }
    cached = [...entries.values()];
    return cached;
  }

  function openRound(s) {
    const card = s.deck[s.round];
    Kit.showDraw(s, "ensayos", s.round);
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
    return Kit.callout("Refuerzo en " + tasks[winner].label,
      "El ensayo termina en " + best.total + " minutos. Sin refuerzo tarda " + baseline.total + ".") +
      `<details><summary>Ver cronograma y otros refuerzos</summary>${timeline}${comparison}</details>`;
  }

  Kit.rehearsalCases = cases;
  Kit.register(Kit.flow({
    id: "ensayo-contrarreloj", title: "Ensayo contrarreloj", category: "Lógica", color: "#c9d9ff", glyph: "⏱️",
    min: 2, max: 12, time: "12–18 min",
    summary: "Dos equipos, tareas encadenadas y un solo refuerzo. Descubrí dónde ahorrará más tiempo.",
    rules: [
      "Hay dos equipos iguales. Cada uno puede hacer una sola tarea por vez. Una tarea no se puede dividir y empieza cuando terminan todos sus requisitos.",
      "La mesa ve las mismas tareas. En secreto, elegí a cuál de las seis le das el único refuerzo y estimá en qué minuto termina todo. Cada refuerzo reduce la duración indicada de esa tarea.",
      "El mejor refuerzo da 2 puntos. Si además acertás el minuto final, sumás 1 más. Son tres ensayos y después de cada uno se revela un cronograma óptimo."
    ],
    start(s) {
      s.round = 0;
      s.deck = Kit.planDraw(s, "ensayos", cases(), rounds, card => card.id);
      openRound(s);
    },
    screen(s) {
      const card = s.deck[s.round];
      const progress = { cur: s.round + 1, total: rounds, label: "Ensayo" };
      const body = Kit.helper("Dos equipos pueden trabajar en paralelo. Buscá el refuerzo que más adelanta el final.") +
        table("Tareas del ensayo", ["Tarea", "Min", "Requiere"], card.tasks.map(task =>
          [task.label, task.minutes, task.needs.map(index => card.tasks[index].label).join(" y ") || "—"]));
      if (s.phase === "brief") return { title: card.name, body, progress,
        buttons: ["Empezar respuestas"], choose() { s.phase = "answer"; } };
      if (s.phase === "result") return { title: "El mejor cronograma", progress,
        body: showResult(card) + Kit.scoreList(s.players, s.points),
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
          const points = area === card.winner ? 2 + Number(finish === card.options[area].result.total) : 0;
          s.points[person] = points;
          s.scores[person] += points;
          if (++s.cursor === s.players.length) s.phase = "result";
        }
      };
    }
  }));
})();

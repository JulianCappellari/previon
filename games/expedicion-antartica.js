"use strict";

/* Expedición Antártica: cooperativo de supervivencia y reparación de una antena durante 6 días de tormenta. */
(() => {
  const DAYS = 6;
  const ROLES = ["Meteorólogo", "Ingeniero", "Médico", "Logístico", "Comandante"];
  const ACTIONS = [
    { id: "out", label: "Salir al exterior", hint: "Trae combustible; riesgo según el clima" },
    { id: "reactor", label: "Mantener el reactor", hint: "Sube el calor de la base" },
    { id: "repair", label: "Reparar la antena", hint: "Avanza el rescate y gasta energía" },
    { id: "tend", label: "Atender al equipo", hint: "Recupera salud y reduce el riesgo afuera" }
  ];
  const WEATHER = ["Despejado", "Tormenta moderada", "Ventisca mortal"];
  const CRISES = [
    { t: "Se rompe una ventana de la sala común.", a: ["Tapar con mantas y chatarra", [-5, 0, -8]], b: ["Cerrar la sala y apiñarse", [-14, 0, 0]] },
    { t: "El generador pierde combustible por una grieta.", a: ["Parchearlo ahora", [-4, -4, 0]], b: ["Racionar la energía", [0, -14, 0]] },
    { t: "Alguien sufre un principio de hipotermia.", a: ["Gastar calor para atenderlo", [-10, 0, 8]], b: ["Seguir trabajando", [0, 0, -14]] },
    { t: "Una avalancha golpea el depósito exterior.", a: ["Rescatar los víveres", [0, -6, -8]], b: ["Dejarlos y cuidar al equipo", [-8, -6, 0]] },
    { t: "Cae la comunicación con la base vecina.", a: ["Improvisar antena con chatarra", [0, -8, 0]], b: ["Esperar a que pase la interferencia", [-6, 0, -6]] },
    { t: "El reactor hace un ruido extraño.", a: ["Apagarlo un rato", [-12, 6, 0]], b: ["Dejarlo funcionando", [0, -10, 0]] },
    { t: "Una cocina improvisada hace humo.", a: ["Ventilar abriendo una compuerta", [-10, 0, 0]], b: ["Aguantar el humo", [0, 0, -10]] },
    { t: "El equipo está muy desanimado.", a: ["Una noche de descanso", [0, -8, 8]], b: ["Seguir al ritmo actual", [0, 0, -8]] },
    { t: "Una grieta nueva aparece en el techo del dormitorio.", a: ["Sellarla con lo que haya", [-6, -4, 0]], b: ["Mudar a todos a la sala común", [-10, 0, -4]] },
    { t: "La nieve tapa la entrada principal.", a: ["Palear entre todos", [0, -4, -8]], b: ["Salir por la compuerta de emergencia", [-8, -6, 0]] },
    { t: "Se descompone la comida enlatada de un estante.", a: ["Descartarla y racionar", [0, 0, -10]], b: ["Comerla igual y arriesgarse", [0, 0, -14]] },
    { t: "Un cable pelado hace chispas junto al tablero.", a: ["Cortar la energía y repararlo", [-4, -10, 0]], b: ["Aislarlo con cinta y seguir", [0, -6, -6]] },
    { t: "La estufa principal se apaga de golpe.", a: ["Reencenderla gastando combustible", [6, -12, 0]], b: ["Abrigarse y esperar", [-12, 0, -4]] },
    { t: "Alguien se tuerce un tobillo al volver del depósito.", a: ["Parar el trabajo y cuidarlo", [0, -4, 8]], b: ["Ajustar un vendaje y continuar", [0, 0, -10]] },
    { t: "Una tormenta eléctrica interfiere con los instrumentos.", a: ["Desconectar todo hasta que pase", [0, -8, 0]], b: ["Arriesgarse y seguir midiendo", [0, -2, -8]] },
    { t: "El agua de la cocina se congela en las cañerías.", a: ["Calentar las cañerías con energía", [-4, -8, 0]], b: ["Derretir nieve a mano", [0, 0, -8]] },
    { t: "Una discusión estalla por el reparto de tareas.", a: ["Hacer una reunión larga", [0, -4, 6]], b: ["Imponer turnos y seguir", [0, 0, -10]] },
    { t: "El tanque de combustible auxiliar tiene una pérdida lenta.", a: ["Trasvasarlo ahora", [-6, -6, 0]], b: ["Dejar que se agote", [0, -14, 0]] },
    { t: "Un golpe de viento se lleva parte del techo del depósito.", a: ["Salir a asegurarlo", [0, -4, -10]], b: ["Mover las provisiones adentro", [-8, -4, 0]] },
    { t: "La luz del día apenas dura unas horas y el ánimo cae.", a: ["Encender luces extra", [0, -10, 6]], b: ["Aguantar a oscuras", [0, 0, -10]] },
    { t: "El filtro del aire de la sala común se obstruye.", a: ["Limpiarlo y perder calor al abrir", [-8, 0, 4]], b: ["Dejarlo así unas horas", [0, 0, -12]] },
    { t: "Se descarga la batería del radio de emergencia.", a: ["Recargarla con el generador", [0, -12, 0]], b: ["Usar la radio solo dos minutos por día", [-6, 0, -6]] }
  ];

  const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
  const planOf = s => s.plan || { drain: 8, repair: 5, reserve: 1 };

  function startDay(s) {
    s.phase = "intro";
    s.cursor = 0;
    s.choices = [];
    s.crisis = null;
    const [drain, repair, reserve] = Kit.scenario(s, "consumo-y-reserva", [[8, 10, 12], [5, 7, 9], [1, 8, 12]]);
    s.plan = { drain, repair, reserve };
  }

  function resolveDay(s) {
    const w = s.weather[s.day];
    const picks = [];
    s.choices.forEach((c, seat) => c.forEach(id => picks.push({ seat, id })));
    const count = id => picks.filter(p => p.id === id).length;
    const roleOf = seat => s.roles[seat];
    let heat = s.m.heat - (8 + (w === 1 ? 4 : w === 2 ? 14 : 0));
    const plan = planOf(s);
    let energy = s.m.energy - plan.drain;
    let health = s.m.health;
    let ant = s.m.ant;
    const tended = count("tend") > 0;
    const log = [];
    picks.forEach(p => {
      const role = roleOf(p.seat);
      if (p.id === "out") {
        energy += role === 3 ? 22 : 12;
        const risk = w === 2 ? (tended ? 6 : 14) : w === 1 ? 4 : 0;
        health -= risk;
      } else if (p.id === "reactor") heat += 12;
      else if (p.id === "repair") { ant += role === 1 ? 28 : 14; energy -= plan.repair; }
      else if (p.id === "tend") health += role === 2 ? 14 : 6;
    });
    if (heat < 20) health -= 5;
    s.m = { heat: clamp(heat), energy: clamp(energy), health: clamp(health), ant: clamp(ant) };
    log.push(WEATHER[w] + ". Salieron " + count("out") + ", reactor " + count("reactor") + ", antena " + count("repair") + ", atención " + count("tend") + ".");
    s.dayLog = log;
    if (s.m.heat <= 0 || s.m.energy <= 0 || s.m.health <= 0) { end(s, false); return; }
    if (s.m.ant >= 100 && s.m.energy >= plan.reserve) { end(s, true); return; }
    s.crisis = Kit.take(s, "crisis", CRISES);
    s.phase = "crisis";
  }

  function end(s, won) {
    s.done = true;
    s.won = won;
    const v = won ? 200 + Math.round((s.m.heat + s.m.energy + s.m.health) / 3) + 50 * (DAYS - 1 - s.day) : s.m.ant;
    s.scores = s.players.map(() => v);
  }

  const meters = s => `<ul class="result-list"><li><span><strong>Calor</strong></span><span class="points">${s.m.heat}</span></li><li><span><strong>Energía</strong></span><span class="points">${s.m.energy}</span></li>
    <li><span><strong>Salud</strong></span><span class="points">${s.m.health}</span></li><li><span><strong>Antena</strong></span><span class="points">${s.m.ant} %</span></li></ul>`;

  Kit.register({
    id: "expedicion-antartica", title: "Expedición Antártica", category: "Cooperación", color: "#cdeccf", glyph: "🧊",
    min: 4, max: 9, time: "20–25 min", device: "1 celu que se pasa",
    summary: "Seis días de tormenta polar: reparen la antena sin que se agoten el calor, la energía ni la salud del equipo.",
    rules: [
      "El equipo es cooperativo. Hay que dejar la antena al 100 % antes de terminar el día 6 sin que Calor, Energía o Salud lleguen a 0. Cada persona tiene un rol: Meteorólogo (ve el clima del día), Ingeniero (repara el doble), Médico (cura más), Logístico (trae más combustible) y Comandante (elige dos acciones). Si hay más de cinco personas, el resto son técnicos sin habilidad especial.",
      "Cada día se anuncia el consumo, el costo de cada reparación y la reserva para transmitir. El Meteorólogo puede compartir el clima. El equipo debate y cada persona elige su acción en secreto.",
      "Cada noche hay una crisis y hay que sacrificar un recurso para salvar otro. El puntaje es compartido: 200 más el promedio de medidores y 50 por cada día ahorrado. Si pierden, el puntaje es el avance de la antena."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const order = Kit.shuffle(players.map((_, i) => i), r);
      s.roles = players.map(() => 5);
      order.forEach((seat, index) => { s.roles[seat] = index < ROLES.length ? index : 5; });
      s.weather = Array.from({ length: DAYS }, () => Kit.pick([0, 0, 1, 1, 2], r));
      s.emDay = 1 + Kit.int(r, DAYS - 1);
      s.m = { heat: 60, energy: 60, health: 80, ant: 0 };
      s.day = 0;
      startDay(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.day + 1, total: DAYS, label: "Día" };
      const plan = planOf(s);
      const briefing = Kit.helper("Consumo diario · " + plan.drain + " de energía. Reparar · " + plan.repair + " de energía. Reserva para transmitir · " + plan.reserve + ".");
      const roleName = seat => (s.roles[seat] < 5 ? ROLES[s.roles[seat]] : "Técnico");
      if (s.phase === "intro") {
        return {
          title: "Día " + (s.day + 1), tag: "Parte de la base", progress,
          body: `${meters(s)}${Kit.helper("Roles: " + s.players.map((name, i) => name + " — " + roleName(i)).join(" · "))}<div>${Kit.btn("Parte del Meteorólogo", "intro")}</div>`
        };
      }
      if (s.phase === "forecast") {
        const seat = s.roles.indexOf(0);
        const text = seat < 0 ? "" : s.day === s.emDay ? "Una tormenta electromagnética bloquea tu pronóstico de hoy." : "Clima de hoy: " + WEATHER[s.weather[s.day]] + ".";
        if (seat < 0) return { title: "Parte climático", tag: "Sin Meteorólogo", progress, body: `${Kit.helper("Nadie ve el pronóstico.")}<div>${Kit.btn("Entendido", "ack")}</div>` };
        return { title: s.players[seat], tag: "Pronóstico privado del Meteorólogo", progress, private: seat, body: `${Kit.callout("Informe", text)}${Kit.helper("Podés compartirlo con el equipo… o no.")}<div>${Kit.btn("Entendido", "ack")}</div>` };
      }
      if (s.phase === "debate") {
        return { title: "Debate del equipo", tag: "Día " + (s.day + 1), progress, body: `${meters(s)}${briefing}${Kit.timer(90, "Debatir")}<div>${Kit.btn("Asignar tareas", "assign-start")}</div>` };
      }
      if (s.phase === "assign") {
        const seat = s.cursor;
        const cmd = s.roles[seat] === 4;
        return {
          title: s.players[seat], tag: roleName(seat) + " · tu tarea", progress, private: seat,
          body: Kit.form("assign", `${Kit.choices("a", "Tu acción del día", ACTIONS.map(x => ({ value: x.id, label: x.label, hint: x.hint })), undefined, false)}${cmd ? Kit.choices("b", "Acción extra (Comandante)", [{ value: "", label: "Ninguna" }, ...ACTIONS.map(x => ({ value: x.id, label: x.label }))], "", false).replace(" required", "") : ""}`, "Confirmar")
        };
      }
      if (s.phase === "crisis") {
        const c = s.crisis;
        return {
          title: "Crisis nocturna", tag: "Fin del día " + (s.day + 1), progress,
          body: `${Kit.helper(s.dayLog.join(" "))}${meters(s)}${Kit.callout("Esta noche", c.t)}<div class="dialog-actions">${Kit.btn(c.a[0], "crisis", "a", "outline")}${Kit.btn(c.b[0], "crisis", "b", "outline")}</div>`
        };
      }
      return { title: "", tag: "", body: "" };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "intro" && s.phase === "intro") s.phase = "forecast";
      else if (name === "ack" && s.phase === "forecast") s.phase = "debate";
      else if (name === "assign-start" && s.phase === "debate") { s.phase = "assign"; s.cursor = 0; }
      else if (name === "assign" && s.phase === "assign") {
        const ids = ACTIONS.map(a => a.id);
        const a = value.a, b = value.b || "";
        if (!ids.includes(a)) return "Elegí una acción.";
        if (b && (!ids.includes(b) || s.roles[s.cursor] !== 4)) return "Esa acción extra no es válida.";
        s.choices[s.cursor] = b ? [a, b] : [a];
        s.cursor++;
        if (s.cursor >= n) resolveDay(s);
      } else if (name === "crisis" && s.phase === "crisis") {
        const opt = value === "a" ? s.crisis.a : value === "b" ? s.crisis.b : null;
        if (!opt) return "Elegí una opción.";
        const [h, e, hl] = opt[1];
        s.m = { heat: clamp(s.m.heat + h), energy: clamp(s.m.energy + e), health: clamp(s.m.health + hl), ant: s.m.ant };
        if (s.m.heat <= 0 || s.m.energy <= 0 || s.m.health <= 0) { end(s, false); return ""; }
        if (s.day + 1 >= DAYS) { end(s, false); return ""; }
        s.day++;
        startDay(s);
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      const text = s.won ? "¡Rescate logrado! La antena llegó al 100 %." : s.m.ant >= 100 ? "" : "La expedición no resistió: " + (s.m.heat <= 0 ? "se congeló la base." : s.m.energy <= 0 ? "se apagó la energía." : s.m.health <= 0 ? "el equipo no resistió." : "se acabaron los días.");
      return `${Kit.helper(text)}${meters(s)}`;
    },

    auto(s, r) {
      if (s.phase === "intro") return ["intro", ""];
      if (s.phase === "forecast") return ["ack", ""];
      if (s.phase === "debate") return ["assign-start", ""];
      if (s.phase === "assign") {
        const ids = ACTIONS.map(a => a.id);
        const v = { a: Kit.pick(ids, r) };
        if (s.roles[s.cursor] === 4 && r() < 0.5) v.b = Kit.pick(ids, r);
        return ["assign", v];
      }
      return ["crisis", r() < 0.5 ? "a" : "b"];
    }
  });
})();

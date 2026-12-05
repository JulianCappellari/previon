"use strict";

/* El Interruptor: micro-misiones sociales simultáneas y un botón que invierte la tabla. */
(() => {
  const LIGHT = [
    "Lográ que alguien diga la palabra «feriado».",
    "Chocá los cinco con tres personas distintas.",
    "Hacé que alguien mire hacia la ventana.",
    "Conseguí que alguien te pregunte la hora.",
    "Hacé que alguien te cuente qué cenó anoche.",
    "Lográ que dos personas digan «che» en la misma frase.",
    "Conseguí que alguien se levante de su lugar.",
    "Hacé que alguien diga «increíble» sin que sospeche.",
    "Lográ que alguien te recomiende una serie.",
    "Conseguí que alguien se ría con una frase tuya.",
    "Hacé que alguien te pida prestado algo que tengas.",
    "Lográ que alguien nombre un animal sin que se lo pidas.",
    "Conseguí que alguien te muestre el último meme que guardó.",
    "Hacé que alguien diga el nombre de su primera mascota.",
    "Lográ que alguien bostece.",
    "Hacé que alguien diga «mañana» en una frase.",
    "Conseguí que alguien te cuente un plan para el fin de semana.",
    "Lográ que alguien diga el nombre de una ciudad que nunca visitó.",
    "Hacé que alguien hable en voz baja durante una frase.",
    "Conseguí que alguien te diga cuál fue la última canción que escuchó."
  ];
  const HARD = [
    "Lográ que alguien diga tres colores seguidos sin que se lo pidas.",
    "Hacé que alguien te cuente una anécdota de menos de 20 palabras de cuando era chico.",
    "Conseguí que dos personas distintas digan «pasta» en la misma ronda de charla.",
    "Lográ que alguien te enseñe un truco o un gesto que sepa hacer.",
    "Hacé que alguien te nombre tres jugadores de fútbol sin que le pidas una lista.",
    "Conseguí que alguien te pida que repitas algo tres veces.",
    "Lográ que alguien diga el nombre completo de otra persona de la mesa.",
    "Hacé que alguien cuente hasta cinco en voz alta sin que lo note raro.",
    "Conseguí que alguien te haga una pregunta sobre tu infancia.",
    "Lográ que alguien diga una palabra en otro idioma."
  ];
  const pool = [...LIGHT.map(text => ({ text, pts: 20 })), ...HARD.map(text => ({ text, pts: 40 }))];

  const fmtTime = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };

  function draw(s) {
    return Kit.drawIndexes(s, "misiones", pool, 1)[0];
  }

  function lastPlace(s) {
    const low = Math.min(...s.scores);
    return s.scores.map((v, seat) => ({ v, seat })).filter(row => row.v === low).map(row => row.seat);
  }

  function invert(s) {
    const order = s.scores.map((value, seat) => ({ value, seat })).sort((a, b) => b.value - a.value || a.seat - b.seat);
    const values = order.map(row => row.value);
    order.forEach((row, index) => { s.scores[row.seat] = values[values.length - 1 - index]; });
  }

  const board = s => Kit.ranking(s.players, s.scores);

  Kit.register({
    id: "interruptor", title: "El Interruptor", category: "Caos", color: "#ffad97", glyph: "🔴",
    min: 4, max: 12, time: "6–10 min", device: "1 celu en el centro",
    summary: "Micro-misiones sociales a toda velocidad y un botón rojo que invierte la tabla. Ir primero es una trampa.",
    rules: [
      "Al principio cada persona ve dos misiones en privado. Intentá cumplirlas durante la charla sin anunciarlas. Después de repartirlas, dejen el celu en el centro con el reloj.",
      "Cuando cumplas una, tocá «Cumplí una misión» y elegí a la persona que te la puede validar. Si la confirma, sumás según la dificultad y recibís otra misión en privado.",
      "El Interruptor invierte el orden de la tabla. Solo puede activarlo quien va último, dentro de la ventana que anuncia la pantalla.",
      "Elegí el modo corto con un Interruptor o el largo con dos. Cuando termina el reloj gana quien haya quedado arriba."
    ],
    options: [{ name: "mode", legend: "Modo", default: 360, choices: [{ value: 360, label: "6 minutos · 1 interruptor" }, { value: 600, label: "10 minutos · doble interruptor" }] }],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.total = opts.mode === 600 ? 600 : 360;
      s.switches = opts.mode === 600 ? 2 : 1;
      const [start, end] = Kit.scenario(s, "ventanas-del-interruptor", [[135, 150, 165, 180, 195], [20, 30, 40, 50]]);
      s.switchWindow = [start * 1000, end * 1000];
      s.m = players.map(() => [draw(s), draw(s)]);
      s.phase = "read";
      s.cursor = 0;
      s.until = 0;
      s.claims = 0;
      s.log = [];
      return s;
    },

    view(s) {
      const n = s.players.length;
      if (s.phase === "read") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tus misiones secretas", private: seat,
          body: `<ol class="clues">${s.m[seat].map(i => `<li>${Kit.esc(pool[i].text)} <strong>+${pool[i].pts}</strong></li>`).join("")}</ol>
            ${Kit.helper("Cumplilas sin que se note. Cuando cumplas una, avisá en el celu central.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "claim") {
        return {
          title: "¿Quién cumplió?", tag: "Misión cumplida",
          body: Kit.form("claim", `${Kit.choices("who", "Quién cumplió una misión", s.players.map((name, seat) => ({ value: seat, label: name })))}
            ${Kit.choices("slot", "Cuál", [{ value: 0, label: "La primera" }, { value: 1, label: "La segunda" }])}
            ${Kit.choices("validator", "Quién la valida (otra persona)", s.players.map((name, seat) => ({ value: seat, label: name })))}`, "Pedir validación",
            Kit.btn("Cancelar", "cancel", "", "outline"))
        };
      }
      if (s.phase === "validate") {
        const { who, slot, validator } = s.pend;
        const mission = pool[s.m[who][slot]];
        return {
          title: s.players[validator], tag: "Validación", private: validator,
          body: `${Kit.callout("Pregunta", s.players[who] + " dice que cumplió esto:")}<p class="message">${Kit.esc(mission.text)}</p>
            ${Kit.helper("Respondé con sinceridad: ¿lo logró con vos?")}
            <div class="dialog-actions">${Kit.btn("Sí, lo logró", "yes")}${Kit.btn("No", "no", "", "outline")}</div>`
        };
      }
      if (s.phase === "fresh") {
        const seat = s.pend.who;
        const mission = pool[s.m[seat][s.pend.slot]];
        return {
          title: s.players[seat], tag: "Nueva misión", private: seat,
          body: `${Kit.callout("Misión nueva · +" + mission.pts, mission.text)}<div>${Kit.btn("Entendido", "ack2")}</div>`
        };
      }
      // phase "play"
      const left = s.until - Date.now();
      const elapsed = s.total * 1000 - left;
      const losers = lastPlace(s);
      const [start, end] = s.switchWindow || [180000, 20000];
      const canSwitch = s.switches > 0 && elapsed >= start && left > end;
      return {
        title: "La mesa en carrera", tag: "Tiempo restante", wide: true,
        body: `<p class="big-number" aria-live="off"><span data-until="${s.until}" data-expire="time">${fmtTime(left)}</span></p>
          ${board(s)}${s.last ? Kit.callout("Último movimiento", s.last) : ""}
          <div class="dialog-actions">${Kit.btn("Cumplí una misión", "claim-open")}
          ${s.switches > 0 ? `<button class="button button-yellow" type="button" data-g="switch" data-v="" ${canSwitch ? "" : "disabled"}>EL INTERRUPTOR ${Kit.ARROW}</button>` : ""}</div>
          ${s.switches > 0 ? Kit.helper(canSwitch ? "Pueden activarlo " + losers.map(seat => s.players[seat]).join(" o ") + "." : "Ventana de activación · desde " + start / 1000 + " s de juego hasta que queden " + end / 1000 + " s.") : Kit.helper("El Interruptor ya se usó.")}
          <details><summary>Terminar la partida ahora</summary>${Kit.btn("Terminar ya", "time", "", "outline")}</details>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "read") {
        s.cursor++;
        if (s.cursor >= n) {
          s.phase = "play";
          s.until = Date.now() + s.total * 1000;
        }
      } else if (name === "claim-open" && s.phase === "play") s.phase = "claim";
      else if (name === "cancel" && s.phase === "claim") s.phase = "play";
      else if (name === "claim" && s.phase === "claim") {
        const who = Number(value.who), slot = Number(value.slot), validator = Number(value.validator);
        if (![who, validator].every(x => Number.isInteger(x) && x >= 0 && x < n) || ![0, 1].includes(slot)) return "Completá los tres datos.";
        if (who === validator) return "La validación tiene que hacerla otra persona.";
        s.pend = { who, slot, validator };
        s.phase = "validate";
      } else if ((name === "yes" || name === "no") && s.phase === "validate") {
        const { who, slot } = s.pend;
        if (name === "yes") {
          s.scores[who] += pool[s.m[who][slot]].pts;
          s.last = s.players[who] + " cumplió una misión de +" + pool[s.m[who][slot]].pts + ".";
          s.claims++;
          s.m[who][slot] = draw(s);
          s.phase = "fresh";
        } else {
          s.last = s.players[s.pend.validator] + " rechazó la misión de " + s.players[who] + ".";
          s.phase = "play";
        }
      } else if (name === "ack2" && s.phase === "fresh") s.phase = "play";
      else if (name === "switch" && s.phase === "play") {
        const left = s.until - Date.now();
        const [start, end] = s.switchWindow || [180000, 20000];
        if (s.switches < 1 || s.total * 1000 - left < start || left <= end) return "El Interruptor está fuera de su ventana.";
        invert(s);
        s.switches--;
        s.last = "¡EL INTERRUPTOR! La tabla se dio vuelta.";
        s.stay = true;
      } else if (name === "time" && ["play", "claim", "validate", "fresh"].includes(s.phase)) {
        s.done = true;
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() {
      return Kit.helper("Quien lidera cuando termina el reloj gana. Si hubo Interruptor, la tabla cambió de dueño a último momento.");
    },

    auto(s, r) {
      if (s.phase === "read") return ["ack", ""];
      if (s.phase === "claim") return ["claim", { who: "0", slot: String(Kit.int(r, 2)), validator: "1" }];
      if (s.phase === "validate") return [r() < 0.7 ? "yes" : "no", ""];
      if (s.phase === "fresh") return ["ack2", ""];
      if (s.claims >= 6 || r() < 0.05) return ["time", ""];
      return ["claim-open", ""];
    }
  });
})();

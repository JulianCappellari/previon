"use strict";

/* El Polígrafo Social: contá una verdad o una mentira y calibrá para dividir a la mesa por la mitad. */
(() => {
  const TRIGGERS = ["Contá la compra más inútil que hiciste.", "Contá una situación absurda en un transporte público.", "Contá algo ridículo que te pasó en un examen.",
    "Contá la peor excusa que diste para faltar a algo.", "Contá una vez que te perdiste yendo a un lugar conocido.", "Contá el regalo más raro que recibiste.",
    "Contá una vez que confundiste a alguien con otra persona.", "Contá algo que te pasó en una cocina que salió mal.", "Contá la vez que llegaste más tarde de lo que habías planeado.",
    "Contá una coincidencia increíble que te pasó.", "Contá una mascota o animal con el que tuviste una anécdota.", "Contá un papelón en un cumpleaños o una reunión.",
    "Contá una cosa que perdiste y apareció donde menos esperabas.", "Contá una vez que probaste una comida rarísima.", "Contá un viaje en el que salió todo al revés.",
    "Contá una conversación que escuchaste sin querer.", "Contá una vez que te quedaste encerrado o sin llave.", "Contá un malentendido con un mensaje de texto.",
    "Contá una vez que ganaste algo sin esperarlo.", "Contá el trabajo o changa más raro que hiciste."];
  const BACKUP = ["Inventá que una vez le diste las gracias a un cajero automático.", "Inventá que ganaste un concurso por adivinar el peso de una torta.",
    "Inventá que te confundieron con un profesor en una cancha.", "Inventá que un loro te corrigió una palabra.", "Inventá que te quedaste dormido en un colectivo y llegaste a otra ciudad.",
    "Inventá que cocinaste una sola vez y salió tan bien que te pidieron la receta."];

  const score = (believers, total) => {
    if (believers === 0 || believers === total) return 0;
    return Math.abs(believers - (total - believers)) <= 1 ? 150 : 80;
  };

  function startTurn(s) {
    const r = Kit.rng(s);
    s.trigger = Kit.take(s, "detonantes", TRIGGERS);
    s.backup = Kit.take(s, "alternativas", BACKUP);
    s.phase = "pick";
    s.mode = null;
    s.votes = [];
    s.cursor = 0;
    s.result = null;
  }

  Kit.register({
    id: "poligrafo-social", title: "El Polígrafo Social", category: "Psicología", color: "#ffe48a", glyph: "🕵️",
    min: 4, max: 12, time: "12–15 min", device: "1 celu",
    summary: "Contá una anécdota verdadera o inventada. No ganás si todos te creen: ganás si la mesa queda dividida por la mitad.",
    rules: [
      "La persona interrogada ve un tema en privado y elige contar algo verdadero o inventado. Tiene medio minuto para contar y después recibe hasta tres preguntas de la mesa.",
      "El resto vota en secreto Verdad o Mentira. Cada persona decide si arriesga simple o doble antes de conocer la respuesta.",
      "Acertar vale sesenta puntos en simple y ciento veinte en doble. Si elegís doble y errás, perdés cuarenta.",
      "Quien contó la historia saca el mejor premio si divide a la mesa casi por la mitad. Si todos coinciden, no suma. El rol rota hasta que haya contado todo el grupo."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.round = 0;
      startTurn(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const subject = s.round;
      const progress = { cur: s.round + 1, total: n, label: "Sujeto" };
      const analysts = Kit.others(n, subject);
      if (s.phase === "pick") {
        return {
          title: s.players[subject], tag: "Sos el sujeto", progress, private: subject,
          body: `${Kit.callout("Tu tema", s.trigger)}
            <details><summary>Idea de respaldo para una mentira</summary><p class="helper">${Kit.esc(s.backup)}</p></details>
            <div class="dialog-actions">${Kit.btn("Voy a decir la VERDAD", "mode", "1")}${Kit.btn("Voy a decir una MENTIRA", "mode", "0", "outline")}</div>
            ${Kit.helper("Nadie ve tu elección. Lo importante es dividir a la mesa.")}`
        };
      }
      if (s.phase === "story") {
        return {
          title: s.players[subject] + " cuenta su historia", tag: "Relato e interrogatorio", progress,
          body: `${Kit.callout("Tema", s.trigger)}${Kit.timer(30, "Relato")}${Kit.timer(30, "Preguntas")}${Kit.helper("Tres analistas distintos pueden hacer una pregunta cada uno. Después, a votar.")}
            <div>${Kit.btn("A votar", "vote")}</div>`
        };
      }
      if (s.phase === "ballot") {
        const seat = analysts[s.cursor];
        return {
          title: s.players[seat], tag: "Tu voto como analista", progress, private: seat,
          body: Kit.form("ballot", `${Kit.choices("verdict", "¿" + s.players[subject] + " dice la verdad?", [{ value: 1, label: "Verdad" }, { value: 0, label: "Mentira" }])}
            ${Kit.choices("stake", "Apuesta", [{ value: 1, label: "Simple ×1", hint: "+60 si acertás" }, { value: 2, label: "Doble riesgo ×2", hint: "+120 si acertás, −40 si fallás" }])}`, "Confirmar voto")
        };
      }
      const r = s.result;
      return {
        title: s.mode ? "Era VERDAD" : "Era MENTIRA", tag: "Revelación del polígrafo", progress,
        body: `<p class="helper">${r.believers} de ${analysts.length} le creyeron. ${s.players[subject]} suma <strong>${r.subject}</strong>.</p>
          ${Kit.scoreList(s.players, r.deltas, v => (v > 0 ? "+" : "") + v)}<div>${Kit.btn(s.round + 1 === n ? "Ver resultado final" : "Siguiente sujeto", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      const subject = s.round;
      const analysts = Kit.others(n, subject);
      if (name === "mode" && s.phase === "pick") {
        if (value !== "0" && value !== "1") return "Elegí verdad o mentira.";
        s.mode = Number(value);
        s.phase = "story";
      } else if (name === "vote" && s.phase === "story") { s.phase = "ballot"; s.cursor = 0; }
      else if (name === "ballot" && s.phase === "ballot") {
        const verdict = Number(value.verdict), stake = Number(value.stake);
        if (![0, 1].includes(verdict) || ![1, 2].includes(stake)) return "Elegí tu voto y tu apuesta.";
        s.votes[s.cursor] = { seat: analysts[s.cursor], verdict, stake };
        s.cursor++;
        if (s.cursor >= analysts.length) {
          const deltas = s.players.map(() => 0);
          const believers = s.votes.filter(v => v.verdict === 1).length;
          s.votes.forEach(v => {
            const right = v.verdict === s.mode;
            deltas[v.seat] = right ? 60 * v.stake : (v.stake === 2 ? -40 : 0);
          });
          deltas[subject] = score(believers, analysts.length);
          deltas.forEach((d, i) => { s.scores[i] += d; });
          s.result = { deltas, believers, subject: deltas[subject] };
          s.phase = "result";
        }
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === n) s.done = true;
        else { s.round++; startTurn(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien mejor calibró su credibilidad: ni tan obvio ni tan inverosímil."); },

    auto(s, r) {
      if (s.phase === "pick") return ["mode", String(Kit.int(r, 2))];
      if (s.phase === "story") return ["vote", ""];
      if (s.phase === "ballot") return ["ballot", { verdict: String(Kit.int(r, 2)), stake: String(1 + Kit.int(r, 2)) }];
      return ["next", ""];
    }
  });
})();

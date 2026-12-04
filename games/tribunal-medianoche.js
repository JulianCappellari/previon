"use strict";

/* Tribunal de Medianoche: un juicio con pruebas que los implicados pueden tachar o adulterar antes de que se muestren. */
(() => {
  const CASES = [
    { title: "El robo del trofeo de oro durante el casamiento del embajador", place: "el salón principal", item: "la vitrina del trofeo" },
    { title: "El envenenamiento de la salsa picante del chef antes de la final gastronómica", place: "la cocina", item: "el frasco de especias" },
    { title: "La desaparición de la caja fuerte del club de barrio", place: "la secretaría del club", item: "la caja fuerte" },
    { title: "El robo de la cámara de un fotógrafo famoso durante la inauguración de una muestra", place: "la sala de exposiciones", item: "la vitrina de la cámara" },
    { title: "El sabotaje a la torta de la boda del intendente", place: "la cocina del salón", item: "la heladera de la torta" },
    { title: "La desaparición de la bandera ganada en el torneo escolar", place: "la sala de profesores", item: "el armario de trofeos" },
    { title: "El apagón provocado en el estadio durante el clásico", place: "la sala de máquinas", item: "el tablero eléctrico" },
    { title: "La pérdida del manuscrito de un escritor antes de la feria del libro", place: "la oficina de la editorial", item: "el cajón del escritorio" },
    { title: "El cambio de etiquetas en las botellas de vino de la cena de gala", place: "la bodega", item: "el estante de las botellas" },
    { title: "El robo de la recaudación de la kermés del colegio", place: "la tesorería", item: "la caja de metal" },
    { title: "La rotura del reloj histórico de la plaza el día del aniversario", place: "la torre del reloj", item: "el mecanismo del reloj" },
    { title: "La desaparición del disco de oro de una banda local", place: "el estudio de grabación", item: "la pared de los premios" },
    { title: "El corte de la cinta de la carrera solidaria antes de la largada", place: "la línea de partida", item: "el rollo de cinta" },
    { title: "El robo de la receta secreta del dulce de leche de la fábrica", place: "el laboratorio de la fábrica", item: "la caja de las recetas" },
    { title: "La desaparición de las llaves del museo la noche antes de abrirlo", place: "la conserjería", item: "el tablero de llaves" }
  ];
  const TRUE_EV = ["Un registro de acceso muestra que {P} estuvo en {L} a la hora del hecho.", "Una prenda de {P} apareció cerca de {X}.", "Un mensaje de {P} dice: «Después hablamos de lo que pasó en {L}»."];
  const DECOY_EV = ["Un testigo vio a {P} discutiendo cerca de {L} horas antes.", "Un comprobante a nombre de {P} aparece en el expediente, con la fecha borrosa.", "{P} dijo no recordar dónde estaba esa noche."];
  const PLANT = "Una cámara de la zona registra a {P} cerca de {X} a esa hora.";
  const SECRETS = ["Estabas en {L} una hora antes y no querés que se sepa.", "Le debés plata a la víctima.", "Mentiste sobre dónde estabas esa noche.", "Te llevaste algo de {L} sin permiso.", "Tenés una relación secreta con el acusado."];
  const GOALS = [
    { id: 0, text: "Lograr un veredicto de Inocente." }, { id: 1, text: "Lograr un veredicto de Culpable." },
    { id: 2, text: "Que menos de la mitad del Jurado te señale como autor." }, { id: 3, text: "Que ninguna manipulación tuya sea descubierta." }
  ];
  const fill = (text, s, seat) => text.replace("{P}", s.players[seat]).replace("{L}", CASES[s.caseIdx].place).replace("{X}", CASES[s.caseIdx].item);

  function persons(s) { return [s.accused, ...s.witnesses]; }

  function startEvidence(s) {
    s.phase = "ev-priv";
    s.shown = null;
  }

  function finish(s) {
    const n = s.players.length;
    const juryN = s.jury.length;
    const guiltyVotes = s.votes.filter(v => v.v === "g").length;
    s.verdictGuilty = guiltyVotes * 2 > juryN;
    const namedBy = seat => s.votes.filter(v => v.named === seat).length;
    const deltas = s.pen.slice();
    if (s.verdictGuilty) deltas[s.fiscal] += 200; else { deltas[s.defensor] += 200; deltas[s.accused] += 200; }
    s.jury.forEach(seat => { const v = s.votes.find(x => x.seat === seat); if (v && (v.v === "g") === s.guilty) deltas[seat] += 220; });
    s.goalOk = {};
    s.witnesses.forEach(seat => {
      const g = s.goal[seat];
      const named = namedBy(seat) * 2 >= juryN;
      const ok = g === 0 ? !s.verdictGuilty : g === 1 ? s.verdictGuilty : g === 2 ? !named : s.pen[seat] === 0;
      s.goalOk[seat] = ok;
      if (ok) deltas[seat] += 180;
      if (seat === s.culprit && !named) deltas[seat] += 100;
    });
    s.scores = deltas;
    s.phase = "reveal";
  }

  Kit.register({
    id: "tribunal-medianoche", title: "Tribunal de Medianoche", category: "Historias", color: "#e7c7ff", glyph: "⚖️",
    min: 5, max: 12, time: "30–40 min", device: "1 celu que se pasa",
    summary: "Un juicio donde las pruebas cambian en vivo: tachá, plantá pistas falsas y descubrí quién manipuló qué.",
    rules: [
      "Roles: Acusado, Fiscal, Defensor, Testigos con secretos y Jurado. En la mitad de los casos el acusado es culpable; si no, el culpable es un Testigo. Quien sabe la verdad (el Acusado y los Testigos) la ve en privado.",
      "Hay 3 actos con 2 pruebas cada uno. Antes de mostrarse, la persona a la que apunta la prueba la ve en privado y puede dejarla intacta, tacharla (genera sospecha) o plantar una pista falsa contra otra persona. Cada persona implicada tiene un solo token. Fiscal y Defensor tienen un Allanamiento: si la prueba estaba adulterada, el manipulador pierde 60. Después hay un interrogatorio de 60 segundos.",
      "El Jurado vota Culpable o Inocente y señala al autor. Fiscal gana +200 con Culpable; Defensor y Acusado +200 con Inocente. Jurado que acierta la verdad +220. Testigos con objetivo cumplido +180 (+100 si eran el culpable y salieron impunes)."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      const order = Kit.shuffle(players.map((_, i) => i), r);
      const wc = n >= 8 ? 3 : n >= 6 ? 2 : 1;
      s.accused = order[0];
      s.fiscal = order[1];
      s.defensor = order[2];
      s.witnesses = order.slice(3, 3 + wc);
      s.jury = order.slice(3 + wc);
      s.caseIdx = Kit.drawIndexes(s, "casos", CASES, 1)[0];
      s.culprit = r() < 0.5 ? s.accused : Kit.pick(s.witnesses, r);
      s.guilty = s.culprit === s.accused;
      s.tok = players.map(() => 0);
      persons(s).forEach(seat => { s.tok[seat] = 1; });
      s.ord = { f: 1, d: 1 };
      s.secret = players.map(() => "");
      s.goal = players.map(() => -1);
      const secrets = Kit.shuffle(SECRETS, r);
      const goals = Kit.shuffle(GOALS.map(g => g.id), r);
      s.witnesses.forEach((seat, k) => { s.secret[seat] = fill(secrets[k], s, seat); s.goal[seat] = goals[k % goals.length]; });
      const evs = [];
      for (let a = 0; a < 3; a++) {
        const others = persons(s).filter(x => x !== s.culprit);
        const pair = [
          { kind: "true", about: s.culprit, text: fill(TRUE_EV[a], s, s.culprit) },
          { kind: "decoy", about: Kit.pick(others, r), text: "" }
        ];
        pair[1].text = fill(DECOY_EV[a], s, pair[1].about);
        evs.push(...Kit.shuffle(pair, r));
      }
      s.evs = evs;
      s.pen = players.map(() => 0);
      s.e = 0;
      s.phase = "roles";
      s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const c = CASES[s.caseIdx];
      const act = Math.floor(s.e / 2);
      const progress = { cur: Math.min(act + 1, 3), total: 3, label: "Acto" };
      const roleName = seat => (seat === s.accused ? "Acusado" : seat === s.fiscal ? "Fiscal" : seat === s.defensor ? "Defensor" : s.witnesses.includes(seat) ? "Testigo" : "Jurado");
      if (s.phase === "roles") {
        const seat = s.cursor;
        const lines = [];
        if (seat === s.accused) lines.push(s.guilty ? "Sos CULPABLE en la historia real." : "Sos INOCENTE: el verdadero culpable es " + s.players[s.culprit] + ".");
        if (s.witnesses.includes(seat)) {
          lines.push("Tu secreto: " + s.secret[seat]);
          lines.push("Tu objetivo: " + GOALS.find(g => g.id === s.goal[seat]).text);
          if (seat === s.culprit) lines.push("Sos el VERDADERO CULPABLE.");
        }
        if (seat === s.fiscal) lines.push("Querés un veredicto de Culpable. Tenés 1 Allanamiento.");
        if (seat === s.defensor) lines.push("Querés un veredicto de Inocente. Tenés 1 Allanamiento.");
        if (s.jury.includes(seat)) lines.push("Escuchá con atención: tu meta es acertar la verdad real, no votar por simpatía.");
        return {
          title: s.players[seat], tag: "Tu rol: " + roleName(seat), private: seat,
          body: `<ul class="panel-lines">${lines.map(t => `<li>${Kit.esc(t)}</li>`).join("")}</ul>${persons(s).includes(seat) ? Kit.helper("Tenés 1 token para tachar o plantar una prueba.") : ""}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "open") {
        return {
          title: c.title, tag: "Expediente del caso",
          body: `${Kit.callout("Roles", "Acusado: " + s.players[s.accused] + " · Fiscal: " + s.players[s.fiscal] + " · Defensor: " + s.players[s.defensor] + " · Testigos: " + s.witnesses.map(i => s.players[i]).join(", "))}${Kit.timer(45, "Alegato del Fiscal")}${Kit.timer(45, "Alegato del Defensor")}<div>${Kit.btn("Comenzar el Acto I", "start")}</div>`
        };
      }
      if (s.phase === "ev-priv") {
        const ev = s.evs[s.e];
        const seat = ev.about;
        const can = s.tok[seat] > 0;
        const targets = persons(s).filter(x => x !== seat);
        return {
          title: s.players[seat], tag: "Una prueba te involucra", progress, private: seat,
          body: `${Kit.callout("Prueba " + (s.e + 1), ev.text)}${can ? Kit.form("ev", `${Kit.choices("a", "¿Qué hacés?", [{ value: "pass", label: "Dejarla pasar" }, { value: "censor", label: "Tachar datos clave" }, { value: "plant", label: "Plantar una pista falsa" }])}
            <label class="field" for="ev-target">Si plantás, contra quién<select id="ev-target" name="target"><option value="">—</option>${targets.map(x => `<option value="${x}">${Kit.esc(s.players[x])}</option>`).join("")}</select></label>`, "Confirmar") : `${Kit.helper("Ya no tenés token: la prueba pasa intacta.")}<div>${Kit.btn("Entendido", "ev-auto")}</div>`}`
        };
      }
      if (s.phase === "ev-show") {
        const sh = s.shown;
        const text = sh.mode === "censor" ? "█████ DATO CENSURADO POR UN IMPLICADO █████" : sh.text;
        return {
          title: "Prueba " + (s.e + 1), tag: "Acto " + (act + 1), progress,
          body: `${Kit.callout("Se exhibe", text)}${sh.note ? Kit.helper(sh.note) : ""}
            <div class="dialog-actions">${s.ord.f && !sh.searched ? Kit.btn("Allanamiento del Fiscal", "search", "f", "outline") : ""}${s.ord.d && !sh.searched ? Kit.btn("Allanamiento del Defensor", "search", "d", "outline") : ""}${Kit.btn("Seguir", "show-next")}</div>`
        };
      }
      if (s.phase === "interrog") {
        const done = Math.floor((s.e - 1) / 2);
        return {
          title: "Interrogatorio cruzado", tag: "Acto " + (done + 1), progress: { cur: done + 1, total: 3, label: "Acto" },
          body: `${Kit.helper("Fiscal y Defensor eligen a quién interrogar. Quien responde improvisa coherencia con sus datos.")}${Kit.timer(60, "Interrogar")}<div>${Kit.btn(s.e >= 6 ? "A deliberar" : "Siguiente acto", "interrog-next")}</div>`
        };
      }
      if (s.phase === "verdict") {
        const seat = s.jury[s.cursor];
        return {
          title: s.players[seat], tag: "Voto del Jurado", private: seat,
          body: Kit.form("vote", `${Kit.choices("v", "Veredicto sobre " + s.players[s.accused], [{ value: "g", label: "Culpable" }, { value: "i", label: "Inocente" }])}
            <label class="field" for="v-named">Quién creés que es el autor<select id="v-named" name="named"><option value="">Nadie en particular</option>${persons(s).map(x => `<option value="${x}">${Kit.esc(s.players[x])}</option>`).join("")}</select></label>`, "Votar")
        };
      }
      return {
        title: s.verdictGuilty ? "Veredicto: Culpable" : "Veredicto: Inocente", tag: "La verdad real",
        body: `${Kit.callout("Verdad real", "El autor era " + s.players[s.culprit] + (s.guilty ? " (el propio acusado)." : "."))}
          <ul class="panel-lines">${s.evs.map(ev => `<li>${Kit.esc(ev.kind === "true" ? "Auténtica: " : "Pista menor: ")}${Kit.esc(ev.text)}</li>`).join("")}</ul>${Kit.helper("Manipulaciones descubiertas: " + (s.pen.some(v => v < 0) ? s.players.filter((_, i) => s.pen[i] < 0).join(", ") : "ninguna") + ".")}
          <div>${Kit.btn("Ver resultado final", "finish")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "roles") {
        s.cursor++;
        if (s.cursor >= n) s.phase = "open";
      } else if (name === "start" && s.phase === "open") startEvidence(s);
      else if ((name === "ev" || name === "ev-auto") && s.phase === "ev-priv") {
        const ev = s.evs[s.e];
        let mode = "ok", text = ev.text, target = -1;
        if (name === "ev") {
          const a = value.a;
          if (!["pass", "censor", "plant"].includes(a)) return "Elegí una opción.";
          if (a === "censor") { s.tok[ev.about]--; mode = "censor"; }
          if (a === "plant") {
            target = Number(value.target);
            if (!persons(s).includes(target) || target === ev.about) return "Elegí contra quién plantar la pista.";
            s.tok[ev.about]--;
            mode = "plant";
            text = fill(PLANT, s, target);
          }
        }
        s.shown = { mode, text, by: ev.about, note: "", searched: false };
        s.phase = "ev-show";
      } else if (name === "search" && s.phase === "ev-show") {
        const who = value;
        if (!["f", "d"].includes(who) || !s.ord[who]) return "Ese allanamiento ya se usó.";
        s.ord[who] = 0;
        const sh = s.shown;
        sh.searched = true;
        if (sh.mode !== "ok") {
          s.pen[sh.by] -= 60;
          sh.note = "ALLANAMIENTO: la prueba había sido adulterada por " + s.players[sh.by] + " (−60). Prueba original: " + s.evs[s.e].text;
          sh.mode = "ok";
          sh.text = s.evs[s.e].text;
        } else sh.note = "ALLANAMIENTO: no había nada que ocultar.";
      } else if (name === "show-next" && s.phase === "ev-show") {
        s.e++;
        if (s.e % 2 === 0) s.phase = "interrog"; else startEvidence(s);
      } else if (name === "interrog-next" && s.phase === "interrog") {
        if (s.e >= s.evs.length) { s.phase = "verdict"; s.cursor = 0; s.votes = []; }
        else startEvidence(s);
      } else if (name === "vote" && s.phase === "verdict") {
        if (!["g", "i"].includes(value.v)) return "Elegí un veredicto.";
        const named = value.named === "" || value.named == null ? -1 : Number(value.named);
        if (named !== -1 && !persons(s).includes(named)) return "Elegí un autor válido.";
        s.votes.push({ seat: s.jury[s.cursor], v: value.v, named });
        s.cursor++;
        if (s.cursor >= s.jury.length) finish(s);
      } else if (name === "finish" && s.phase === "reveal") s.done = true;
      else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return `${Kit.helper("El Jurado dictó " + (s.verdictGuilty ? "Culpable" : "Inocente") + ". La verdad real: " + (s.guilty ? "el acusado era culpable." : "el acusado era inocente y el autor era " + s.players[s.culprit] + "."))}
        ${Kit.helper("Objetivos de testigos: " + (s.witnesses.map(i => s.players[i] + (s.goalOk[i] ? " ✔" : " ✘")).join(" · ")))}`;
    },

    auto(s, r) {
      if (s.phase === "roles") return ["ack", ""];
      if (s.phase === "open") return ["start", ""];
      if (s.phase === "ev-priv") {
        const ev = s.evs[s.e];
        if (s.tok[ev.about] <= 0) return ["ev-auto", ""];
        const x = r();
        if (x < 0.5) return ["ev", { a: "pass" }];
        if (x < 0.75) return ["ev", { a: "censor" }];
        return ["ev", { a: "plant", target: String(Kit.pick(persons(s).filter(p => p !== ev.about), r)) }];
      }
      if (s.phase === "ev-show") {
        if (r() < 0.3 && s.ord.f && !s.shown.searched) return ["search", "f"];
        return ["show-next", ""];
      }
      if (s.phase === "interrog") return ["interrog-next", ""];
      if (s.phase === "verdict") return ["vote", { v: r() < 0.5 ? "g" : "i", named: r() < 0.5 ? "" : String(Kit.pick(persons(s), r)) }];
      return ["finish", ""];
    }
  });
})();

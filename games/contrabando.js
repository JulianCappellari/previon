"use strict";

/* Contrabando: historia colectiva con palabras secretas. Acusás por «¡Contrabando!» o votás «¡Eso no va!». */
(() => {
  const PREMISES = ["Un asado familiar donde aparece el ex de la tía", "La primera cita más rara del mundo", "Un viaje en colectivo que nunca termina", "El casamiento donde se corta la luz", "Una mudanza que sale mal", "Una entrevista de trabajo en la que el jefe es el ex", "Un viaje de egresados que sale al revés", "Una fiesta sorpresa que alguien arruina sin querer", "Una cena en lo de los suegros con una heladera vacía", "Un trámite que requiere un sello que no existe", "Un cumpleaños donde nadie trajo la torta", "Una final del barrio con árbitro invitado", "Una mudanza donde aparece un objeto del pasado", "Un casamiento con dos novias llamadas igual", "Un consorcio que vota pintar el edificio de violeta", "Una excursión escolar con el micro equivocado", "Un vecino que cree que vive en otro departamento", "Una tarde de lluvia en un shopping cerrado", "Un cajero que solo entrega monedas", "Un aeropuerto donde se perdieron todas las valijas"];
  const WORDS = [
    ["hipoteca", 1], ["submarino", 1], ["paraguas", 1], ["ascensor", 1], ["fernet", 1], ["metegol", 1],
    ["ornitorrinco", 2], ["Bielsa", 2], ["criptomoneda", 2], ["telegrama", 2], ["paleontólogo", 2], ["hipopótamo", 2],
    ["escalera", 1], ["valija", 1], ["colectivo", 1], ["heladera", 1], ["tostadora", 1], ["almohada", 1], ["ventilador", 1], ["bufanda", 1], ["picaporte", 1], ["calefón", 1], ["farol", 1], ["destornillador", 1], ["armadillo", 2], ["Riquelme", 2], ["blockchain", 2], ["telescopio", 2], ["arqueólogo", 2], ["paracaidista", 2], ["Messi", 2], ["saxofón", 2], ["pingüino", 2], ["hipocondríaco", 2], ["Mundial 86", 2], ["cartógrafo", 2]
  ];
  const LAPS = 3;

  function startTurn(s) { s.phase = "tell"; s.blockedNow = s.blockNext.slice(); s.blockNext = s.players.map(() => false); }

  Kit.register({
    id: "contrabando", title: "Contrabando", category: "Creatividad", color: "#f8e0ff", glyph: "🕶️",
    min: 4, max: 10, time: "15 min", device: "1 celu que se pasa",
    summary: "Entre todos arman una historia, pero cada persona tiene dos palabras secretas para meter de contrabando sin que la descubran.",
    rules: [
      "Lean la premisa y miren sus dos palabras en privado. En tu turno agregá una o dos frases a la historia. Tenés 30 segundos para hacer avanzar el relato e intentar meter tus palabras de forma natural.",
      "Después de cada intervención, alguien puede acusarte y decir qué palabra cree que filtraste. Si acierta, se decomisa y perdés dos puntos. Esa persona suma uno.",
      "Si la acusación falla, pierde un punto quien acusó y se queda sin acusar en el turno siguiente. La mesa también puede rechazar una frase que rompe la historia y pedir que la rehagas.",
      "Al terminar tu frase, declarás en secreto cuáles de tus palabras metiste. Solo se puede decomisar una palabra que declaraste en ese turno.",
      "Después de tres vueltas se revelan las palabras. La mesa puede objetar las que no escuchó. Cada palabra que usaste, nadie decomisó y la mesa no objetó suma tres puntos, o cinco si era difícil. Una palabra sin usar no suma."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.premise = Kit.take(s, "premisas", PREMISES);
      const deck = Kit.drawIndexes(s, "palabras", WORDS, players.length * 2);
      s.words = players.map((_, i) => [deck[i * 2 % deck.length], deck[(i * 2 + 1) % deck.length]].map((w, k) => (i * 2 + k >= deck.length ? deck[(i * 2 + k) % deck.length] : w)));
      s.seized = players.map(() => [false, false]); s.used = players.map(() => [false, false]); s.usedNow = [];
      s.turn = 0; s.total = players.length * LAPS; s.blockNext = players.map(() => false);
      s.phase = "deal"; s.cursor = 0; s.blockedNow = players.map(() => false);
      return s;
    },

    view(s) {
      const n = s.players.length, seat = s.turn % n;
      const progress = { cur: Math.min(s.turn + 1, s.total), total: s.total, label: "Turno" };
      if (s.phase === "deal") {
        const c = s.cursor;
        return {
          title: s.players[c], tag: "Tus palabras secretas", private: c,
          body: `${Kit.callout("Premisa", s.premise)}${Kit.callout("Tus palabras", s.words[c].map(w => WORDS[w][0] + (WORDS[w][1] === 2 ? " ★" : "")).join(" · "))}${Kit.helper("Metelas en la historia sin que te cacen.")}<div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "tell") {
        return {
          title: s.players[seat], tag: "Tu frase", progress,
          body: `${Kit.callout("Premisa", s.premise)}${Kit.helper("Agregá una o dos frases a la historia. Tenés 30 segundos.")}${Kit.timer(30, "Contar")}<div>${Kit.btn("Terminé mi frase", "told")}</div>`
        };
      }
      if (s.phase === "declare") {
        return {
          title: s.players[seat], tag: "Declaración secreta", progress, private: seat,
          body: Kit.form("declare", Kit.checks("w", "¿Cuáles de tus palabras metiste en esta frase? (solo vos ves esto)", s.words[seat].map((id, k) => ({ value: k, label: WORDS[id][0] + (s.seized[seat][k] ? " (ya decomisada)" : "") }))), "Confirmar")
        };
      }
      if (s.phase === "audit") {
        const rows = [];
        s.players.forEach((p, i) => s.words[i].forEach((id, k) => { if (s.used[i][k] && !s.seized[i][k]) rows.push({ value: i * 2 + k, label: p + ": " + WORDS[id][0] }); }));
        return {
          title: "Auditoría de la mesa", tag: "Palabras declaradas que escaparon", progress: { cur: s.total, total: s.total, label: "Turno" },
          body: Kit.form("audit", (rows.length ? Kit.checks("o", "Marquen las que NO escucharon en la historia (no cobran)", rows) : Kit.helper("Ninguna palabra escapó.")), "Cerrar la partida")
        };
      }
      return {
        title: "¿Contrabando?", tag: "Después de la frase de " + s.players[seat], progress,
        body: Kit.form("check",
          Kit.choices("kind", "¿Qué pasa?", [{ value: "none", label: "Nada, sigue la historia" }, { value: "smug", label: "¡Contrabando!" }, { value: "nova", label: "¡Eso no va! (la mayoría votó que no tiene sentido)" }], "none", false) +
          `<label class="field">Quién acusa<select name="who">${s.players.map((p, i) => `<option value="${i}">${Kit.esc(p)}${s.blockedNow[i] ? " (no puede acusar)" : ""}</option>`).join("")}</select></label>` + Kit.field("word", "Palabra que cree que se metió"), "Confirmar")
      };
    },

    act(s, name, v) {
      const n = s.players.length, seat = s.turn % n;
      if (s.phase === "deal" && name === "ack") { s.cursor++; if (s.cursor >= n) startTurn(s); return ""; }
      if (s.phase === "tell" && name === "told") { s.phase = "declare"; return ""; }
      if (s.phase === "declare" && name === "declare") {
        const picked = (Array.isArray(v.w) ? v.w : v.w === undefined || v.w === "" ? [] : [v.w]).map(Number);
        if (picked.some(k => !(k === 0 || k === 1))) return "Marcá solo tus palabras.";
        s.usedNow = [...new Set(picked)];
        s.phase = "check";
        return "";
      }
      if (s.phase === "audit" && name === "audit") {
        const off = new Set((Array.isArray(v.o) ? v.o : v.o === undefined || v.o === "" ? [] : [v.o]).map(Number));
        s.players.forEach((_, i) => s.words[i].forEach((id, k) => { if (s.used[i][k] && !s.seized[i][k] && !off.has(i * 2 + k)) s.scores[i] += WORDS[id][1] === 2 ? 5 : 3; else if (off.has(i * 2 + k)) s.used[i][k] = false; }));
        s.done = true;
        return "";
      }
      if (s.phase === "check" && name === "check") {
        const kind = v.kind;
        if (kind === "nova") { s.scores[seat] -= 1; s.phase = "tell"; s.usedNow = []; return ""; }
        if (kind === "smug") {
          const who = Number(v.who);
          if (!(who >= 0 && who < n) || who === seat) return "Elegí quién acusa (no puede ser el narrador).";
          if (s.blockedNow[who]) return "Esa persona no puede acusar en este turno.";
          const w = Kit.norm(v.word || "");
          if (!w) return "Escribí la palabra.";
          const k = s.words[seat].findIndex((id, idx) => s.usedNow.includes(idx) && !s.seized[seat][idx] && Kit.norm(WORDS[id][0]) === w);
          if (k >= 0) { s.seized[seat][k] = true; s.scores[seat] -= 2; s.scores[who] += 1; }
          else { s.scores[who] -= 1; s.blockNext[who] = true; }
        }
        s.usedNow.forEach(k => { s.used[seat][k] = true; });
        s.usedNow = [];
        s.turn++;
        if (s.turn >= s.total) { s.phase = "audit"; return ""; }
        startTurn(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) {
      return `<ul class="result-list">${s.players.map((p, i) => `<li><span><strong>${Kit.esc(p)}</strong><small>${s.words[i].map((id, k) => WORDS[id][0] + (s.seized[i][k] ? " (decomisada)" : s.used[i][k] ? " (pasó)" : " (sin usar)")).join(" · ")}</small></span></li>`).join("")}</ul>`;
    },

    auto(s, r) {
      if (s.phase === "deal") return ["ack", ""];
      if (s.phase === "tell") return ["told", ""];
      if (s.phase === "audit") return ["audit", r() < 0.3 ? { o: [String(Kit.int(r, 2 * s.players.length))] } : {}];
      if (s.phase === "declare") return ["declare", r() < 0.2 ? {} : { w: [String(Kit.int(r, 2))] }];
      const seat = s.turn % s.players.length;
      const roll = r();
      if (roll < 0.5) return ["check", { kind: "none" }];
      if (roll < 0.6) return ["check", { kind: "nova" }];
      const free = s.players.map((_, i) => i).filter(i => i !== seat && !s.blockedNow[i]);
      if (!free.length) return ["check", { kind: "none" }];
      return ["check", { kind: "smug", who: String(Kit.pick(free, r)), word: WORDS[Kit.int(r, WORDS.length)][0] }];
    }
  });
})();

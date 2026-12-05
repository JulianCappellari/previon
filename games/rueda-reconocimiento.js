"use strict";

/* Rueda de Reconocimiento: un testigo ve un sospechoso, un abogado le contamina la memoria y el jurado elige entre 6 candidatos casi idénticos. */
(() => {
  const ATTR = [
    ["Gorro", ["gorra azul", "gorra roja", "gorro de lana", "sin gorro"]],
    ["Anteojos", ["anteojos redondos", "anteojos cuadrados", "sin anteojos"]],
    ["Pelo", ["pelo corto", "pelo largo", "rulos", "pelado"]],
    ["Color de pelo", ["negro", "castaño", "rubio", "colorado"]],
    ["Vello", ["barba", "bigote", "sin vello"]],
    ["Remera", ["verde", "roja", "celeste", "amarilla"]],
    ["Estampado", ["lisa", "a rayas", "con lunares"]],
    ["Accesorio", ["riñonera", "mochila", "bufanda", "ninguno"]],
    ["Marca", ["tatuaje en el brazo izquierdo", "cicatriz en la mejilla derecha", "lunar en la frente", "ninguna"]],
    ["Calzado", ["zapatillas blancas", "botines", "ojotas", "mocasines"]]
  ];
  const NA = ATTR.length;
  const same = (a, b) => a.every((v, i) => v === b[i]);
  const diffs = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);
  const desc = c => c.map((v, i) => ATTR[i][0] + ": " + ATTR[i][1][v]);

  function buildRound(s, r) {
    const real = Kit.scenario(s, "sospechosos", ATTR.map(([, vals]) => vals.map((_, i) => i)));
    const bump = (c, i) => { const n = ATTR[i][1].length; return (c + 1 + Kit.int(r, n - 1)) % n; };
    const decoy = real.slice();
    const difference = Kit.take(s, "rasgo-clave", [...Array(NA).keys()]);
    decoy[difference] = bump(decoy[difference], difference);
    const ring = [real, decoy];
    const [amount, limit] = Kit.scenario(s, "ruedas-de-parecidos", [[8, 9, 10], [1, 2]]);
    let guard = 0;
    while (ring.length < amount && guard++ < 500) {
      const f = real.slice();
      const k = 1 + Kit.int(r, limit);
      Kit.sample([...Array(NA).keys()], k, r).forEach(i => {
        f[i] = decoy[i] !== real[i] && r() < 0.5 ? decoy[i] : bump(real[i], i);
      });
      if (!ring.some(c => same(c, f))) ring.push(f);
    }
    const order = Kit.shuffle([...Array(ring.length).keys()], r);
    return { ring: order.map(i => ring[i]), real: order.indexOf(0), decoy: order.indexOf(1) };
  }

  function startRound(s) {
    const r = Kit.rng(s);
    s.cur = buildRound(s, r);
    s.wit = s.round % s.players.length;
    s.law = (s.wit + 1) % s.players.length;
    s.jury = s.players.map((_, i) => i).filter(i => i !== s.wit && i !== s.law);
    s.voters = [s.wit, ...s.jury];
    s.votes = {};
    s.phase = "expo";
    s.cursor = 0;
  }

  function resolve(s) {
    const c = s.cur;
    const jurorReal = s.jury.filter(i => s.votes[i] === c.real).length;
    const jurorDecoy = s.jury.filter(i => s.votes[i] === c.decoy).length;
    s.jury.forEach(i => { if (s.votes[i] === c.real) s.scores[i] += 2; });
    const wReal = s.votes[s.wit] === c.real;
    s.scores[s.wit] += jurorReal + (wReal ? 2 : 0);
    s.scores[s.law] += jurorDecoy + (s.votes[s.wit] === c.decoy ? 3 : 0);
    s.phase = "reveal";
  }

  const ringHtml = (ring, mark) => `<ol>${ring.map((c, i) => `<li><strong>#${i + 1}</strong> ${Kit.esc(desc(c).join(" · "))}${mark && mark.includes(i) ? " ⚠️" : ""}</li>`).join("")}</ol>`;

  Kit.register({
    id: "rueda-reconocimiento", title: "Rueda de Reconocimiento", category: "Lógica", color: "#ffe9b0", glyph: "🕵️‍♂️",
    min: 4, max: 10, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Un testigo mira a un sospechoso y un abogado intenta confundir su recuerdo con preguntas capciosas.",
    rules: [
      "En cada ronda hay una persona Testigo, una Abogada y un Jurado. El Testigo ve durante unos segundos un perfil con diez rasgos y después lo describe de memoria.",
      "La Abogada mira los candidatos con un señuelo marcado. Hace tres preguntas cerradas para poner a prueba el recuerdo. El Jurado puede hacer dos preguntas abiertas.",
      "El Testigo y el Jurado eligen en privado entre perfiles que se parecen. Fijate en el conjunto de rasgos, porque unas pocas diferencias pueden cambiar la identificación.",
      "El Jurado suma por acertar. Al Testigo le sirve reconocer al original y ayudar al Jurado. A la Abogada le sirve que la mesa elija el señuelo. Al cierre de cada ronda se revela el perfil que vio el Testigo. La rueda final usa un sospechoso nuevo que nadie vio antes."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: Math.min(s.round + 1, n), total: n, label: "Ronda" };
      const W = s.players[s.wit], L = s.players[s.law];
      if (s.phase === "expo") {
        return {
          title: W, tag: "Testigo · mirá bien", progress, private: s.wit,
          body: `${Kit.callout("Escena: el kiosco", "Viste a la persona que se llevó el alfajor. Memorizala durante unos 8 segundos.")}${Kit.timer(8, "Mirar")}<ul>${desc(s.cur.ring[s.cur.real]).map(d => `<li>${Kit.esc(d)}</li>`).join("")}</ul><div>${Kit.btn("Ya la memoricé", "next")}</div>`
        };
      }
      if (s.phase === "lawyer") {
        return {
          title: L, tag: "Abogada · la rueda", progress, private: s.law,
          body: `${Kit.helper("El señuelo está marcado con ⚠️. No sabés cuál es el real: deducilo de lo que omita el Testigo.")}${ringHtml(s.cur.ring, [s.cur.decoy])}<div>${Kit.btn("Listo", "next")}</div>`
        };
      }
      if (s.phase === "talk") {
        return {
          title: "Declaración e interrogatorio", tag: W + " declara · " + L + " repregunta", progress,
          body: `${Kit.callout("Pasos", "1) " + W + " describe lo que vio (30 s). 2) " + L + " hace 3 preguntas capciosas de sí/no/no recuerdo. 3) El jurado hace 2 preguntas abiertas.")}${Kit.timer(30, "Declaración")}<div>${Kit.btn("Pasar a votar", "next")}</div>`
        };
      }
      if (s.phase === "vote") {
        const seat = s.voters[s.cursor];
        return {
          title: s.players[seat], tag: seat === s.wit ? "Testigo: elegí" : "Jurado: elegí", progress, private: seat,
          body: `${ringHtml(s.cur.ring)}${Kit.form("vote", Kit.choices("c", "Candidato", s.cur.ring.map((_, i) => ({ value: i, label: "#" + (i + 1) })), undefined, true), "Votar")}`
        };
      }
      if (s.phase === "reveal") {
        const diff = desc(s.cur.ring[s.cur.real]).map((d, i) => s.cur.ring[s.cur.real][i] !== s.cur.ring[s.cur.decoy][i] ? d + " (el señuelo tenía: " + ATTR[i][1][s.cur.ring[s.cur.decoy][i]] + ")" : null).filter(Boolean);
        return {
          title: "Revelación", tag: "Real: #" + (s.cur.real + 1) + " · Señuelo: #" + (s.cur.decoy + 1), progress,
          body: `${Kit.helper("Diferencias real vs. señuelo: " + diff.join("; "))}<ul>${s.voters.map(i => `<li>${Kit.esc(s.players[i])}: #${s.votes[i] + 1}${s.votes[i] === s.cur.real ? " ✔" : s.votes[i] === s.cur.decoy ? " (señuelo)" : ""}</li>`).join("")}</ul>${Kit.scoreList(s.players, s.scores)}<div>${Kit.btn(s.round + 1 >= n ? "A la Rueda Final" : "Siguiente ronda", "next")}</div>`
        };
      }
      if (s.phase === "fexpo") {
        return {
          title: "Rueda final: un sospechoso nuevo", tag: "Todos miren", progress,
          body: `${Kit.callout("Última escena", "Un perfil que nadie vio todavía. Memorícenlo durante unos 10 segundos, después van a votar de a uno.")}${Kit.timer(10, "Mirar")}<ul>${desc(s.final.ring[s.final.real]).map(d => `<li>${Kit.esc(d)}</li>`).join("")}</ul><div>${Kit.btn("Ya lo memoricé", "next")}</div>`
        };
      }
      const seat = s.cursor;
      return {
        title: s.players[seat], tag: "Rueda Final: ¿cuál era el sospechoso nuevo?", progress, private: seat,
        body: `${ringHtml(s.final.ring)}${Kit.form("fvote", Kit.choices("c", "Candidato", s.final.ring.map((_, i) => ({ value: i, label: "#" + (i + 1) })), undefined, true), "Votar")}`
      };
    },

    act(s, name, v) {
      const n = s.players.length;
      if (["expo", "lawyer", "talk", "fexpo"].includes(s.phase) && name === "next") { s.phase = { expo: "lawyer", lawyer: "talk", talk: "vote", fexpo: "final" }[s.phase]; return ""; }
      if (s.phase === "vote" && name === "vote") {
        const c = Number(v.c);
        if (!Number.isInteger(c) || c < 0 || c >= s.cur.ring.length) return "Elegí un candidato.";
        s.votes[s.voters[s.cursor]] = c; s.cursor++;
        if (s.cursor >= s.voters.length) resolve(s);
        return "";
      }
      if (s.phase === "reveal" && name === "next") {
        s.round++;
        if (s.round >= n) {
          // Perfil reservado: la rueda final usa un sospechoso que no se mostró ni se reveló en ninguna ronda anterior.
          s.final = buildRound(s, Kit.rng(s));
          s.fres = []; s.phase = "fexpo"; s.cursor = 0;
        } else startRound(s);
        return "";
      }
      if (s.phase === "final" && name === "fvote") {
        const c = Number(v.c);
        if (!Number.isInteger(c) || c < 0 || c >= s.final.ring.length) return "Elegí un candidato.";
        const ok = c === s.final.real;
        s.fres[s.cursor] = ok;
        if (ok) s.scores[s.cursor] += 2;
        s.cursor++;
        if (s.cursor >= n) s.done = true;
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) {
      return Kit.helper("Rueda Final (un sospechoso nuevo): acertaron " + s.players.filter((_, i) => s.fres[i]).join(", ") + (s.fres.some(Boolean) ? "." : " — nadie."));
    },

    auto(s, r) {
      if (["expo", "lawyer", "talk", "reveal", "fexpo"].includes(s.phase)) return ["next", ""];
      if (s.phase === "vote") return ["vote", { c: String(Kit.int(r, s.cur.ring.length)) }];
      return ["fvote", { c: String(Kit.int(r, s.final.ring.length)) }];
    }
  });
})();

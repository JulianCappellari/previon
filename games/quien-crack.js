"use strict";

/* ¿Quién es este Crack?: subasta de pistas sobre un futbolista misterioso con un pozo que decrece. */
(() => {
  /* Datos estables de figuras históricas muy conocidas. Verificar antes de publicar. */
  const COSTS = [5, 5, 8, 8, 10, 10, 12, 12];
  const LABELS = ["Nacionalidad", "Posición", "Década de nacimiento", "Dato personal", "Clubes", "Títulos", "Dato curioso", "Inicial"];
  const CRACKS = [
    { name: "Diego Maradona", aka: ["maradona", "diego"], clues: ["Argentina", "Enganche o mediapunta", "Años 60", "Lo llamaban «El Pibe de Oro»", "Argentinos Juniors, Boca Juniors, Barcelona, Napoli, Sevilla y Newell's", "Campeón del Mundo en 1986", "Con Napoli ganó dos scudettos (1987 y 1990)", "Su apellido empieza con M"] },
    { name: "Pelé", aka: ["pele", "edson arantes do nascimento"], clues: ["Brasil", "Delantero", "Años 40", "Lo llamaban «O Rei»", "Santos y New York Cosmos", "Campeón del Mundo en 1958, 1962 y 1970", "Debutó en un Mundial con 17 años", "El nombre con el que se lo conoce empieza con P"] },
    { name: "Lionel Messi", aka: ["messi", "leo messi", "lionel"], clues: ["Argentina", "Delantero", "Años 80", "Lo llaman «La Pulga»", "Barcelona, PSG e Inter Miami", "Campeón del Mundo en 2022 y de la Copa América 2021", "Ganó el Balón de Oro más veces que nadie", "Su apellido empieza con M"] },
    { name: "Cristiano Ronaldo", aka: ["ronaldo", "cristiano", "cr7"], clues: ["Portugal", "Delantero", "Años 80", "Se lo conoce por sus iniciales y un número: CR7", "Sporting, Manchester United, Real Madrid, Juventus y Al Nassr", "Campeón de la Eurocopa 2016", "Ganó la Champions League cinco veces", "Su apellido empieza con R"] },
    { name: "Zinedine Zidane", aka: ["zidane", "zizou"], clues: ["Francia", "Mediocampista", "Años 70", "Lo llaman «Zizou»", "Cannes, Burdeos, Juventus y Real Madrid", "Campeón del Mundo en 1998 y de la Eurocopa 2000", "Marcó dos goles de cabeza en la final del Mundial 1998", "Su apellido empieza con Z"] },
    { name: "Ronaldinho", aka: ["ronaldinho gaucho", "gaucho"], clues: ["Brasil", "Mediapunta", "Años 80", "Se le agrega «Gaúcho»", "Grêmio, PSG, Barcelona y Milan", "Campeón del Mundo en 2002", "Ganó el Balón de Oro en 2005", "Su nombre empieza con R"] },
    { name: "Andrés Iniesta", aka: ["iniesta", "andres"], clues: ["España", "Mediocampista", "Años 80", "Nació en Fuentealbilla, un pueblo de Albacete", "Barcelona y Vissel Kobe", "Campeón del Mundo en 2010 y de las Eurocopas 2008 y 2012", "Marcó el gol de la final del Mundial 2010", "Su apellido empieza con I"] },
    { name: "Gabriel Batistuta", aka: ["batistuta", "batigol", "gabriel"], clues: ["Argentina", "Delantero", "Años 60", "Lo llamaban «Batigol»", "Newell's, River, Boca, Fiorentina, Roma e Inter", "Campeón de la Copa América 1991 y 1993", "Campeón de la Serie A con Roma en 2001", "Su apellido empieza con B"] },
    { name: "Juan Román Riquelme", aka: ["riquelme", "roman", "juan roman"], clues: ["Argentina", "Enganche", "Años 70", "Ídolo de Boca Juniors que usó la camiseta número 10", "Boca Juniors, Barcelona, Villarreal y Argentinos Juniors", "Campeón de la Copa Libertadores con Boca en 2000, 2001 y 2007", "Medalla de oro olímpica en Pekín 2008", "Su apellido empieza con R"] }
  ];
  const ROUNDS = 5;
  const next = (s, seat) => (seat + 1) % s.players.length;

  function startRound(s) {
    s.crack = s.picks[s.round];
    s.opened = COSTS.map(() => false);
    s.pool = 100;
    s.turn = s.round % s.players.length;
    s.idle = 0;
    s.blocked = [];
    s.last = -1;
    s.phase = "play";
    s.result = null;
  }

  function open(s, index, toll) {
    s.opened[index] = true;
    s.pool = Math.max(10, s.pool - COSTS[index]);
    if (toll) { s.scores[s.turn] -= 5; s.last = s.turn; }
    s.idle = 0;
  }

  const reveal = (s, winner, gain, assist) => { s.result = { winner, gain, assist }; s.phase = "result"; };

  Kit.register({
    id: "quien-crack", title: "¿Quién es este Crack?", category: "Fútbol", color: "#b7e3a5", glyph: "⚽",
    min: 3, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Un futbolista misterioso vale 100 puntos. Abrir pistas ayuda a todos pero achica el premio.",
    rules: [
      "Cada ronda hay un futbolista misterioso con 8 pistas cerradas y un pozo que arranca en 100. En tu turno podés abrir una pista (cuesta 5 puntos de peaje y baja el pozo) o pasar.",
      "En cualquier momento alguien puede arriesgar el nombre. Acertar cobra el pozo vigente (×2 con el Arriesgue Doble, uno por persona). Errar resta 20 y te bloquea esa ronda. Quien abrió la última pista cobra +10 de asistencia.",
      "Si pasan dos turnos seguidos sin abrir pistas, la app abre la más barata. Son 5 futbolistas y todos empiezan con 50 puntos."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.scores = players.map(() => 50);
      s.token = players.map(() => true);
      s.picks = Kit.sample(CRACKS.map((_, i) => i), ROUNDS, Kit.rng(s));
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: s.round + 1, total: ROUNDS, label: "Futbolista" };
      const crack = CRACKS[s.crack];
      if (s.phase === "result") {
        const r = s.result;
        return {
          title: r.winner >= 0 ? s.players[r.winner] + " lo adivinó" : "Nadie lo adivinó", tag: "Era " + crack.name, progress,
          body: `${Kit.callout("El futbolista", crack.name)}${r.winner >= 0 ? Kit.helper("Cobró " + r.gain + " puntos" + (r.assist >= 0 ? "; " + s.players[r.assist] + " cobra +10 de asistencia." : ".")) : Kit.helper("No hay puntos esta ronda.")}
            ${Kit.ranking(s.players, s.scores)}<div>${Kit.btn(s.round + 1 === ROUNDS ? "Ver resultado final" : "Siguiente futbolista", "next")}</div>`
        };
      }
      const rows = COSTS.map((cost, i) => s.opened[i]
        ? `<li><span><strong>${LABELS[i]}</strong><small>${Kit.esc(crack.clues[i])}</small></span><span class="points">✔</span></li>`
        : `<li><span><strong>${LABELS[i]}</strong><small>Pozo −${cost} · peaje 5</small></span><button class="button button-outline" type="button" data-g="open" data-v="${i}">Abrir</button></li>`).join("");
      const guessers = s.players.map((name, i) => ({ value: i, label: name })).filter(o => !s.blocked.includes(o.value));
      return {
        title: "Pozo: " + s.pool + " pts", tag: "Turno de " + s.players[s.turn], progress, wide: true,
        body: `<ul class="result-list">${rows}</ul>
          <div class="dialog-actions">${Kit.btn("Paso mi turno", "pass", "", "outline")}</div>
          <details><summary>¡Arriesgar el nombre!</summary>${Kit.form("guess", `${Kit.choices("who", "Quién arriesga", guessers)}${Kit.field("name", "Nombre del futbolista", "required")}
            ${Kit.checks("dbl", "Arriesgue Doble (usás tu único token)", [{ value: 1, label: "×2 si acertás" }])}`, "Arriesgar")}</details>
          ${Kit.helper("Puntos: " + s.players.map((name, i) => name + " " + s.scores[i]).join(" · "))}`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "open" && s.phase === "play") {
        const i = Number(value);
        if (!(i >= 0 && i < COSTS.length) || s.opened[i]) return "Esa pista ya está abierta.";
        open(s, i, true);
        s.turn = next(s, s.turn);
      } else if (name === "pass" && s.phase === "play") {
        s.idle++;
        const closed = COSTS.map((_, i) => i).filter(i => !s.opened[i]);
        if (!closed.length && s.idle >= n) { reveal(s, -1, 0, -1); return ""; }
        if (s.idle >= 2 && closed.length) open(s, closed[0], false);
        s.turn = next(s, s.turn);
      } else if (name === "guess" && s.phase === "play") {
        const who = Number(value.who);
        if (!(who >= 0 && who < n) || s.blocked.includes(who)) return "Elegí quién arriesga.";
        const text = Kit.norm(value.name ?? "");
        if (!text) return "Escribí un nombre.";
        const dbl = value.dbl ? 1 : 0;
        if (dbl && !s.token[who]) return "Esa persona ya usó su Arriesgue Doble.";
        if (dbl) s.token[who] = false;
        const crack = CRACKS[s.crack];
        const ok = [crack.name, ...crack.aka].some(x => Kit.norm(x) === text);
        if (ok) {
          const gain = s.pool * (dbl ? 2 : 1);
          s.scores[who] += gain;
          const assist = s.last >= 0 && s.last !== who ? s.last : -1;
          if (assist >= 0) s.scores[assist] += 10;
          reveal(s, who, gain, assist);
        } else {
          s.scores[who] -= 20;
          s.blocked.push(who);
          if (s.blocked.length >= n) reveal(s, -1, 0, -1);
          else if (s.blocked.includes(s.turn)) s.turn = next(s, s.turn);
        }
      } else if (name === "next" && s.phase === "result") {
        if (s.round + 1 === ROUNDS) s.done = true;
        else { s.round++; startRound(s); }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final() { return Kit.helper("Ganó quien mejor equilibró arriesgar temprano con dejar que otros pagaran las pistas."); },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "play") {
        const open = s.opened.map((o, i) => (o ? -1 : i)).filter(i => i >= 0);
        const free = s.players.map((_, i) => i).filter(i => !s.blocked.includes(i));
        const roll = r();
        if (roll < 0.3) { const who = Kit.pick(free, r); return ["guess", { who: String(who), name: r() < 0.5 ? CRACKS[s.crack].name : "nadie", dbl: r() < 0.3 && s.token[who] ? "1" : undefined }]; }
        if (open.length && roll < 0.65) return ["open", String(Kit.pick(open, r))];
        return ["pass", ""];
      }
      return ["next", ""];
    }
  });
})();

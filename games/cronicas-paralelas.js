"use strict";

/* Crónicas Paralelas: una aventura de 5 actos protagonizada por la propia mesa con sus objetos, miedos y talentos. */
(() => {
  const ACTS = 5;
  const STATS = ["Carisma", "Suerte", "Cordura", "Energía"];
  const UNIVERSES = [
    { name: "Apocalipsis zombie en el barrio", threat: "una horda de zombis", place: "el supermercado del barrio", boss: "el Zombi Jefe", ally: "el vecino del 2.º B" },
    { name: "Final de copa intergaláctica", threat: "una flota de árbitros robot", place: "el estadio orbital", boss: "el Comisario del Universo", ally: "el arquero alienígena" },
    { name: "Viaje de egresados en el tiempo", threat: "una paradoja temporal", place: "el micro del viaje", boss: "el Coordinador del Tiempo", ally: "el profesor de Historia" }
  ];
  const SCENES = [
    "{P} es el primero en notar que aparece {threat} en {place}.",
    "El grupo queda atrapado y {boss} exige un tributo para dejarlos pasar.",
    "Cae la noche en {place}, pero {ally} traiciona al grupo.",
    "Llega el momento de ejecutar el plan final. Todo depende de {P}.",
    "Último desafío: {boss} mira a {P} a los ojos."
  ];
  const OPTIONS = [
    [["Enfrentarlo usando «{obj}»", [10, 0, 0, -10], "{P} lo enfrenta con «{obj}» y gana respeto, aunque queda agotado."], ["Convencer al grupo con su talento: {talent}", [12, 0, -8, 0], "{P} usa su talento ({talent}) y convence a todos, pero la tensión lo desgasta."], ["Escapar y fingir que no vio nada (le da miedo {fear})", [-10, 0, 5, 5], "{P} huye a esconderse. Se salva, pero pierde prestigio."]],
    [["Ofrecer «{obj}» como tributo", [0, 10, 0, -5], "{P} entrega «{obj}» y la suerte le sonríe."], ["Negociar con su talento: {talent}", [8, 0, -5, 0], "El talento de {P} ({talent}) abre una negociación absurda."], ["Gritar que no tiene miedo (aunque le da miedo {fear})", [8, 0, -12, 0], "{P} grita con voz temblorosa. Impresiona… y le cuesta la cordura."]],
    [["Perdonarlo con un abrazo", [0, -6, 8, 0], "{P} perdona al traidor. Algunos lo admiran, otros dudan."], ["Encerrarlo usando «{obj}»", [5, 0, 0, -8], "Con «{obj}», {P} deja al traidor bajo llave."], ["Dejar que el azar decida", [0, 8, -6, 0], "{P} tira una moneda. La suerte decide el destino del traidor."]],
    [["Improvisar con su talento: {talent}", [8, 4, -4, -4], "{P} improvisa con {talent} y el plan avanza de forma impredecible."], ["Seguir el manual al pie de la letra", [0, -4, 8, 4], "{P} sigue el manual. Es aburrido, pero seguro."], ["Distraer con «{obj}»", [4, 8, 0, -8], "«{obj}» distrae al enemigo en el momento justo."]],
    [["Decirle que no le tiene miedo (aunque teme: {fear})", [10, 0, -10, 0], "{P} aguanta la mirada pese a su miedo ({fear})."], ["Ofrecer un trato con «{obj}»", [0, 10, 0, -6], "El trato con «{obj}» deja al jefe desconcertado."], ["Salir corriendo con todo el grupo", [-8, 4, 6, -6], "{P} lidera la retirada: todos escapan, pero nadie lo olvidará."]]
  ];
  const TWISTS = [
    { res: "Un giro inesperado: {P} descubre un poder secreto y deslumbra a todos.", eff: [12, 8, 0, 6] },
    { res: "Un giro inesperado: algo sale mal y {P} termina cubierto de barro y vergüenza.", eff: [-10, -6, -6, 0] },
    { res: "Un giro inesperado: un aliado aparece de la nada y ayuda a {P}.", eff: [4, 12, 4, 0] },
    { res: "Un giro inesperado: {P} tiene una revelación que lo deja sin energía.", eff: [0, 0, 10, -14] }
  ];
  const TRAITS = ["carisma", "cordura", "suerte", "poderes"];
  const clamp = v => Math.max(0, Math.min(100, v));

  const rep = (text, s, seat) => {
    const d = s.data[seat];
    const u = UNIVERSES[s.uni];
    return text.replaceAll("{P}", s.players[seat]).replaceAll("{obj}", d.obj).replaceAll("{fear}", d.fear).replaceAll("{talent}", d.talent)
      .replaceAll("{threat}", u.threat).replaceAll("{place}", u.place).replaceAll("{boss}", u.boss).replaceAll("{ally}", u.ally);
  };

  const alive = s => s.players.map((_, i) => i).filter(i => s.stats[i].every(v => v > 0));
  const protagonist = s => { const list = alive(s); return list.length ? list[s.act % list.length] : -1; };

  function startAct(s) {
    const prot = protagonist(s);
    if (prot < 0) { s.phase = "mvp"; s.cursor = 0; s.mvp = []; return; }
    s.prot = prot;
    s.phase = "scene";
    s.votes = [];
    s.power = false;
    s.cursor = 0;
  }

  function applyEff(s, seat, eff) {
    s.stats[seat] = s.stats[seat].map((v, i) => clamp(v + eff[i]));
  }

  function traitOk(s, seat) {
    const t = s.trait[seat];
    const max = i => Math.max(...s.stats.map(x => x[i]));
    if (t.id === "carisma") return s.stats[seat][0] === max(0);
    if (t.id === "suerte") return s.stats[seat][1] === max(1);
    if (t.id === "cordura") return s.stats[seat][2] === max(2);
    if (t.id === "salvar") return s.stats[t.target].every(v => v > 0);
    return s.used[seat] > 0;
  }

  const traitText = (s, t) => ({ carisma: "Terminar la historia con el Carisma más alto.", suerte: "Terminar con la Suerte más alta.", cordura: "Terminar con la Cordura más alta.",
    poderes: "Usar al menos un Poder de Guion.", salvar: "Lograr que " + s.players[t.target ?? 0] + " sobreviva hasta el final." })[t.id];

  function finish(s) {
    const n = s.players.length;
    const counts = s.players.map((_, i) => s.mvp.filter(v => v === i).length);
    const top = Math.max(...counts);
    s.traitOk = s.players.map((_, i) => traitOk(s, i));
    s.scores = s.players.map((_, i) => (s.stats[i].every(v => v > 0) ? 150 : 0) + (s.traitOk[i] ? 150 : 0) + (top > 0 && counts[i] === top ? 100 : 0));
    s.mvpCounts = counts;
    s.done = true;
  }

  Kit.register({
    id: "cronicas-paralelas", parallel: s => ["setup", "vote", "mvp"].includes(s.phase), title: "Crónicas Paralelas", category: "Historias", color: "#e7c7ff", glyph: "📖",
    min: 4, max: 10, time: "30–40 min", device: "1 celu que se pasa",
    summary: "Una aventura de 5 actos protagonizada por ustedes, con sus objetos ridículos, miedos absurdos y talentos dudosos.",
    rules: [
      "Elijan un universo y carguen en privado un objeto, un miedo y un talento para sus personajes. La aventura usa esas ideas y a cada persona le asigna un destino secreto.",
      "En cada uno de los cinco actos hay un protagonista rotativo. Lean la escena y voten en privado por uno de los tres caminos.",
      "Si te toca protagonizar, podés aceptar la votación o gastar una de tus fichas de guion para forzar un giro. Mirá cómo cada decisión afecta a los personajes.",
      "Si una barra de Carisma, Suerte, Cordura o Energía llega a cero, ese personaje queda fuera de combate. Al final suman sobrevivir, cumplir el destino secreto y que la mesa te vote como figura."
    ],
    options: [{ name: "universe", legend: "Universo", default: 0, choices: UNIVERSES.map((u, i) => ({ value: i, label: u.name })) }],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      s.uni = Number(opts.universe) >= 0 && Number(opts.universe) < UNIVERSES.length ? Number(opts.universe) : 0;
      s.data = players.map(() => ({ obj: "", fear: "", talent: "" }));
      s.stats = players.map(() => [50, 50, 50, 50]);
      s.powers = players.map(() => 2);
      s.used = players.map(() => 0);
      s.trait = players.map((_, i) => {
        const id = Kit.pick(["carisma", "cordura", "suerte", "poderes", "salvar"], r);
        return id === "salvar" ? { id, target: Kit.pick(Kit.others(n, i), r) } : { id };
      });
      s.act = 0;
      s.log = [];
      s.phase = "setup";
      s.cursor = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: Math.min(s.act + 1, ACTS), total: ACTS, label: "Acto" };
      const statLine = seat => STATS.map((name, i) => name + " " + s.stats[seat][i]).join(" · ");
      if (s.phase === "setup") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu personaje", private: seat,
          body: `${Kit.callout("Universo", UNIVERSES[s.uni].name)}${Kit.callout("Tu Rasgo de Destino", traitText(s, s.trait[seat]))}
            ${Kit.form("setup", `${Kit.field("obj", "Un objeto ridículo que tengas cerca", 'maxlength="40" required')}${Kit.field("fear", "Un miedo absurdo", 'maxlength="40" required')}${Kit.field("talent", "Un talento dudoso", 'maxlength="40" required')}`, "Crear personaje")}`
        };
      }
      if (s.phase === "scene") {
        const p = s.prot;
        return {
          title: "Acto " + (s.act + 1) + ": " + s.players[p], tag: UNIVERSES[s.uni].name, progress,
          body: `${Kit.callout("La escena", rep(SCENES[s.act], s, p))}<ol class="panel-lines">${OPTIONS[s.act].map(o => `<li>${Kit.esc(rep(o[0], s, p))}</li>`).join("")}</ol>${Kit.helper(statLine(p))}
            <div>${Kit.btn("A votar en secreto", "vote-start")}</div>`
        };
      }
      if (s.phase === "vote") {
        const seat = s.cursor;
        const p = s.prot;
        return {
          title: s.players[seat], tag: "Tu voto · protagonista: " + s.players[p], progress, private: seat,
          body: Kit.form("vote", `${Kit.choices("o", "Qué hace " + s.players[p], OPTIONS[s.act].map((o, i) => ({ value: i, label: rep(o[0], s, p) })), undefined, false)}
            ${seat === p && s.powers[p] > 0 ? Kit.checks("power", "Poder de Guion (te quedan " + s.powers[p] + ")", [{ value: 1, label: "Ignorar la votación y forzar un giro" }]) : ""}`, "Votar")
        };
      }
      if (s.phase === "result") {
        const p = s.prot;
        return {
          title: "Consecuencia", tag: "Acto " + (s.act + 1), progress,
          body: `${Kit.callout("Lo que pasó", s.resText)}${Kit.helper(s.players[p] + ": " + statLine(p))}<div>${Kit.btn(s.act + 1 >= ACTS ? "Epílogo" : "Siguiente acto", "next")}</div>`
        };
      }
      const seat = s.cursor;
      return {
        title: s.players[seat], tag: "MVP de la historia", private: seat,
        body: Kit.form("mvp", Kit.choices("m", "¿Quién fue el MVP?", Kit.others(n, seat).map(i => ({ value: i, label: s.players[i] }))), "Votar")
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "setup" && s.phase === "setup") {
        const d = { obj: String(value.obj ?? "").trim(), fear: String(value.fear ?? "").trim(), talent: String(value.talent ?? "").trim() };
        if (!d.obj || !d.fear || !d.talent) return "Completá los tres datos.";
        if (Object.values(d).some(x => x.length > 40)) return "Cada dato admite hasta 40 caracteres.";
        s.data[s.cursor] = d;
        s.cursor++;
        if (s.cursor >= n) startAct(s);
      } else if (name === "vote-start" && s.phase === "scene") { s.phase = "vote"; s.cursor = 0; }
      else if (name === "vote" && s.phase === "vote") {
        const o = Number(value.o);
        if (![0, 1, 2].includes(o)) return "Elegí una opción.";
        s.votes.push(o);
        if (s.cursor === s.prot && value.power && s.powers[s.prot] > 0) s.power = true;
        s.cursor++;
        if (s.cursor >= n) {
          const p = s.prot;
          let eff, text;
          if (s.power) {
            s.powers[p]--;
            s.used[p]++;
            const tw = Kit.take(s, "giros", TWISTS);
            eff = tw.eff;
            text = rep(tw.res, s, p);
          } else {
            const counts = [0, 1, 2].map(k => s.votes.filter(v => v === k).length);
            const top = Math.max(...counts);
            const win = Kit.pick([0, 1, 2].filter(k => counts[k] === top), Kit.rng(s));
            eff = OPTIONS[s.act][win][1];
            text = rep(OPTIONS[s.act][win][2], s, p);
          }
          applyEff(s, p, eff);
          s.resText = text;
          s.log.push(text);
          s.phase = "result";
        }
      } else if (name === "next" && s.phase === "result") {
        s.act++;
        if (s.act >= ACTS) { s.phase = "mvp"; s.cursor = 0; s.mvp = []; }
        else startAct(s);
      } else if (name === "mvp" && s.phase === "mvp") {
        const m = Number(value.m);
        if (!(m >= 0 && m < n) || m === s.cursor) return "Elegí a otra persona.";
        s.mvp.push(m);
        s.cursor++;
        if (s.cursor >= n) finish(s);
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      const epilogue = i => {
        const st = s.stats[i];
        if (st.some(v => v <= 0)) return "terminó fuera de combate, pero lo recordarán para siempre.";
        const best = st.indexOf(Math.max(...st));
        return ["terminó como líder indiscutido del grupo.", "terminó salvado por pura suerte.", "terminó con la cabeza más fría que nadie.", "terminó con energía de sobra para seguir la fiesta."][best];
      };
      return `<ul class="result-list">${s.players.map((name, i) => `<li><span><strong>${Kit.esc(name)}</strong><small>${Kit.esc(name)} ${epilogue(i)} Rasgo: ${s.traitOk[i] ? "cumplido" : "no cumplido"} · ${STATS.map((st, k) => st + " " + s.stats[i][k]).join(" · ")}</small></span><span class="points">${s.scores[i]}</span></li>`).join("")}</ul>`;
    },

    auto(s, r) {
      const n = s.players.length;
      if (s.phase === "setup") return ["setup", { obj: "un termo", fear: "las palomas", talent: "hacer panqueques" }];
      if (s.phase === "scene") return ["vote-start", ""];
      if (s.phase === "vote") return ["vote", { o: String(Kit.int(r, 3)), power: s.cursor === s.prot && s.powers[s.prot] > 0 && r() < 0.3 ? "1" : undefined }];
      if (s.phase === "result") return ["next", ""];
      return ["mvp", { m: String(Kit.pick(Kit.others(n, s.cursor), r)) }];
    }
  });
})();

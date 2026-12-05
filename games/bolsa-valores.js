"use strict";

/* Bolsa de Valores Humana: invertir en lo que saben tus amigos. Preguntas numéricas con respuesta documentada. */
(() => {
  // { cat, q, a, tol (margen de Desplome), unit }. Son hechos estables y ampliamente documentados.
  const QUESTIONS = [
    { cat: "Historia", q: "¿En qué año fue la Revolución de Mayo?", a: 1810, tol: 4, unit: "año" },
    { cat: "Historia", q: "¿En qué año se declaró la Independencia argentina en Tucumán?", a: 1816, tol: 4, unit: "año" },
    { cat: "Historia", q: "¿En qué año llegó Colón a América por primera vez?", a: 1492, tol: 6, unit: "año" },
    { cat: "Historia", q: "¿En qué año cayó el Muro de Berlín?", a: 1989, tol: 3, unit: "año" },
    { cat: "Historia", q: "¿En qué año empezó la Primera Guerra Mundial?", a: 1914, tol: 3, unit: "año" },
    { cat: "Historia", q: "¿En qué año fue la toma de la Bastilla?", a: 1789, tol: 5, unit: "año" },
    { cat: "Historia", q: "¿En qué año llegó el ser humano a la Luna por primera vez?", a: 1969, tol: 3, unit: "año" },
    { cat: "Geografía", q: "¿Cuántos metros mide el cerro Aconcagua?", a: 6961, tol: 500, unit: "metros" },
    { cat: "Geografía", q: "¿Cuántos metros mide el Monte Everest?", a: 8849, tol: 400, unit: "metros" },
    { cat: "Geografía", q: "¿Cuántos metros mide el Obelisco de Buenos Aires?", a: 67.5, tol: 15, unit: "metros" },
    { cat: "Geografía", q: "¿Cuántos países son miembros de la ONU?", a: 193, tol: 15, unit: "países" },
    { cat: "Geografía", q: "¿Cuántas provincias tiene la Argentina (sin contar la Ciudad de Buenos Aires)?", a: 23, tol: 3, unit: "provincias" },
    { cat: "Geografía", q: "¿Cuántos kilómetros hay, en promedio, de la Tierra a la Luna?", a: 384400, tol: 70000, unit: "km" },
    { cat: "Geografía", q: "¿Cuántos millones de habitantes tenía la Argentina en el censo de 2022?", a: 46, tol: 4, unit: "millones" },
    { cat: "Ciencia", q: "¿Cuál es el número atómico del oro?", a: 79, tol: 12, unit: "número" },
    { cat: "Ciencia", q: "¿Cuántos huesos tiene el cuerpo de una persona adulta?", a: 206, tol: 35, unit: "huesos" },
    { cat: "Ciencia", q: "¿A cuántos km/s viaja la luz en el vacío?", a: 299792, tol: 40000, unit: "km/s" },
    { cat: "Ciencia", q: "¿Cuántos cromosomas tiene una célula humana típica?", a: 46, tol: 8, unit: "cromosomas" },
    { cat: "Ciencia", q: "¿A cuántos grados Celsius está el cero absoluto? (poné el número sin signo)", a: 273, tol: 40, unit: "°C" },
    { cat: "Cine y tecnología", q: "¿En qué año se estrenó la película Titanic?", a: 1997, tol: 2, unit: "año" },
    { cat: "Cine y tecnología", q: "¿En qué año salió el primer iPhone?", a: 2007, tol: 2, unit: "año" },
    { cat: "Cine y tecnología", q: "¿En qué año se estrenó Toy Story?", a: 1995, tol: 3, unit: "año" },
    { cat: "Cine y tecnología", q: "¿En qué año se lanzó Wikipedia?", a: 2001, tol: 3, unit: "año" },
    { cat: "Cine y tecnología", q: "¿En qué año se fundó Google?", a: 1998, tol: 3, unit: "año" },
    { cat: "Arte y música", q: "¿Hacia qué año terminó Leonardo da Vinci La Última Cena? (dato aproximado)", a: 1498, tol: 35, unit: "año" },
    { cat: "Arte y música", q: "¿En qué año nació Pablo Picasso?", a: 1881, tol: 8, unit: "año" },
    { cat: "Arte y música", q: "¿En qué año se publicó la primera parte del Quijote?", a: 1605, tol: 15, unit: "año" },
    { cat: "Arte y música", q: "¿En qué año se separaron Los Beatles?", a: 1970, tol: 3, unit: "año" },
    { cat: "Arte y música", q: "¿Cuántas teclas tiene un piano estándar?", a: 88, tol: 14, unit: "teclas" },
    { cat: "Deportes y fútbol", q: "¿En qué año se jugó el primer Mundial de fútbol?", a: 1930, tol: 5, unit: "año" },
    { cat: "Deportes y fútbol", q: "¿En qué año ganó Argentina su primer Mundial?", a: 1978, tol: 4, unit: "año" },
    { cat: "Deportes y fútbol", q: "¿En qué año se fundó Boca Juniors?", a: 1905, tol: 5, unit: "año" },
    { cat: "Deportes y fútbol", q: "¿En qué año se fundó River Plate?", a: 1901, tol: 5, unit: "año" },
    { cat: "Deportes y fútbol", q: "¿Cuántos goles hizo Maradona en los Mundiales (en total)?", a: 8, tol: 2, unit: "goles" },
    { cat: "Deportes y fútbol", q: "¿Cuántos goles hizo Pelé en los Mundiales (en total)?", a: 12, tol: 3, unit: "goles" },
    { cat: "Deportes y fútbol", q: "¿Cuántos kilómetros mide una maratón?", a: 42.195, tol: 7, unit: "km" }
  ];

  let bank;
  const questionBank = () => bank ||= [...QUESTIONS, ...Kit.numericalCases("stocks")];

  const r2 = value => Math.round(value * 100) / 100;
  const M = value => "$" + String(r2(value)).replace(".", ",") + " M";

  function mults(s, round) {
    const last = round === s.rounds - 1;
    const [crash, loss, reserve] = s.market || [2.5, 0.4, 0.9];
    return { first: last ? 3 : 2.2, second: last ? 1.8 : 1.4, loss, crash, reserve, monopoly: last ? 2.5 : 1.7 };
  }
  const marketText = (s, m = mults(s, s.round)) => "Desplome ×" + m.crash + " · Capital quieto ×" + m.reserve + " · Fuera del podio ×" + m.loss;

  function nextQuestion(s) {
    const questions = questionBank();
    const rank = s.adaptive && Kit.numericalPriority(s);
    s.q = Kit.draw(s, "preguntas", questions.map((_, i) => i), 1, i => questions[i],
      rank ? i => rank(questions[i]) : undefined)[0];
  }

  function targetsOf(s, seat) {
    return ["self"].concat(Kit.others(s.players.length, seat).map(i => "p" + i), ["crash"]);
  }

  function settle(s) {
    const q = questionBank()[s.q];
    const m = mults(s, s.round);
    const n = s.players.length;
    const dist = s.ans.map(a => Math.abs(a - q.a));
    if (s.adaptive) Kit.recordSkill(s, "estimacion/" + s.id, dist.filter(error => error <= q.tol).length, n);
    const order = dist.map((d, seat) => ({ d, seat })).sort((a, b) => a.d - b.d || a.seat - b.seat);
    const rank = Array(n);
    order.forEach((row, index) => { rank[row.seat] = index > 0 && row.d === order[index - 1].d ? rank[order[index - 1].seat] : index + 1; });
    const crash = order[0].d > q.tol;
    const multOf = target => {
      if (crash) return m.loss;
      if (rank[target] === 1) {
        const investors = Kit.others(n, target).filter(i => (s.inv[i]["p" + target] || 0) > 0).length;
        return investors / (n - 1) > 0.7 ? m.monopoly : m.first;
      }
      return rank[target] === 2 ? m.second : m.loss;
    };
    const commission = Array(n).fill(0);
    const after = s.scores.map((capital, seat) => {
      const bet = s.inv[seat];
      let total = 0;
      let invested = 0;
      for (const key of Object.keys(bet)) {
        const amount = bet[key];
        invested += amount;
        if (key === "crash") total += crash ? amount * m.crash : 0;
        else {
          const target = key === "self" ? seat : Number(key.slice(1));
          const mult = multOf(target);
          total += amount * mult;
          if (key !== "self" && !crash && rank[target] === 1) commission[target] += 0.2 * amount * (mult - 1);
        }
      }
      return total + Math.max(0, capital - invested) * m.reserve;
    });
    s.result = {
      answer: q.a, crash, rows: s.players.map((_, seat) => ({
        ans: s.ans[seat], dist: dist[seat], rank: rank[seat], before: s.scores[seat], commission: r2(commission[seat])
      }))
    };
    s.scores = after.map((value, seat) => r2(value + commission[seat]));
    s.result.rows.forEach((row, seat) => { row.after = s.scores[seat]; });
    s.phase = "settle";
  }

  function startRound(s) {
    s.phase = "topic";
    s.cursor = 0;
    s.inv = [];
    s.ans = [];
    s.market = Kit.scenario(s, "mercado", [[2, 2.5, 3, 3.5], [0.25, 0.4, 0.55], [0.75, 0.85, 0.9]]);
    nextQuestion(s);
  }

  Kit.register({
    id: "bolsa-valores", parallel: s => ["invest", "answer"].includes(s.phase), title: "Bolsa de Valores Humana", category: "Cultura", color: "#b9d4fa", glyph: "📈",
    min: 3, max: 12, time: "15–20 min", device: "1 celu",
    summary: "No hace falta saber la respuesta: hace falta saber quién en la mesa la sabe. Invertí en tus amigos.",
    rules: [
      "Al empezar se conoce el tema y los pagos de la ronda. Negocien en voz alta y después repartí tu capital en secreto entre las personas, el Desplome y lo que prefieras dejar quieto.",
      "Después aparece la pregunta numérica. Cada persona contesta en privado. La distancia a la cifra real ordena las respuestas y define cuánto rinde cada inversión.",
      "Quienes apuestan a las mejores respuestas cobran según los multiplicadores anunciados. La mejor respuesta también cobra una comisión sobre las ganancias de sus inversores. Una inversión demasiado concentrada puede reducir el premio.",
      "Si la mejor respuesta queda fuera del margen anunciado, se activa Desplome. Al cierre se muestra qué pagó cada apuesta y el capital queda para la ronda siguiente. Gana el capital más alto."
    ],
    options: [{ name: "rounds", legend: "Duración", default: 7, choices: [{ value: 7, label: "7 rondas" }, { value: 4, label: "Express · 4 rondas" }] }],
    fmt: M,

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.adaptive = true;
      s.rounds = opts.rounds === 4 ? 4 : 7;
      s.scores = players.map(() => 10);
      s.veto = players.map(() => true);
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length;
      const q = questionBank()[s.q];
      const progress = { cur: s.round + 1, total: s.rounds, label: "Ronda" };
      const last = s.round === s.rounds - 1;
      const tag = last ? "Ronda final · premios más grandes" : "Ronda " + (s.round + 1);
      const board = `<details><summary>Capital de la mesa</summary>${Kit.ranking(s.players, s.scores, M)}</details>`;

      if (s.phase === "topic") {
        const holders = s.players.map((name, seat) => s.veto[seat] ? Kit.btn("Vetar tema · " + name, "veto", seat, "outline") : "").join("");
        return {
          title: "Tema: " + q.cat, tag, progress,
          body: `${Kit.callout("Mercado ciego", "Todavía no se ve la pregunta. Hagan lobby: ¿quién sabe de " + q.cat.toLowerCase() + "? ¿quién está tirando humo?")}
            ${Kit.helper(marketText(s))}${Kit.timer(25, "Iniciar lobby")}${board}
            <div class="dialog-actions">${holders}</div>
            <div>${Kit.btn("Abrir la rueda", "open")}</div>`
        };
      }
      if (s.phase === "invest") {
        const seat = s.cursor;
        const cash = s.scores[seat];
        const fields = ["self"].concat(Kit.others(n, seat).map(i => "p" + i), ["crash"]).map(key => {
          const label = key === "self" ? "En vos mismo" : key === "crash" ? "Apuesta al Desplome" : "En " + s.players[Number(key.slice(1))];
          return Kit.field(key, label + " (millones)", 'type="number" inputmode="decimal" min="0" step="0.1" placeholder="0"');
        }).join("");
        return {
          title: s.players[seat], tag: "Tu cartera · " + q.cat, progress, private: seat,
          body: Kit.form("invest", `${Kit.callout("Capital líquido", M(cash))}
            ${Kit.helper(marketText(s))}${fields}`, "Confirmar cartera")
        };
      }
      if (s.phase === "question") {
        const totals = s.players.map((_, t) => r2(Kit.others(n, t).reduce((sum, i) => sum + (s.inv[i]["p" + t] || 0), 0) + (s.inv[t].self || 0)));
        return {
          title: q.q, tag, progress,
          body: `<p class="helper">Plata que atrae cada uno (incluida la propia). Respondan en privado, uno por uno.</p>
            ${Kit.scoreList(s.players, totals, M)}<div>${Kit.btn("Responder", "answer-start")}</div>`
        };
      }
      if (s.phase === "answer") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu respuesta", progress, private: seat,
          body: Kit.form("answer", `${Kit.callout("Pregunta", q.q)}${Kit.field("n", "Tu respuesta (" + q.unit + ")", 'type="number" inputmode="decimal" step="any" required')}`, "Confirmar respuesta")
        };
      }
      const res = s.result;
      return {
        title: res.crash ? "¡Desplome del mercado!" : "La respuesta era " + String(res.answer).replace(".", ","), tag: "Liquidación", progress,
        body: `${Kit.helper(res.crash ? "Ni la mejor respuesta entró en el margen de ±" + q.tol + ". Las inversiones en personas perdieron y el Desplome pagó ×" + mults(s, s.round).crash + "." : q.q)}
          <ul class="result-list">${s.players.map((name, seat) => {
            const row = res.rows[seat];
            return `<li><span><strong>${row.rank}° · ${Kit.esc(name)}</strong><small>Respondió ${String(row.ans).replace(".", ",")} · ${M(row.before)} → ${M(row.after)}${row.commission ? " (comisión " + M(row.commission) + ")" : ""}</small></span>
              <span class="points ${row.after >= row.before ? "gain" : "loss"}">${row.after >= row.before ? "+" : ""}${M(row.after - row.before)}</span></li>`;
          }).join("")}</ul><div>${Kit.btn(last ? "Ver resultado final" : "Siguiente ronda", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "veto" && s.phase === "topic") {
        const seat = Number(value);
        if (!s.veto[seat]) return "Ese veto ya se usó.";
        s.veto[seat] = false;
        nextQuestion(s);
        s.stay = true;
      } else if (name === "open" && s.phase === "topic") {
        s.phase = "invest";
      } else if (name === "invest" && s.phase === "invest") {
        const seat = s.cursor;
        const bet = {};
        let sum = 0;
        for (const key of targetsOf(s, seat)) {
          const raw = String(value[key] ?? "").trim().replace(",", ".");
          const amount = raw === "" ? 0 : Number(raw);
          if (!Number.isFinite(amount) || amount < 0) return "Los montos tienen que ser números positivos.";
          if (amount > 0) bet[key] = r2(amount);
          sum += amount;
        }
        if (sum > s.scores[seat] + 0.001) return "Invertiste " + M(sum) + " y tenés " + M(s.scores[seat]) + ".";
        s.inv[seat] = bet;
        s.cursor++;
        if (s.cursor >= n) s.phase = "question";
      } else if (name === "answer-start" && s.phase === "question") {
        s.phase = "answer";
        s.cursor = 0;
      } else if (name === "answer" && s.phase === "answer") {
        const value2 = Number(String(value.n ?? "").trim().replace(",", "."));
        if (String(value.n ?? "").trim() === "" || !Number.isFinite(value2) || Math.abs(value2) > 1e12) return "Escribí un número.";
        s.ans[s.cursor] = value2;
        s.cursor++;
        if (s.cursor >= n) settle(s);
      } else if (name === "next" && s.phase === "settle") {
        if (s.round === s.rounds - 1) s.done = true;
        else {
          s.round++;
          startRound(s);
        }
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return Kit.helper("Capital en millones de dólares ficticios. Las preguntas usan hechos ampliamente documentados.");
    },

    auto(s, r) {
      if (s.phase === "topic") return r() < 0.3 && s.veto.some(Boolean) ? ["veto", s.veto.indexOf(true)] : ["open", ""];
      if (s.phase === "invest") {
        const cash = s.scores[s.cursor];
        const keys = targetsOf(s, s.cursor);
        const data = {};
        let left = cash;
        keys.forEach(key => {
          if (r() < 0.6) {
            const amount = Math.floor(r() * left * 0.6 * 10) / 10;
            data[key] = String(amount);
            left -= amount;
          }
        });
        return ["invest", data];
      }
      if (s.phase === "question") return ["answer-start", ""];
      if (s.phase === "answer") {
        const q = questionBank()[s.q];
        return ["answer", { n: String(Math.round(q.a + (r() - 0.5) * q.tol * 4)) }];
      }
      return ["next", ""];
    }
  });
})();

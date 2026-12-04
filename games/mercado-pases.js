"use strict";

/*
 * Mercado de Pases: Clausura. Subasta de futbolistas con presupuesto y mandato secreto.
 * Datos: posición, nacionalidad, clubes en los que jugó y títulos (campeón del mundo, Libertadores) son hechos verificables.
 * La "valoración" es un valor de juego subjetivo y NO oficial. Los grupos de química son equipos y épocas en los que
 * esas personas coincidieron. Datos revisados a diciembre de 2026: conviene validarlos con una fuente antes de publicar.
 */
(() => {
  const POS = ["ARQ", "DEF", "MED", "EXT", "DEL"];
  const POS_NAME = { ARQ: "Arquero", DEF: "Defensor", MED: "Mediocampista", EXT: "Extremo", DEL: "Delantero" };

  // [nombre, posición, valoración de juego, nacionalidad, clubes, etiquetas]. wc22 = campeón del mundo 2022, wc = campeón del mundo, lib = ganó la Libertadores.
  const P = [
    ["Emiliano Martínez", "ARQ", 88, "ARG", ["Arsenal", "Aston Villa"], ["wc22", "wc"]],
    ["Franco Armani", "ARQ", 80, "ARG", ["River"], ["lib", "wc22", "wc"]],
    ["Gerónimo Rulli", "ARQ", 76, "ARG", ["Estudiantes", "Real Sociedad", "Villarreal"], ["wc22", "wc"]],
    ["Alisson", "ARQ", 90, "BRA", ["Internacional", "Roma", "Liverpool"], []],
    ["Ederson", "ARQ", 88, "BRA", ["Benfica", "Manchester City"], []],
    ["Manuel Neuer", "ARQ", 92, "ALE", ["Schalke", "Bayern Múnich"], ["wc"]],
    ["Iker Casillas", "ARQ", 92, "ESP", ["Real Madrid", "Porto"], ["wc"]],
    ["Gianluigi Buffon", "ARQ", 92, "ITA", ["Parma", "Juventus", "PSG"], ["wc"]],
    ["Cristian Romero", "DEF", 87, "ARG", ["Belgrano", "Genoa", "Juventus", "Atalanta", "Tottenham"], ["wc22", "wc"]],
    ["Nicolás Otamendi", "DEF", 83, "ARG", ["Vélez", "Porto", "Valencia", "Manchester City", "Benfica"], ["wc22", "wc"]],
    ["Lisandro Martínez", "DEF", 85, "ARG", ["Defensa y Justicia", "Ajax", "Manchester United"], ["wc22", "wc"]],
    ["Nahuel Molina", "DEF", 79, "ARG", ["Boca", "Udinese", "Atlético Madrid"], ["wc22", "wc"]],
    ["Nicolás Tagliafico", "DEF", 78, "ARG", ["Banfield", "Independiente", "Ajax", "Lyon"], ["wc22", "wc"]],
    ["Gonzalo Montiel", "DEF", 77, "ARG", ["River", "Sevilla"], ["wc22", "wc", "lib"]],
    ["Sergio Ramos", "DEF", 91, "ESP", ["Sevilla", "Real Madrid", "PSG"], ["wc"]],
    ["Virgil van Dijk", "DEF", 90, "NED", ["Celtic", "Southampton", "Liverpool"], []],
    ["Cafu", "DEF", 90, "BRA", ["São Paulo", "Roma", "Milan"], ["wc", "lib"]],
    ["Roberto Carlos", "DEF", 90, "BRA", ["Palmeiras", "Inter", "Real Madrid", "Fenerbahçe"], ["wc"]],
    ["Rodrigo De Paul", "MED", 84, "ARG", ["Racing", "Valencia", "Udinese", "Atlético Madrid"], ["wc22", "wc"]],
    ["Enzo Fernández", "MED", 83, "ARG", ["River", "Benfica", "Chelsea"], ["wc22", "wc"]],
    ["Alexis Mac Allister", "MED", 85, "ARG", ["Argentinos", "Boca", "Brighton", "Liverpool"], ["wc22", "wc"]],
    ["Leandro Paredes", "MED", 79, "ARG", ["Boca", "Roma", "Zenit", "PSG", "Juventus"], ["wc22", "wc"]],
    ["Exequiel Palacios", "MED", 79, "ARG", ["River", "Bayer Leverkusen"], ["wc22", "wc", "lib"]],
    ["Juan Román Riquelme", "MED", 90, "ARG", ["Boca", "Barcelona", "Villarreal"], ["lib"]],
    ["Fernando Gago", "MED", 80, "ARG", ["Boca", "Real Madrid", "Roma", "Valencia", "Vélez"], ["lib"]],
    ["Diego Maradona", "MED", 96, "ARG", ["Argentinos", "Boca", "Barcelona", "Napoli", "Sevilla", "Newell's"], ["wc"]],
    ["Luka Modrić", "MED", 91, "CRO", ["Dinamo Zagreb", "Tottenham", "Real Madrid"], []],
    ["Xavi", "MED", 92, "ESP", ["Barcelona"], ["wc"]],
    ["Andrés Iniesta", "MED", 93, "ESP", ["Barcelona", "Vissel Kobe"], ["wc"]],
    ["Zinedine Zidane", "MED", 94, "FRA", ["Cannes", "Bordeaux", "Juventus", "Real Madrid"], ["wc"]],
    ["Casemiro", "MED", 87, "BRA", ["São Paulo", "Real Madrid", "Manchester United"], []],
    ["Ángel Di María", "EXT", 88, "ARG", ["Rosario Central", "Benfica", "Real Madrid", "Manchester United", "PSG", "Juventus"], ["wc22", "wc"]],
    ["Papu Gómez", "EXT", 80, "ARG", ["Arsenal de Sarandí", "San Lorenzo", "Atalanta", "Sevilla"], ["wc22", "wc"]],
    ["Ángel Correa", "EXT", 79, "ARG", ["San Lorenzo", "Atlético Madrid"], ["wc22", "wc"]],
    ["Thiago Almada", "EXT", 78, "ARG", ["Vélez", "Atlanta United"], ["wc22", "wc"]],
    ["Marcos Acuña", "EXT", 79, "ARG", ["Racing", "Sporting CP", "Sevilla"], ["wc22", "wc"]],
    ["Neymar", "EXT", 91, "BRA", ["Santos", "Barcelona", "PSG", "Al-Hilal"], ["lib"]],
    ["Ronaldinho", "EXT", 92, "BRA", ["Grêmio", "PSG", "Barcelona", "Milan", "Atlético Mineiro"], ["wc", "lib"]],
    ["Antoine Griezmann", "EXT", 88, "FRA", ["Real Sociedad", "Atlético Madrid", "Barcelona"], ["wc"]],
    ["Lionel Messi", "DEL", 96, "ARG", ["Barcelona", "PSG", "Inter Miami"], ["wc22", "wc"]],
    ["Julián Álvarez", "DEL", 86, "ARG", ["River", "Manchester City"], ["wc22", "wc"]],
    ["Lautaro Martínez", "DEL", 87, "ARG", ["Racing", "Inter"], ["wc22", "wc"]],
    ["Paulo Dybala", "DEL", 85, "ARG", ["Instituto", "Palermo", "Juventus", "Roma"], ["wc22", "wc"]],
    ["Martín Palermo", "DEL", 80, "ARG", ["Estudiantes", "Boca", "Villarreal"], ["lib"]],
    ["Carlos Tevez", "DEL", 86, "ARG", ["Boca", "Corinthians", "West Ham", "Manchester United", "Manchester City", "Juventus"], ["lib"]],
    ["Sergio Agüero", "DEL", 90, "ARG", ["Independiente", "Atlético Madrid", "Manchester City", "Barcelona"], []],
    ["Gabriel Batistuta", "DEL", 90, "ARG", ["Newell's", "River", "Boca", "Fiorentina", "Roma", "Inter"], []],
    ["Kylian Mbappé", "DEL", 94, "FRA", ["Monaco", "PSG", "Real Madrid"], ["wc"]],
    ["Cristiano Ronaldo", "DEL", 95, "POR", ["Sporting CP", "Manchester United", "Real Madrid", "Juventus", "Al-Nassr"], []],
    ["Luis Suárez", "DEL", 90, "URU", ["Nacional", "Ajax", "Liverpool", "Barcelona", "Atlético Madrid"], []],
    ["Ronaldo Nazário", "DEL", 95, "BRA", ["Cruzeiro", "PSV", "Barcelona", "Inter", "Real Madrid", "Milan", "Corinthians"], ["wc"]]
  ].map(([name, pos, rating, nat, clubs, tags]) => ({ name, pos, rating, nat, clubs, tags }));

  const PREMIER = ["Arsenal", "Aston Villa", "Brighton", "Chelsea", "Liverpool", "Manchester City", "Manchester United", "Tottenham", "West Ham", "Southampton"];

  // Equipos y épocas en los que las personas coincidieron. Un par de la lista suma sus puntos de química.
  const GROUPS = [
    { name: "Campeones del mundo 2022", pts: 10, members: P.filter(p => p.tags.includes("wc22")).map(p => p.name) },
    { name: "Boca, Libertadores 2007", pts: 15, members: ["Juan Román Riquelme", "Martín Palermo", "Fernando Gago"] },
    { name: "Barcelona 2009–2011", pts: 15, members: ["Lionel Messi", "Xavi", "Andrés Iniesta"] },
    { name: "Barcelona 2014–2017", pts: 15, members: ["Lionel Messi", "Neymar", "Luis Suárez"] },
    { name: "PSG 2021–2022", pts: 15, members: ["Lionel Messi", "Neymar", "Kylian Mbappé", "Ángel Di María", "Leandro Paredes"] },
    { name: "Real Madrid 2013–2014", pts: 15, members: ["Cristiano Ronaldo", "Sergio Ramos", "Iker Casillas", "Luka Modrić", "Ángel Di María", "Casemiro"] },
    { name: "Juventus 2019–2021", pts: 15, members: ["Cristiano Ronaldo", "Paulo Dybala", "Gianluigi Buffon"] },
    { name: "Manchester City 2022–2023", pts: 15, members: ["Julián Álvarez", "Ederson"] },
    { name: "Liverpool 2023–2024", pts: 15, members: ["Alisson", "Virgil van Dijk", "Alexis Mac Allister"] },
    { name: "River 2019–2020", pts: 15, members: ["Franco Armani", "Gonzalo Montiel", "Exequiel Palacios", "Julián Álvarez"] },
    { name: "Brasil, Mundial 2002", pts: 10, members: ["Ronaldo Nazário", "Ronaldinho", "Cafu", "Roberto Carlos"] },
    { name: "España, Mundial 2010", pts: 10, members: ["Iker Casillas", "Sergio Ramos", "Xavi", "Andrés Iniesta"] },
    { name: "Francia, Mundial 2018", pts: 10, members: ["Kylian Mbappé", "Antoine Griezmann"] }
  ];

  const MANDATES = [
    { text: "Tener al menos 3 campeones del mundo 2022.", ok: r => count(r, p => p.tags.includes("wc22")) >= 3 },
    { text: "Tener al menos 2 ganadores de la Copa Libertadores.", ok: r => count(r, p => p.tags.includes("lib")) >= 2 },
    { text: "No tener a nadie que haya pasado por el Real Madrid.", ok: r => count(r, p => p.clubs.includes("Real Madrid")) === 0 },
    { text: "Tener al menos 4 argentinos.", ok: r => count(r, p => p.nat === "ARG") >= 4 },
    { text: "Tener al menos 2 jugadores que pasaron por el Barcelona.", ok: r => count(r, p => p.clubs.includes("Barcelona")) >= 2 },
    { text: "Tener al menos 2 brasileños.", ok: r => count(r, p => p.nat === "BRA") >= 2 },
    { text: "Gastar $60M o menos en total.", ok: (r, spent) => spent <= 60 },
    { text: "Tener al menos 3 con pasado en la Premier League.", ok: r => count(r, p => p.clubs.some(c => PREMIER.includes(c))) >= 3 },
    { text: "Tener al menos 2 campeones del mundo, de cualquier Mundial.", ok: r => count(r, p => p.tags.includes("wc")) >= 2 },
    { text: "Tener al menos 2 que hayan jugado en Boca.", ok: r => count(r, p => p.clubs.includes("Boca")) >= 2 },
    { text: "Tener al menos 2 que hayan jugado en River.", ok: r => count(r, p => p.clubs.includes("River")) >= 2 },
    { text: "No tener a nadie con valoración mayor a 90.", ok: r => count(r, p => p.rating > 90) === 0 },
    { text: "Tener al menos 2 que hayan jugado en el PSG.", ok: r => count(r, p => p.clubs.includes("PSG")) >= 2 },
    { text: "Tener al menos 3 nacionalidades diferentes y gastar hasta $80M.", ok: (r, spent) => new Set(r.map(item => P[item.id].nat)).size >= 3 && spent <= 80 },
    { text: "Tener un campeón del mundo en defensa y otro en el mediocampo.", ok: r => ["DEF", "MED"].every(pos => count(r, p => p.pos === pos && p.tags.includes("wc")) > 0) },
    { text: "Completá cinco puestos y juntá al menos 20 puntos de química.", ok: r => r.length === 5 && chemistry(r).total >= 20 },
    { text: "Comprá al menos un futbolista que pasó por Boca y otro que pasó por River, con un gasto de hasta $75M.", ok: (r, spent) => ["Boca", "River"].every(club => count(r, p => p.clubs.includes(club)) >= 1) && spent <= 75 },
    { text: "Tener tres nacionalidades y guardar al menos $30M del presupuesto original.", ok: (r, spent) => new Set(r.map(item => P[item.id].nat)).size >= 3 && spent <= 70 }
  ];

  const count = (roster, test) => roster.filter(item => item && test(P[item.id])).length;
  const money = value => "$" + value + "M";

  function chemistry(roster) {
    const names = roster.filter(Boolean).map(item => P[item.id].name);
    let total = 0;
    const links = [];
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const best = GROUPS.filter(g => g.members.includes(names[i]) && g.members.includes(names[j])).sort((a, b) => b.pts - a.pts)[0];
        if (best) {
          total += best.pts;
          links.push(names[i] + " + " + names[j] + " (" + best.name + ")");
        }
      }
    }
    return { total, links };
  }

  const openSlots = (s, seat) => s.roster[seat].filter(slot => !slot).length;
  const spent = (s, seat) => s.roster[seat].reduce((sum, slot) => sum + (slot ? slot.price : 0), 0);

  function canBid(s, seat, price) {
    const lot = P[s.lots[s.lot]];
    const slot = POS.indexOf(lot.pos);
    if (s.roster[seat][slot]) return false;
    return s.scores[seat] - price >= openSlots(s, seat) - 1;
  }

  function nextLot(s) {
    s.lot++;
    s.bid = 0;
    s.bidder = null;
    s.until = 0;
    s.result = null;
    if (s.lot >= s.lots.length || s.roster.every(r => r.every(Boolean))) {
      finish(s);
      return;
    }
    if (!s.tradeDone && s.roster.flat().filter(Boolean).length >= Math.floor(s.players.length * 5 / 2)) {
      s.phase = "trade";
      return;
    }
    if (s.lot % 9 === 8) {
      const poorest = s.scores.indexOf(Math.min(...s.scores));
      s.scores[poorest] += 8;
      s.event = "Inyección de Sponsor: " + s.players[poorest] + " cobra $8M por ser quien menos presupuesto tiene.";
      s.phase = "event";
      return;
    }
    s.phase = "lot";
  }

  function finish(s) {
    s.phase = "end";
    const n = s.players.length;
    s.report = s.players.map((_, seat) => {
      const roster = s.roster[seat];
      const base = roster.reduce((sum, slot) => sum + (slot ? P[slot.id].rating : 0), 0);
      const chem = chemistry(roster);
      const empty = roster.filter(slot => !slot).length;
      const total = spent(s, seat);
      const mandate = MANDATES[s.mandates[seat]].ok(roster.filter(Boolean), total);
      const saving = Math.min(15, Math.max(0, s.scores[seat]));
      return {
        base, chem, empty, mandate, saving: Math.floor(saving),
        total: base + chem.total + (mandate ? 85 : -40) + Math.floor(saving) - empty * 70
      };
    });
    s.finalScores = s.report.map(row => row.total);
    s.scores = s.finalScores.slice();
    s.done = true;
    return n;
  }

  function rosterTable(s) {
    return `<details><summary>Planteles y presupuestos</summary><table class="mini-table"><thead><tr><th>Mánager</th>${POS.map(p => `<th>${p}</th>`).join("")}<th>Caja</th></tr></thead><tbody>
      ${s.players.map((name, seat) => `<tr><th>${Kit.esc(name)}</th>${s.roster[seat].map(slot => `<td>${slot ? Kit.esc(P[slot.id].name) + " " + money(slot.price) : "—"}</td>`).join("")}<td>${money(s.scores[seat])}</td></tr>`).join("")}
    </tbody></table></details>`;
  }

  Kit.register({
    id: "mercado-pases", title: "Mercado de Pases: Clausura", category: "Fútbol", color: "#ffad97", glyph: "⚽",
    min: 3, max: 8, time: "20–30 min", device: "1 celu en el centro",
    summary: "Cada uno es mánager: armá 5 puestos pujando contra tus amigos mientras cumplís un mandato secreto de la directiva.",
    rules: [
      "Cada mánager tiene $100M y 5 puestos: arquero, defensor, mediocampista, extremo y delantero. El celu queda en el centro. Cada jugador sale a subasta y se puja tocando tu nombre. Cada puja reinicia un reloj de 8 segundos.",
      "Tenés que reservar $1M por cada puesto que te falte. A mitad del mercado hay una ventana de trueque y cada mánager puede rescindir un contrato una vez. Algunos lotes son sobres misteriosos con tres pistas.",
      "Al final se suman las valoraciones (puntaje de juego, no oficial), +15 por cada par que jugó junto en un equipo real (+10 si fueron campeones del mundo juntos), +85 o −40 por el mandato secreto, +1 por cada $1M sobrante (hasta 15) y −70 por puesto vacío."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      const n = players.length;
      s.scores = players.map(() => 100);
      s.roster = players.map(() => POS.map(() => null));
      s.comodin = players.map(() => true);
      s.mandates = Kit.drawIndexes(s, "mandatos", MANDATES, n);
      const byPos = POS.map(pos => Kit.shuffle(P.map((p, i) => i).filter(i => P[i].pos === pos), r));
      s.lots = [];
      for (let k = 0; k < n + 1; k++) POS.forEach((_, pi) => { if (byPos[pi][k] !== undefined) s.lots.push(byPos[pi][k]); });
      s.lot = -1;
      s.tradeDone = false;
      s.phase = "mandate";
      s.cursor = 0;
      s.bid = 0;
      s.bidder = null;
      s.until = 0;
      return s;
    },

    view(s) {
      const n = s.players.length;
      const progress = { cur: Math.max(1, Math.min(s.lot + 1, s.lots.length)), total: s.lots.length, label: "Lote" };
      if (s.phase === "mandate") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Mandato secreto", private: seat,
          body: `${Kit.callout("Tu mandato de directiva", MANDATES[s.mandates[seat]].text)}${Kit.helper("Cumplirlo suma 85 puntos. Incumplirlo resta 40. Los demás no lo ven hasta el final.")}
            <div>${Kit.btn("Entendido", "ack")}</div>`
        };
      }
      if (s.phase === "event") {
        return { title: "Evento de mercado", tag: "Sponsor", progress, body: `${Kit.callout("", s.event)}${rosterTable(s)}<div>${Kit.btn("Seguir", "go")}</div>` };
      }
      if (s.phase === "trade") {
        const seatOpts = s.players.map((name, seat) => ({ value: seat, label: name }));
        return {
          title: "Ventana de trueque", tag: "Mitad del mercado", progress, wide: true,
          body: `${Kit.helper("Un mánager puede cambiarle un jugador a otro (misma posición) o usar su Comodín de Rescisión: devuelve un contrato y recupera el 70 % de lo pagado.")}${rosterTable(s)}
            ${Kit.form("swap", `${Kit.choices("a", "Mánager A", seatOpts)}${Kit.choices("b", "Mánager B", seatOpts)}${Kit.choices("pos", "Posición", POS.map(p => ({ value: p, label: POS_NAME[p] })))}`, "Intercambiar", "")}
            ${Kit.form("rescind", `${Kit.choices("a", "Quién rescinde", s.players.map((name, seat) => ({ value: seat, label: name + (s.comodin[seat] ? "" : " (ya usó el comodín)") })))}${Kit.choices("pos", "Contrato", POS.map(p => ({ value: p, label: POS_NAME[p] })))}`, "Rescindir contrato")}
            <div>${Kit.btn("Cerrar la ventana", "trade-done")}</div>`
        };
      }
      if (s.phase === "end") return { title: "Cierre del mercado", tag: "Auditoría", body: "" };
      const lot = P[s.lots[s.lot]];
      const hidden = s.lot % 6 === 5 && s.phase !== "sold";
      const hint = hidden ? `<ul class="panel-lines"><li>Posición: ${POS_NAME[lot.pos]}</li><li>Nacionalidad: ${lot.nat}</li><li>Pasó por: ${Kit.esc(lot.clubs[lot.clubs.length - 1])}</li><li>Valoración: entre ${Math.floor(lot.rating / 5) * 5} y ${Math.floor(lot.rating / 5) * 5 + 4}</li></ul>` :
        `<p class="big-word">${Kit.esc(lot.name)}</p><p class="helper">${POS_NAME[lot.pos]} · ${lot.nat} · Valoración ${lot.rating}<br>Jugó en: ${Kit.esc(lot.clubs.join(", "))}</p>`;
      const title = hidden ? "Sobre misterioso" : lot.name;
      if (s.phase === "lot") {
        return {
          title, tag: POS_NAME[lot.pos], progress, wide: true,
          body: `${hint}${rosterTable(s)}<div>${Kit.btn("Abrir la subasta", "open")}</div>`
        };
      }
      if (s.phase === "bid") {
        const eligible = s.players.map((name, seat) => ({ name, seat })).filter(row => canBid(s, row.seat, s.bid + 1));
        const buttons = eligible.map(row => `<div class="dialog-actions"><span class="token">${Kit.esc(row.name)} · ${money(s.scores[row.seat])}</span>
          ${Kit.btn("+1", "bid", row.seat + ":1", "outline")}${canBid(s, row.seat, s.bid + 5) ? Kit.btn("+5", "bid", row.seat + ":5", "outline") : ""}</div>`).join("");
        return {
          title, tag: "En subasta · " + POS_NAME[lot.pos], progress, wide: true,
          body: `${hint}<p class="big-number">${money(s.bid)}</p>
            <p class="helper">${s.bidder != null ? "Va ganando " + Kit.esc(s.players[s.bidder]) : "Todavía no hay ofertas"} · cierra en <strong><span data-until="${s.until}" data-expire="close">0:08</span></strong></p>
            ${buttons || Kit.helper("Nadie puede pujar por este lote.")}
            <div>${Kit.btn("Cerrar ya", "close", "", "clear")}</div>`
        };
      }
      const r = s.result;
      return {
        title: r.bidder == null ? "Sin ofertas" : lot.name + " → " + s.players[r.bidder], tag: "Resultado", progress, wide: true,
        body: `${r.bidder == null ? Kit.helper("Nadie ofertó. " + lot.name + " queda libre y sale del mercado.") : Kit.callout("Fichaje", s.players[r.bidder] + " paga " + money(r.price) + " por " + lot.name + " (" + lot.rating + ").")}
          ${rosterTable(s)}<div>${Kit.btn("Siguiente lote", "next")}</div>`
      };
    },

    act(s, name, value) {
      const n = s.players.length;
      if (name === "ack" && s.phase === "mandate") {
        s.cursor++;
        if (s.cursor >= n) {
          s.phase = "lot";
          s.lot = 0;
        }
      } else if (name === "go" && s.phase === "event") s.phase = "lot";
      else if (name === "open" && s.phase === "lot") {
        s.phase = "bid";
        s.until = Date.now() + 12000;
      } else if (name === "bid" && s.phase === "bid") {
        const [seatText, stepText] = String(value).split(":");
        const seat = Number(seatText);
        const price = s.bid + Number(stepText);
        if (!Number.isInteger(seat) || seat < 0 || seat >= n || ![1, 5].includes(Number(stepText))) return "Oferta inválida.";
        if (!canBid(s, seat, price)) return s.players[seat] + " no puede ofertar eso.";
        s.bid = price;
        s.bidder = seat;
        s.until = Date.now() + 8000;
        s.stay = true;
      } else if (name === "close" && s.phase === "bid") {
        const lot = P[s.lots[s.lot]];
        s.result = { bidder: s.bidder, price: s.bid };
        if (s.bidder != null) {
          s.roster[s.bidder][POS.indexOf(lot.pos)] = { id: s.lots[s.lot], price: s.bid };
          s.scores[s.bidder] -= s.bid;
        }
        s.phase = "sold";
      } else if (name === "next" && s.phase === "sold") nextLot(s);
      else if (name === "swap" && s.phase === "trade") {
        const a = Number(value.a), b = Number(value.b), slot = POS.indexOf(value.pos);
        if (!(a >= 0 && b >= 0 && a < n && b < n) || slot < 0) return "Elegí los dos mánagers y la posición.";
        if (a === b) return "Elegí dos mánagers distintos.";
        if (!s.roster[a][slot] || !s.roster[b][slot]) return "Los dos necesitan tener un jugador en esa posición.";
        [s.roster[a][slot], s.roster[b][slot]] = [s.roster[b][slot], s.roster[a][slot]];
        s.stay = true;
      } else if (name === "rescind" && s.phase === "trade") {
        const a = Number(value.a), slot = POS.indexOf(value.pos);
        if (!(a >= 0 && a < n) || slot < 0) return "Elegí al mánager y el contrato.";
        if (!s.comodin[a]) return "Ese mánager ya usó su comodín.";
        if (!s.roster[a][slot]) return "No tiene un jugador en esa posición.";
        s.scores[a] += Math.floor(s.roster[a][slot].price * 0.7);
        s.roster[a][slot] = null;
        s.comodin[a] = false;
        s.stay = true;
      } else if (name === "trade-done" && s.phase === "trade") {
        s.tradeDone = true;
        s.phase = "lot";
      } else return "Ese paso no está disponible.";
      return "";
    },

    final(s) {
      return `<p class="helper">Mandatos y cuentas finales. Los puntos de valoración son de juego, no oficiales.</p>
        <ul class="result-list">${s.players.map((name, seat) => {
          const row = s.report[seat];
          const plantel = s.roster[seat].map(slot => slot ? P[slot.id].name : "vacío").join(" · ");
          return `<li><span><strong>${Kit.esc(name)}</strong><small>${Kit.esc(plantel)}</small>
            <small>Mandato: ${Kit.esc(MANDATES[s.mandates[seat]].text)} ${row.mandate ? "Cumplido (+85)" : "Incumplido (−40)"}</small>
            <small>Valoración ${row.base} · Química ${row.chem.total}${row.chem.links.length ? " (" + Kit.esc(row.chem.links.join("; ")) + ")" : ""} · Ahorro +${row.saving}${row.empty ? " · Vacíos −" + row.empty * 70 : ""}</small></span>
            <span class="points">${row.total}</span></li>`;
        }).join("")}</ul>`;
    },

    auto(s, r) {
      if (s.phase === "mandate") return ["ack", ""];
      if (s.phase === "event") return ["go", ""];
      if (s.phase === "trade") {
        const holders = s.players.map((_, seat) => seat).filter(seat => s.roster[seat][4]);
        return r() < 0.5 && holders.length > 1 ? ["swap", { a: String(holders[0]), b: String(holders[1]), pos: "DEL" }] : ["trade-done", ""];
      }
      if (s.phase === "lot") return ["open", ""];
      if (s.phase === "bid") {
        const eligible = s.players.map((_, seat) => seat).filter(seat => canBid(s, seat, s.bid + 1));
        if (eligible.length && s.bid < 30 && r() < 0.8) return ["bid", Kit.pick(eligible, r) + ":1"];
        return ["close", ""];
      }
      return ["next", ""];
    }
  });
})();

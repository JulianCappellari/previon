"use strict";

/* Lo Saco en 3: se subasta con cuántos clubes de una trayectoria se anima cada uno a adivinar al futbolista. */
(() => {
  // Trayectorias ampliamente documentadas (clubes principales, orden cronológico). Verificar con fuente antes de publicar.
  const CARDS = [
    ["Lionel Messi", ["Newell's Old Boys", "FC Barcelona", "Paris Saint-Germain", "Inter Miami"]],
    ["Juan Román Riquelme", ["Boca Juniors", "FC Barcelona", "Villarreal", "Boca Juniors", "Argentinos Juniors"]],
    ["Gabriel Batistuta", ["Newell's Old Boys", "River Plate", "Boca Juniors", "Fiorentina", "Roma", "Inter", "Al-Arabi"]],
    ["Carlos Tevez", ["Boca Juniors", "Corinthians", "West Ham", "Manchester United", "Manchester City", "Juventus", "Boca Juniors"]],
    ["Ángel Di María", ["Rosario Central", "Benfica", "Real Madrid", "Manchester United", "Paris Saint-Germain", "Juventus", "Benfica", "Rosario Central"]],
    ["Cristiano Ronaldo", ["Sporting CP", "Manchester United", "Real Madrid", "Juventus", "Manchester United", "Al-Nassr"]],
    ["Zlatan Ibrahimović", ["Malmö FF", "Ajax", "Juventus", "Inter", "FC Barcelona", "Milan", "Paris Saint-Germain", "Manchester United", "LA Galaxy", "Milan"]],
    ["Neymar", ["Santos", "FC Barcelona", "Paris Saint-Germain", "Al-Hilal", "Santos"]],
    ["Javier Mascherano", ["River Plate", "Corinthians", "West Ham", "Liverpool", "FC Barcelona", "Hebei China Fortune", "Estudiantes de La Plata"]],
    ["Sergio Agüero", ["Independiente", "Atlético de Madrid", "Manchester City", "FC Barcelona"]],
    ["Luis Suárez", ["Nacional", "Groningen", "Ajax", "Liverpool", "FC Barcelona", "Atlético de Madrid", "Nacional", "Grêmio", "Inter Miami"]],
    ["Thierry Henry", ["Mónaco", "Juventus", "Arsenal", "FC Barcelona", "New York Red Bulls"]],
    ["Kaká", ["São Paulo", "Milan", "Real Madrid", "Milan", "Orlando City"]],
    ["Ronaldo Nazário", ["Cruzeiro", "PSV", "FC Barcelona", "Inter", "Real Madrid", "Milan", "Corinthians"]],
    ["Zinedine Zidane", ["Cannes", "Burdeos", "Juventus", "Real Madrid"]],
    ["Ronaldinho", ["Grêmio", "Paris Saint-Germain", "FC Barcelona", "Milan", "Flamengo", "Atlético Mineiro", "Querétaro", "Fluminense"]],
    ["David Beckham", ["Manchester United", "Real Madrid", "LA Galaxy", "Milan", "Paris Saint-Germain"]],
    ["Samuel Eto'o", ["Mallorca", "FC Barcelona", "Inter", "Anzhi", "Chelsea", "Everton", "Sampdoria", "Antalyaspor"]],
    ["Didier Drogba", ["Le Mans", "Guingamp", "Marsella", "Chelsea", "Shanghai Shenhua", "Galatasaray", "Chelsea", "Montreal Impact"]],
    ["Mohamed Salah", ["El Mokawloon", "Basilea", "Chelsea", "Fiorentina", "Roma", "Liverpool"]],
    ["Son Heung-min", ["Hamburgo", "Bayer Leverkusen", "Tottenham"]],
    ["Kylian Mbappé", ["Mónaco", "Paris Saint-Germain", "Real Madrid"]],
    ["Erling Haaland", ["Bryne", "Molde", "Red Bull Salzburgo", "Borussia Dortmund", "Manchester City"]],
    ["Sergio Ramos", ["Sevilla", "Real Madrid", "Paris Saint-Germain", "Sevilla"]],
    ["Xavi Hernández", ["FC Barcelona", "Al Sadd"]],
    ["Andrés Iniesta", ["FC Barcelona", "Vissel Kobe", "Emirates Club"]],
    ["Andrea Pirlo", ["Brescia", "Inter", "Milan", "Juventus", "New York City FC"]],
    ["Alessandro Del Piero", ["Padova", "Juventus", "Sídney FC", "Delhi Dynamos"]],
    ["Franz Beckenbauer", ["Bayern Múnich", "New York Cosmos", "Hamburgo", "New York Cosmos"]],
    ["Johan Cruyff", ["Ajax", "FC Barcelona", "Los Angeles Aztecs", "Washington Diplomats", "Levante", "Ajax", "Feyenoord"]],
    ["Michel Platini", ["Nancy", "Saint-Étienne", "Juventus"]],
    ["Lothar Matthäus", ["Borussia Mönchengladbach", "Bayern Múnich", "Inter", "Bayern Múnich", "MetroStars"]],
    ["Roberto Carlos", ["União São João", "Palmeiras", "Inter", "Real Madrid", "Fenerbahçe", "Corinthians", "Anzhi"]],
    ["Cafu", ["São Paulo", "Real Zaragoza", "Palmeiras", "Roma", "Milan"]],
    ["Kevin De Bruyne", ["Genk", "Chelsea", "Werder Bremen", "Wolfsburgo", "Manchester City"]],
    ["Luka Modrić", ["Dinamo Zagreb", "Tottenham", "Real Madrid"]],
    ["Eden Hazard", ["Lille", "Chelsea", "Real Madrid"]],
    ["Gareth Bale", ["Southampton", "Tottenham", "Real Madrid", "Tottenham", "Los Angeles FC"]],
    ["Robert Lewandowski", ["Lech Poznań", "Borussia Dortmund", "Bayern Múnich", "FC Barcelona"]],
    ["Mesut Özil", ["Schalke 04", "Werder Bremen", "Real Madrid", "Arsenal", "Fenerbahçe", "Başakşehir"]],
    ["Paulo Dybala", ["Instituto", "Palermo", "Juventus", "Roma"]],
    ["Radamel Falcao", ["River Plate", "Porto", "Atlético de Madrid", "Mónaco", "Galatasaray", "Rayo Vallecano"]],
    ["Luís Figo", ["Sporting CP", "FC Barcelona", "Real Madrid", "Inter"]],
    ["Rivaldo", ["Mogi Mirim", "Corinthians", "Palmeiras", "Deportivo La Coruña", "FC Barcelona", "Milan", "Olympiacos"]],
    ["Hernán Crespo", ["River Plate", "Parma", "Lazio", "Inter", "Chelsea", "Milan", "Genoa", "Parma"]],
    ["Juan Sebastián Verón", ["Estudiantes", "Boca Juniors", "Sampdoria", "Parma", "Lazio", "Manchester United", "Chelsea", "Inter", "Estudiantes"]],
    ["Walter Samuel", ["Newell's Old Boys", "Boca Juniors", "Roma", "Real Madrid", "Inter", "Basilea"]],
    ["Diego Milito", ["Racing", "Genoa", "Real Zaragoza", "Genoa", "Inter", "Racing"]],
    ["Esteban Cambiasso", ["River Plate", "Real Madrid", "Inter", "Leicester City", "Olympiacos"]],
    ["Fernando Redondo", ["Argentinos Juniors", "Tenerife", "Real Madrid", "Milan"]],
    ["Mario Kempes", ["Instituto", "Rosario Central", "Valencia", "River Plate", "Valencia"]],
    ["Alfredo Di Stéfano", ["River Plate", "Millonarios", "Real Madrid", "Espanyol"]],
    ["Michael Laudrup", ["Brøndby", "Lazio", "Juventus", "FC Barcelona", "Real Madrid", "Vissel Kobe", "Ajax"]]
  ];
  Kit.footballCareers = CARDS;
  const ROUNDS = 5;
  const orders = ["Del comienzo al final", "Del final al comienzo", "Desde el centro hacia los extremos"];
  const revealed = (clubs, style) => style === 1 ? clubs.slice().reverse() : style === 2 ?
    clubs.map((club, i) => ({ club, i })).sort((a, b) => Math.abs(a.i - (clubs.length - 1) / 2) - Math.abs(b.i - (clubs.length - 1) / 2)).map(row => row.club) : clubs;

  // La app juzga el nombre: acepta el nombre completo, el apellido o el nombre artístico, con tolerancia a un error de tipeo.
  const key = value => Kit.norm(value).replace(/[^a-z0-9ñ ]/g, "").replace(/\s+/g, " ").trim();
  const near = (a, b) => {
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 6 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, miss = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++miss > 1) return false;
      if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
    }
    return miss + (a.length - i) + (b.length - j) <= 1;
  };
  const accepts = (name, guess) => {
    const g = key(guess), full = key(name), parts = full.split(" ");
    if (!g) return false;
    const aliases = new Set([full, parts.at(-1), parts.slice(-2).join(" ")]);
    if (parts.length === 2 && ["ronaldo nazario", "cristiano ronaldo"].indexOf(full) < 0) aliases.add(parts[0] + " " + parts[1]);
    return [...aliases].some(a => a.length >= 4 && near(g, a));
  };

  function startRound(s) {
    s.card = s.order[s.round];
    Kit.showDraw(s, "trayectorias", s.round);
    s.direction = Kit.take(s, "apertura-de-trayectoria", [0, 1, 2]);
    s.bids = []; s.cursor = 0; s.phase = "bid"; s.attempts = [];
  }

  Kit.register({
    id: "lo-saco-en-3", title: "Lo Saco en 3", category: "Fútbol", color: "#d8f0e4", glyph: "⚽",
    min: 3, max: 10, time: "5–10 min", device: "1 celu que se pasa",
    summary: "Subastás con cuántos clubes de la trayectoria de un futbolista necesitás ver para adivinar quién es.",
    rules: [
      "La ronda anuncia desde dónde se empiezan a mostrar los clubes de una trayectoria. Sin ver todavía el nombre, apostá en privado cuántos clubes necesitás para reconocer al futbolista.",
      "La apuesta más baja tiene el primer intento. Esa persona ve solo los clubes que pidió y escribe el nombre; la app verifica si acertó. Pedir menos pistas aumenta el premio por acertar.",
      "Si falla, pierde un punto y se prueba la siguiente apuesta más baja. Si nadie acierta, se revela la trayectoria seleccionada y se cierra la ronda sin premio.",
      "Son cinco rondas. Los clubes mostrados son un recorte de cada carrera. Gana quien sume más puntos."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.order = Kit.planIndexes(s, "trayectorias", CARDS, ROUNDS);
      s.round = 0;
      startRound(s);
      return s;
    },

    view(s) {
      const n = s.players.length, progress = { cur: s.round + 1, total: ROUNDS, label: "Ronda" };
      const [name, clubs] = CARDS[s.card];
      if (s.phase === "bid") {
        const seat = s.cursor;
        return {
          title: s.players[seat], tag: "Tu apuesta", progress, private: seat,
          body: `${Kit.helper("La trayectoria tiene " + clubs.length + " clubes. Pistas · " + orders[s.direction ?? 0] + ".")}${Kit.form("bid", Kit.choices("b", "Clubes que necesito ver", clubs.map((_, i) => ({ value: i + 1, label: String(i + 1) })), undefined, true), "Apostar")}`
        };
      }
      if (s.phase === "guess") {
        const seat = s.bidder, b = s.bids[seat];
        return {
          title: s.players[seat], tag: "Apostaste " + b + " club" + (b > 1 ? "es" : ""), progress,
          body: `${Kit.callout(orders[s.direction ?? 0], revealed(clubs, s.direction).slice(0, b).join(" → "))}${Kit.helper("Escribí el nombre (alcanza con el apellido). La app juzga el acierto.")}
            ${Kit.form("say", Kit.field("g", "¿Quién es?"), "Responder", Kit.btn("No sé", "no", "", "clear"))}`
        };
      }
      return {
        title: "Era " + name, tag: "Fin de la ronda", progress,
        body: `${Kit.callout("Trayectoria completa", clubs.join(" → "))}${Kit.helper(s.msg)}<div>${Kit.btn(s.round + 1 >= ROUNDS ? "Terminar" : "Siguiente", "next")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length, clubs = CARDS[s.card][1];
      if (s.phase === "bid" && name === "bid") {
        const b = Number(v.b);
        if (!(b >= 1 && b <= clubs.length)) return "Elegí una cantidad.";
        s.bids[s.cursor] = b; s.cursor++;
        if (s.cursor >= n) { s.phase = "guess"; pickBidder(s); }
        return "";
      }
      if (s.phase === "guess" && (name === "say" || name === "no")) {
        const seat = s.bidder, b = s.bids[seat];
        if (name === "say" && !key(v.g || "")) return "Escribí un nombre o tocá «No sé».";
        if (name === "say" && accepts(CARDS[s.card][0], v.g)) { const g = clubs.length - b + 1; s.scores[seat] += g; s.msg = s.players[seat] + " acertó con " + b + " club(es): +" + g + "."; s.phase = "reveal"; }
        else { s.scores[seat] -= 1; s.attempts.push(seat); if (!pickBidder(s)) { s.msg = "Nadie acertó."; s.phase = "reveal"; } }
        return "";
      }
      if (s.phase === "reveal" && name === "next") {
        s.round++;
        if (s.round >= ROUNDS) { s.done = true; return ""; }
        startRound(s);
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final() { return Kit.helper("Las trayectorias muestran una selección de clubes; confirmalas con una fuente antes de usarlas en serio."); },

    auto(s, r) {
      if (s.phase === "bid") return ["bid", { b: String(1 + Kit.int(r, CARDS[s.card][1].length)) }];
      if (s.phase === "guess") return r() < 0.3 ? ["no", ""] : ["say", { g: r() < 0.5 ? CARDS[s.card][0] : "xyz" }];
      return ["next", ""];
    }
  });

  function pickBidder(s) {
    const left = s.players.map((_, i) => i).filter(i => !s.attempts.includes(i));
    if (!left.length) return false;
    left.sort((a, b) => s.bids[a] - s.bids[b] || a - b);
    s.bidder = left[0];
    return true;
  }
})();

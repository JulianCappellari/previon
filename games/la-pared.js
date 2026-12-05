"use strict";

/* La Pared: cadena de compañeros de equipo con mentiras y desafíos. Sin base de datos: el grupo decide (con 30 s para googlear) si un vínculo es real. */
(() => {
  const STARTERS = [...new Set(["Juan Román Riquelme", "Lionel Messi", "Diego Maradona", "Gabriel Batistuta", "Javier Zanetti", "Carlos Tevez", "Ángel Di María", "Pablo Aimar",
    "Xavi", "Andrés Iniesta", "Ronaldinho", "Neymar", "Luis Suárez", "Leandro Paredes", "Iker Casillas", "Cristiano Ronaldo", "Gianluigi Buffon", "Javier Mascherano",
    "Roberto Baggio", "Paolo Maldini", "Francesco Totti", "Alessandro Del Piero", "Andrea Pirlo", "Thierry Henry",
    "Zinedine Zidane", "Kylian Mbappé", "Karim Benzema", "Antoine Griezmann", "Franck Ribéry", "Eric Cantona",
    "Michel Platini", "Johan Cruyff", "Dennis Bergkamp", "Robin van Persie", "Arjen Robben", "Franz Beckenbauer",
    "Lothar Matthäus", "Miroslav Klose", "Thomas Müller", "Manuel Neuer", "Toni Kroos", "Mesut Özil",
    "Xavi", "Carles Puyol", "Sergio Ramos", "Sergio Busquets", "Gerard Piqué", "Fernando Torres",
    "David Villa", "Raúl", "Luis Figo", "Cristiano Ronaldo", "Rui Costa", "Pepe",
    "Luka Modrić", "Ivan Rakitić", "Mario Mandžukić", "Zlatan Ibrahimović", "Henrik Larsson", "Didier Drogba",
    "Samuel Eto'o", "Yaya Touré", "Sadio Mané", "Mohamed Salah", "Riyad Mahrez", "Son Heung-min",
    "Hidetoshi Nakata", "Park Ji-sung", "Kaká", "Ronaldo Nazário", "Rivaldo", "Roberto Carlos",
    "Cafu", "Romário", "Bebeto", "Dani Alves", "Marcelo", "Thiago Silva",
    "Casemiro", "Philippe Coutinho", "Robinho", "Pelé", "Sócrates", "Zico",
    "Alfredo Di Stéfano", "Ferenc Puskás", "Eusébio", "Lev Yashin", "Bobby Charlton", "George Best",
    "David Beckham", "Steven Gerrard", "Frank Lampard", "John Terry", "Wayne Rooney", "Paul Scholes",
    "Ryan Giggs", "Gary Lineker", "Harry Kane", "Gareth Bale", "Eden Hazard", "Kevin De Bruyne",
    "Romelu Lukaku", "Vincent Kompany", "Luis Suárez", "Edinson Cavani", "Diego Forlán", "Diego Godín",
    "Radamel Falcao", "James Rodríguez", "Carlos Valderrama", "Alexis Sánchez", "Arturo Vidal", "Iván Zamorano",
    "Sergio Agüero", "Hernán Crespo", "Claudio Caniggia", "Mario Kempes", "Daniel Passarella", "Juan Sebastián Verón",
    "Walter Samuel", "Esteban Cambiasso", "Diego Milito", "Paulo Dybala", "Emiliano Martínez", "Enzo Fernández",
    "Julián Álvarez", "Rodrigo De Paul", "Lautaro Martínez", "Éver Banega", "Fernando Redondo", "Robert Lewandowski",
    "Erling Haaland", "Gianluigi Buffon", "Samir Handanović", "Petr Čech", "Peter Schmeichel", "Edwin van der Sar"])];
  const rules = ["Presentá un ejemplo de esa época junto con el vínculo.", "Nombrá club o selección y la temporada aproximada.", "Si se disputó por club, da el nombre de otro compañero de ese plantel.",
    "Cuando un vínculo no convenza, explicá quién de los dos llegó antes a ese plantel.", "Elegí un compañero recordado por otra posición y explicá el vínculo."];
  const TURNS_PER_PLAYER = 2;

  Kit.register({
    id: "la-pared", title: "La Pared", category: "Fútbol", color: "#d7f5dd", glyph: "🧱",
    min: 3, max: 10, time: "10 min", device: "1 celu que se pasa",
    summary: "Cadena de compañeros de equipo: nombrás a alguien que jugó con el anterior… y rezás para que nadie te desafíe con «¡Mentira!».",
    rules: [
      "Partan del futbolista que muestra la app. En tu turno nombrá a otro que haya coincidido con él en un club o una selección y escribí dónde jugaron juntos.",
      "Cada nombre se puede usar una vez. Apuntá a responder en unos diez segundos. Tu futbolista pasa a ser el punto de partida de la siguiente persona si el vínculo se sostiene.",
      "Si alguien dice «¡Mentira!», la mesa tiene 30 segundos para verificar y resolver el desafío. Si el vínculo era falso, pierde dos quien lo propuso. Si era verdadero, pierde dos quien desafió.",
      "Los turnos sin penalidad suman un punto. Un vínculo se puede plantear como farol, pero otra persona puede desafiarlo antes de seguir."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.chain = [Kit.take(s, "comienzos", STARTERS)];
      s.rule = Kit.take(s, "prueba-del-vinculo", rules);
      s.links = []; s.turn = 0; s.total = players.length * TURNS_PER_PLAYER;
      s.phase = "name"; s.who = null;
      return s;
    },

    view(s) {
      const n = s.players.length, seat = s.turn % n;
      const progress = { cur: Math.min(s.turn + 1, s.total), total: s.total, label: "Pase" };
      const last = s.chain[s.chain.length - 1];
      const chain = Kit.helper("Cadena: " + s.chain.join(" → "));
      if (s.phase === "name") {
        return {
          title: s.players[seat], tag: "Tu pase", progress,
          body: `${chain}${Kit.callout("Compañero de " + last, "Nombrá a alguien que jugó con " + last + ".")}${s.rule ? Kit.helper(s.rule) : ""}${Kit.timer(10, "Pensar")}
            ${Kit.form("name", Kit.field("p", "Jugador que nombrás") + Kit.field("l", "Vínculo (club y época, o Selección)"), "Pasar")}`
        };
      }
      const opts = [{ value: -1, label: "Nadie desafía" }, ...s.players.map((p, i) => ({ value: i, label: p + ": ¡Mentira!" })).filter(o => o.value !== seat)];
      if (s.phase === "challenge") {
        return {
          title: "¿Alguien desafía?", tag: s.players[seat] + " dijo: " + s.said.p, progress,
          body: `${chain}${Kit.callout("Vínculo declarado", s.said.p + " — " + s.said.l)}${Kit.form("challenge", Kit.choices("c", "¿Quién grita «¡Mentira!»?", opts, "-1", false), "Confirmar")}`
        };
      }
      return {
        title: "Veredicto del grupo", tag: s.players[s.challenger] + " desafió a " + s.players[seat], progress,
        body: `${Kit.callout("Vínculo", s.said.p + " — " + s.said.l)}${Kit.helper("Tienen 30 segundos para verificar.")}${Kit.timer(30, "Verificar")}
          <div>${Kit.btn("El vínculo es real", "real", "", "dark")}</div><div>${Kit.btn("Es falso", "fake", "", "outline")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length, seat = s.turn % n;
      const end = () => { s.turn++; s.phase = "name"; if (s.turn >= s.total) s.done = true; };
      if (s.phase === "name" && name === "name") {
        const p = (v.p || "").trim(), l = (v.l || "").trim();
        if (!p || !l) return "Escribí el jugador y el vínculo.";
        if (s.chain.some(c => Kit.norm(c) === Kit.norm(p))) return "Ese jugador ya salió en la cadena.";
        s.said = { p, l }; s.phase = "challenge";
        return "";
      }
      if (s.phase === "challenge" && name === "challenge") {
        const c = Number(v.c);
        if (!(c === -1 || (c >= 0 && c < n && c !== seat))) return "Elegí una opción válida.";
        if (c === -1) { s.scores[seat] += 1; s.chain.push(s.said.p); end(); return ""; }
        s.challenger = c; s.phase = "verdict";
        return "";
      }
      if (s.phase === "verdict" && (name === "real" || name === "fake")) {
        if (name === "real") { s.scores[s.challenger] -= 2; s.chain.push(s.said.p); }
        else s.scores[seat] -= 2;
        end();
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper("Cadena final: " + s.chain.join(" → ") + ". Los vínculos son declaraciones de las personas: no hay base de datos verificada."); },

    auto(s, r) {
      if (s.phase === "name") return ["name", { p: "Jugador " + s.chain.length + "-" + Kit.int(r, 999), l: "Club X " + Kit.int(r, 30) }];
      if (s.phase === "challenge") { const o = Kit.others(s.players.length, s.turn % s.players.length); return ["challenge", { c: String(r() < 0.6 ? -1 : Kit.pick(o, r)) }]; }
      return [r() < 0.5 ? "real" : "fake", ""];
    }
  });
})();

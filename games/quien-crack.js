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
    { name: "Juan Román Riquelme", aka: ["riquelme", "roman", "juan roman"], clues: ["Argentina", "Enganche", "Años 70", "Ídolo de Boca Juniors que usó la camiseta número 10", "Boca Juniors, Barcelona, Villarreal y Argentinos Juniors", "Campeón de la Copa Libertadores con Boca en 2000, 2001 y 2007", "Medalla de oro olímpica en Pekín 2008", "Su apellido empieza con R"] },
    { name: "Johan Cruyff", aka: ["cruyff", "johan"], clues: ["Países Bajos", "Delantero", "Años 40", "Lo llamaban «El Flaco» y usaba el número 14", "Ajax, Barcelona y Feyenoord, entre otros", "Ganó tres Copas de Europa seguidas con Ajax (1971–73) y tres Balones de Oro", "Una vuelta con engaño que lleva su nombre nació en el Mundial 1974", "Su apellido empieza con C"] },
    { name: "Franz Beckenbauer", aka: ["beckenbauer", "franz", "kaiser"], clues: ["Alemania", "Defensor (líbero)", "Años 40", "Lo llamaban «Der Kaiser»", "Bayern Múnich, New York Cosmos y Hamburgo", "Campeón del Mundo como jugador en 1974 y como entrenador en 1990", "Ganó dos Balones de Oro como defensor (1972 y 1976)", "Su apellido empieza con B"] },
    { name: "Michel Platini", aka: ["platini", "michel"], clues: ["Francia", "Mediocampista ofensivo", "Años 50", "Presidió la UEFA tras retirarse", "Nancy, Saint-Étienne y Juventus", "Campeón de la Eurocopa 1984", "Ganó el Balón de Oro tres años seguidos (1983, 1984 y 1985)", "Su apellido empieza con P"] },
    { name: "Paolo Maldini", aka: ["maldini", "paolo"], clues: ["Italia", "Defensor", "Años 60", "Su padre Cesare también fue capitán del Milan", "Jugó toda su carrera en un solo club: Milan", "Ganó cinco Copas de Europa o Champions con el Milan", "Fue capitán del Milan entre 1997 y 2009", "Su apellido empieza con M"] },
    { name: "Roberto Baggio", aka: ["baggio", "roberto"], clues: ["Italia", "Mediapunta", "Años 60", "Lo llamaban «Il Divin Codino» por su colita", "Fiorentina, Juventus, Milan, Bologna, Inter y Brescia", "Ganó el Balón de Oro en 1993", "Falló el último penal de la final del Mundial 1994", "Su apellido empieza con B"] },
    { name: "Thierry Henry", aka: ["henry", "thierry"], clues: ["Francia", "Delantero", "Años 70", "Debutó como profesional en el Mónaco", "Mónaco, Juventus, Arsenal, Barcelona y New York Red Bulls", "Campeón del Mundo en 1998 y de la Eurocopa 2000", "Es el máximo goleador histórico de Arsenal", "Su apellido empieza con H"] },
    { name: "Kaká", aka: ["kaka", "ricardo kaka"], clues: ["Brasil", "Mediocampista ofensivo", "Años 80", "Su nombre completo es Ricardo Izecson dos Santos Leite", "São Paulo, Milan, Real Madrid y Orlando City", "Campeón del Mundo en 2002 y Champions con Milan en 2007", "Ganó el Balón de Oro en 2007", "Su nombre artístico empieza con K"] },
    { name: "Ronaldo Nazário", aka: ["ronaldo", "nazario", "el fenomeno", "fenomeno"], clues: ["Brasil", "Delantero", "Años 70", "Lo llamaban «El Fenómeno»", "Cruzeiro, PSV, Barcelona, Inter, Real Madrid, Milan y Corinthians", "Campeón del Mundo en 1994 y 2002", "Fue el goleador del Mundial 2002 con ocho tantos", "El nombre con el que se lo conoce empieza con R"] },
    { name: "Dennis Bergkamp", aka: ["bergkamp", "dennis"], clues: ["Países Bajos", "Delantero", "Años 60", "Le tenía fobia a viajar en avión", "Ajax, Inter y Arsenal", "Ganó tres Premier League con Arsenal", "Su gol contra Argentina en el Mundial 1998 quedó como uno de los más recordados", "Su apellido empieza con B"] },
    { name: "Eric Cantona", aka: ["cantona", "eric"], clues: ["Francia", "Delantero", "Años 60", "Nació en Marsella y también fue actor", "Auxerre, Marsella, Nîmes, Leeds y Manchester United", "Ganó cuatro Premier League con el Manchester United", "En 1995 le dio una patada voladora a un hincha rival", "Su apellido empieza con C"] },
    { name: "Luis Suárez", aka: ["suarez", "luis suarez", "luisito"], clues: ["Uruguay", "Delantero", "Años 80", "Lo llaman «El Pistolero»", "Nacional, Groningen, Ajax, Liverpool, Barcelona y Atlético de Madrid, entre otros", "Campeón de la Copa América 2011", "Ganó dos veces la Bota de Oro europea", "Su apellido empieza con S"] },
    { name: "Neymar", aka: ["neymar jr", "neymar junior", "ney"], clues: ["Brasil", "Delantero", "Años 90", "Su nombre completo es Neymar da Silva Santos Júnior", "Santos, Barcelona, PSG y Al Hilal", "Campeón de la Libertadores 2011 y de la Champions 2015", "Medalla de oro olímpica en Río 2016", "Su nombre empieza con N"] },
    { name: "Kylian Mbappé", aka: ["mbappe", "kylian"], clues: ["Francia", "Delantero", "Años 90", "Creció en Bondy, en las afueras de París", "Mónaco, PSG y Real Madrid", "Campeón del Mundo en 2018", "Marcó tres goles en la final del Mundial 2022", "Su apellido empieza con M"] },
    { name: "Erling Haaland", aka: ["haaland", "erling"], clues: ["Noruega", "Delantero", "Años 2000", "Su padre, Alf-Inge, también jugó en Premier League", "Bryne, Molde, Red Bull Salzburgo, Borussia Dortmund y Manchester City", "Campeón de la Champions League 2023 con Manchester City", "Anotó 36 goles en su primera temporada de Premier League", "Su apellido empieza con H"] },
    { name: "Kevin De Bruyne", aka: ["de bruyne", "kevin", "debruyne"], clues: ["Bélgica", "Mediocampista ofensivo", "Años 90", "Su apellido lleva un «De» inicial", "Genk, Chelsea, Werder Bremen, Wolfsburgo y Manchester City", "Ganó varias Premier League y la Champions League 2023 con el Manchester City", "Es uno de los máximos asistidores de la historia de la Premier League", "Su apellido empieza con D"] },
    { name: "Sergio Ramos", aka: ["ramos", "sergio"], clues: ["España", "Defensor", "Años 80", "Nació en Camas, Sevilla", "Sevilla, Real Madrid y PSG", "Campeón del Mundo en 2010 y de las Eurocopas 2008 y 2012", "Marcó de cabeza en el minuto 93 de la final de la Champions 2014", "Su apellido empieza con R"] },
    { name: "Xavi Hernández", aka: ["xavi", "hernandez"], clues: ["España", "Mediocampista", "Años 80", "Nació en Terrassa", "Barcelona y Al Sadd", "Campeón del Mundo en 2010 y de las Eurocopas 2008 y 2012", "Fue elegido el mejor jugador de la Eurocopa 2008", "Se lo conoce por su nombre de pila: empieza con X"] },
    { name: "Lothar Matthäus", aka: ["matthaus", "lothar", "matthäus"], clues: ["Alemania", "Mediocampista", "Años 60", "Jugó cinco Mundiales", "Borussia Mönchengladbach, Bayern Múnich, Inter y MetroStars", "Capitán de Alemania campeona del Mundo en 1990", "Ganó el Balón de Oro en 1990", "Su apellido empieza con M"] },
    { name: "George Best", aka: ["best", "george"], clues: ["Irlanda del Norte", "Extremo", "Años 40", "Su fama fuera de la cancha igualaba a la de dentro", "Manchester United, entre otros", "Ganó la Copa de Europa 1968 con el Manchester United", "Nunca disputó un Mundial con su selección", "Su apellido empieza con B"] },
    { name: "Bobby Charlton", aka: ["charlton", "bobby"], clues: ["Inglaterra", "Mediocampista", "Años 30", "Sobrevivió a la tragedia aérea de Múnich en 1958", "Manchester United", "Campeón del Mundo con Inglaterra en 1966", "Ganó la Copa de Europa 1968 con el Manchester United", "Su apellido empieza con C"] },
    { name: "Gianluigi Buffon", aka: ["buffon", "gigi", "gianluigi"], clues: ["Italia", "Arquero", "Años 70", "Se lo conoce como «Gigi»", "Parma, Juventus y PSG", "Campeón del Mundo en 2006", "Integró cinco planteles mundialistas", "Su apellido empieza con B"] },
    { name: "Lev Yashin", aka: ["yashin", "lev", "yashin lev"], clues: ["Unión Soviética", "Arquero", "Años 20", "Lo llamaban «La Araña Negra»", "Dinamo de Moscú", "Campeón olímpico en 1956 y de la primera Eurocopa en 1960", "Es el único arquero que ganó el Balón de Oro (1963)", "Su apellido empieza con Y"] },
    { name: "Marta", aka: ["marta vieira da silva", "marta silva"], clues: ["Brasil", "Delantera", "Años 80", "Su nombre completo es Marta Vieira da Silva", "Vasco, Umeå, Los Angeles Sol, Santos, Orlando Pride, entre otros", "Fue elegida seis veces mejor jugadora del mundo por la FIFA", "Es la máxima goleadora histórica de los Mundiales (masculinos y femeninos)", "Se la conoce con un solo nombre: empieza con M"] },
    { name: "Megan Rapinoe", aka: ["rapinoe", "megan"], clues: ["Estados Unidos", "Extremo", "Años 80", "Tiene una hermana melliza", "Seattle Reign (OL Reign) y Lyon, entre otros", "Campeona del Mundo en 2015 y 2019", "Ganó el Balón de Oro femenino en 2019", "Su apellido empieza con R"] },
    { name: "Alexia Putellas", aka: ["putellas", "alexia"], clues: ["España", "Mediocampista", "Años 90", "Es capitana del Barcelona femenino", "Levante y Barcelona", "Campeona del Mundo en 2023 con España", "Ganó el Balón de Oro femenino en 2021 y 2022", "Su apellido empieza con P"] },
    { name: "Aitana Bonmatí", aka: ["bonmati", "aitana"], clues: ["España", "Mediocampista", "Años 90", "Es catalana, de Sant Pere de Ribes", "Barcelona", "Campeona del Mundo en 2023 y mejor jugadora del torneo", "Ganó el Balón de Oro femenino en 2023 y 2024", "Su apellido empieza con B"] },
    { name: "Sergio Agüero", aka: ["aguero", "kun", "sergio", "kun aguero"], clues: ["Argentina", "Delantero", "Años 80", "Lo llaman «Kun»", "Independiente, Atlético de Madrid, Manchester City y Barcelona", "Medalla de oro olímpica en Pekín 2008", "Marcó el gol del título de la Premier 2011/12 en el minuto 93:20", "Su apellido empieza con A"] },
    { name: "Ángel Di María", aka: ["di maria", "angel di maria", "fideo", "angel"], clues: ["Argentina", "Extremo", "Años 80", "Lo llaman «Fideo»", "Rosario Central, Benfica, Real Madrid, Manchester United, PSG y Juventus, entre otros", "Campeón del Mundo en 2022 y de la Copa América 2021", "Marcó en las finales del Mundial 2022 y de la Copa América 2021", "Su apellido empieza con D"] },
    { name: "Carlos Tevez", aka: ["tevez", "carlitos", "carlos"], clues: ["Argentina", "Delantero", "Años 80", "Lo llaman «El Apache»", "Boca Juniors, Corinthians, West Ham, Manchester United, Manchester City y Juventus", "Campeón de la Libertadores 2003 y medalla de oro olímpica en 2004", "Jugó en los dos clubes de Manchester", "Su apellido empieza con T"] },
    { name: "Javier Zanetti", aka: ["zanetti", "pupi", "javier"], clues: ["Argentina", "Lateral y mediocampista", "Años 70", "Lo llaman «Pupi»", "Banfield e Inter", "Campeón del triplete con el Inter en 2010", "Es el jugador con más partidos en la historia del Inter", "Su apellido empieza con Z"] },
    { name: "Emiliano Martínez", aka: ["dibu", "emiliano martinez", "martinez", "dibu martinez"], clues: ["Argentina", "Arquero", "Años 90", "Lo llaman «Dibu»", "Independiente, Arsenal y Aston Villa, entre otros", "Campeón del Mundo en 2022 y de la Copa América 2021 y 2024", "Ganó el Guante de Oro del Mundial 2022", "Su apellido empieza con M"] },
    { name: "Julián Álvarez", aka: ["alvarez", "julian alvarez", "la arana", "julian"], clues: ["Argentina", "Delantero", "Años 2000", "Lo llaman «La Araña»", "River Plate y Manchester City, entre otros", "Campeón del Mundo en 2022", "Ganó el triplete (Premier, FA Cup y Champions) con Manchester City en 2023", "Su apellido empieza con Á"] },
    { name: "Roberto Carlos", aka: ["roberto carlos"], clues: ["Brasil", "Lateral izquierdo", "Años 70", "Era famoso por su potencia de tiro", "União São João, Palmeiras, Inter, Real Madrid y Fenerbahçe, entre otros", "Campeón del Mundo en 2002", "Un tiro libre suyo contra Francia en 1997 curvó de forma insólita", "El nombre con el que se lo conoce empieza con R"] },
    { name: "Cafu", aka: ["cafu", "marcos evangelista de morais"], clues: ["Brasil", "Lateral derecho", "Años 70", "Su nombre real es Marcos Evangelista de Morais", "São Paulo, Palmeiras, Roma y Milan, entre otros", "Campeón del Mundo en 1994 y 2002", "Jugó tres finales de Mundial seguidas", "Se lo conoce con un solo nombre: empieza con C"] },
    { name: "Zlatan Ibrahimović", aka: ["zlatan", "ibrahimovic", "ibra"], clues: ["Suecia", "Delantero", "Años 80", "Habla de sí mismo en tercera persona", "Malmö, Ajax, Juventus, Inter, Barcelona, Milan, PSG, Manchester United y LA Galaxy", "Ganó ligas en varios países distintos", "Marcó una chilena desde fuera del área contra Inglaterra en 2012", "Su apellido empieza con I"] },
    { name: "Samuel Eto'o", aka: ["etoo", "eto'o", "samuel"], clues: ["Camerún", "Delantero", "Años 80", "Fue presidente de la federación de su país", "Mallorca, Barcelona, Inter, Anzhi y Chelsea, entre otros", "Ganó la Champions con Barcelona (2006 y 2009) e Inter (2010)", "Medalla de oro olímpica en Sídney 2000", "Su apellido empieza con E"] },
    { name: "Didier Drogba", aka: ["drogba", "didier"], clues: ["Costa de Marfil", "Delantero", "Años 70", "Tras clasificar a su selección al Mundial 2006 pidió la paz en su país", "Le Mans, Guingamp, Marsella, Chelsea y Galatasaray, entre otros", "Ganó la Champions League 2012 con el Chelsea", "Marcó el gol del empate y el penal decisivo en esa final", "Su apellido empieza con D"] },
    { name: "Mohamed Salah", aka: ["salah", "mo salah", "mohamed"], clues: ["Egipto", "Extremo", "Años 90", "Es conocido como «El Rey Egipcio»", "El Mokawloon, Basilea, Chelsea, Fiorentina, Roma y Liverpool", "Ganó la Champions 2019 y la Premier League 2019/20 con Liverpool", "Fue goleador de la Premier League varias veces", "Su apellido empieza con S"] },
    { name: "Son Heung-min", aka: ["son", "heung-min", "sonny"], clues: ["Corea del Sur", "Extremo", "Años 90", "Es el capitán de su selección", "Hamburgo, Bayer Leverkusen y Tottenham, entre otros", "Ganó la Bota de Oro de la Premier League 2021/22", "Fue el primer asiático en ganar ese premio", "Su apellido empieza con S"] },
    { name: "Francesco Totti", aka: ["totti", "francesco"], clues: ["Italia", "Mediapunta", "Años 70", "Lo llaman «Il Capitano»", "Roma", "Campeón del Mundo en 2006", "Pateó un penal «cucchiaio» en la Eurocopa 2000", "Su apellido empieza con T"] },
    { name: "Alessandro Del Piero", aka: ["del piero", "alessandro", "pinturicchio"], clues: ["Italia", "Delantero", "Años 70", "Lo llamaban «Pinturicchio»", "Padova, Juventus, Sídney FC y Delhi Dynamos", "Campeón del Mundo en 2006", "Siguió en la Juventus cuando descendió a la Serie B en 2006", "Su apellido empieza con D"] },
    { name: "Andrea Pirlo", aka: ["pirlo", "andrea"], clues: ["Italia", "Mediocampista", "Años 70", "Lo llamaban «El Arquitecto»", "Brescia, Inter, Milan, Juventus y New York City FC", "Campeón del Mundo en 2006", "Ganó dos Champions con el Milan (2003 y 2007)", "Su apellido empieza con P"] },
    { name: "Iker Casillas", aka: ["casillas", "iker"], clues: ["España", "Arquero", "Años 80", "Lo llamaban «San Iker»", "Real Madrid y Porto", "Campeón del Mundo en 2010 como capitán", "Ganó tres Champions League con el Real Madrid", "Su apellido empieza con C"] },
    { name: "Carles Puyol", aka: ["puyol", "carles"], clues: ["España", "Defensor", "Años 70", "Se lo reconoce por su melena rizada", "Barcelona", "Campeón del Mundo en 2010", "Marcó de cabeza el gol que clasificó a España a la final de 2010", "Su apellido empieza con P"] },
    { name: "Wayne Rooney", aka: ["rooney", "wayne"], clues: ["Inglaterra", "Delantero", "Años 80", "Debutó en Everton con 16 años", "Everton, Manchester United, DC United y Derby County", "Ganó cinco Premier League con el Manchester United", "Fue el máximo goleador histórico de Inglaterra durante años", "Su apellido empieza con R"] },
    { name: "Steven Gerrard", aka: ["gerrard", "steven"], clues: ["Inglaterra", "Mediocampista", "Años 80", "Es de Huyton, cerca de Liverpool", "Liverpool y LA Galaxy", "Ganó la Champions de 2005 con Liverpool en Estambul", "Marcó en la final de 2005 cuando Liverpool remontó un 0-3", "Su apellido empieza con G"] }
  ];
  const ROUNDS = 5;
  const next = (s, seat) => (seat + 1) % s.players.length;

  function startRound(s) {
    s.crack = s.picks[s.round];
    s.opened = COSTS.map(() => false);
    const [cheap, evidence, expensive] = Kit.scenario(s, "precio-de-pistas", [[5, 6, 7], [8, 10, 12], [14, 16, 18, 20]]);
    s.prices = [cheap, cheap, evidence, evidence, expensive, expensive, evidence, expensive];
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
    s.pool = Math.max(10, s.pool - (s.prices || COSTS)[index]);
    if (toll) { s.scores[s.turn] -= 5; s.last = s.turn; }
    s.idle = 0;
  }

  const reveal = (s, winner, gain, assist) => { s.result = { winner, gain, assist }; s.phase = "result"; };

  Kit.register({
    id: "quien-crack", title: "¿Quién es este Crack?", category: "Fútbol", color: "#b7e3a5", glyph: "⚽",
    min: 3, max: 12, time: "10–15 min", device: "1 celu que se pasa",
    summary: "Un futbolista misterioso vale 100 puntos. Abrir pistas ayuda a todos pero achica el premio.",
    rules: [
      "En cada ronda hay un futbolista misterioso, ocho pistas cerradas y un pozo de cien puntos. En tu turno podés pagar para abrir una, arriesgar un nombre o pasar.",
      "Abrir una pista te cuesta cinco puntos y el pozo baja según el valor de la pista. La pista queda a la vista de todos. Tras dos turnos de pasar, se destapa la más barata disponible.",
      "Acertar paga el pozo vigente. Errar resta veinte puntos y te deja afuera de esa ronda. Quien abrió la última pista puede cobrar una asistencia si alguien resuelve.",
      "Cada persona tiene un Arriesgue Doble para toda la partida. Si lo usás y acertás, cobrás el doble del pozo. Gana quien sume más al cabo de cinco futbolistas."
    ],
    fmt: value => value + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      s.scores = players.map(() => 50);
      s.token = players.map(() => true);
      s.picks = Kit.drawIndexes(s, "jugadores", CRACKS, ROUNDS);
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
      const rows = (s.prices || COSTS).map((cost, i) => s.opened[i]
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
        if (s.idle >= 2 && closed.length) {
          const prices = s.prices || COSTS;
          open(s, closed.reduce((cheapest, i) => prices[i] < prices[cheapest] ? i : cheapest), false);
        }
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

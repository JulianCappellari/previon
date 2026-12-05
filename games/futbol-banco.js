"use strict";

(() => {
  const fifaClubes = "https://inside.fifa.com/organisation/news/fifa-launches-online-tool-to-track-race-to-mundial-de-clubes-fifa-25-tm";
  const fifaLista = "https://www.fifa.com/en/tournaments/mens/club-world-cup/usa-2025/articles/teams-dates-venue-groups-draw-matches-tickets";
  const historial = "https://www.fifa.com/es/articles/todos-los-mundiales-de-la-historia-campeones-sedes-y-mejores-jugadores";
  const femenino = "https://www.fifa.com/es/tournaments/womens/womensworldcup/articles/copa-mundial-femenina-de-la-fifa-campeonas";
  const champions = "https://www.uefa.com/uefachampionsleague/news/0275-1541637ad1db-88aeeefefefd-1000--all-time-honours-board/";
  const son = "https://www.tottenhamhotspur.com/news/1034184/heung-min-son-deal-agreed";
  const saki = "https://fcbayern.com/frauen/de/news/2021/05/fcb-frauen-verpflichten-saki-kumagai-von-olympique-lyon";
  const neymar = "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/neymar-santos-return";
  const ley11 = "https://downloads.theifab.com/downloads/laws-of-the-game-202627-single-pages?l=en#page=111";
  const ley13 = "https://downloads.theifab.com/downloads/laws-of-the-game-202627-double-pages?l=en#page=66";
  const tablaUefa = "https://documents.uefa.com/r/Regulations-of-the-UEFA-Champions-League-2026/27/Article-17-Match-system-league-phase-Online";
  const tercerHombre = "https://www.fifatrainingcentre.com/en/game/game-analysis/in-possession/third-player-combinations.php";
  const mundial = "https://www.fifa.com/en/articles/article-fifa-world-cup-2026-mexico-canada-usa-new-format-tournament-football-soccer";
  const glosarioXg = "https://www.fifatrainingcentre.com/en/fwc2022/efi-metrics/efi-metric--expected-goals.php";

  const part = (label, options, correct) => ({ label, options, correct });
  const match = (items, options, results) => items.map((item, i) => part(item, options, results[i]));
  const t = (title, intro, parts, explanation, url, extra = {}) => ({ title, intro, parts, explanation, url, ...extra });
  const order = (title, options, sequence, url) => t(title, "Poné cada ficha una sola vez.", match(
    options.map((_, i) => "Puesto " + (i + 1)), options, sequence
  ), sequence.map(index => options[index]).join(" → "), url, { order: true });
  const verdict = ["Sigue el juego", "Tiro libre indirecto rival", "Saque de arco rival", "Gol", "Córner rival"];
  const yesNo = ["Se sostiene", "No se sostiene"];

  const banks = [
    { id: "mapa-futbolero", title: "Mapa futbolero", area: 0, summary: "Ubicá clubes por país y confederación en tarjetas de todo el mundo.",
      rules: [
        "En cada tarjeta, ubicá los clubes que aparecen. Según la consigna, te van a pedir el país, la confederación o ambos datos.",
        "Lean el enunciado juntos y después respondan uno por uno, en privado. Cada respuesta correcta suma un punto. Si la consigna vincula dos respuestas, revisá las dos para llevarte el puntaje completo.",
        "En Ciudades y distancia elegís entre ciudades. Una ciudad errada todavía puede sumar si queda cerca: la tarjeta indica las distancias que pagan 3, 2 o 1 punto.",
        "Al cierre se muestran la ubicación y la explicación. Gana quien sume más en las tarjetas."
      ],
      cards: [
      t("Cuatro pasaportes", "Asigná un sello a cada participante del Mundial de Clubes 2025.", match(
        ["Al Ahly", "Urawa Red Diamonds", "Auckland City", "Monterrey"],
        ["México · Concacaf", "Japón · AFC", "Nueva Zelanda · OFC", "Egipto · CAF"], [3, 1, 2, 0]
      ), "Al Ahly es de Egipto, Urawa de Japón, Auckland City de Nueva Zelanda y Monterrey de México.", fifaClubes),
      t("Cruce de regiones", "Asociá cada club con su país y su confederación.", match(
        ["Benfica", "Palmeiras", "Al Hilal", "Wydad AC"],
        ["Brasil · CONMEBOL", "Arabia Saudita · AFC", "Marruecos · CAF", "Portugal · UEFA"], [3, 0, 1, 2]
      ), "Benfica es portugués, Palmeiras brasileño, Al Hilal saudí y Wydad marroquí.", fifaClubes),
      t("Cuatro clubes, cuatro sellos", "Elegí un sello por club.", match(
        ["Ulsan HD", "Mamelodi Sundowns", "Pachuca", "Seattle Sounders"],
        ["México · Concacaf", "Corea del Sur · AFC", "Estados Unidos · Concacaf", "Sudáfrica · CAF"], [1, 3, 0, 2]
      ), "Ulsan es surcoreano, Sundowns sudafricano, Pachuca mexicano y Seattle estadounidense. Dos sellos comparten confederación.", fifaLista)
    ] },
    { id: "tribunas-gemelas", title: "Tribunas gemelas", area: 0, summary: "Emparejá rivales y poneles el nombre de su clásico.",
      rules: [
        "Leé qué equipos o nombres de clásicos aparecen en la tarjeta. Elegí la pareja de rivales o el nombre del cruce, según lo que te pidan en cada campo.",
        "Todos resuelven la misma tarjeta por separado. Algunas respuestas están vinculadas: acertar el nombre del cruce puede requerir haber identificado bien antes a los rivales.",
        "Si se destaca un bloque decisivo, resolvé las dos partes para que cuenten sus puntos. Las demás se corrigen según lo que acertaste.",
        "La solución aparece cuando todos terminaron. Gana quien acumule más puntos."
      ],
      cards: [
      t("Glasgow, El Cairo y Uruguay", "Elegí el rival y el nombre del clásico. La etiqueta vale si también acertás el rival.", [
        ...match(["Rival de Celtic", "Rival de Al Ahly", "Rival de Peñarol"], ["Zamalek", "Rangers", "Nacional"], [1, 0, 2]),
        ...match(["Clásico de Celtic", "Clásico de Al Ahly", "Clásico de Peñarol"], ["Clásico uruguayo", "Old Firm", "Derbi de El Cairo"], [1, 2, 0])
      ], "Celtic–Rangers (Old Firm), Al Ahly–Zamalek (El Cairo) y Peñarol–Nacional (clásico uruguayo).", "https://inside.fifa.com/tournaments/mens/clubworldcup/qatar2020/news/al-ahly-and-zamalek-face-final-of-the-century", { pairs: 3 }),
      t("La otra mitad del clásico", "Marcá el rival de cada cruce nombrado.", [
        part("Boca Juniors · Superclásico", ["Racing", "River Plate", "San Lorenzo", "Independiente", "Vélez", "Huracán", "Estudiantes", "Rosario Central"], 1),
        part("Real Madrid · El Clásico", ["Sevilla", "Atlético de Madrid", "Barcelona", "Valencia", "Athletic Club", "Real Sociedad", "Real Betis", "Espanyol"], 2),
        part("Internazionale · Derby della Madonnina", ["Milan", "Juventus", "Roma", "Lazio", "Torino", "Genoa", "Atalanta", "Fiorentina"], 0)
      ], "Son River Plate, Barcelona y Milan.", "https://inside.fifa.com/tournaments/mens/clubworldcup/uae2018/news/historic-libertadores-superclasico-river-boca", { links: ["https://www.laliga.com/partidazos", "https://www.legaseriea.it/serie-a/news/milan-inter-derby-milano"] }),
      t("La etiqueta del estadio", "Elegí el nombre del cruce.", [
        part("Celtic–Rangers", ["Clásico uruguayo", "Old Firm", "Superclásico"], 1),
        part("Nacional–Peñarol", ["Old Firm", "Clásico uruguayo", "Superclásico"], 1),
        part("River–Boca", ["Superclásico", "Old Firm", "Clásico uruguayo"], 0)
      ], "El Old Firm corresponde a Celtic y Rangers. Nacional–Peñarol es el clásico uruguayo y River–Boca es el Superclásico.", "https://spfl.co.uk/news/celtic-v-rangers-6th-october-2002")
    ] },
    { id: "archivo-selecciones", title: "Archivo de selecciones", area: 1, summary: "Reconocé a qué selección representó cada futbolista y qué Mundiales ganó cada país.",
      rules: [
        "En cada tarjeta, relacioná futbolistas, países y ediciones de torneos de selecciones. Fijate si te piden una camiseta, una sede, un campeón u otro dato de esa edición.",
        "Respondé en privado, con las opciones de cada campo. Si se señala un bloque decisivo, sus dos respuestas tienen que estar bien para cobrar ese bloque.",
        "Al revelar, comparen lo que eligieron con la explicación y consulten la fuente cuando esté disponible.",
        "Cada tarjeta aporta al marcador. Gana quien sume más puntos."
      ],
      cards: [
      t("Dos Mundiales, cuatro destinos", "Mayores FIFA. Corte masculino 2022 y femenino 2023.", match(
        ["Alemania", "Japón", "Brasil", "México"], ["Solo femenino", "Ninguno", "Ambos", "Solo masculino"], [2, 0, 3, 1]
      ), "Alemania ganó ambos, Japón el femenino, Brasil el masculino y México ninguno en ese corte.", femenino),
      t("La camiseta que vistieron", "El país entre paréntesis es donde nacieron. Elegí qué selección mayor representaron.", match(
        ["Hakimi (España)", "Haaland (Inglaterra)", "Davies (Ghana)"], ["Canadá", "Ghana", "Noruega", "Marruecos"], [3, 2, 0]
      ), "Hakimi jugó para Marruecos, Haaland para Noruega y Davies para Canadá.", "https://www.fifa.com/en/articles/alphonso-davies-josip-stanisic-croatia-canada-fifa-world-cup-qatar-2022"),
      t("Otro cruce de palmarés", "Mayores FIFA. Corte masculino 2022 y femenino 2023.", match(
        ["Estados Unidos", "España", "Francia", "Canadá"], ["Ninguno", "Ambos", "Solo femenino", "Solo masculino"], [2, 1, 3, 0]
      ), "Estados Unidos ganó el femenino, España ambos, Francia el masculino y Canadá ninguno.", historial)
    ] },
    { id: "el-orden", title: "El orden", area: 1, summary: "Reconstruí carreras o rankings. Cada pareja en el orden correcto suma.",
      rules: [
        "Leé qué hay que ordenar y en qué sentido. Según la tarjeta puede ser el recorrido de un futbolista o un ranking. Ubicá un elemento por puesto, sin repetir.",
        "No hace falta clavar toda la lista para sumar. Cada par de elementos que quedó en el orden relativo correcto vale un punto, aunque alguno haya quedado corrido de su posición.",
        "Si aparece un tramo decisivo, sus tres puestos tienen que quedar exactos para evitar el descuento de hasta dos puntos.",
        "Todos resuelven en privado. Al cierre se muestra el orden correcto y los puntos de cada persona."
      ],
      cards: [
      order("Los clubes de Son Heung-min", ["Tottenham", "Hamburgo", "Bayer Leverkusen"], [1, 2, 0], son),
      order("La trayectoria de Saki Kumagai", ["Bayern Múnich", "Urawa Red Diamonds", "Olympique Lyonnais", "FFC Frankfurt"],
        [1, 3, 2, 0], saki),
      { ...order("De más a menos Copas de Europa y Champions", ["Ajax", "Chelsea", "Real Madrid", "Milan"], [2, 3, 0, 1], champions),
        intro: "Ordená por títulos al cierre de 2023/24. Usá cada club una sola vez.",
        explanation: "Real Madrid (15), Milan (7), Ajax (4) y Chelsea (2), al corte de la tarjeta." },
      order("Ordená el primer paso de Neymar por estos tres clubes", ["PSG", "Santos", "Barcelona"], [1, 2, 0], neymar)
    ] },
    { id: "pista-que-separa", title: "La pista que separa", area: 0, summary: "Elegí qué dato distingue dos hipótesis antes de arriesgar una respuesta.",
      rules: [
        "Leé los casos iniciales y pensá qué dos explicaciones podrían encajar. Antes de responder, elegí un caso nuevo para ponerlas a prueba.",
        "Una buena prueba es un caso para el que las dos explicaciones esperarían resultados distintos. Elegí en privado y usá lo que te devuelve para completar la tarjeta.",
        "Una prueba que distingue las explicaciones da un punto además de los aciertos de las respuestas. Si la prueba es el requisito decisivo de esa tarjeta, una elección que no distingue deja la tarjeta sin puntos.",
        "Al final se explica qué distinguía cada caso. Gana quien haya sumado más."
      ],
      cards: [
      t("Qué torneos entran", "Pasaron Eurocopa y Copa América. La Premier no pasó.", [
        part("Regla elegida", ["Torneos oficiales de selecciones mayores", "Torneos continentales de clubes o selecciones mayores"], 0)
      ], "El Mundial femenino pasa y la Libertadores queda afuera. La liga argentina no separa las reglas.", mundial, { probes: [
        { label: "Mundial femenino", result: "Pasa", useful: true },
        { label: "Libertadores", result: "No pasa", useful: true },
        { label: "Liga argentina", result: "No pasa", useful: false }
      ] }),
      t("Tres clubes llamados Inter", "El nombre puede referirse a Inter Miami, Internazionale de Milán o Internacional de Porto Alegre.", [
        part("¿Qué dato identifica al de Florida?", ["De América", "De la MLS", "De Milán"], 1),
        part("¿Qué otro club también cabe en «de América»?", ["Internacional de Porto Alegre", "Internazionale de Milán"], 0)
      ], "La MLS identifica a Inter Miami. «De América» también incluye al Internacional brasileño.", "https://www.mlssoccer.com/clubs/inter-miami-cf/"),
      t("Qué clase de liga acepta", "Pasaron la Premier y la liga argentina. El Mundial masculino no pasó.", [
        part("Regla elegida", ["Ligas nacionales de primera división", "Competiciones oficiales de clubes"], 0)
      ], "La Libertadores no pasa. Una liga nacional como la Serie A pasaría con ambas reglas.", champions, { probes: [
        { label: "Libertadores", result: "No pasa", useful: true },
        { label: "Serie A italiana", result: "Pasa", useful: false },
        { label: "Eurocopa", result: "No pasa", useful: false }
      ] })
    ] },
    { id: "conexiones-plantel", title: "Conexiones de plantel", area: 1, summary: "Descubrí el vínculo que explica los nombres y descartá al intruso.",
      rules: [
        "En la versión Original, buscá el vínculo entre nombres. La tarjeta puede pedir un club en común, un futbolista que conecte dos clubes o el nombre que queda afuera de una relación.",
        "Elegí tus respuestas en privado. Revisá el bloque decisivo si aparece: sus partes tienen que ser correctas para que puntúe.",
        "En Grilla de 16, asigná los clubes a cuatro vínculos con cuatro nombres en cada uno. Cada grupo completo suma dos puntos. Si falla el vínculo decisivo, cada grupo correcto queda en un punto.",
        "En Rutas y desvíos, conectá dos clubes alternando clubes y futbolistas que pasaron por ambos clubes vecinos. Identificá la ruta más corta del banco y calculá el desvío si se veta un club.",
        "Los vínculos correctos se muestran al terminar de responder. Gana quien sume más puntos."
      ],
      cards: [
      t("La foto de cinco", "Messi, Cristiano, Modrić, Benzema e Iniesta.", [
        part("¿Quién queda afuera?", ["Messi", "Iniesta", "Modrić", "Benzema", "Cristiano"], 1),
        part("¿Qué comparten los cuatro restantes?", ["Ganaron el Mundial masculino", "Jugaron en el Real Madrid", "Ganaron el Balón de Oro"], 2)
      ], "Iniesta es el único de los cinco sin Balón de Oro masculino.", "https://www.francefootball.fr/ballon-d-or/palmares"),
      t("Cuatro copas europeas", "Real Madrid, Milan, Ajax, Chelsea y Arsenal.", [
        part("¿Quién queda afuera?", ["Ajax", "Milan", "Arsenal", "Chelsea", "Real Madrid"], 2),
        part("¿Qué comparten los demás?", ["Ganaron la Champions o Copa de Europa hasta 2023/24", "Ganaron una Libertadores", "Juegan en España"], 0)
      ], "Arsenal no ganó la Champions en el corte. Los otros cuatro sí.", champions),
      t("Una relación en común", "Alemania, España, Japón, Noruega y México. Corte femenino 2023.", [
        part("¿Quién queda afuera?", ["España", "Japón", "Noruega", "Alemania", "México"], 4),
        part("¿Qué comparten los demás?", ["Ganaron el Mundial femenino", "Ganaron el Mundial masculino", "Son de la UEFA"], 0)
      ], "México no ganó el Mundial femenino. Las otras cuatro selecciones sí.", femenino)
    ] },
    { id: "un-caso-alcanza", title: "Un caso alcanza", area: 1, summary: "Derribá una afirmación absoluta con un contraejemplo y su prueba.",
      rules: [
        "Leé la afirmación completa. Para derribar una frase que dice «todos» o «ninguno», alcanza con encontrar un caso que cumpla las condiciones y la contradiga.",
        "En Original, elegí el caso y la prueba solicitada entre las opciones. Si la prueba depende del caso, primero tiene que estar bien el caso para que la prueba sume.",
        "En Respuesta abierta, escribí el caso y los datos que lo respaldan. La app corrige con un banco de ejemplos: suma un punto por el caso reconocido y otro si completaste toda su evidencia.",
        "Después de que responda la mesa se muestran ejemplos y su explicación. Gana quien sume más."
      ],
      cards: [
      t("«Nadie ganó Libertadores y Champions»", "Elegí un futbolista y el par de clubes que prueba que se equivoca.", [
        part("Contraejemplo", ["Neymar", "Mbappé", "Haaland"], 0),
        part("Club de Libertadores → club de Champions", ["PSG → Santos", "Santos → Barcelona", "Barcelona → Santos"], 1)
      ], "Neymar ganó la Libertadores en Santos y la Champions en Barcelona.", neymar),
      t("«Ninguna selección ganó ambos Mundiales»", "Usá los torneos absolutos masculino hasta 2022 y femenino hasta 2023.", [
        part("Contraejemplo", ["Noruega", "México", "España"], 2),
        part("Qué prueba alcanza", ["Un título masculino y uno femenino", "Dos títulos femeninos", "Una final en cada torneo"], 0)
      ], "España ganó el Mundial masculino de 2010 y el femenino de 2023.", "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/spain-men-women-first-simultaneous-champions"),
      t("«Todos los campeones europeos son de las cinco grandes ligas»", "Buscá un ganador de la Copa de Europa o Champions hasta 2023/24.", [
        part("Contraejemplo", ["Chelsea", "Ajax", "Milan"], 1),
        part("En qué liga juega ese club", ["Italia", "Inglaterra", "Países Bajos"], 2)
      ], "Ajax es campeón y pertenece a Países Bajos.", champions)
    ] },
    { id: "tabla-cuadro", title: "La tabla y el cuadro", area: 2, summary: "Calculá rutas de clasificación y verificá qué cambia con otra posición.",
      rules: [
        "Leé la tabla y el reglamento de la tarjeta. Tené en cuenta los puntos, los desempates y cómo se cruzan los equipos según sus posiciones.",
        "Calculá por separado el resultado o la clasificación que pide cada campo. Si la tarjeta propone cambiar un resultado o una posición, rehacé el cálculo para ese escenario.",
        "Pasen el celu y respondan en privado. Cada acierto suma según la corrección que anuncia la tarjeta. En un bloque decisivo tienen que estar bien las dos partes.",
        "Al final de la tarjeta se muestra el cálculo. El marcador de la partida suma lo conseguido en cada una."
      ],
      cards: [
      t("Clasifican dos", "A tiene 8, B 7, C 6 y D 6 puntos. Quedan A–D y B–C. Victoria 3, empate 1.", [
        part("¿Qué mínimo garantiza que A pase?", ["Derrota", "Empate", "Victoria"], 1),
        part("¿Qué combinación lo deja afuera?", ["Pierde A y gana B", "Empata A y gana B", "Gana A y empatan B y C"], 0)
      ], "Con empate A queda con 9 y como mucho uno lo supera. Si pierde y gana B, queda detrás de B y D."),
      t("Fase liga de Champions 2026/27", "A termina 8.º, B 24.º y C 25.º. Después se corrige la tabla y B intercambia lugar con C.", [
        part("A", ["Repechaje", "Octavos directos", "Eliminación"], 1),
        part("B tras la corrección", ["Octavos directos", "Repechaje", "Eliminación"], 2),
        part("C tras la corrección", ["Repechaje", "Eliminación", "Octavos directos"], 0)
      ], "A sigue directo a octavos. Con la corrección B queda 25.º y C entra al repechaje en el 24.º.", tablaUefa),
      t("Dos terceros, distinto destino", "Dos equipos cierran su grupo en tercer lugar. Uno en el Mundial masculino 2026 y otro en el Mundial de Clubes 2025.", [
        part("¿Quién aún puede avanzar?", ["El del Mundial 2026", "El del Mundial de Clubes 2025", "Ambos"], 0),
        part("¿Qué mira el que aún tiene chances?", ["El ranking de terceros", "La tabla de los primeros", "Solo los puntos del primero"], 0)
      ], "En 2026 avanzaban ocho terceros. En el Mundial de Clubes 2025 avanzaron dos por grupo.", mundial)
    ] },
    { id: "rebobina-fallo", title: "Rebobiná el fallo", area: 2, summary: "Dos jugadas casi iguales. Elegí ambos fallos y el detalle que cambia el cobro.",
      rules: [
        "Compará dos jugadas parecidas. Mirá qué cambió entre la primera y la segunda antes de elegir qué cobrarías en cada una.",
        "Marcá los fallos y el detalle reglamentario que justifica el cambio o que explica por qué se mantiene. Cada persona responde por su cuenta.",
        "Cada acierto suma según la tarjeta. Si se marcan dos partes decisivas, hay que acertar las dos para llevarse el bloque.",
        "Cuando todos responden se revela el criterio de la jugada. Gana quien acumule más puntos."
      ],
      cards: [
      t("¿De dónde viene la pelota?", "Dos atacantes esperan adelantados. A recibe directo de un lateral de su equipo. En B, un compañero toca la pelota después del lateral y el atacante sigue en posición de fuera de juego justo en ese toque. Ambos juegan la pelota.", [
        part("Fallo en A", verdict, 0), part("Fallo en B", verdict, 1),
        part("La diferencia decisiva", ["El toque del compañero", "La velocidad del saque", "La zona del lateral"], 0)
      ], "La recepción directa del lateral está exceptuada. El toque posterior del compañero abre una nueva evaluación.", ley11),
      t("Tiro libre con el brazo arriba", "El árbitro señaló un indirecto. A termina directamente en el arco rival. En B el arquero rival roza la pelota dentro de su área antes de que entre. No hay otra infracción.", [
        part("Fallo en A", verdict, 2), part("Fallo en B", verdict, 3),
        part("La diferencia decisiva", ["La mano del árbitro", "El segundo jugador que tocó", "La distancia al arco"], 1)
      ], "Del indirecto no se marca directo. El toque del arquero habilita el gol en B.", ley13),
      t("Saque de arco", "El balón se pone en juego correctamente y entra sin tocar a nadie. En A entra al arco rival. En B entra en el arco propio.", [
        part("Fallo en A", verdict, 3), part("Fallo en B", verdict, 4)
      ], "Se permite marcar directo de saque de arco en el arco rival. Si va directo al propio, es córner para el rival.", "https://www.theifab.com/laws/latest/the-goal-kick/")
    ] },
    { id: "sala-video", title: "Sala de video", area: 3, summary: "Encontrá el pase, reconstruí una formación o leé la referencia defensiva.",
      rules: [
        "Leé la jugada, el esquema o la secuencia que aparece. Según la tarjeta, vas a reconstruir posiciones, relacionar movimientos o elegir cómo resolver una situación táctica.",
        "Antes de marcar, fijate a qué jugador o zona corresponde cada opción. Contestá en privado para que el resto pueda resolver la misma situación por su cuenta.",
        "Sumás por las partes correctas. Si aparece un bloque decisivo, sus dos partes tienen que coincidir con la solución para que puntúe.",
        "Al cierre se muestra la explicación táctica. Gana quien acumule más puntos."
      ],
      cards: [
      t("El pase invisible", "El central tiene bloqueado el pase directo al interior. El cinco puede recibir y tocar de primera al interior libre. El nueve está marcado. Tenés dos pases.", [
        part("La mejor secuencia bajo esos límites", ["Central → nueve", "Central → cinco → interior", "Central → interior"], 1),
        part("¿Qué hace el cinco?", ["Fija al arquero", "Ofrece otro ángulo", "Completa la línea defensiva"], 1)
      ], "El cinco sirve de apoyo y el tercer hombre recibe detrás de la presión.", tercerHombre, { board: "tercer-hombre" }),
      t("El once en dos fotos", "Del 4-3-3, el lateral izquierdo se cierra junto a los centrales, el derecho se junta con el cinco y los interiores suben junto a los delanteros.", [
        part("Forma resultante", ["3-2-5", "3-4-3", "2-3-5"], 0),
        part("Dúo de la segunda línea", ["Los dos laterales", "Dos interiores", "El cinco y el lateral derecho"], 2)
      ], "Atrás quedan tres. El cinco y el lateral derecho son los dos apoyos. Adelante quedan cinco."),
      t("¿A quién siguió?", "La pelota se queda en el central izquierdo. El ocho cruza del centro a la derecha y el seis defensor lo sigue. Ningún compañero cubre al seis.", [
        part("Qué siguió el seis", ["La pelota", "Al ocho", "Su carril original"], 1),
        part("Qué carril dejó libre", ["La banda derecha", "El central", "La banda izquierda"], 1)
      ], "En esta secuencia siguió al ocho y abandonó el centro.")
    ] },
    { id: "laboratorio-numeros", title: "Laboratorio de números", area: 4, summary: "Leé los datos y decidí qué titular está realmente respaldado.",
      rules: [
        "Leé la tabla y buscá qué mide cada columna. Un total, un promedio y un porcentaje comparan cosas distintas: usá la medida que pide la consigna.",
        "Elegí la conclusión y, cuando se pida, el cálculo o dato que la sostiene. Cada persona carga su respuesta en privado.",
        "Los aciertos suman durante la partida. Si dos partes forman el bloque decisivo, necesitás ambas correctas para que cuenten esos puntos.",
        "La app muestra el razonamiento al cierre, cuando ya respondió toda la mesa."
      ],
      cards: [
      t("Dos delanteros", "A: 1.800 min, 8 goles y 5 xG. B: 900 min, 6 goles y 8 xG. Datos ficticios.", match(
        ["A hizo más goles", "B hizo más goles por 90", "A superó sus goles esperados", "B definirá mejor el año que viene"], yesNo, [0, 0, 0, 1]
      ), "A tiene 8 contra 6, B marca 0,60 por 90 contra 0,40 y A supera sus xG en 3. El rendimiento futuro no se deduce.", glosarioXg,
      { table: [["Jugador", "Min", "Goles", "Tiros", "xG"], ["A", "1.800", "8", "40", "5,0"], ["B", "900", "6", "20", "8,0"]] }),
      t("Muchos tiros, distintas chances", "A pateó 20 veces y sumó 2 xG. B pateó 5 veces y sumó 1,5 xG. Datos ficticios.", match(
        ["A acumuló más xG", "B tuvo más xG por remate", "B convirtió más goles"], yesNo, [0, 0, 1]
      ), "A suma 2 contra 1,5, pero B promedia 0,30 por remate contra 0,10. No se informan goles.", glosarioXg),
      t("Eficacia en la muestra", "C hizo 4 goles en 10 remates y D hizo 6 en 30. Datos ficticios.", match(
        ["D hizo más goles", "C convirtió una proporción mayor", "C siempre va a definir mejor"], yesNo, [0, 0, 1]
      ), "D convirtió 6 contra 4. C hizo gol en 4 de 10 y D en 6 de 30. Eso no prueba rendimiento futuro.")
    ] }
  ];

  function maximum(card) {
    const count = card.parts.length;
    return card.order ? count * (count - 1) / 2 : count + Number(Boolean(card.probes));
  }

  function variedCard(source, s) {
    const random = Kit.rng(s);
    const card = Kit.footballWiden ? Kit.footballWiden(source, random) : source;
    const permutation = options => Kit.shuffle(options.map((_, i) => i), random);
    const fixed = card.order && permutation(card.parts[0].options);
    return {
      ...card,
      parts: card.parts.map(part => {
        const order = fixed || permutation(part.options);
        return { ...part, options: order.map(i => part.options[i]), correct: order.indexOf(part.correct) };
      }),
      ...(card.probes ? { probes: Kit.shuffle(card.probes, random) } : {})
    };
  }

  function grade(card, value, probe) {
    const given = card.parts.map((_, i) => value["p" + i]);
    const hits = card.parts.map(({ correct }, i) => correct === given[i]);
    const focus = card.focus;
    if (card.order) {
      if (new Set(given).size !== given.length) return null;
      const ranks = new Map(card.parts.map(({ correct }, i) => [correct, i]));
      const raw = given.reduce((sum, item, i) => sum + given.slice(i + 1).filter(next => ranks.get(item) < ranks.get(next)).length, 0);
      const focusLoss = focus?.kind === "order" && !hits.slice(focus.position, focus.position + 3).every(Boolean)
        ? Math.min(2, raw) : 0;
      return { hits, raw, points: raw - focusLoss, focusLoss, linkedLoss: 0, missedPairs: maximum(card) - raw };
    }
    const credited = hits.map((hit, i) => hit && (!card.pairs || i < card.pairs || hits[i - card.pairs]));
    const useful = Boolean(card.probes?.[probe]?.useful);
    const raw = credited.filter(Boolean).length + Number(useful);
    let focusLoss = 0;
    if (focus?.kind === "probe" && !useful) focusLoss = raw;
    if (focus?.kind === "pair" && focus.links.some(i => !hits[i])) focusLoss = focus.links.filter(i => credited[i]).length;
    return { hits, raw, points: raw - focusLoss, focusLoss, useful,
      linkedLoss: hits.filter((hit, i) => hit && !credited[i]).length };
  }

  const answerScore = (card, value, probe) => grade(card, value, probe)?.raw ?? null;
  const focusedScore = (card, value, probe) => grade(card, value, probe)?.points ?? null;

  function focusCard(card, s) {
    const ids = card.parts.map((_, i) => i);
    if (card.order) {
      const position = Kit.take(s, "ventanas-de-orden-" + ids.length, ids.slice(0, -2));
      return { ...card, focus: { kind: "order", position } };
    }
    if (card.probes) return { ...card, focus: { kind: "probe" } };
    if (card.pairs) {
      const index = Kit.take(s, "pruebas-enlazadas-" + card.pairs, ids.slice(0, card.pairs));
      return { ...card, focus: { kind: "pair", links: [index, index + card.pairs] } };
    }
    if (ids.length < 2) return card;
    const pairs = ids.flatMap(i => ids.slice(i + 1).map(j => [i, j]));
    const links = Kit.take(s, "respuestas-enlazadas-" + ids.length, pairs);
    return { ...card, focus: { kind: "pair", links } };
  }

  function focusText(card) {
    const focus = card.focus;
    if (!focus) return "";
    if (focus.kind === "order") return "Tramo decisivo · Si los puestos " + (focus.position + 1) + " a " + (focus.position + 3) + " no están en su posición exacta, perdés hasta dos puntos.";
    if (focus.kind === "probe") return "La regla puntúa si acertás qué prueba la distingue y también cuál era la regla.";
    return "Bloque decisivo · Las respuestas " + focus.links.map(i => i + 1).join(", ") + " puntúan juntas. Para cobrarlas, acertá todo el bloque.";
  }

  function addToReview(s, report) {
    const review = s.review ||= {
      count: 0, hits: report.hits.map(() => 0), useful: 0, raw: 0, linkedLoss: 0, focusLoss: 0, missedPairs: 0
    };
    review.count++;
    report.hits.forEach((hit, i) => { review.hits[i] += Number(hit); });
    review.useful += Number(Boolean(report.useful));
    review.raw += report.raw;
    review.linkedLoss += report.linkedLoss;
    review.focusLoss += report.focusLoss;
    review.missedPairs += report.missedPairs || 0;
  }

  function reviewResults(card, review, size) {
    if (review?.count !== size) return "";
    const { hits, linkedLoss, focusLoss, missedPairs } = review;
    const hardest = hits.indexOf(Math.min(...hits));
    const part = card.parts[hardest];
    const missed = card.probes ? size - review.useful : 0;
    const result = [];
    if (hits[hardest] < size) result.push(part.label + " · " + hits[hardest] + " de " + size +
      (card.order ? " acertaron la posición exacta. " : " acertaron esta parte. ") + "La respuesta era " + part.options[part.correct] + ".");
    if (missed) result.push(missed + " de " + size + " eligieron una prueba que dejaba abiertas las dos hipótesis.");
    if (missedPairs) result.push(missedPairs + " pares quedaron fuera de orden relativo en total.");
    if (linkedLoss) result.push(linkedLoss + " puntos quedaron sin cobrar por fallar la respuesta de la que dependían.");
    if (focusLoss) {
      const rule = card.focus?.kind === "order" ? "el tramo decisivo" :
        card.focus?.kind === "probe" ? "la prueba decisiva" : "el bloque decisivo";
      result.push("La mesa perdió " + (focusLoss === 1 ? "1 punto" : focusLoss + " puntos") + " en " + rule + ".");
    }
    if (!result.length) result.push("La mesa acertó todas las partes de esta tarjeta.");
    return "<details><summary>Qué costó en la mesa</summary>" + Kit.list(result) + "</details>";
  }

  const skillByConcept = {
    orden: card => card.order,
    pruebas: card => card.probes,
    vinculos: card => card.pairs,
    tablas: card => card.table
  };
  const conceptKey = (area, name) => "futbol/" + area + "/" + name;

  function teachFromRound(s, card, review) {
    if (review.count !== s.players.length) return;
    const max = maximum(card) * review.count;
    for (const [concept, fits] of Object.entries(skillByConcept)) {
      if (!fits(card)) continue;
      if (concept === "pruebas") {
        Kit.recordSkill(s, conceptKey(card.area, concept), review.useful, review.count);
      } else if (concept === "vinculos") {
        const correctLinks = review.hits.slice(card.pairs).reduce((sum, hits) => sum + hits, 0);
        Kit.recordSkill(s, conceptKey(card.area, concept), correctLinks - review.linkedLoss, (card.parts.length - card.pairs) * review.count);
      } else {
        Kit.recordSkill(s, conceptKey(card.area, concept), review.raw, max);
      }
    }
  }

  function diagram(card) {
    if (card.table) {
      const [headers, ...rows] = card.table;
      return `<table class="mini-table football-table"><caption>Datos de esta tarjeta</caption>
        <thead><tr>${headers.map(name => `<th scope="col">${Kit.esc(name)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map(([name, ...numbers]) => `<tr><th scope="row">${Kit.esc(name)}</th>${numbers.map(number => `<td>${Kit.esc(number)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    }
    if (card.board === "tercer-hombre") {
      return `<div class="football-board" aria-hidden="true">
        <span class="football-board-label">Sentido del ataque ↑</span>
        <span class="football-marker" style="--x:70%;--y:24%">Nueve · marcado</span>
        <span class="football-marker" style="--x:29%;--y:28%">Interior · libre</span>
        <span class="football-marker football-marker-rival" style="--x:28%;--y:53%">Rival</span>
        <span class="football-marker" style="--x:69%;--y:59%">Cinco</span>
        <span class="football-marker" style="--x:29%;--y:81%">Central · pelota</span>
      </div>`;
    }
    return "";
  }

  function openCard(s) {
    s.card = s.deck[s.round];
    if (s.adaptive && s.card.focus?.kind === "pair" && s.card.parts.length >= 4 &&
        Kit.skillTier(s, "futbol/" + s.card.area) === 3) {
      const missing = s.card.parts.flatMap((_, i) => s.card.focus.links.includes(i) ? [] : [i]);
      const extra = Kit.take(s, "tercera-prueba-" + s.card.area, missing);
      s.card = { ...s.card, focus: { ...s.card.focus, links: [...s.card.focus.links, extra].sort((a, b) => a - b) } };
    }
    const channel = s.id === "copa-saber-futbol" ? "area-" + s.card.area : "tarjetas";
    Kit.showDraw(s, channel, s.id === "copa-saber-futbol" ? s.round % 2 : s.round);
    Object.assign(s, { cursor: 0, probes: {}, roundScores: [], review: null, phase: "brief" });
  }

  function screen(s, info) {
    const { card, round, deck } = s;
    const progress = { cur: round + 1, total: deck.length, label: "Tarjeta" };
    const art = diagram(card);
    const focus = focusText(card);
    const intro = Kit.callout(card.title, card.intro) + art + (focus ? Kit.helper(focus) : "");
    if (s.phase === "brief") return {
      title: card.title, progress, body: Kit.helper(card.intro) + art + (focus ? Kit.helper(focus) : ""), buttons: ["Empezar respuestas"],
      choose() { s.phase = "answer"; }
    };
    if (s.phase === "result") return {
      title: "La solución", progress,
      body: Kit.callout(card.title, card.explanation) + Kit.source(card.url) +
        (card.links || []).filter(url => url !== card.url).map(url => Kit.source(url, "Otra fuente")).join("") +
        reviewResults(card, s.review, s.players.length) +
        Kit.scoreList(s.players, s.roundScores),
      buttons: [round + 1 === deck.length ? "Resultado final" : "Siguiente tarjeta"],
      choose() {
        if (++s.round === deck.length) { s.done = true; return; }
        openCard(s);
      }
    };
    const seat = (round + s.cursor) % s.players.length;
    const probe = s.probes[seat];
    if (card.probes && probe === undefined) return {
      private: seat, tag: "Elegí una prueba", progress, body: intro,
      buttons: card.probes.map(item => item.label),
      choose(index) { s.probes[seat] = index; s.stay = true; }
    };
    return {
      private: seat, tag: info.tag || "Respuesta privada", progress,
      body: intro + (card.probes ? Kit.callout(card.probes[probe].label, card.probes[probe].result) : ""),
      fields: card.parts.map(({ label, options }, i) => Kit.pickField("p" + i, (card.focus?.links ? (i + 1) + ". " : "") + label, options, card.parts.length >= 4 || options.length >= 6)),
      accept(value) {
        const report = grade(card, value, probe);
        if (!report) return "Usá cada ficha una sola vez.";
        const score = report.points;
        addToReview(s, report);
        s.roundScores[seat] = score;
        s.byArea[card.area][seat] += score;
        if (++s.cursor === s.players.length) {
          if (s.adaptive) {
            Kit.recordSkill(s, "futbol/" + card.area, s.roundScores.reduce((sum, value) => sum + value, 0), maximum(card) * s.players.length);
            teachFromRound(s, card, s.review);
          }
          s.scores = info.cup ? s.byArea[0].map((_, person) => Math.round(s.byArea.reduce((sum, totals, area) =>
            sum + (s.maxima[area] ? 20 * totals[person] / s.maxima[area] : 0), 0) * 100) / 100) :
            s.scores.map((points, person) => points + s.roundScores[person]);
          s.phase = "result";
        }
      },
      bot(r) {
        const order = card.order && Kit.shuffle(card.parts.map(({ correct }) => correct), r);
        return ["form", Object.fromEntries(card.parts.map(({ options }, i) =>
          ["p" + i, order ? order[i] : Kit.int(r, options.length)]))];
      }
    };
  }

  function quiz(info, getDeck) {
    return Kit.flow({
      ...info, category: "Fútbol", color: "#bde8a6", glyph: "⚽", min: 2, max: 12,
      parallel: s => s.phase === "answer",
      start(s) {
        s.adaptive = true;
        s.deck = getDeck(s).map(card => focusCard(variedCard(card, s), s));
        s.maxima = [0, 0, 0, 0, 0];
        s.byArea = Array.from({ length: 5 }, () => s.players.map(() => 0));
        s.deck.forEach(card => { s.maxima[card.area] += maximum(card); });
        s.round = 0;
        openCard(s);
      },
      screen: s => screen(s, info)
    });
  }

  Kit.footballAreas = ["Clubes y rivalidades", "Selecciones y trayectorias", "Torneos y reglamento", "Lectura de cancha", "Lectura de datos"];
  Kit.footballCards = banks.flatMap(bank => bank.cards.map(card => ({ ...card, area: bank.area })));
  Kit.footballMaximum = maximum;
  Kit.footballDiagram = diagram;
  Kit.footballScore = answerScore;
  Kit.footballFocusedScore = focusedScore;
  Kit.footballGrade = grade;
  const assembled = new Map();
  function bankCards(bank) {
    if (!assembled.has(bank.id)) {
      const extra = [...(Kit.footballExpansion?.(bank.id) || []), ...(Kit.footballGraphCards?.(bank.id) || []),
        ...(Kit.footballInferences?.(bank.id) || [])];
      assembled.set(bank.id, [...bank.cards, ...extra].map(card => ({ ...card, area: bank.area })));
    }
    return assembled.get(bank.id);
  }
  const levelOf = card => card.level ?? (card.probes || card.order || card.parts.length >= 5 ? 3 :
    card.parts.length <= 2 && !card.pairs ? 1 : 2);
  function adaptiveDeck(s, channel, cards, area, count) {
    const tier = Kit.skillTier(s, "futbol/" + area);
    const needsPractice = Object.entries(skillByConcept).filter(([name]) =>
      Kit.skillTier(s, conceptKey(area, name)) === 1).map(([, fits]) => fits);
    return Kit.planDraw(s, channel, cards, count, card => card.title, card =>
      -3 * Math.abs(levelOf(card) - tier) + Number(needsPractice.some(fits => fits(card))));
  }
  Kit.footballPool = () => banks.flatMap(bankCards);
  Kit.variedFootballCard = variedCard;
  for (const bank of banks) Kit.register(quiz(bank, s => adaptiveDeck(s, "tarjetas", bankCards(bank), bank.area, 3)));
  Kit.footballRouteEdition = quiz({
    id: "conexiones-plantel", title: "Rutas y desvíos", tag: "Trayectoria privada"
  }, s => adaptiveDeck(s, "tarjetas", Kit.footballInferences("conexiones-plantel").filter(card => card.routeEvidence)
    .map(card => ({ ...card, area: 1 })), 1, 3));
  Kit.register(quiz({
    id: "copa-saber-futbol", title: "Copa del Saber", cup: true, time: "15–25 min",
    summary: "Dos desafíos por área, con la misma importancia para clubes, selecciones, reglas, táctica y datos.",
    rules: [
      "Juegan diez tarjetas, dos por área: clubes, selecciones, reglas, táctica y datos. La tarjeta es la misma para toda la mesa y cada persona responde en privado.",
      "El formato cambia de una tarjeta a otra. Podés tener que elegir respuestas, ordenar una lista o probar un caso. Leé el enunciado y el requisito decisivo, si aparece, antes de confirmar.",
      "Lo que acertaste se convierte en una proporción dentro de su área. Las cinco valen hasta 20 puntos cada una, así que el total máximo es 100.",
      "Al cierre de cada tarjeta se revela la explicación. Gana quien tenga el mejor total y el Carnet de Hincha muestra cómo quedó el desempeño por área."
    ],
    final: s => Kit.footballAreas.map((area, index) =>
      Kit.helper(area + " · " + s.players.map((player, seat) =>
        player + " " + (20 * s.byArea[index][seat] / s.maxima[index]).toFixed(1) + "/20").join(" · "))).join("")
  }, s => {
    const cards = Kit.footballPool();
    return Array.from({ length: 5 }, (_, area) => adaptiveDeck(s, "area-" + area, cards.filter(card => card.area === area), area, 2)).flat();
  }));
})();

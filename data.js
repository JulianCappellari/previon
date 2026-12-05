"use strict";

const CATALOG = [
  {
    id: "domino", title: "Efecto Dominó", category: "Historias", color: "#dcccfa", cover: "#d2c3f1",
    min: 3, time: "8–15 min", image: "domino.webp",
    summary: "Armá una historia entre todos. Cada turno trae un giro secreto que cambia lo que viene.",
    rules: [
      "Lean entre todos cómo empieza la historia. En cada ronda la app elige a tres narradores y les muestra un giro distinto, de a uno y en privado.",
      "El primer narrador presenta la escena, el segundo le agrega una complicación y el tercero le da un cierre. Cada uno tiene unos 20 segundos para contar su parte.",
      "Integrá el giro que viste y respetá lo que ya pasó en la historia. Si la ronda anuncia una condición adicional, incorporala en tu narración.",
      "Después todos votan en privado qué giro quedó mejor integrado. Podés elegir a cualquiera de los narradores salvo a vos. Cada voto recibido vale un punto."
    ]
  },
  {
    id: "codigo", title: "Código de Mesa", category: "Lógica", color: "#bde9d7", cover: "#b7e6d9",
    min: 2, time: "5–12 min", image: "codigo.webp",
    summary: "Tres dígitos y un solo intento. Cada pista extra te cuesta un punto si acertás.",
    rules: [
      "Descifrá una clave de tres dígitos distintos. El orden importa y el cero también puede ir primero. La clave es la misma para toda la mesa.",
      "En tu turno privado arrancás con una pista y podés pedir hasta dos más. Combiná lo que te dice cada una para eliminar códigos que no encajan.",
      "Tenés un solo intento. Con una pista podés ganar más, pero con las tres queda una sola clave posible. Mirá cuánto paga el acierto antes de pedir otra.",
      "Confirmá tu código o pasá. Si errás o pasás no sumás. Cuando todos terminan, la app revela la clave y actualiza el marcador."
    ]
  },
  {
    id: "subasta", title: "La Subasta", category: "Cultura", color: "#b9d4fa", cover: "#a9c9fa",
    min: 2, time: "5–10 min", image: "subasta.webp",
    summary: "Estimá un dato y apostá a tu precisión. Cuanto más fino el margen, más vale acertar.",
    rules: [
      "Lean la pregunta y su unidad de medida. Cada persona estima la misma cifra por separado y elige un margen de error antes de confirmar.",
      "El margen es cuánto te podés alejar de la cifra real por arriba o por abajo. La pantalla muestra el tamaño de cada margen y lo que paga. Quedar justo en el borde cuenta como acierto.",
      "Un margen chico paga más si entrás y te cuesta más si quedás afuera. Usá uno más amplio si desconfiás de tu estimación.",
      "Al cierre se revela la cifra, se compara con cada respuesta y se suman o restan los puntos. Gana quien acumule más."
    ]
  },
  {
    id: "futbol", title: "Minuto 90", category: "Fútbol", color: "#ffad97", cover: "#ffa895",
    min: 2, time: "5–10 min", image: "futbol.webp",
    summary: "Pateá un penal, atajá otro y elegí cuándo jugar tu única ficha doble.",
    rules: [
      "Cada fecha pateás un penal y atajás otro. La app indica a quién enfrentás en cada acción. Elegí tu tiro y tu cobertura en privado antes de pasar el celu.",
      "El tiro puede ir a un palo, a un ángulo o en vaselina. Cada atajada cubre ciertos tiros: revisá qué cubre la opción que elegís. Izquierda y derecha se leen desde quien patea.",
      "Si la cobertura coincide con el tiro, cobra quien ataja. Si no coincide, cobra quien patea. La fecha anuncia cuánto vale cada jugada.",
      "Tenés una ficha doble para todo el partido. Si la usás, duplica lo que ganes con el tiro o la atajada que elegiste en esa fecha. Gana quien sume más después de todas las fechas."
    ]
  },
  {
    id: "pacto", title: "Pacto Ciego", category: "Estrategia", color: "#ffe48a", cover: "#ffe17a",
    min: 2, time: "5–12 min", image: "pacto.webp",
    summary: "Negociá un acuerdo con la mesa. Después decidí en secreto cuánto te conviene cumplirlo.",
    rules: [
      "Lean el contrato de la ronda. Ahí figuran los puntos por cumplir todos, el premio por buscar ventaja, el cupo de personas que pueden hacerlo y los pagos si se supera.",
      "Negocien en voz alta lo que van a hacer. Después cada persona elige en privado si cumple el acuerdo o busca ventaja, aunque haya prometido otra cosa.",
      "Si todos cumplen, cada uno cobra el premio del acuerdo. Si algunos buscan ventaja pero no superan el cupo, cobran quienes se arriesgaron y el resto no suma.",
      "Si se supera el cupo, quienes buscaron ventaja pagan la penalidad y el resto cobra. La app revela cuántas personas lo hicieron y calcula los puntos del contrato."
    ]
  },
  {
    id: "lectura", title: "Doble Lectura", category: "Creatividad", color: "#f4cce1", cover: "#f8c3df",
    min: 3, time: "8–15 min", image: "lectura.webp",
    summary: "Una frase corta tiene que delatar tu intención y dejar lugar a otra lectura.",
    rules: [
      "Una persona recibe una situación y una intención en privado. Escribí una frase que encaje con esa intención, siguiendo la longitud indicada, el signo final y las palabras bloqueadas.",
      "Cuando la frase queda lista, el resto lee las interpretaciones posibles. Cada persona elige en privado cuál cree que le tocó a quien escribió.",
      "Cada acierto da dos puntos a quien adivina. Quien escribió suma tres si acierta parte de la mesa, uno si aciertan todos y cero si nadie la encuentra.",
      "Al cerrar la ronda se revela la intención. El rol de autor va rotando hasta que todos hayan escrito una vez."
    ]
  }
];

const DOMINO_CARDS = [
  { scene: "En un ascensor detenido, el botón de planta baja empieza a dar instrucciones.", twists: ["Algo que guardás en el bolsillo puede responderle.", "El ascensor solo acepta un favor a cambio de moverse.", "Cerrá con una explicación que convierta el favor en un error afortunado."] },
  { scene: "La mesa de un bodegón recibe una cuenta fechada en 2084.", twists: ["Uno de los platos figura a nombre de una mascota.", "El mozo te reconoce de una cena que todavía no pasó.", "Hacé que una propina cambie el destino de la cena."] },
  { scene: "Un taxi para aunque nadie lo llamó. En el asiento de atrás hay una torta con tu nombre.", twists: ["El taxista espera que alguien tome una decisión antes de arrancar.", "La torta trae una pista del destino que le dieron al taxista.", "Revelá para quién era realmente el viaje."] },
  { scene: "Un loro interrumpe una reunión de consorcio para pedir la palabra.", twists: ["El loro trae una prueba que da vuelta el reclamo original.", "Dos vecinos recuerdan el mismo incidente de maneras opuestas.", "El loro tiene que ganar la discusión y perder otra cosa."] },
  { scene: "En el entretiempo, una tribuna vacía empieza a cantar tu canción favorita.", twists: ["Las palabras cambian para contar algo que pasó antes del partido.", "El árbitro entiende la canción como una instrucción.", "El final tiene que explicar por qué la tribuna estaba vacía."] },
  { scene: "El pronóstico anuncia que mañana va a llover hacia arriba.", twists: ["Alguien encuentra una manera de sacar provecho del pronóstico.", "Una persona que parecía perjudicada resulta ser quien lo planeó.", "Hacé que una costumbre cotidiana salve el día."] },
  { scene: "Una persona deja un sobre en tu mesa y te agradece por un rescate que nunca hiciste.", twists: ["El sobre contiene algo completamente inofensivo que igual preocupa.", "El agradecimiento era correcto, pero por otro motivo.", "Volvé a usar el contenido del sobre para cerrar la historia."] },
  { scene: "La banda anuncia su última canción, que tendrá la letra que decida el público.", twists: ["El primer verso es una acusación entendida por una sola persona.", "Un objeto que circula entre el público cambia el ritmo.", "Terminá con un verso que resuelva la acusación."] },
  { scene: "Te llega un audio de treinta segundos enviado desde el teléfono que estás usando.", twists: ["El audio empieza mencionando un detalle mínimo de la sala.", "La voz está tratando de evitar un malentendido.", "La última frase resignifica el primer detalle del audio."] },
  { scene: "El encargado de un museo te pide que reemplaces por una tarde a una estatua.", twists: ["La estatua llegó ahí por un error de inventario.", "Una visita sabe qué ocurrió con la obra verdadera.", "Dale al error una consecuencia que el museo quiera conservar."] },
  { scene: "En una subasta, un sobre cerrado recibe una oferta de un aplauso y un martes.", twists: ["Se puede ofertar un recuerdo con una condición.", "Alguien sube la puja aportando algo que nadie quería.", "Explicá qué había en el sobre y por qué valió la pena."] },
  { scene: "Una panadería inaugura una caja rápida para quien adivine el pedido de la persona de adelante.", twists: ["El primer acierto revela un plan que no era para hoy.", "Dos clientes quieren el mismo producto por motivos incompatibles.", "Cerrá la escena usando el pedido de una tercera persona."] }
];

const CODE_CARDS = [
  ["248", "product"], ["731", "product"], ["063", "pairs"], ["592", "product"],
  ["814", "product"], ["326", "pairs"], ["907", "product"], ["175", "pairs"],
  ["460", "pairs"], ["685", "offset"], ["304", "pairs"], ["257", "offset"],
  ["861", "pairs"], ["430", "offset"], ["296", "pairs"], ["520", "offset"]
].map(([answer, kind]) => {
  const [a, b, c] = [...answer].map(Number);
  const compare = difference => difference > 0 ? difference + " más" : -difference + " menos";
  const total = "Los tres dígitos suman " + (a + b + c) + ".";
  const clues = {
    offset: [
      total,
      "El segundo dígito es " + compare(b - a) + " que el primero.",
      "El tercero es " + compare(c - b) + " que el segundo."
    ],
    product: [
      total,
      "El primer y el último dígito multiplicados dan " + a * c + ".",
      "El primer dígito es " + (a < c ? "menor" : "mayor") + " que el último."
    ],
    pairs: [
      "El primero y el segundo suman " + (a + b) + ".",
      "El segundo y el tercero suman " + (b + c) + ".",
      "El primero y el tercero suman " + (a + c) + "."
    ]
  };
  return { answer, kind, clues: clues[kind] };
});

const AUCTION_CARDS = [
  { question: "¿Cuántos días terrestres tarda Mercurio en dar una vuelta al Sol, redondeado a días enteros?", answer: 88, unit: "días", margins: [4, 12, 28], why: "Mercurio es el planeta más cercano al Sol y completa su órbita en unos 88 días terrestres.", source: "https://science.nasa.gov/solar-system/skywatching/planetary-alignments-and-planet-parades/" },
  { question: "¿Cuántos países compitieron en los primeros Juegos Olímpicos modernos, en Atenas 1896?", answer: 14, unit: "países", margins: [1, 3, 8], why: "El Comité Olímpico Internacional registra 14 países en la primera edición moderna.", source: "https://www.olympics.com/ioc/news/athens-1896-125-years-of-shared-olympic-values" },
  { question: "Contando ambos colores, ¿cuántas piezas empiezan en el tablero de ajedrez?", answer: 32, unit: "piezas", margins: [0, 4, 10], why: "Cada lado arranca con ocho peones y ocho piezas de mayor rango." },
  { question: "¿Cuántos minutos hay en 36 horas?", answer: 2160, unit: "minutos", margins: [20, 120, 480], why: "36 horas multiplicadas por 60 minutos dan 2160." },
  { question: "¿Cuántos días terrestres dura aproximadamente una rotación completa de Venus sobre su eje?", answer: 243, unit: "días", margins: [8, 30, 80], why: "Su rotación tarda aproximadamente 243 días terrestres. Su órbita alrededor del Sol tarda unos 225.", source: "https://science.nasa.gov/venus/venus-facts/" },
  { question: "¿En qué año se celebraron los primeros Juegos Olímpicos de Invierno?", answer: 1924, unit: "año", margins: [2, 8, 20], why: "La primera edición se celebró en Chamonix, Francia, en 1924.", source: "https://www.olympics.com/ioc/celebrate-olympic-games" },
  { question: "¿En qué año se inauguró el Obelisco de Buenos Aires?", answer: 1936, unit: "año", margins: [2, 10, 22], why: "Se inauguró el 23 de mayo de 1936 para recordar el cuarto centenario de la primera fundación de Buenos Aires.", source: "https://buenosaires.gob.ar/gcaba_historico/plaza-de-la-republica/historia-del-obelisco" },
  { question: "En una baraja francesa de 52 cartas sin comodines, ¿cuántas figuras (J, Q y K) hay?", answer: 12, unit: "cartas", margins: [0, 2, 4], why: "Hay tres figuras por palo y cuatro palos." },
  { question: "¿Cuánto suman todos los números enteros del 1 al 25, incluidos los dos extremos?", answer: 325, unit: "puntos", margins: [5, 25, 75], why: "Hay 25 términos y su promedio es 13. Entonces 25 × 13 = 325." },
  { question: "¿Cuántos años separaron la primera edición de cada una de las dos partes del Quijote de Cervantes?", answer: 10, unit: "años", margins: [1, 3, 8], why: "La primera parte se publicó en 1605 y la segunda en 1615.", source: "https://www.bne.es/es/quijote/" },
  { question: "Según la NASA, ¿cuántos días terrestres tarda aproximadamente Júpiter en completar una órbita solar?", answer: 4333, unit: "días", margins: [33, 150, 500], why: "Un año joviano dura aproximadamente 4333 días terrestres, unos 12 años nuestros.", source: "https://science.nasa.gov/jupiter/jupiter-facts/" },
  { question: "¿Cuántos astronautas caminaron sobre la Luna durante el programa Apolo?", answer: 12, unit: "astronautas", margins: [0, 3, 8], why: "Doce personas caminaron en la Luna a lo largo de seis alunizajes del programa Apolo.", source: "https://science.nasa.gov/moon/moon-walkers/" }
];

const PACT_CARDS = [
  { title: "La tanda de empanadas", scene: "Quedan pocas empanadas. El grupo promete guardar una para cada persona que todavía no comió. La cocina quedó sin testigos.", choices: ["Guardar una para el resto", "Agarrar una extra"] },
  { title: "El auxilio del DJ", scene: "La playlist se cae. La mesa pacta poner una canción que todos conozcan. Cada uno puede editar su sugerencia antes de que aparezca.", choices: ["Poner el tema acordado", "Colar mi tema favorito"] },
  { title: "La foto de grupo", scene: "Les ofrecieron una foto para todos. El grupo pacta llegar al encuadre en diez segundos, pero quien llega primero elige el mejor lugar.", choices: ["Esperar y entrar juntos", "Reservarme el mejor lugar"] },
  { title: "La mesa grande", scene: "Hay que mover varias sillas para sentarse juntos. Todos prometen hacer su parte. Si alguien arranca antes, puede quedarse con la silla más cómoda.", choices: ["Acomodar las sillas", "Quedarme con la cómoda"] },
  { title: "La fila", scene: "La mesa acuerda hacer una fila común para pedir la comida. Un puesto exprés puede atender a unas pocas personas si el resto mantiene su lugar.", choices: ["Mantener la fila", "Ir al puesto exprés"] },
  { title: "Un lugar para volver", scene: "Hay que reservar una mesa para juntarse la semana que viene. Varios prometen sostener el horario común, aunque a cada uno le conviene un horario distinto.", choices: ["Guardar el horario común", "Bloquear mi horario preferido"] },
  { title: "El premio compartido", scene: "Ganaron un cupón de postres. La idea es repartirlo parejo, pero cada persona puede mandar a caja un pedido más grande.", choices: ["Repartir parejo", "Agrandar mi pedido"] },
  { title: "La última carta", scene: "Queda una ronda antes de guardar el mazo. Todos acuerdan contar hasta diez para que alguien del grupo que estaba lejos pueda volver.", choices: ["Dar esos diez segundos", "Jugar antes de que vuelva"] },
  { title: "El parlante", scene: "Hay un solo enchufe libre. El acuerdo es usarlo para el parlante de la mesa, pero tu celu está por quedarse sin batería.", choices: ["Dejarlo para el parlante", "Cargar mi celu"] },
  { title: "La parte fácil", scene: "Para cerrar la noche hay que despejar y limpiar la mesa. Todos prometen hacerse cargo de un sector. El sector fácil tiene lugar para pocas personas.", choices: ["Limpiar mi sector", "Cambiarme al sector fácil"] }
];

const INTENT_CARDS = [
  { setting: "Se quedaron solos después de una fiesta.", options: ["Querés ayudar a ordenar", "Querés hacer tiempo antes de irte", "Estás esperando que llegue alguien"], banned: ["ordenar", "irte", "esperando", "fiesta"] },
  { setting: "El grupo está por pedir la comida.", options: ["Querés proponer un plato más barato", "Querés evitar un ingrediente", "Ya comiste y no tenés hambre"], banned: ["barato", "ingrediente", "comiste", "hambre"] },
  { setting: "Acaban de sacar una foto de todos.", options: ["Querés repetir la foto", "Preferís que no la suban", "Te preocupa haber tapado a otra persona"], banned: ["foto", "repetir", "suban", "tapado"] },
  { setting: "Alguien está por cambiar la música.", options: ["Querés escuchar el final del tema", "Querés bajar el volumen", "Querés pedir una canción muy distinta"], banned: ["final", "volumen", "canción", "música"] },
  { setting: "La mesa está armando equipos.", options: ["Querés jugar con alguien nuevo", "Estás buscando una revancha", "Preferís mirar la primera ronda"], banned: ["nuevo", "revancha", "mirar", "ronda"] },
  { setting: "Un amigo trae un regalo envuelto.", options: ["Sabés qué hay adentro", "Sos cómplice de la sorpresa", "Te preocupa que sea para vos"], banned: ["adentro", "cómplice", "regalo", "sorpresa"] },
  { setting: "Se apagaron las luces del living.", options: ["Pensás que se cortó la luz", "Querés hacer una broma", "Pensás que empieza el cumpleaños"], banned: ["luz", "cortó", "broma", "cumpleaños"] },
  { setting: "Todos esperan en la puerta del partido.", options: ["Perdiste tu entrada", "Querés comprar algo antes de entrar", "Acabás de ver a alguien conocido"], banned: ["entrada", "comprar", "conocido", "partido"] },
  { setting: "Queda una sola silla libre.", options: ["Querés dejarla para alguien más", "Preferís sentarte cerca de la ventana", "Estás evitando sentarte al lado de alguien"], banned: ["silla", "ventana", "sentarte", "evitando"] },
  { setting: "Hay un mazo abierto en la mesa.", options: ["Reconocés una carta que falta", "Querés explicar un juego que inventaste", "Buscás disimular que sabés un truco"], banned: ["carta", "truco", "inventaste", "mazo"] },
  { setting: "Suena el timbre en medio de un brindis.", options: ["Sabés quién llegó", "Querés que otro abra", "Esperás un pedido que se demoró"], banned: ["timbre", "abra", "pedido", "demoró"] },
  { setting: "El anfitrión ofrece mostrar un video.", options: ["Ya lo viste y lo querés comentar", "Preferís guardar el tema para después", "Querés que lo vea una persona puntual"], banned: ["video", "comentar", "después", "visto"] }
];

const placesForStories = [
  "una terminal de micros", "una biblioteca de barrio", "el último vagón del tren", "una feria que está cerrando",
  "el depósito de un teatro", "el vestuario de un club", "una guardia de veterinaria", "la cocina de un hotel",
  "un taller de bicicletas", "la terraza de un edificio", "un cine que acaba de apagar las luces", "una panadería de madrugada",
  "un kiosco junto a la ruta", "una heladería que está por cerrar", "un mercado bajo techo", "una casa en plena mudanza"
];
const oddObjects = [
  "una valija que contesta preguntas por escrito", "un reloj que adelanta cuando alguien miente", "un mapa que dibuja las decisiones del grupo",
  "una caja que trae los objetos perdidos de mañana", "una entrada para una función que nunca se estrenó", "un paraguas que devuelve recuerdos",
  "un cuaderno que completa frases ajenas", "una radio que relata lo que todavía no pasó",
  "una brújula que apunta a lo último que alguien escondió", "un espejo que refleja la escena de hace cinco minutos",
  "un mostrador que cambia de lugar cada vez que alguien le da la espalda", "un premio grabado con el nombre de alguien que todavía no compitió"
];
const endings = [
  "La causa ya estaba visible en la primera escena. Cerrá usando ese detalle.",
  "Dos personas se quedan con versiones distintas y las dos tienen que ser compatibles.",
  "El objeto ayuda a alguien por primera vez justo cuando deja de funcionar.",
  "Resuelvan el conflicto con una decisión. El objeto no puede solucionarlo solo.",
  "Hagan que cumplirse una promesa del comienzo tenga un costo inesperado para alguien más.",
  "Cierren desde la perspectiva de quien no vio el objeto. Mostrálo entendiendo lo que pasó a partir de dos consecuencias."
];
const storyCases = placesForStories.flatMap((place, i) => oddObjects.map((object, j) => ({
  old: i < 12 && j < 8,
  card: {
  scene: "En " + place + ", aparece " + object + ". Quedan diez minutos antes de que llegue quien lo dejó.",
  twists: [
    "Presentá dos personas que quieran el objeto por motivos incompatibles.",
    "Una persona reconoce el objeto y cambia de plan. Que ese cambio tenga una consecuencia para la otra.",
    endings[(i + j) % (i < 12 && j < 8 ? 4 : endings.length)]
  ]
  }
})));
const generatedDomino = [...storyCases.filter(row => row.old), ...storyCases.filter(row => !row.old)].map(row => row.card);

const digits = Array.from({ length: 10 }, (_, i) => i);
const generatedCodes = digits.flatMap(a => digits.filter(b => b !== a).flatMap(b =>
  digits.filter(c => c !== a && c !== b).map(c => ({
    answer: "" + a + b + c,
    kind: "weighted",
    clues: [
      "El primero y el último cuentan doble. Con ese peso, la suma vale " + (2 * a + b + 2 * c) + ".",
      "Cada dígito contado una vez da una suma de " + (a + b + c) + ".",
      "El primero es " + Math.abs(a - c) + (a > c ? " mayor" : " menor") + " que el último."
    ]
  }))
)).filter(card => CODE_CARDS.every(old => old.answer !== card.answer));

const CODE_CLUE_RULES = {
  sum: { value: (a, b, c) => a + b + c, label: "La suma de los tres dígitos vale " },
  extremes: { value: (a, _, c) => a * c, label: "El producto del primero y el último vale " },
  centralOffset: { value: (a, b) => a - b, label: "El primero menos el del medio da " },
  lastOffset: { value: (_, b, c) => b - c, label: "El del medio menos el último da " },
  length: { value: (a, b, c) => Math.max(a, b, c) - Math.min(a, b, c), label: "La diferencia entre el mayor y el menor vale " },
  inside: { value: (a, b, c) => Math.abs(a - b) + Math.abs(b - c), label: "La suma de las diferencias absolutas entre vecinos vale " },
  weight: { value: (a, b, c) => a + 3 * b + c, label: "Si el del medio cuenta triple, la suma vale " },
  near: { value: (a, b, c) => Number(Math.abs(a - b) < Math.abs(c - b)), label: "Vale 1 si el primero está más cerca del dígito del medio que el último, o 0 en los demás casos. Acá vale " },
  remainder: { value: (a, b, c) => (100 * a + 10 * b + c) % 9, label: "El número completo dividido por 9 deja resto " },
  movement: { value: (a, b, c) => Math.abs(a - b) - Math.abs(b - c), label: "La distancia del primero al segundo menos la del segundo al tercero da " },
  ends: { value: (a, _, c) => a + c, label: "Los dígitos de ambos extremos suman " },
  turns: { value: (a, b, c) => (a > b) + (b > c), label: "Contá las veces que un dígito es mayor que el siguiente. La cantidad es " },
  squares: { value: (a, b, c) => (a * a + b * b + c * c) % 10, label: "Cada dígito multiplicado por sí mismo y luego sumado deja como última cifra " },
  weightedEnds: { value: (a, b, c) => 3 * a + b - 2 * c, label: "El triple del primero más el del medio menos el doble del último da " }
};

function deductionCodes(pool) {
  const layouts = [
    ["length", "sum", "centralOffset"], ["inside", "lastOffset", "extremes"],
    ["extremes", "length", "lastOffset"], ["weight", "near", "centralOffset"],
    ["sum", "inside", "centralOffset"], ["inside", "weight", "centralOffset"],
    ["near", "extremes", "weight"], ["length", "weight", "lastOffset"],
    ["turns", "movement", "weightedEnds"], ["remainder", "ends", "weightedEnds"],
    ["squares", "lastOffset", "weightedEnds"], ["ends", "remainder", "movement"],
    ["movement", "turns", "weightedEnds"], ["squares", "turns", "weightedEnds"],
    ["remainder", "movement", "weight"], ["squares", "ends", "centralOffset"]
  ];
  return layouts.flatMap(rules => {
    const candidates = pool.map(({ answer }) => {
      const code = [...answer].map(Number);
      return { answer, values: rules.map(rule => CODE_CLUE_RULES[rule].value(...code)) };
    });
    const counts = [new Map(), new Map(), new Map()];
    candidates.forEach(({ values }) => counts.forEach((table, index) => {
      const key = values.slice(0, index + 1).join(",");
      table.set(key, (table.get(key) || 0) + 1);
    }));
    return candidates.filter(({ values }) => counts[0].get(String(values[0])) >= 8 &&
      counts[1].get(values.slice(0, 2).join(",")) >= 3 && counts[2].get(values.join(",")) === 1
    ).map(({ answer, values }) => ({
      answer, kind: "deduction", rules,
      clues: rules.map((rule, index) => CODE_CLUE_RULES[rule].label + values[index] + ".")
    }));
  });
}

const codeBank = [...CODE_CARDS, ...generatedCodes];

/* Condiciones que cada pista impone sobre un código (x, y, z). Sirven para contar cuántos códigos siguen siendo posibles. */
function codeConstraints({ answer, kind, rules }) {
  const [a, b, c] = [...answer].map(Number);
  if (rules) return rules.map(name => (...code) => CODE_CLUE_RULES[name].value(a, b, c) === CODE_CLUE_RULES[name].value(...code));
  return {
    offset: [(x, y, z) => a + b + c === x + y + z, (x, y) => b - a === y - x, (_, y, z) => c - b === z - y],
    product: [(x, y, z) => a + b + c === x + y + z, (x, _, z) => a * c === x * z, (x, _, z) => (a < c) === (x < z)],
    weighted: [(x, y, z) => 2 * a + b + 2 * c === 2 * x + y + 2 * z, (x, y, z) => a + b + c === x + y + z, (x, _, z) => a - c === x - z],
    pairs: [(x, y) => a + b === x + y, (_, y, z) => b + c === y + z, (x, _, z) => a + c === x + z]
  }[kind];
}

const ALL_CODES = Array.from({ length: 1000 }, (_, index) => String(index).padStart(3, "0")).filter(code => new Set(code).size === 3);

/* Códigos que cumplen las primeras `clues` pistas abiertas de la carta. */
function codeCandidates(card, clues) {
  const rules = codeConstraints(card).slice(0, clues);
  return ALL_CODES.filter(code => rules.every(rule => rule(...[...code].map(Number))));
}

const estimatesBySetup = Array.from({ length: 32 }, (_, i) => {
  const people = 12 + i, rounds = 3 + i % 11, extra = 3 + i % 5;
  const total = people * rounds * (rounds - 1) / 2;
  const totalRoute = people * rounds * extra + total;
  return [
    { question: people + " personas registran " + extra + " cartas en la primera vuelta. En cada una de las " + (rounds - 1) +
      " vueltas siguientes cada persona registra una carta más que en la vuelta anterior. ¿Cuántas cartas se registran en total?",
      answer: totalRoute, unit: "cartas", margins: [1, Math.ceil(totalRoute * .03), Math.ceil(totalRoute * .1)],
      why: "Las primeras " + extra + " cartas por vuelta aportan " + (people * rounds * extra) + ". El crecimiento de 0 a " + (rounds - 1) + " aporta " + total + "." },
    { question: "Una liga reparte " + people + " equipos en dos zonas de " + Math.floor(people / 2) + " y " + Math.ceil(people / 2) +
      " equipos. En cada zona todos juegan contra todos una sola vez. Después se juegan " + extra + " cruces entre zonas. ¿Cuántos partidos hay?",
      answer: Math.floor(people / 2) * (Math.floor(people / 2) - 1) / 2 + Math.ceil(people / 2) * (Math.ceil(people / 2) - 1) / 2 + extra,
      unit: "partidos", margins: [1, 4, 10], why: "En una zona de n equipos hay n × (n − 1) ÷ 2 cruces distintos. Sumá las dos zonas y los " + extra + " cruces adicionales." },
    { question: "En una feria hay " + people + " puestos. Cada uno encarga " + rounds +
      " cajas de 24 vasos. De cada caja se reservan " + extra + " vasos. Después los vasos disponibles pasan a paquetes completos de 8. ¿Cuántos paquetes completos quedan si pueden mezclar puestos?",
      answer: Math.floor(people * rounds * (24 - extra) / 8), unit: "paquetes", margins: [1, 5, 15],
      why: "Hay " + people * rounds + " cajas con " + (24 - extra) + " vasos aprovechables cada una. Dividí el total por 8 y descartá el resto." },
    { question: "Un mural ficticio tiene " + people + " filas de " + (rounds + 4) +
      " baldosas. Cambian todas las baldosas del borde y, además, " + extra + " del centro. ¿Cuántas baldosas reemplazan?",
      answer: 2 * (people + rounds + 4) - 4 + extra, unit: "baldosas", margins: [0, 3, 8],
      why: "Sumá dos filas y dos columnas, restá las cuatro esquinas contadas dos veces y agregá las " + extra + " baldosas interiores." }
  ];
});
const estimateCards = [...estimatesBySetup.flatMap(cards => cards.slice(0, 2)), ...estimatesBySetup.flatMap(cards => cards.slice(2))];

const pactContracts = [
  ["Cupo exclusivo", 3, 4, -3, 2],
  ["Cupo compartido", 2, 3, -2, 1],
  ["Oferta de la casa", 4, 5, -4, 2],
  ["Cierre sin margen", 5, 4, -3, 1],
  ["Garantía colectiva", 3, 6, -5, 3],
  ["Premio concentrado", 2, 7, -6, 1],
  ["Rescate ventajoso", 2, 5, -3, 4],
  ["Mayoría tentadora", 3, 5, -5, 2],
  ["Cupo con prima", 4, 7, -6, 2],
  ["Rescate en cadena", 3, 6, -4, 5],
  ["Decisión cara", 5, 8, -6, 3],
  ["Ventaja estrecha", 5, 6, -7, 4]
];
const pactVariants = PACT_CARDS.map(card => pactContracts.map(([label, together, steal, penalty, rescue], i) => ({
  ...card, title: card.title + " · " + label, contract: { ratio: [3, 2, 4, 6, 5, 7, 4, 2, 3, 2, 5, 6][i], together, steal, penalty, rescue }
})));
const generatedPacts = [...pactVariants.flatMap(cards => cards.slice(0, 4)), ...pactVariants.flatMap(cards => cards.slice(4))];

const closeIntent = [
  ["Querés que se vayan primero los demás", "Estás buscando una forma de quedarte un rato más"],
  ["Querés pedir aparte algo para compartir", "Querés cambiar el lugar del pedido sin cambiar el plato"],
  ["Querés elegir cuál de varias fotos se guarda", "Querés que alguien más salga en el centro"],
  ["Querés que suenen dos temas seguidos del mismo artista", "Querés que el próximo tema lo proponga otra persona"],
  ["Querés separar a la dupla que siempre juega junta", "Querés que los equipos se armen por sorteo"],
  ["Querés que abran el paquete a solas", "Querés convencerlos de que abran el paquete en grupo"],
  ["Querés que alguien te acompañe a revisar la llave", "Querés que todos se queden quietos hasta entender qué pasó"],
  ["Querés esperar a alguien que todavía no llegó", "Querés cambiar de puerta de acceso"],
  ["Querés guardar el lugar para quien se acaba de levantar", "Querés sentarte donde puedas escuchar mejor"],
  ["Querés cambiar de juego sin decirlo de frente", "Querés que repartan otra vez antes de empezar"],
  ["Querés que nadie se levante todavía", "Querés avisar que estabas esperando una visita"],
  ["Querés saltar hasta un momento preciso", "Querés bajar el sonido y que lo expliquen en vivo"]
];
const generatedIntents = INTENT_CARDS.map((card, i) => ({
  ...card, options: [...card.options, ...closeIntent[i]]
}));

const newIntents = [
  { setting: "La mesa tiene que decidir si seguir jugando.", options: ["Querés seguir jugando pero cambiar de compañero", "Querés pedir un descanso y retomar con el mismo equipo", "Querés que la ronda que ya empezó cuente como la última", "Querés cambiar de juego sin cerrar el que está a medias", "Querés terminar a la par de otra mesa"], banned: ["compañero", "descanso", "última", "juego"] },
  { setting: "Van a volver juntos de una salida.", options: ["Querés que hagan una parada intermedia", "Querés bajarte antes y caminar el resto", "Querés esperar una persona que todavía está adentro", "Querés pasar a buscar algo que olvidaste", "Querés saber si alguien más va para tu lado"], banned: ["bajarte", "parada", "olvidaste", "adentro"] },
  { setting: "Dos personas trajeron el mismo postre.", options: ["Querés guardar uno entero para mañana", "Querés probar ambos y comparar cómo los prepararon", "Querés servir uno y que el otro se lleve a otra mesa", "Querés averiguar si uno tiene un ingrediente distinto", "Querés sumar un tercer postre para que nadie tenga que elegir"], banned: ["postre", "guardar", "ingrediente", "comparar"] },
  { setting: "Están buscando dónde parar en un viaje.", options: ["Querés ver el paisaje aunque implique un desvío", "Querés estirar las piernas cerca de la ruta", "Querés que cambien de conductor", "Querés aprovechar para hacer una compra corta", "Querés preguntar qué camino recomiendan en un comercio"], banned: ["paisaje", "ruta", "conductor", "compra"] },
  { setting: "Ya quedó cerrado el reparto de tareas.", options: ["Querés intercambiar dos turnos", "Querés compartir tu parte con alguien que está libre", "Querés saber si la última tarea puede esperar al día siguiente", "Querés pedir que expliquen el criterio para repartir", "Querés hacer una parte extra para quedar libre más tarde"], banned: ["turnos", "repartir", "tarea", "criterio"] },
  { setting: "A una persona le ofrecen subir al escenario.", options: ["Querés acompañarla para que se anime", "Querés que pregunte cuánto dura antes de aceptar", "Querés saber si puede cederle el lugar a otra persona", "Querés pedir que arranque después de que llegue un amigo", "Querés que acepte pero que no diga tu nombre"], banned: ["escenario", "dura", "nombre", "acompañarla"] }
];

const BANK = {
  domino: [...DOMINO_CARDS, ...generatedDomino],
  codigo: [...codeBank, ...deductionCodes(codeBank)],
  subasta: [...AUCTION_CARDS, ...estimateCards],
  pacto: [...PACT_CARDS, ...generatedPacts],
  lectura: [...INTENT_CARDS, ...generatedIntents, ...newIntents]
};

if (typeof module !== "undefined") module.exports = { CATALOG, BANK, CODE_CLUE_RULES, codeCandidates };

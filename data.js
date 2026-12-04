"use strict";

const CATALOG = [
  {
    id: "domino", title: "Efecto Dominó", category: "Historias", color: "#dcccfa", cover: "#d2c3f1",
    min: 3, time: "8–15 min", image: "domino.webp",
    summary: "Armá una historia entre todos. Cada turno trae un giro secreto que cambia lo que viene.",
    rules: [
      "Tres personas cuentan una historia por turnos. Cada una recibe un giro secreto que tiene que incorporar sin borrar lo anterior.",
      "El primer narrador arranca, el segundo complica y el tercero cierra. Usen unos 20 segundos por turno.",
      "Después, todos votan en privado por el giro mejor integrado. Cada voto da 1 punto y vale elegir a cualquier narrador salvo a vos."
    ]
  },
  {
    id: "codigo", title: "Código de Mesa", category: "Lógica", color: "#bde9d7", cover: "#b7e6d9",
    min: 2, time: "5–12 min", image: "codigo.webp",
    summary: "Tres dígitos y un solo intento. Cada pista extra te cuesta un punto si acertás.",
    rules: [
      "Descifrá un código de tres dígitos distintos. El cero puede aparecer al principio.",
      "Cada persona empieza con una pista y puede pedir dos más en privado. Con todas las pistas queda un único código posible.",
      "Tenés un solo intento. Acertar con una, dos o tres pistas da 3, 2 o 1 punto. Pasar o errar da 0."
    ]
  },
  {
    id: "subasta", title: "La Subasta", category: "Cultura", color: "#b9d4fa", cover: "#a9c9fa",
    min: 2, time: "5–10 min", image: "subasta.webp",
    summary: "Estimá un dato y apostá a tu precisión. Cuanto más fino el margen, más vale acertar.",
    rules: [
      "Todos estiman la misma cifra en privado y eligen un margen de error para su respuesta.",
      "Ajustado da +5 si acertás dentro del margen y −2 si quedás afuera. Medio paga +3 o −1. Seguro paga +1 o 0.",
      "El margen incluye sus extremos. Al final de la ronda aparecen la cifra, su explicación y cómo le fue a cada persona."
    ]
  },
  {
    id: "futbol", title: "Minuto 90", category: "Fútbol", color: "#ffad97", cover: "#ffa895",
    min: 2, time: "5–10 min", image: "futbol.webp",
    summary: "Pateá un penal, atajá otro y elegí cuándo jugar tu única ficha doble.",
    rules: [
      "Cada fecha elegís en privado cómo patear y cómo atajar. Los rivales rotan entre fechas.",
      "Un tiro a un palo se ataja tirándose a ese lado. La vaselina se ataja aguantando en el medio. Izquierda y derecha se ven desde quien patea.",
      "Gol vale 1 punto y atajada vale 2. Una sola vez por partido podés doblar lo que ganes en el tiro o en la atajada de esa fecha."
    ]
  },
  {
    id: "pacto", title: "Pacto Ciego", category: "Estrategia", color: "#ffe48a", cover: "#ffe17a",
    min: 2, time: "5–12 min", image: "pacto.webp",
    summary: "Negociá un acuerdo con la mesa. Después decidí en secreto cuánto te conviene cumplirlo.",
    rules: [
      "Lean el dilema y negocien en voz alta. Después cada persona confirma en secreto si cumple el acuerdo o busca ventaja.",
      "Si todos cumplen, cada uno suma 2. Si aprovecha hasta la mitad de la mesa, quienes aprovechan suman 3 y el resto 0.",
      "Si aprovecha más de la mitad, quienes lo intentaron pierden 1 y quienes cumplieron suman 1."
    ]
  },
  {
    id: "lectura", title: "Doble Lectura", category: "Creatividad", color: "#f4cce1", cover: "#f8c3df",
    min: 3, time: "8–15 min", image: "lectura.webp",
    summary: "Una frase de seis palabras tiene que delatar tu intención y dejar lugar a otra lectura.",
    rules: [
      "En cada ronda, una persona recibe una de tres intenciones en secreto. Escribe una frase de exactamente seis palabras evitando las palabras bloqueadas.",
      "Los demás leen la frase y eligen cuál de las tres intenciones creen que le tocó. Cada acierto vale 2 puntos.",
      "Quien escribió suma 3 si convence a parte de la mesa, 1 si aciertan todos y 0 si nadie acierta. Todos escriben una vez."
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

const BANK = {
  domino: DOMINO_CARDS, codigo: CODE_CARDS, subasta: AUCTION_CARDS, pacto: PACT_CARDS, lectura: INTENT_CARDS
};

if (typeof module !== "undefined") module.exports = { CATALOG, BANK };

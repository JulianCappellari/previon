"use strict";

(() => {
  const { flow, register, callout, helper, list, pickField, textField, numField, seats, labels, norm, shuffle, rng, timer } = Kit;
  const { mode, nextButton, finishRound, counts, top } = Kit.social;
  const words = [
    ["ascensor", "objeto", "Es una cabina", "Se usa principalmente al aire libre"],
    ["biblioteca", "lugar", "Tiene estantes", "La mayoría va a hacer deporte"],
    ["paraguas", "objeto", "Suele ser plegable", "Normalmente se usa debajo del agua"],
    ["improvisar", "verbo", "No requiere guion", "Hace falta planear cada paso"],
    ["bostezar", "verbo", "A veces se contagia", "Requiere un instrumento"],
    ["carpincho", "animal", "Nada bien", "Tiene alas grandes"],
    ["brújula", "objeto", "Su aguja puede moverse sin pilas", "Indica principalmente la altura"],
    ["caleidoscopio", "objeto", "Usa reflejos para repetir un dibujo", "Sirve para mirar cosas muy lejanas"],
    ["colador", "objeto", "Deja pasar una parte del contenido", "Su función es mantener el vapor adentro"],
    ["antifaz", "objeto", "Se apoya sobre la cara", "Siempre se usa para protegerse del sol"],
    ["otorrinolaringólogo", "profesión", "Puede examinar los oídos", "Trabaja principalmente con los ojos"],
    ["encuadernador", "profesión", "Puede reparar un libro", "Corrige los errores de la historia"],
    ["apicultor", "profesión", "Trabaja con colmenas", "Entrena animales domésticos"],
    ["velódromo", "lugar", "Tiene una pista con curvas inclinadas", "Se corre normalmente de a pie"],
    ["observatorio", "lugar", "La oscuridad facilita su uso", "Para funcionar necesita público"],
    ["invernadero", "lugar", "Permite controlar el ambiente", "Se usa principalmente para conservar alimentos congelados"],
    ["reciclar", "verbo", "Convierte desechos en material aprovechable", "Siempre implica prestar el mismo objeto y recuperarlo intacto"],
    ["afinar", "verbo", "Se puede hacer con un instrumento antes de tocar", "Sirve para que suene más fuerte"],
    ["rebobinar", "verbo", "Permite volver a un punto anterior", "Se hace para desordenar una secuencia"],
    ["camaleón", "animal", "Puede mover los ojos en direcciones distintas", "Cambia de color solamente para cazar"],
    ["ornitorrinco", "animal", "Es un mamífero que pone huevos", "Se alimenta principalmente de hojas altas"],
    ["mantarraya", "animal", "Tiene aletas anchas", "Respira aire en la superficie para vivir"],
    ["espejismo", "fenómeno", "Puede aparecer sobre una ruta caliente", "Solo se produce en el desierto"],
    ["marea", "fenómeno", "Se puede predecir con bastante anticipación", "Depende principalmente del viento"],
    ["amplificador", "objeto", "Modifica la intensidad de una señal", "Sirve para guardar grabaciones sin reproducirlas"],
    ["sacacorchos", "objeto", "Parte del mecanismo suele tener forma de espiral", "Funciona cortando un círculo en la tapa"],
    ["embudo", "objeto", "Tiene una abertura notablemente más ancha que la otra", "Su función es medir cuánto líquido pasó"],
    ["anemómetro", "objeto", "Puede tener pequeñas cazoletas que giran", "Mide principalmente la temperatura ambiente"],
    ["metrónomo", "objeto", "Marca intervalos regulares", "Sirve para cambiar la altura de una nota"],
    ["calibrar", "verbo", "Puede requerir comparar con un patrón", "Consiste en reemplazar la pieza que se está midiendo"],
    ["intercalar", "verbo", "Agrega elementos entre otros que ya estaban", "Borra los elementos de todas las posiciones pares"],
    ["encastrar", "verbo", "Suele importar la forma de las dos piezas", "Se consigue doblando ambas piezas sin unirlas"],
    ["decantar", "verbo", "Puede separar componentes de una mezcla", "Solo se puede hacer calentando hasta que hierva"],
    ["emplatar", "verbo", "Puede incluir decidir dónde va cada ingrediente", "Ocurre antes de empezar a preparar la comida"],
    ["tramoyista", "profesión", "Trabaja con cambios de escenario", "Su trabajo principal es revisar las entradas del público"],
    ["sonidista", "profesión", "Ajusta señales que se mezclan entre sí", "Decide el color de las luces en escena"],
    ["relojero", "profesión", "Usa herramientas para piezas muy chicas", "Se dedica principalmente a armar cerraduras"],
    ["luthier", "profesión", "Puede ajustar una caja de resonancia", "Su tarea principal es dirigir un ensayo"],
    ["restaurador", "profesión", "Intenta conservar parte del material original", "Siempre tiene que reemplazar el objeto entero"],
    ["planetario", "lugar", "Suele tener un techo que sirve para proyectar", "Está pensado para observar el cielo solo a través de una ventana"],
    ["bóveda", "lugar", "Se controla quién tiene acceso", "Está diseñada principalmente para ventilar un edificio"],
    ["hemeroteca", "lugar", "Una fecha puede servir para encontrar un ejemplar", "Conserva principalmente herramientas y maquetas"],
    ["vestuario", "lugar", "Puede ser un paso intermedio antes de salir a escena", "Su función principal es vender las entradas"],
    ["salina", "lugar", "La evaporación puede cambiar lo que queda en el suelo", "Se usa principalmente para obtener agua potable"],
    ["eco", "fenómeno", "La distancia cambia cuánto tarda en percibirse", "Se produce solamente si la fuente se mueve"],
    ["condensación", "fenómeno", "Puede formar gotas en un vidrio frío", "Transforma las gotas en vapor a medida que enfrían"],
    ["sombra", "fenómeno", "Cambia según la posición de una fuente de luz", "Necesita que la luz atraviese por completo el objeto"],
    ["avestruz", "animal", "Se desplaza con facilidad por tierra", "Sus alas se usan para migrar por aire"],
    ["calamar", "animal", "Puede expulsar tinta cuando se siente amenazado", "Su estructura más visible es una concha exterior"],
    ["murciélago", "animal", "Muchos se orientan con sonidos", "Es un ave de plumaje corto"],
    ["armadillo", "animal", "Tiene placas que le protegen parte del cuerpo", "Su cobertura está hecha de plumas rígidas"],
    ["castor", "animal", "Modifica el entorno construyendo con madera", "Levanta sus refugios lejos de cursos de agua"]
  ];
  function beginFront(s) {
    const n = s.players.length;
    s.actor = s.round % n; s.guide = (s.actor + 1) % n; s.spy = (s.actor + 2) % n;
    Kit.showDraw(s, "conceptos", s.round);
    const [tokens, openCost, cheap] = Kit.scenario(s, "presupuesto-de-pistas", [[6, 7, 8], [3, 4], [1, 2]]);
    s.price = { openCost, cheap };
    s.clues = []; s.tokens = tokens; s.solved = false; s.used = false; s.closesAsked = 0; s.phase = "guide";
  }
  register(flow({
    id: "frente-alto", title: "Frente en Alto", category: "Ingenio", glyph: "🎫", color: "#d0d4fc",
    options: mode("Formato", "Pistas", "Interferencia"),
    summary: "Administrá las fichas para descubrir lo que la mesa tiene en mente.",
    rules: [
      "Cada persona tiene un turno para adivinar. En tu turno hay algo que tenés que adivinar. Usá las fichas de la ronda para hacer preguntas cerradas y recibir respuestas de la mesa.",
      "Mirá cuánto cuesta preguntar antes de gastar. Las primeras preguntas salen menos y después sube el precio. Cuando tengas una idea, registrá tu respuesta.",
      "Un acierto suma dos puntos más las fichas que te quedaron. Guardar fichas solo te ayuda a sumar si resolvés la consigna.",
      "En Interferencia, alguien puede introducir un señuelo. Podés gastar una ficha para auditar una pista concreta. Si descubrís el engaño, recuperás esa ficha y sumás un punto."
    ],
    start(s) { s.round = 0; s.deck = Kit.planDraw(s, "conceptos", words, s.players.length); beginFront(s); },
    screen(s) {
      const [answer, category, clue, decoy] = s.deck[s.round];
      const interference = s.opts.mode === 1;
      const help = helper("Pistas para " + s.players[s.actor] + " · " + s.tokens + " fichas." + (category === "verbo" ? " Usá «hacer eso» en tus preguntas." : ""));
      const ledger = list(s.clues.map(row => row.text));
      const close = () => {
        if (s.solved) s.scores[s.actor] += s.tokens + 2;
        if (s.used && !s.solved && s.clues.some(row => row.fake && !row.audited)) s.scores[s.spy] += 2;
        s.phase = "result";
      };
      const addClue = (text, fake = false) => { s.clues.push({ text, fake, audited: false }); s.phase = s.tokens ? "query" : "last"; };
      if (s.phase === "guide") return {
        private: s.guide, tag: "Guía · guardá el secreto", body: callout(category, answer) + helper("Vas a contestar las preguntas de la persona que adivina."),
        buttons: ["Guardé el concepto"], choose: () => { s.phase = interference ? "spy" : "query"; }
      };
      if (s.phase === "spy") return {
        private: s.spy, tag: "Informante", body: callout("Señuelo", decoy) + helper("Podés insertar esta pista en lugar de la siguiente, una vez."),
        buttons: ["Listo"], choose: () => { s.phase = "query"; }
      };
      if (s.phase === "query") {
        const { openCost, cheap } = s.price || { openCost: 3, cheap: 2 };
        const closedCost = (s.closesAsked || 0) >= cheap ? 2 : 1;
        const actions = [...(s.tokens >= closedCost ? ["Pregunta cerrada"] : []), "Comparación", ...(s.tokens >= openCost ? ["Pregunta abierta"] : []), "Arriesgar", ...(interference && s.clues.some(c => !c.audited) ? ["Auditar"] : []), "Pasar"];
        return { title: "Adivina " + s.players[s.actor], body: help + ledger, buttons: actions.map(action =>
          action === "Pregunta cerrada" ? action + " · " + closedCost : action === "Pregunta abierta" ? action + " · " + openCost : action), choose(index) {
          const action = actions[index];
          if (action === "Pasar") { close(); return; }
          if (action === "Arriesgar") { s.phase = "guess"; return; }
          if (action === "Auditar") { s.phase = "audit"; return; }
          s.kind = action;
          if (action === "Pregunta cerrada") s.closesAsked = (s.closesAsked || 0) + 1;
          s.tokens -= action === "Pregunta abierta" ? openCost : action === "Pregunta cerrada" ? closedCost : 1;
          s.phase = interference && !s.used ? "interfere" : "reply";
        } };
      }
      if (s.phase === "interfere") return {
        private: s.spy, tag: "Turno del informante", body: callout("Señuelo disponible", decoy),
        buttons: ["Dejar contestar", "Colar señuelo"], choose: i => { if (!i) s.phase = "reply"; else { s.used = true; addClue(decoy, true); } }
      };
      if (s.phase === "reply") return {
        title: s.players[s.guide] + " responde", tag: s.kind, body: help + helper("Hagan la pregunta en voz alta. Anotá la respuesta breve, sin mostrar el concepto."),
        fields: [textField("reply", "Respuesta", 65)], accept({ reply }) {
          if (s.kind === "Pregunta cerrada" && !["si", "no"].includes(norm(reply))) return "Anotá sí o no.";
          if (s.kind === "Pregunta abierta" && reply.split(/\s+/).length !== 1) return "La respuesta abierta tiene una sola palabra.";
          addClue(reply);
        }, bot() { return ["form", { reply: s.kind === "Pregunta cerrada" ? "Sí" : clue.split(" ")[0] }]; }
      };
      if (s.phase === "audit") return {
        title: "Elegí una pista para auditar", body: ledger,
        fields: [pickField("index", "Pista", s.clues.flatMap((row, i) => row.audited ? [] : [{ value: i, label: row.text }]))],
        accept({ index }) {
          const row = s.clues[index]; s.tokens--; row.audited = true;
          if (row.fake) { s.tokens++; s.scores[s.actor]++; row.text += " · señuelo"; }
          else row.text += " · verificada";
          s.phase = s.tokens ? "query" : "last";
        }
      };
      if (s.phase === "guess") return {
        title: "Arriesga " + s.players[s.actor], body: help + ledger, fields: [textField("guess", "Concepto")],
        accept({ guess }) {
          s.tokens--; s.solved = norm(guess) === norm(answer);
          if (s.solved) close(); else s.phase = s.tokens ? "query" : "last";
        }, bot: () => ["form", { guess: answer }]
      };
      if (s.phase === "last") return { title: "Se acabaron las fichas", body: ledger, buttons: ["Revelar concepto"], choose: close };
      return nextButton(s, callout("Concepto", answer) + ledger, () => finishRound(s, Math.min(s.deck.length, s.players.length), beginFront));
    }
  }));

  const taboo = [
    ["ascensor", ["piso", "subir", "botón", "edificio", "cabina", "bajar"]],
    ["heladera", ["frío", "comida", "puerta", "cocina", "hielo", "enfriar"]],
    ["semáforo", ["rojo", "verde", "calle", "luz", "autos", "esquina"]],
    ["paraguas", ["lluvia", "mojar", "mango", "abrir", "agua", "tormenta"]],
    ["valija", ["viaje", "ropa", "ruedas", "avión", "equipaje", "guardar"]],
    ["pochoclo", ["cine", "maíz", "película", "choclo", "sal", "explotar"]],
    ["brújula", ["norte", "sur", "aguja", "mapa", "orientar", "imán", "rumbo", "viajar"]],
    ["lavarropas", ["ropa", "lavar", "jabón", "tambor", "centrifugar", "agua", "sucio", "máquina"]],
    ["jinete", ["caballo", "montar", "silla", "rienda", "carrera", "galope", "equino", "domar"]],
    ["alquiler", ["pagar", "mes", "contrato", "dueño", "casa", "garantía", "inquilino", "depto"]],
    ["eco", ["repetir", "sonido", "voz", "montaña", "rebote", "gritar", "cueva", "escuchar"]],
    ["feriado", ["trabajo", "libre", "fiesta", "día", "calendario", "fecha", "puente", "lunes"]],
    ["moneda", ["billete", "dinero", "cambio", "metal", "cara", "cruz", "precio", "peso"]],
    ["guardavidas", ["pileta", "mar", "playa", "rescatar", "ahogar", "silbato", "nadar", "agua"]],
    ["captura", ["pantalla", "foto", "celular", "chat", "imagen", "guardar", "mensaje", "apretar"]],
    ["bisagra", ["puerta", "abrir", "cerrar", "metal", "girar", "tornillo", "marco", "movimiento"]],
    ["persiana", ["ventana", "sol", "luz", "bajar", "subir", "cinta", "sombra", "oscuro"]],
    ["corcho", ["botella", "vino", "tapa", "sacacorchos", "árbol", "flotar", "abrir", "sellar"]],
    ["brindis", ["vaso", "copa", "salud", "bebida", "chocar", "festejo", "levantar", "champán"]],
    ["escalera", ["escalón", "subir", "bajar", "piso", "peldaño", "altura", "baranda", "tramo"]],
    ["bicisenda", ["bicicleta", "calle", "carril", "pedalear", "tránsito", "casco", "ciclista", "pintura"]],
    ["péndulo", ["reloj", "peso", "oscilar", "cuerda", "tiempo", "balancear", "vaivén", "gravedad"]],
    ["marioneta", ["títere", "hilos", "mano", "muñeco", "teatro", "mover", "controlar", "cuerda"]],
    ["rompecabezas", ["pieza", "armar", "imagen", "encajar", "puzle", "completar", "forma", "borde"]],
    ["embudo", ["líquido", "verter", "botella", "boca", "ancho", "estrecho", "cono", "derramar"]],
    ["metrónomo", ["música", "pulso", "ritmo", "tempo", "tiempo", "tictac", "pendular", "regular"]],
    ["cajón", ["mueble", "abrir", "guardar", "tirador", "madera", "ropa", "cómoda", "deslizar"]],
    ["regleta", ["enchufe", "cable", "corriente", "toma", "interruptor", "aparato", "electricidad", "zapatilla"]],
    ["velcro", ["abrojo", "pegado", "tira", "ajuste", "tela", "ganchos", "unir", "cierre"]],
    ["burlete", ["puerta", "ventana", "aire", "frío", "rendija", "goma", "sellar", "borde"]],
    ["calesita", ["girar", "caballo", "plaza", "sortija", "infancia", "subir", "vuelta", "parque"]],
    ["peaje", ["ruta", "cabina", "pagar", "barrera", "autopista", "auto", "pasar", "ticket"]],
    ["camarín", ["actor", "espejo", "maquillaje", "teatro", "cambio", "ropa", "escenario", "privado"]],
    ["molinete", ["girar", "entrada", "pasar", "barrera", "subte", "validador", "brazo", "boleto"]],
    ["portaequipaje", ["auto", "valija", "techo", "viaje", "cargar", "barras", "bolso", "atar"]],
    ["horquilla", ["bici", "rueda", "suspensión", "metal", "delantera", "brazos", "ángulo", "estructura"]],
    ["carretel", ["hilo", "enrollar", "bobina", "vuelta", "pesca", "costura", "giro", "cilindro"]],
    ["trípode", ["tres", "patas", "cámara", "soporte", "estabilidad", "foto", "altura", "apoyar"]],
    ["bandeja", ["llevar", "plato", "mesa", "mozo", "vaso", "fuente", "apoyar", "servir"]],
    ["garlopa", ["madera", "cepillo", "alisar", "carpintero", "hoja", "viruta", "banco", "superficie"]],
    ["mosquetón", ["gancho", "cuerda", "escalada", "seguro", "metal", "apertura", "cerrar", "resorte"]],
    ["guirnalda", ["colgar", "fiesta", "decorar", "tira", "luces", "adornos", "papel", "banderines"]],
    ["resorte", ["espiral", "metal", "estirar", "comprimir", "rebote", "fuerza", "vuelta", "elasticidad"]],
    ["precinto", ["sellar", "plástico", "cortar", "cierre", "sujetar", "tira", "paquete", "ajustar"]],
    ["tragaluz", ["techo", "ventana", "luz", "vidrio", "claridad", "cielo", "pared", "abertura"]],
    ["cepo", ["auto", "rueda", "bloquear", "traba", "multa", "estacionar", "metal", "inmovilizar"]],
    ["broche", ["ropa", "colgar", "pinza", "sostener", "tender", "apretar", "resorte", "agarrar"]],
    ["mirilla", ["puerta", "ojo", "mirar", "afuera", "visita", "agujero", "lente", "pasillo"]],
    ["estantería", ["estante", "libros", "guardar", "repisa", "mueble", "ordenar", "altura", "exhibir"]],
    ["embalaje", ["paquete", "proteger", "cartón", "burbuja", "transporte", "caja", "envolver", "envío"]],
    ["nivel", ["burbuja", "horizontal", "recto", "medir", "inclinación", "herramienta", "pared", "plomada"]],
    ["bastidor", ["marco", "tela", "cuadro", "bordar", "estructura", "sujetar", "tensar", "madera"]],
    ["fachada", ["frente", "edificio", "calle", "ventana", "entrada", "pared", "exterior", "vista"]],
    ["persignarse", ["cruz", "mano", "gesto", "frente", "pecho", "hombro", "iglesia", "bendición"]],
    ["bypass", ["desvío", "alternativo", "circuito", "evitar", "paso", "conectar", "camino", "rodear"]],
    ["calco", ["copiar", "papel", "dibujo", "transparente", "trazar", "contorno", "reproducir", "marcar"]]
  ];
  function beginTaboo(s) { Kit.showDraw(s, "tabues", s.round); s.phase = "block"; s.blocked = []; }
  register(flow({
    id: "tabu-armado", title: "Tabú Armado", category: "Palabras y actuación", glyph: "🚫", min: 4, color: "#f5c1d1",
    summary: "El otro equipo elige las palabras que no podés decir en tu pista.",
    rules: [
      "Armen dos equipos. En cada tarjeta, una persona del equipo rival lee la palabra objetivo y elige qué mitad de los términos asociados va a bloquear.",
      "Quien explica mira la tarjeta y da pistas en voz alta. Su equipo intenta adivinar. Evitá decir el objetivo, los términos bloqueados o derivados.",
      "Si adivinan, el punto va al equipo que juega. Si se usa una palabra prohibida, lo cobra el rival. Si pasan, nadie cobra esa tarjeta.",
      "Los equipos se alternan y juegan la misma cantidad de tarjetas. Gana el que sume más."
    ],
    start(s) { s.round = 0; s.deck = Kit.planDraw(s, "tabues", taboo, 4); beginTaboo(s); },
    screen(s) {
      const [word, pool] = s.deck[s.round], team = s.round % 2;
      const limit = Math.floor(pool.length / 2);
      const members = seats(s).filter(i => i % 2 === team), rivals = seats(s).filter(i => i % 2 !== team);
      const actor = members[Math.floor(s.round / 2) % members.length], guard = rivals[Math.floor(s.round / 2) % rivals.length];
      const clue = callout("Palabra", word) + list(s.blocked.map(i => "Prohibida · " + pool[i]));
      if (s.phase === "block") return {
        private: guard, tag: "Equipo rival · armá el tabú", body: callout("Palabra", word),
        fields: Array.from({ length: limit }, (_, i) => pickField("w" + i, "Prohibida " + (i + 1), pool, true)),
        accept(values) {
          if (new Set(Object.values(values)).size !== limit) return "Elegí " + limit + " palabras distintas.";
          s.blocked = Object.values(values); s.phase = "speak";
        }, bot: () => ["form", Object.fromEntries(Array.from({ length: limit }, (_, i) => ["w" + i, i]))]
      };
      if (s.phase === "speak") return {
        private: actor, tag: "Pistas · equipo " + (team + 1), body: clue + helper("Adivinan " + members.filter(i => i !== actor).map(i => s.players[i]).join(", ") + ". Mantené la pantalla fuera de su vista.") + timer(35),
        buttons: ["Cerrar tarjeta"], choose: () => { s.phase = "judge"; }
      };
      if (s.phase === "judge") return {
        title: "¿Qué pasó?", tag: "Fallo de la mesa", body: clue,
        buttons: ["Adivinaron", "Dijo una prohibida", "Pasó"], choose(i) {
          if (i < 2) (i ? rivals : members).forEach(seat => s.scores[seat]++);
          s.outcome = ["Acierto del equipo " + (team + 1), "Punto para el equipo rival", "Pasaron"][i];
          s.phase = "result";
        }
      };
      return nextButton(s, helper(s.outcome), () => finishRound(s, s.deck.length, beginTaboo));
    }
  }));

  const categories = [
    ["Meses del año", "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre"],
    ["Signos del zodíaco occidental", "aries tauro geminis cancer leo virgo libra escorpio sagitario capricornio acuario piscis"],
    ["Animales del horóscopo chino", "rata buey tigre conejo dragon serpiente caballo cabra mono gallo perro cerdo"],
    ["Países de América del Sur", "argentina bolivia brasil chile colombia ecuador guyana paraguay peru surinam uruguay venezuela"],
    ["Palos y figuras de una baraja francesa", "corazones diamantes picas treboles jota reina rey"],
    ["Provincias argentinas que empiezan con S o T (nombre corto)", "salta sanjuan sanluis santacruz santafe santiagodelestero tierradelfuego tucuman"],
    ["Elementos químicos con símbolos de una letra", "hidrogeno boro carbono nitrogeno oxigeno fluor fosforo azufre potasio vanadio itrio yodo tungsteno uranio"],
    ["Países que ganaron el Mundial masculino hasta 2022", "uruguay italia alemania brasil inglaterra argentina francia españa"]
  ];
  function beginPirate(s) {
    const bank = s.deck[s.round][1].split(" ");
    const [blocked, alphabetical] = Kit.scenario(s, "reglas-de-apuesta", [[1, 2, 3].filter(count => bank.length - count >= 4), [false, true]]);
    s.blockedExamples = Kit.sample(bank, blocked, rng(s));
    s.alphabetical = alphabetical;
    s.phase = "bid"; s.actor = s.round % s.players.length; s.passes = []; s.bid = 0; s.bidder = -1; s.challenger = -1;
  }
  register(flow({
    id: "barco-pirata", title: "Barco Pirata", category: "Ingenio", glyph: "🏴‍☠️", color: "#d8caf3",
    summary: "Subí la cantidad de ejemplos que prometés o desafiá al que se agrandó.",
    rules: [
      "Lean la categoría y las condiciones. Por turnos, prometan cuántos ejemplos distintos pueden dar, supérenle la oferta a otra persona o plántense.",
      "Si desconfiás de la mejor oferta, desafiala. La persona que la hizo tiene que demostrar que puede llegar a esa cantidad.",
      "No cuentes las respuestas vetadas. Si se anuncia orden alfabético, cargá los ejemplos en ese orden. Cumplir la cantidad prometida suma dos y fallar resta uno.",
      "Quien desafió cobra dos puntos si la oferta falla y pierde uno si se cumple. Gana quien llegue al cierre con más puntos."
    ],
    start(s) { s.round = 0; s.deck = Kit.draw(s, "categorias", categories, 3); beginPirate(s); },
    screen(s) {
      const [category, bank] = s.deck[s.round];
      const approved = bank.split(" ").filter(word => !s.blockedExamples?.includes(word));
      const alphabetical = (a, b) => a.localeCompare(b, "es");
      const subject = callout("Categoría", category) + (s.blockedExamples ? helper("Fuera de juego · " + s.blockedExamples.join(", ") +
        (s.alphabetical ? ". Presentá las respuestas en orden alfabético." : ".")) : "");
      const settle = ok => {
        s.scores[s.bidder] += ok ? 2 : -1;
        if (s.challenger >= 0) s.scores[s.challenger] += ok ? -1 : 2;
        s.ok = ok; s.phase = "result";
      };
      if (s.phase === "bid") {
        const next = () => {
          const remaining = seats(s).filter(i => i !== s.bidder && !s.passes.includes(i));
          if (!remaining.length) { s.phase = s.bid ? "prove" : "result"; return; }
          s.actor = [...remaining, ...remaining.map(i => i + s.players.length)].find(i => i > s.actor) % s.players.length;
        };
        const eligible = seats(s).filter(i => i !== s.bidder);
        return {
          title: "Oferta de " + s.players[s.actor], body: subject + helper(s.bid ? s.players[s.bidder] + " promete " + s.bid + "." : "Todavía no hay oferta."),
          fields: s.bid < approved.length ? [numField("bid", "¿Cuántos ejemplos prometés?", s.bid + 1, approved.length)] : undefined,
          accept({ bid }) { s.bid = bid; s.bidder = s.actor; if (bid === approved.length) s.phase = "prove"; else next(); },
          buttons: ["Me planto", ...(s.bid ? eligible.map(i => s.players[i] + " desafía") : [])],
          choose(i) { if (!i) { s.passes.push(s.actor); next(); } else { s.challenger = eligible[i - 1]; s.phase = "prove"; } },
          bot: () => s.bid ? ["pick", "1"] : ["form", { bid: 4 }]
        };
      }
      if (s.phase === "prove") return {
        title: "Responde " + s.players[s.bidder], body: subject + helper(s.bid + " ejemplos distintos. Díganlos en voz alta y anótenlos separados por comas.") + timer(s.bid * 4),
        fields: [textField("answers", "Ejemplos separados por comas", 220)], accept({ answers }) {
          const aliases = { setiembre: "septiembre", escorpion: "escorpio", bufalo: "buey", oveja: "cabra", chancho: "cerdo", suriname: "surinam", wolframio: "tungsteno", iodo: "yodo" };
          const written = answers.split(",").map(term => norm(term).replace(/\s+/g, "")).filter(Boolean).map(term => Object.hasOwn(aliases, term) ? aliases[term] : term);
          s.given = [...new Set(written)].filter(term => approved.map(norm).includes(term));
          const inOrder = !s.alphabetical || s.given.every((term, i) => i === 0 || alphabetical(s.given[i - 1], term) < 0);
          settle(s.given.length >= s.bid && inOrder);
        },
        buttons: ["Se acabó el tiempo o pasó"], choose: () => { s.given = []; settle(false); },
        bot: () => ["form", { answers: (s.alphabetical ? approved.slice().sort(alphabetical) : approved).slice(0, s.bid).join(", ") }]
      };
      return nextButton(s, subject + helper(s.bid ? (s.ok ? "Apuesta cumplida" : "Apuesta fallida") + " · " + s.given.length + " ejemplos válidos." : "Pasó toda la mesa."), () => finishRound(s, s.deck.length, beginPirate));
    }
  }));

  const syllables = [
    ["taza","ta","za"], ["zapato","za","to"], ["zapatero","za","ro"], ["tomate","to","te"], ["tortuga","tor","ga"],
    ["toro","to","ro"], ["ropa","ro","pa"], ["roca","ro","ca"], ["pato","pa","to"], ["patata","pa","ta"], ["pava","pa","va"],
    ["caballo","ca","llo"], ["camisa","ca","sa"], ["canasta","ca","ta"], ["llovizna","llo","na"], ["naranja","na","ja"],
    ["jabón","ja","bon"], ["jarra","ja","rra"], ["salero","sa","ro"], ["sapo","sa","po"], ["sanidad","sa","dad"], ["pomada","po","da"],
    ["dado","da","do"], ["dominó","do","no"], ["nota","no","ta"], ["noche","no","che"], ["cheque","che","que"],
    ["queso","que","so"], ["soga","so","ga"], ["sopa","so","pa"], ["gato","ga","to"], ["gacela","ga","la"],
    ["lata","la","ta"], ["laguna","la","na"], ["teatro","te","tro"], ["tesoro","te","ro"], ["trompeta","trom","ta"],
    ["trofeo","tro","o"], ["oso","o","so"], ["oveja","o","ja"], ["vaca","va","ca"], ["vaso","va","so"],
    ["tabaco","ta","co"], ["cometa","co","ta"], ["cocina","co","na"],
    ["papaya","pa","ya"], ["yacaré","ya","re"], ["reloj","re","loj"], ["remera","re","ra"],
    ["rata","ra","ta"], ["pala","pa","la"], ["lago","la","go"], ["gorila","go","la"],
    ["libro","li","bro"], ["bronce","bron","ce"], ["cepillo","ce","llo"], ["cereal","ce","al"],
    ["colina","co","na"], ["nave","na","ve"], ["vereda","ve","da"], ["regalo","re","lo"], ["lona","lo","na"]
  ];
  function beginSyllable(s) {
    const available = syllables.flatMap(([, , end], i) => syllables.some(([, first, tail], j) =>
      j !== i && first === end && syllables.some(([, next], k) => k !== i && k !== j && next === tail)) ? [i] : []);
    s.current = Kit.take(s, "inicios-silaba", available, i => syllables[i][0]); s.used = [s.current]; s.owner = (s.round + s.players.length - 1) % s.players.length;
    s.chainLength = Kit.take(s, "ondas-de-la-trampa", [1, 2, 3]);
    s.actor = s.round % s.players.length; s.played = 0; s.phase = "play"; s.syllableNote = "";
  }
  register(flow({
    id: "silaba-trampa", title: "Sílaba Trampa", category: "Palabras y actuación", glyph: "🪤", color: "#fbe4ab",
    summary: "Dejá una última sílaba difícil y duplicá su valor si lográs salir de una trampa.",
    rules: [
      "Mirá la última sílaba de la palabra en pantalla. Escribí otra que empiece con esa sílaba y que esté en el mazo de la app.",
      "No podés repetir una palabra de la cadena. La app también rechaza una continuación si su última sílaba deja al resto sin salida.",
      "El valor de la trampa depende de cuántas respuestas quedan. Si salís de una trampa, sumás el doble de su valor y tu palabra le queda al siguiente.",
      "Si pasás, cobra quien dejó la trampa. Al terminar la ronda pueden ver cómo quedó la cadena."
    ],
    start(s) { s.round = 0; beginSyllable(s); },
    screen(s) {
      const [last, , end] = syllables[s.current];
      const matching = key => syllables.flatMap(([, first], i) => first === key && !s.used.includes(i) ? [i] : []);
      const choices = matching(end).filter(i => matching(syllables[i][2]).some(j => i !== j));
      const cap = (s.chainLength ?? 2) + 2;
      const value = count => count >= cap ? 0 : count > 0 ? cap - count : 0;
      const worth = value(matching(end).length);
      const advance = () => { if (++s.played === s.players.length * 2) s.phase = "result"; s.owner = s.actor; s.actor = (s.actor + 1) % s.players.length; };
      const pass = () => { s.scores[s.owner] += worth; s.syllableNote = s.players[s.owner] + " cobra " + worth + "."; s.phase = "result"; };
      if (s.phase === "play" && choices.length) return {
        title: "Sigue " + s.players[s.actor], body: callout(last, "Empezá con «" + end + "».") +
          helper("Trampa actual · " + worth + " pts. " + s.syllableNote) +
          list([...new Set(syllables.map(([, , tail]) => tail))].map(tail => [tail, value(matching(tail).length)]).filter(([, points]) => points).map(([tail, points]) => tail + " · " + points + " pts")) + timer(15),
        fields: [textField("word", "Escribí una continuación", 28)],
        accept({ word }) {
          const i = choices.find(index => norm(syllables[index][0]) === norm(word));
          if (i === undefined) return "Esa palabra no está disponible en el mazo o deja la cadena sin salida.";
          s.scores[s.actor] += worth * 2; s.syllableNote = "Última respuesta · " + worth * 2 + " pts.";
          s.current = i; s.used.push(i); advance();
        }, buttons: ["Pasar o se acabó el tiempo"], choose: pass, bot: () => ["form", { word: syllables[choices[0]][0] }]
      };
      if (s.phase === "play") return { title: "Se cerró la cadena", body: helper("No quedan continuaciones que puedan seguir creciendo."), buttons: ["Cerrar ronda"], choose: () => { s.phase = "result"; } };
      return nextButton(s, list(s.used.map(i => syllables[i][0])) + helper(s.syllableNote), () => finishRound(s, 4, beginSyllable));
    }
  }));

  const stopCards = [
    ["M", [["Frutas", "manzana mango mandarina melon mora membrillo"], ["Animales", "mono morsa murcielago mariposa mapache mofeta"]]],
    ["P", [["Animales", "perro pato pingüino puma pantera pulpo paloma pavo"], ["Comidas", "pizza pan pastas pasta papas pastel panqueque pochoclo polenta"]]],
    ["C", [["Frutas", "cereza ciruela coco caqui chirimoya"], ["Animales", "caballo conejo canario cebra carpincho canguro cocodrilo"]]],
    ["T", [["Animales", "tigre tortuga tiburon tero tucan topo tapir"], ["Comidas", "tarta tortilla tostada tallarines tamal taco tiramisu"]]],
    ["A", [["Animales", "abeja aguila alce ardilla araña avestruz antílope"], ["Frutas y frutos comestibles", "anana arandano almendra albaricoque aguacate acerola"]]],
    ["L", [["Animales", "leon leopardo lince loro lagarto liebre lobo langosta"], ["Comidas", "lasaña lentejas locro lomo lenguado lechon lechuga"]]],
    ["S", [["Animales", "serpiente sapo suricata salamandra sardina somormujo salmon"], ["Comidas", "sopa sandwich salame sushi salsa sobrasada sorrentinos"]]],
    ["R", [["Animales", "raton rata rana rinoceronte reno raya raposa"], ["Objetos", "regla reloj radio recipiente rodillo rallador rastrillo"]]],
    ["B", [["Animales", "burro ballena buho bisonte babuino bacalao buey"], ["Objetos", "botella boton bicicleta baston balde banco bolsa"]]]
  ];
  function beginStop(s) {
    s.cursor = 0; s.replies = []; s.phase = "answer";
    s.targetCount = Kit.take(s, "coincidencia-ideal-" + s.players.length, [2, 3, 4].filter(count => count < s.players.length));
  }
  register(flow({
    id: "ni-tan-raro", parallel: s => s.phase === "answer", title: "Ni Tan Raro", category: "Palabras y actuación", glyph: "🧩", color: "#bfdaca",
    summary: "Pensá palabras que se le ocurran a un par de amigos. Si las pone toda la mesa, no valen.",
    rules: [
      "Leé la letra inicial, las categorías y el número de coincidencias que pide la ronda. Escribí una palabra por categoría en privado.",
      "Para cada palabra cuenta cuántas personas eligieron exactamente esa respuesta, incluyéndote. Buscá que coincida con el número pedido.",
      "Una coincidencia exacta de ese número vale tres puntos. Otras coincidencias parciales valen uno. Si la escribió toda la mesa o no figura en el banco de la app, vale cero.",
      "Después se comparan las respuestas por categoría. Gana quien acumula más puntos."
    ],
    start(s) { s.round = 0; s.deck = Kit.draw(s, "letras", stopCards, 3); beginStop(s); },
    screen(s) {
      const [letter, rows] = s.deck[s.round], prompt = callout("Letra", letter);
      if (s.phase === "answer") return {
        private: s.cursor, body: prompt + helper((s.targetCount ? "Premio de 3 si usan tu palabra " + s.targetCount + " personas incluyéndote. " : "") + "Podés usar un guion para dejar algo vacío."),
        fields: rows.map(([title], i) => textField("word" + i, title, 40)),
        accept(values) {
          s.replies.push(rows.map((_, i) => norm(values["word" + i])));
          if (++s.cursor < s.players.length) return;
          s.delta = s.replies.map(reply => reply.map((word, i) => {
            if (!rows[i][1].split(" ").map(norm).includes(word)) return 0;
            const amount = s.replies.filter(other => other[i] === word).length;
            return amount === s.players.length ? 0 : (s.targetCount ? amount === s.targetCount : amount === 2 || amount === 3) ? 3 : 1;
          }));
          s.delta.forEach((row, i) => { s.scores[i] += row.reduce((sum, value) => sum + value, 0); });
          s.phase = "result";
        }, bot(r) { return ["form", Object.fromEntries(rows.map(([, bank], i) => ["word" + i, Kit.pick(bank.split(" "), r)]))]; }
      };
      return nextButton(s, prompt + list(s.replies.map((reply, seat) => s.players[seat] + " · " + reply.map((word, i) => word + " (" + s.delta[seat][i] + " pts)").join(" / "))), () => finishRound(s, s.deck.length, beginStop));
    }
  }));

  const chainCards = [
    ["El portero trajo una bicicleta", "milanesa"], ["Una valija apareció arriba del colectivo", "pingüino"],
    ["El vecino reservó la terraza para ver la lluvia", "guitarra"], ["Un loro se aprendió el timbre del colegio", "paraguas"],
    ["El panadero encontró un mapa doblado en una maceta", "tortuga"]
  ];
  const chainPlaces = [
    ["En el taller de bicis", "el mecánico", "cámara"], ["En la panadería", "la encargada", "levadura"],
    ["En el vestuario", "el utilero", "silbato"], ["En la biblioteca", "la bibliotecaria", "diccionario"],
    ["En el teatro", "la acomodadora", "linterna"], ["En el cine", "el proyectorista", "subtítulo"],
    ["En el campamento", "la instructora", "cantimplora"], ["En el andén", "el guardia", "boleto"]
  ];
  const chainIncidents = [
    "encontró dos bolsas idénticas y dejó una bajo la mesa",
    "numeró siete cajas, pero puso el mismo número en las dos últimas",
    "guardó tres llaves distintas dentro de un vaso que parecía vacío",
    "llevó el reloj de la entrada cinco minutos atrás antes de abrir",
    "leyó a destiempo una nota doblada que estaba pegada en la ventana",
    "pidió que apagaran la luz del pasillo mientras revisaba una puerta",
    "guardó un paquete chico adentro de uno grande y cambió las etiquetas",
    "anotó primero tres nombres y después tachó solo el que estaba repetido"
  ];
  chainCards.push(...chainPlaces.flatMap(([place, role, target]) => chainIncidents.map(incident => [place + ", " + role + " " + incident + ".", target])));
  const moreChainPlaces = [
    ["En la feria", "la vendedora", "brújula"], ["En el club", "el entrenador", "sandía"],
    ["En la radio", "la conductora", "escalera"], ["En el museo", "el guía", "cacerola"],
    ["En la terminal", "la chofer", "bufanda"], ["En el comedor", "el cocinero", "paracaídas"],
    ["En el estudio", "la técnica", "lavarropas"], ["En la costanera", "el pescador", "semáforo"],
    ["En el hotel", "la recepcionista", "tortuga"], ["En el vivero", "el encargado", "trompeta"],
    ["En la imprenta", "la operaria", "patineta"], ["En la juguetería", "el cajero", "termo"]
  ];
  const chainObjects = [
    ["boleto", "boletos"], ["cuaderno", "cuadernos"], ["plato", "platos"], ["sobre", "sobres"],
    ["guante", "guantes"], ["tornillo", "tornillos"], ["libro", "libros"], ["vaso", "vasos"],
    ["pañuelo", "pañuelos"], ["frasco", "frascos"]
  ];
  const chainActions = [
    (one, many) => "escondió un " + one + " arriba y dejó dos " + many + " abajo",
    (one, many) => "prestó dos " + many + " antes de descubrir un " + one + " rojo",
    (one, many) => "puso un " + one + " al revés y alineó tres " + many,
    one => "le puso la fecha del martes a un " + one + " que llegó el jueves",
    (one, many) => "numeró tres " + many + " y guardó un " + one + " sin número",
    (one, many) => "envió cuatro " + many + " al norte y se quedó con un " + one,
    (one, many) => "vio dos " + many + " frente a la puerta y un " + one + " detrás",
    (one, many) => "prometió entregar tres " + many + " y mandó un " + one + " verde"
  ];
  chainCards.push(...moreChainPlaces.flatMap(([place, role, target]) => chainObjects.flatMap(([one, many]) =>
    chainActions.map(action => [place + ", " + role + " " + action(one, many) + ".", target]))));
  function beginChain(s) {
    Kit.showDraw(s, "frases", s.round);
    s.exactTarget = Kit.take(s, "tamanos-de-la-cadena", [7, 8, 9, 10]);
    s.order = seats(s).map(i => (i + s.round) % s.players.length); s.spy = Kit.pick(s.order.slice(0, -1), rng(s));
    s.cursor = 0; s.logs = []; s.votes = []; s.phase = "relay";
  }
  register(flow({
    id: "cadena-pinchada", parallel: s => s.phase === "vote", title: "Cadena Pinchada", category: "Engaño", glyph: "⛓️", color: "#f2cee0",
    options: mode("Canal", "Texto de memoria", "Susurro", "Mímica", "Sin saboteador"),
    summary: "Pasá una frase de memoria. Alguien quiere que al último le llegue una palabra de más.",
    rules: [
      "La primera persona recibe una frase y la cadena avanza de a una persona por vez. Cada una reconstruye lo que recibió y se lo pasa a la siguiente según el modo elegido.",
      "En Texto de memoria, reconstruí el mensaje después de leerlo. En Susurro o Mímica, usá el canal elegido y registrá lo que entendiste cuando te toque.",
      "Con saboteador, alguien (nunca quien cierra la cadena) recibe una palabra extra que intenta hacer llegar al final. Al terminar la cadena, voten quién creen que intervino. La app revela cómo cambió el mensaje y puntúa los aciertos.",
      "En Sin saboteador, el objetivo es de todos. Comparen el mensaje final con el que abrió la cadena."
    ],
    start(s) { s.round = 0; s.deck = Kit.planDraw(s, "frases", chainCards, 3); beginChain(s); },
    screen(s) {
      const [original, target] = s.deck[s.round], who = s.order[s.cursor], format = s.opts.mode || 0, coop = format === 3;
      const incoming = s.cursor ? s.logs[s.cursor - 1] : original;
      const move = text => {
        s.logs.push(text);
        if (++s.cursor === s.players.length) { s.cursor = 0; s.phase = coop ? "judge" : "vote"; }
        else s.phase = format === 1 || format === 2 ? "show" : "relay";
      };
      if (s.phase === "show") return {
        private: s.order[s.cursor - 1], tag: format === 1 ? "Susurrá" : "Hacé mímica",
        body: callout("Pasale a " + s.players[who], incoming),
        buttons: ["Ya se lo pasé"], choose: () => { s.phase = "record"; }
      };
      if (s.phase === "relay" || s.phase === "record") {
        const mission = !coop && who === s.spy ? callout("Tu misión secreta", "Hacé llegar «" + target + "» hasta el final." +
          (s.exactTarget ? " Si la frase final tiene " + s.exactTarget + " palabras o menos, sumás un punto extra." : "")) : "";
        if (s.phase === "relay" && s.cursor > 0) return {
          private: who, body: callout("Memorizá", incoming) + mission,
          buttons: ["Ocultar y escribir"], choose: () => { s.phase = "record"; s.stay = true; }
        };
        return {
          private: who, body: (s.cursor ? "" : callout("Frase original", original)) + mission,
          fields: [textField("text", s.cursor ? "¿Qué recibiste? Reconstruí la frase." : "Escribí la frase para pasarla", 140),
            ...(!coop && who === s.spy ? [textField("outgoing", "Frase que vas a pasar", 140)] : [])],
          accept({ text, outgoing }) { (s.heard ||= [])[s.cursor] = text; move(outgoing || text); },
          bot: () => ["form", { text: incoming, outgoing: incoming + " " + target }]
        };
      }
      const trace = callout("Frase inicial", original) + list(s.logs.map((text, i) => s.players[s.order[i]] + " · " + (s.heard[i] === text ? text : "recibió «" + s.heard[i] + "» y pasó «" + text + "»")));
      if (s.phase === "vote") return {
        private: s.cursor, body: callout("Frase inicial", original) + list(s.logs.map((line, i) => s.players[s.order[i]] + " · " + line)),
        fields: [pickField("who", "¿Quién metió el cambio a propósito?", labels(s.players, s.order.slice(0, -1)))],
        accept(values) {
          s.votes.push(values.who);
          if (++s.cursor < s.players.length) return;
          const votes = top(counts(s.votes, s.players.length));
          const arrived = norm(s.logs.at(-1)).split(/[^\p{L}]+/u).includes(norm(target));
          if (arrived) s.scores[s.spy] += 2 + Number(votes.length !== 1 || votes[0] !== s.spy) + Number(s.exactTarget && s.logs.at(-1).trim().split(/\s+/).length <= s.exactTarget || false);
          s.votes.forEach((vote, i) => { if (i !== s.spy && vote === s.spy) s.scores[i]++; });
          s.phase = "result";
        }
      };
      if (s.phase === "judge") return {
        title: "¿Sobrevivió la idea principal?", body: trace,
        buttons: ["Sigue intacta", "Cambió"], choose(i) { if (i === 0) s.scores = s.scores.map(value => value + 1); s.phase = "result"; }
      };
      return nextButton(s, trace + (coop ? "" : callout("Saboteó " + s.players[s.spy], target)), () => {
        s.heard = []; finishRound(s, s.deck.length, beginChain);
      });
    }
  }));
})();

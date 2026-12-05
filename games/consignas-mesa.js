"use strict";

(() => {
  const cards = {
    "abogado-diablo-sa": [["prep", "pitch"], "condición de venta", [
      "Vendé dos usos distintos del producto y respondé qué comprador quedaría peor con cada uno.",
      "Incluí una objeción difícil y contestala con una ventaja comprobable dentro de tu historia.",
      "Ofrecé dos versiones a distinto precio. Explicá por qué alguien pagaría por la más cara.",
      "Un comprador lo quiere devolver. Salvá la venta conservando lo que prometiste al principio."
    ]],
    "bomba-reglas": [["pass"], "al pasar", [
      "Respondé la consigna y entregá el celu antes de volver a hablar.",
      "Además de responder, señalá a quien sigue antes de pasarle el celu.",
      "El que recibe tiene que repetir la última palabra del anterior antes de responder.",
      "Respondé sin usar una palabra de contenido que haya dicho el portador anterior."
    ]],
    "coartada": [["prep", "ansA", "ansB"], "control de coherencia", [
      "Respuestas con ancla: cada respuesta tiene que incluir un dato concreto (hora, lugar, objeto o persona), no sólo «sí» o «no».",
      "Perspectiva propia: si una pregunta pide lo que cada uno vio desde su lugar, las dos respuestas pueden diferir mientras no se contradigan.",
      "Nada de personas ni lugares nuevos: los detalles que se agreguen tienen que haberse acordado en la preparación.",
      "La fiscalía puede pedir una sola ampliación por sospechoso, sin cambiar la pregunta."
    ]],
    "contrabando": [["tell"], "regla de continuidad", [
      "Recuperá algo que se mencionó antes y cambiale el sentido. Si abrís, dejá un detalle para el siguiente.",
      "Agregá una consecuencia de lo que acaba de pasar antes de presentar otra idea.",
      "Usá algo concreto que ya existe en la escena para abrir un problema nuevo.",
      "Contestá una duda que dejó la persona anterior y dejale otra a quien sigue."
    ]],
    "cronicas-paralelas": [["scene"], "consecuencia del acto", [
      "Expliquen a quién perjudica la decisión que están considerando.",
      "La opción elegida tiene que recuperar un detalle de un acto anterior, si ya ocurrió alguno.",
      "Antes de votar, cada propuesta debe decir qué personaje paga el costo.",
      "Si hay dos planes parecidos, expliquen qué ocurriría si los probaran en orden inverso."
    ]],
    "decreto": [["play"], "segunda condición", [
      "Si se repite una respuesta, esa persona tiene que decir qué cambió respecto de la anterior.",
      "Cada persona actúa cuando termina la anterior. Si se adelanta, pierde el intento.",
      "Al cerrar el desafío, el ganador explica qué regla tuvo que seguir en último lugar.",
      "Ante un empate, repitan una vez la consigna con el orden de participación invertido."
    ]],
    "diccionario-extincion": [["play"], "restricción de pista", [
      "El primer indicio tiene que describir una situación en que usarías la palabra.",
      "El primer indicio debe decir de qué se diferencia el concepto.",
      "La primera pista tiene que ser una escena de una sola oración.",
      "La primera pista debe hablar de una consecuencia o función, sin describir su aspecto."
    ]],
    "doblaje-emergencia": [["brief", "scene"], "continuidad", [
      "Los giros secretos deben aparecer como consecuencia de algo que ya pasó en escena.",
      "La segunda mitad tiene que recuperar una frase del comienzo con otro significado.",
      "El final tiene que dejar claro qué cambió entre los dos personajes.",
      "Una decisión de la primera mitad se vuelve irreversible. Los giros posteriores respetan esa decisión."
    ]],
    "el-relator": [["show", "play"], "recurso del relato", [
      "Contá el efecto de la jugada antes de reconstruir cómo empezó.",
      "En la primera pista describí dónde estaba la pelota y en la segunda qué cambió.",
      "Describí la decisión que tenía la persona con la pelota sin nombrar al rival.",
      "La primera pista tiene que ser un detalle que también conozca quien estaba del otro lado de la cancha."
    ]],
    "escena-oculta": [["goal", "play"], "coartada escénica", [
      "Hacé un intento indirecto al principio y otro distinto después. Cada uno tiene que encajar en la escena.",
      "Que la situación siga avanzando incluso si la otra persona no te ayuda con tu objetivo.",
      "Escondé el objetivo dentro de una decisión que tome tu personaje en voz alta.",
      "La última frase tiene que servir para la escena y para disimular lo que estabas buscando."
    ]],
    "poligrafo-social": [["story"], "detalle bajo examen", [
      "El relato tiene que incluir una decisión que también se pudo haber tomado al revés.",
      "Incluí algo que otra persona presente habría entendido distinto.",
      "Dejá claro en qué momento del relato cambió tu plan.",
      "Incluí un detalle que un testigo podría recordar y otro que sólo sabrías vos."
    ]],
    "prestado": [["tell"], "estructura del relato", [
      "Contá el resultado al principio y después reconstruí por qué pasó.",
      "Incluí dos versiones de lo que pudo haber pensado alguien más.",
      "Ubicá dos acciones en el tiempo y explicá qué las conecta.",
      "Señalá una decisión que, si hubiese cambiado, habría evitado todo lo que pasó."
    ]],
    "titulares-manana": [["write"], "filtro editorial", [
      "El titular tiene que incluir una consecuencia concreta del hecho.",
      "El titular debe mostrar quién gana con lo que pasó sin nombrar el estilo del diario.",
      "El titular tiene que tener un verbo de acción y un detalle que lo conecte con la noticia.",
      "Escribí el titular desde una parte de la escena que los otros diarios podrían ignorar."
    ]],
    "tribunal-medianoche": [["open", "interrog"], "estándar de prueba", [
      "Toda acusación tiene que distinguir lo que alguien vio de lo que dedujo.",
      "Toda defensa tiene que proponer otra explicación para una prueba que ya esté a la vista.",
      "Pídanle a un testigo que ubique dos hechos en orden y diga qué prueba respalda ese orden.",
      "Antes de cerrar, marquen qué prueba les haría cambiar la versión de lo que pasó."
    ]],
    "var-cabina": [["debate"], "cruce de argumentos", [
      "Respondé primero el mejor argumento del rival y después sostené la postura que te tocó.",
      "Defendé qué fallo aplicarías si se intercambiaran las camisetas.",
      "Presentá una excepción y explicá por qué mantenerla no invalida tu postura.",
      "Elegí qué dato del debate te haría cambiar de idea y defendé ese criterio."
    ]],
    "minoria-ruidosa": [["debate"], "condición de la réplica", [
      "Antes del segundo voto, la mayoría responde con su objeción más concreta.",
      "La minoría debe decir en qué versión del dilema votaría al revés.",
      "Un defensor de cada lado tiene que explicar qué objeción del otro lado le parece justa.",
      "La minoría explica cómo cambia su defensa si otra persona paga el costo."
    ]],
    "retos-negociados": [["play"], "prueba de cumplimiento", [
      "El cierre tiene que recuperar un detalle de la primera frase.",
      "Dejá claro qué condición cumpliste justo antes de cerrar.",
      "Introducí una consecuencia para una persona que no actúa.",
      "Usá un ejemplo diferente de cualquier ejemplo que haya aparecido antes en la ronda."
    ]],
    "ida-y-vuelta": [["reply"], "segunda mirada", [
      "Repregunten por la experiencia que más cambió esa respuesta.",
      "Busquen un caso concreto en el que los dos elijan algo distinto.",
      "Comenten qué detalle de la respuesta les sorprendió y por qué.",
      "Prueben responder la misma pregunta pensando en ustedes de hace cinco años."
    ]],
    "tabu-armado": [["speak"], "tipo de pista", [
      "Empezá por cuándo usarías el concepto.",
      "Empezá por el efecto que produce.",
      "Empezá por lo que le faltaría a una escena si sacaras el concepto.",
      "Empezá por qué otra cosa se confunde con el concepto."
    ]],
    "voz-cambiada": [["speak"], "doblaje de la voz", [
      "Mantené tu voz improvisada también mientras respondés una pregunta.",
      "Hacé una pausa donde no la harías al hablar normalmente.",
      "Cambiá tu entonación al final y mantené el ritmo en la primera mitad.",
      "Usá una frase breve y otra más larga sin recuperar tu forma habitual de hablar."
    ]]
  };

  function get(s) {
    const card = cards[s.id];
    if (!card || s.variant || (s.id === "titulares-manana" && s.opts?.edition === 1)) return null;
    return card;
  }

  Kit.tableConstraints = {
    ids: Object.keys(cards),
    prepare(s) {
      const card = get(s);
      if (card) s.tableConstraint = Kit.draw(s, "consigna-de-mesa", card[2], card[2].length);
    },
    view(s) {
      const card = get(s);
      if (!s.tableConstraint || !card?.[0].includes(s.phase)) return "";
      const round = s.round ?? s.turn ?? s.act ?? s.e ?? 0;
      return Kit.callout(card[1], s.tableConstraint[round % s.tableConstraint.length]);
    }
  };
})();

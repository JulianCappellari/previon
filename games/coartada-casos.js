"use strict";

/*
 * Coartada: casos. Cada caso fija sólo hechos que figuran en su ficha (acusación, coartada declarada y franjas horarias).
 * Las preguntas se apoyan en esos hechos y en cinco ejes que los sospechosos ven al prepararse: tiempo, lugar, hechos, sentidos y roles.
 * Cada eje tiene tres preguntas propias, una por nivel (1 sencilla, 2 media, 3 exigente). Ninguna presupone algo que la ficha no establezca.
 */
(() => {
  const k = (t, e, n, s, r) => ({ t, e, n, s, r });
  const CASES = [
    {
      id: "cartel-tano", acusacion: "El cartel luminoso del bar «El Tano» desapareció del frente del local. Los dueños lo vieron colgado al cerrar y ya no estaba al abrir.",
      cuando: "la desaparición ocurrió entre las 2 y las 4 de la madrugada del sábado", hecho: "la desaparición del cartel", lugar: "el bar «El Tano»",
      dicen: "Aseguran que estuvieron juntos en el cumpleaños de un amigo, en un salón de fiestas.", donde: "el salón de fiestas", franja: "de las 22 a las 4",
      ejes: ["Horarios: cuándo llegaron al salón, cuánto estuvieron y cuándo se fueron", "El salón: cómo era y en qué parte estuvo cada uno",
        "Qué pasó en la fiesta y en qué orden", "Qué se veía y qué se escuchaba en el salón", "Quién se ocupó de qué durante la noche"],
      q: k([[1, "¿A qué hora llegaron al salón?"], [2, "¿Cuántas horas, más o menos, estuvieron en el salón?"], [3, "¿A qué hora se fueron del salón y quién seguía ahí cuando se fueron?"]],
        [[1, "Al llegar, ¿en qué parte del salón se ubicaron (entrada, fondo, centro u otra)?"], [2, "Desde donde estabas vos la mayor parte del tiempo, ¿en qué zona podías ubicar a tu compañero?"], [3, "Describí el salón: ¿por dónde se entraba y qué quedaba a cada lado de esa entrada?"]],
        [[1, "¿Qué se festejaba y de quién era el cumpleaños?"], [2, "¿Qué fue lo primero que hicieron al llegar?"], [3, "Nombrá dos cosas que pasaron en la fiesta e indicá cuál ocurrió primero."]],
        [[1, "¿Qué música se escuchaba cuando llegaron?"], [2, "¿Qué se veía desde el lugar donde pasaste la mayor parte de la noche?"], [3, "Desde adentro del salón, ¿se oía o se veía algo de la calle? ¿Qué?"]],
        [[1, "¿Quién de los dos propuso ir al cumpleaños?"], [2, "¿Quién se encargó de organizar cómo llegar al salón?"], [3, "¿Qué estaba haciendo tu compañero la última vez que lo viste en la fiesta?"]])
    },
    {
      id: "fernet", acusacion: "Alguien se tomó el último fernet que había en la heladera del club. La botella quedó vacía en la mesada de la cocina del club.",
      cuando: "pasó entre las 22:30 y las 23:30 del viernes", hecho: "el faltante del fernet", lugar: "la cocina del club",
      dicen: "Aseguran que estaban mirando una película en la casa de uno de ellos.", donde: "la casa de la película", franja: "de las 21 a las 24",
      ejes: ["Horarios: cuándo llegaron a la casa, cuándo empezó la película y cuándo se fueron", "La casa: dónde se sentó cada uno",
        "Cómo fue la noche: qué pasó antes, durante y después de la película", "Qué se veía y qué se escuchaba durante la película", "Quién se ocupó de qué (elegir película, preparar algo, etc.)"],
      q: k([[1, "¿A qué hora empezó la película?"], [2, "¿Cuánto duraba la película y a qué hora terminó?"], [3, "¿Cuánto faltaba para que terminara la película cuando se levantaron o se fueron?"]],
        [[1, "¿Dónde se sentó cada uno para ver la película?"], [2, "Desde tu lugar, ¿qué parte del living o la habitación quedaba detrás de tu compañero?"], [3, "¿Cuánto se tarda en llegar desde esa casa hasta el club y cómo se va?"]],
        [[1, "¿Qué película vieron?"], [2, "¿Quién de los dos propuso verla y cómo se pusieron de acuerdo?"], [3, "Nombrá una escena de la película y qué hicieron ustedes mientras pasaba."]],
        [[1, "¿Qué luces había prendidas durante la película?"], [2, "Durante la película, ¿se oyó algún ruido de afuera? ¿Cuál?"], [3, "¿En qué momento de la película uno de los dos habló y qué se escuchó en ese momento?"]],
        [[1, "¿Quién eligió la película?"], [2, "¿Quién se ocupó de lo que había para comer o tomar mientras miraban?"], [3, "¿Alguno de los dos se levantó durante la película? ¿Quién, para qué y cuándo?"]])
    },
    {
      id: "gnomo", acusacion: "Desapareció el gnomo de cerámica del jardín de un vecino. La base quedó en el pasto, a la vista desde la vereda.",
      cuando: "ocurrió entre las 16 y las 18 del domingo", hecho: "la desaparición del gnomo", lugar: "el jardín del vecino",
      dicen: "Juran que pasaron esa tarde en una pizzería.", donde: "la pizzería", franja: "de las 15 a las 19",
      ejes: ["Horarios: cuándo llegaron a la pizzería, cuándo comieron y cuándo se fueron", "La pizzería: cómo era y en qué mesa estuvieron",
        "Qué hicieron allí y en qué orden", "Qué se veía y qué se escuchaba en el local", "Quién se ocupó de qué (pedir, pagar, etc.)"],
      q: k([[1, "¿A qué hora llegaron a la pizzería?"], [2, "¿Cuánto tardó en llegar el pedido desde que lo hicieron?"], [3, "¿A qué hora pidieron la cuenta y cuánto tardaron en irse después?"]],
        [[1, "¿En qué parte del local estaba su mesa (ventana, fondo, cerca de la caja u otra)?"], [2, "¿Quién quedó mirando hacia la puerta y quién de espaldas?"], [3, "Desde su mesa, ¿se alcanzaba a ver la calle? ¿Qué se veía?"]],
        [[1, "¿Qué pidieron para comer y tomar?"], [2, "¿Qué hicieron mientras esperaban el pedido?"], [3, "Contá en orden tres cosas que pasaron durante la tarde en la pizzería."]],
        [[1, "¿Había música o televisión en el local? ¿Qué se escuchaba?"], [2, "¿Qué olor o ruido recuerdan de la cocina?"], [3, "Desde tu lugar en la mesa, ¿qué se veía u oía del resto del local?"]],
        [[1, "¿Quién hizo el pedido al mozo o en el mostrador?"], [2, "¿Quién se ocupó de pagar y cómo se repartieron la cuenta?"], [3, "¿Alguno de los dos se levantó de la mesa? ¿Quién, para qué y cuánto tardó?"]])
    },
    {
      id: "bandera", acusacion: "La bandera del club, que colgaba de un mástil en la terraza de la sede, ya no estaba. El mástil quedó vacío y la soga, cortada.",
      cuando: "ocurrió entre las 19 y las 21 del jueves", hecho: "la falta de la bandera", lugar: "la terraza de la sede",
      dicen: "Dicen que estaban en una reunión de consorcio de un edificio.", donde: "el lugar de la reunión de consorcio", franja: "de las 18:30 a las 21:30",
      ejes: ["Horarios: cuándo llegaron a la reunión, cuándo se votó o discutió algo y cuándo se fueron", "El lugar de la reunión: cómo era y dónde se sentó cada uno",
        "De qué se habló y en qué orden", "Qué se veía y qué se escuchaba durante la reunión", "Quién se ocupó de qué (hablar, anotar, votar, etc.)"],
      q: k([[1, "¿A qué hora empezó la reunión?"], [2, "¿Cuánto duró la discusión del tema principal?"], [3, "¿A qué hora se fueron y quién quedó todavía adentro?"]],
        [[1, "¿Dónde se hizo la reunión (salón, hall, un departamento u otro) y en qué parte se sentaron?"], [2, "¿Quién quedó más cerca de la puerta y quién más cerca de quien dirigía?"], [3, "¿Desde ahí se podía ver el exterior del edificio? ¿Qué se veía?"]],
        [[1, "¿Cuál fue el tema principal de la reunión?"], [2, "¿Se votó algo? ¿Qué y quién ganó?"], [3, "Nombrá dos temas tratados en la reunión y en qué orden aparecieron."]],
        [[1, "¿Qué ruido de fondo había (conversaciones, tránsito, otro)?"], [2, "¿Quién hablaba más fuerte o interrumpía más?"], [3, "¿Qué se escuchó o vio en el momento más tenso de la reunión?"]],
        [[1, "¿Alguien tomaba nota de lo que se decía? ¿Quién?"], [2, "¿Quién de los dos habló y qué dijo?"], [3, "¿Qué hizo cada uno cuando se terminó de discutir el tema principal?"]])
    },
    {
      id: "bigote", acusacion: "Amaneció la estatua de la plaza principal con un bigote dibujado con fibra negra. El dibujo estaba a la altura de la cara, al pie del pedestal quedó la tapa de una fibra.",
      cuando: "pasó entre las 23 y las 6 de la madrugada", hecho: "el bigote en la estatua", lugar: "la plaza principal",
      dicen: "Los dos dicen que estuvieron jugando al truco en una casa.", donde: "la casa del truco", franja: "de las 22 a las 3",
      ejes: ["Horarios: cuándo empezaron a jugar, cuántas manos o partidas hicieron y cuándo terminaron", "La mesa: dónde se sentó cada uno y quién más podía estar",
        "Cómo se desarrolló el juego y en qué orden", "Qué se veía y qué se escuchaba durante el juego", "Quién se ocupó de qué (barajar, anotar, repartir)"],
      q: k([[1, "¿A qué hora empezaron a jugar?"], [2, "¿Cuántas partidas jugaron aproximadamente y cuánto duró cada una?"], [3, "¿A qué hora terminó la última y cuánto tardaron en irse?"]],
        [[1, "¿Dónde estaba la mesa en la casa (cocina, living, patio) y dónde se sentó cada uno?"], [2, "¿Quién quedó enfrentado con quién?"], [3, "Desde tu silla, ¿qué ubicación del lugar quedaba a tu izquierda?"]],
        [[1, "¿Quién ganó la primera partida?"], [2, "¿Hubo una mano especialmente discutida? ¿Qué pasó?"], [3, "Contá en orden dos jugadas importantes de la noche."]],
        [[1, "¿Qué se escuchaba de fondo mientras jugaban?"], [2, "¿Qué se cantaba o se decía al jugar una mano fuerte?"], [3, "¿Qué ruido de la calle se oía en algún momento?"]],
        [[1, "¿Quién barajaba?"], [2, "¿Quién llevaba el puntaje?"], [3, "¿Quién se ocupó de lo que se tomó o picó durante el juego?"]])
    },
    {
      id: "regalo", acusacion: "Al terminar el festejo quedaron diez cajas vacías en el salón y el regalo principal no estaba. Nadie vio cuándo salió.",
      cuando: "pasó entre las 21 y las 22 de la noche del festejo", hecho: "la desaparición del regalo", lugar: "el salón del festejo",
      dicen: "Los dos dicen que salieron un rato a buscar hielo.", donde: "la calle del hielo", franja: "de las 20:45 a las 22:15",
      ejes: ["Horarios: cuándo salieron, cuánto tardaron en conseguir hielo y cuándo volvieron", "El recorrido: por dónde fueron y adónde compraron el hielo",
        "Qué hicieron en el camino y en qué orden", "Qué se veía y qué se escuchaba en el trayecto", "Quién se ocupó de qué (manejar, pagar, cargar)"],
      q: k([[1, "¿A qué hora salieron del salón?"], [2, "¿Cuánto tardaron en conseguir el hielo desde que salieron?"], [3, "¿A qué hora volvieron al salón y qué estaba pasando ahí cuando llegaron?"]],
        [[1, "¿Adónde fueron a buscar el hielo?"], [2, "¿Por qué calle o camino fueron y volvieron?"], [3, "¿Cuántas cuadras, más o menos, había hasta ahí y de qué lado del salón?"]],
        [[1, "¿Cómo se dieron cuenta de que faltaba hielo?"], [2, "¿Qué hicieron apenas llegaron al lugar del hielo?"], [3, "Contá en orden tres cosas que pasaron desde que salieron hasta que volvieron."]],
        [[1, "¿Qué se escuchaba en la calle mientras caminaban o manejaban?"], [2, "¿Qué se veía en el lugar donde compraron el hielo?"], [3, "¿Qué iluminación o movimiento había en la calle?"]],
        [[1, "¿Quién pagó el hielo?"], [2, "¿Quién de los dos cargó las bolsas?"], [3, "¿Fueron los dos hasta el lugar del hielo o fue uno solo? ¿Por qué?"]])
    },
    {
      id: "premio-torneo", acusacion: "El trofeo del torneo amateur, que estaba en la vitrina del club, apareció sobre la mesa de la torta de un cumpleaños que se festejaba en el salón. La vitrina quedó cerrada con llave.",
      cuando: "pasó entre las 18 y las 19:30 del sábado", hecho: "el traslado del premio", lugar: "el club",
      dicen: "Los dos sostienen que ayudaban a acomodar sillas para una charla en un salón parroquial.", donde: "el salón parroquial", franja: "de las 17:30 a las 20",
      ejes: ["Horarios: cuándo empezaron a acomodar sillas y cuándo terminaron", "El salón: cómo quedó armado y dónde trabajó cada uno",
        "Qué hicieron y en qué orden", "Qué se veía y qué se escuchaba mientras trabajaban", "Quién se ocupó de qué (mover, contar, ubicar)"],
      q: k([[1, "¿A qué hora empezaron a acomodar sillas?"], [2, "¿Cuánto tardaron en dejar todo listo?"], [3, "Cuando terminaron, ¿qué hora era y qué quedaba por hacer?"]],
        [[1, "¿Dónde estaba el salón y cómo quedaron ubicadas las sillas (filas, ronda u otra)?"], [2, "¿Quién trabajó en el fondo del salón y quién cerca de la entrada?"], [3, "¿Cuántas sillas aproximadamente movieron entre los dos?"]],
        [[1, "¿Para qué evento eran las sillas?"], [2, "¿Qué hicieron primero al llegar: contar, mover o limpiar?"], [3, "Contá en orden tres cosas que hicieron para acomodar."]],
        [[1, "¿Qué ruido hacían las sillas al moverse?"], [2, "¿Qué se escuchaba o se veía en el salón además de ustedes?"], [3, "¿Qué se veía por la puerta del salón en algún momento?"]],
        [[1, "¿Quién les pidió que ayudaran?"], [2, "¿Quién decidió cómo acomodar las sillas?"], [3, "¿Quién de los dos se tomó un descanso y cuánto duró?"]])
    },
    {
      id: "tortas", acusacion: "En una pastelería se intercambiaron las etiquetas de dos tortas: la de un cumpleaños infantil salió con el cartel de una reunión de oficina, y viceversa.",
      cuando: "pasó entre las 14 y las 16 del viernes", hecho: "el cambio de etiquetas", lugar: "la pastelería",
      dicen: "Los dos dicen que esperaban su pedido en la vereda de otro local.", donde: "la vereda del otro local", franja: "de las 13:30 a las 16:30",
      ejes: ["Horarios: cuándo llegaron a la vereda y cuánto esperaron", "La vereda: dónde se ubicó cada uno y cómo era el lugar",
        "Qué hicieron mientras esperaban y en qué orden", "Qué se veía y qué se escuchaba desde la vereda", "Quién se ocupó de qué (hacer fila, atender el celular, etc.)"],
      q: k([[1, "¿A qué hora llegaron a la vereda?"], [2, "¿Cuánto tiempo esperaron hasta que llegó su pedido?"], [3, "¿A qué hora recibieron el pedido y a qué hora se fueron?"]],
        [[1, "¿Dónde se pararon en la vereda?"], [2, "¿Quién quedó más cerca de la puerta del local y quién del cordón?"], [3, "Desde ahí, ¿qué se alcanzaba a ver de la calle?"]],
        [[1, "¿Qué estaban esperando?"], [2, "¿Qué hicieron mientras esperaban?"], [3, "Contá en orden dos cosas que pasaron en la vereda mientras esperaban."]],
        [[1, "¿Qué ruido había (tránsito, gente, música)?"], [2, "¿Qué pasaba en la vereda de enfrente?"], [3, "¿Qué se veía o se escuchaba en el momento en que llegó el pedido?"]],
        [[1, "¿Quién había hecho el pedido?"], [2, "¿Quién se ocupó de preguntar cuánto faltaba?"], [3, "¿Quién de los dos se alejó a hacer otra cosa y cuánto tiempo?"]])
    },
    {
      id: "proyector", acusacion: "Durante una función al aire libre del club, el proyector mostró durante unos minutos las fotos de un viaje en lugar de la película. Nadie sabía de quién eran.",
      cuando: "pasó entre las 21:15 y las 21:45 del sábado", hecho: "el cambio en el proyector", lugar: "el patio del club",
      dicen: "Los dos aseguran que estaban haciendo fila para comprar pochoclo.", donde: "la fila del pochoclo", franja: "de las 21 a las 22",
      ejes: ["Horarios: cuándo se pusieron en la fila, cuánto esperaron y cuándo volvieron", "La fila: dónde estaba y cuántas personas había adelante",
        "Qué pasó mientras esperaban y en qué orden", "Qué se veía y qué se escuchaba desde la fila", "Quién se ocupó de qué (esperar, comprar, cuidar los lugares)"],
      q: k([[1, "¿A qué hora se pusieron en la fila?"], [2, "¿Cuánto tardaron en llegar al mostrador?"], [3, "¿A qué hora volvieron a sus lugares y qué estaba pasando en la pantalla?"]],
        [[1, "¿Dónde estaba la fila respecto de la pantalla?"], [2, "¿Cuántas personas, más o menos, había delante de ustedes?"], [3, "Desde la fila, ¿se veía la pantalla? ¿Qué parte?"]],
        [[1, "¿Qué compraron?"], [2, "¿Qué hicieron mientras avanzaba la fila?"], [3, "Contá en orden dos cosas que pasaron en la fila."]],
        [[1, "¿Qué sonido de la película llegaba hasta la fila?"], [2, "¿Qué hacía la gente de adelante?"], [3, "¿Qué escucharon o vieron en la pantalla mientras estaban en la fila?"]],
        [[1, "¿Quién propuso comprar pochoclo?"], [2, "¿Quién pagó?"], [3, "¿Quién se quedó cuidando los lugares y quién estaba en la fila?"]])
    },
    {
      id: "valija", acusacion: "Dos valijas idénticas se cruzaron: la de un jugador visitante quedó en el hall del club y la de otra persona se la llevó él por error. Nadie sabe quién dejó cada una.",
      cuando: "pasó entre las 10 y las 11:30 del domingo", hecho: "la valija en el hall", lugar: "el hall del club",
      dicen: "Los dos dicen que acompañaban a un amigo a la terminal de micros a retirar una valija extraviada.", donde: "la terminal de micros", franja: "de las 9:30 a las 12",
      ejes: ["Horarios: cuándo salieron, cuándo encontraron la valija y cuándo volvieron", "El recorrido y el lugar donde estaba la valija",
        "Qué hicieron para encontrarla y en qué orden", "Qué se veía y qué se escuchaba en el lugar", "Quién se ocupó de qué (hablar con encargados, cargar, etc.)"],
      q: k([[1, "¿A qué hora salieron a buscar la valija?"], [2, "¿Cuánto tardaron en encontrarla?"], [3, "¿A qué hora volvieron y qué hicieron con la valija?"]],
        [[1, "¿A qué sector de la terminal fueron (encomiendas, objetos perdidos, andén u otro)?"], [2, "¿Cómo se movieron hasta ahí?"], [3, "¿Qué ubicación tenía el mostrador o la oficina donde la reclamaron?"]],
        [[1, "¿Cómo era la valija de su amigo?"], [2, "¿Qué hicieron primero al llegar?"], [3, "Contá en orden tres cosas que hicieron para encontrarla."]],
        [[1, "¿Qué se escuchaba en el lugar (anuncios, gente, tránsito)?"], [2, "¿Qué se veía alrededor del mostrador?"], [3, "¿Qué detalle del lugar sirve para saber que estuvieron ahí?"]],
        [[1, "¿Quién los llamó o les pidió ayuda?"], [2, "¿Quién habló con la persona que atendía?"], [3, "¿Quién cargó la valija?"]])
    },
    {
      id: "kiosco", acusacion: "Apareció pintada de verde la puerta del kiosco del barrio. La pintura estaba fresca y había gotas en la vereda.",
      cuando: "pasó entre las 23 y las 2 de la madrugada", hecho: "la puerta pintada", lugar: "el kiosco del barrio",
      dicen: "Los dos juran que estaban en un casamiento.", donde: "el casamiento", franja: "de las 20 a las 2",
      ejes: ["Horarios: cuándo llegaron al casamiento, cuánto estuvieron y cuándo se fueron", "El salón y el jardín: cómo eran y en qué mesa estuvo cada uno",
        "Qué pasó en el casamiento y en qué orden", "Qué se veía y qué se escuchaba en la fiesta", "Quién se ocupó de qué (acompañar, llevar un regalo, sacar fotos)"],
      q: k([[1, "¿A qué hora llegaron al casamiento?"], [2, "¿Cuántas horas, más o menos, estuvieron en el casamiento?"], [3, "¿A qué hora se fueron y quién seguía en la fiesta?"]],
        [[1, "¿En qué mesa estuvieron y quién más estaba cerca?"], [2, "¿Quién quedó más cerca de la pista y quién de la salida?"], [3, "Describí el lugar: ¿cómo se pasaba del salón al exterior?"]],
        [[1, "¿Quiénes se casaban?"], [2, "¿Qué fue lo primero que hicieron al llegar?"], [3, "Contá en orden dos momentos de la fiesta."]],
        [[1, "¿Qué música sonaba en la pista?"], [2, "¿Qué se veía desde la mesa?"], [3, "¿Qué se oía o se veía desde la mesa mientras sonaba la música?"]],
        [[1, "¿Quién los invitó?"], [2, "¿Quién llevó el regalo o la tarjeta?"], [3, "¿Qué estaba haciendo tu compañero la última vez que lo viste en la fiesta?"]])
    },
    {
      id: "torta-abuela", acusacion: "En el cumpleaños de la abuela faltó una torta entera que estaba por servirse. La bandeja quedó vacía sobre la mesa.",
      cuando: "pasó entre las 17 y las 18 de la tarde del sábado", hecho: "la torta que faltó", lugar: "la casa de la abuela",
      dicen: "Los dos dicen que habían ido a buscar velitas.", donde: "el negocio de las velitas", franja: "de las 16:30 a las 18:15",
      ejes: ["Horarios: cuándo salieron, cuánto tardaron en conseguir las velitas y cuándo volvieron", "El recorrido: adónde fueron y por dónde",
        "Qué hicieron en el camino y en qué orden", "Qué se veía y qué se escuchaba en el trayecto", "Quién se ocupó de qué (ir, pagar, elegir)"],
      q: k([[1, "¿A qué hora salieron a buscar las velitas?"], [2, "¿Cuánto tardaron en conseguirlas?"], [3, "¿A qué hora volvieron y qué estaba pasando en la casa?"]],
        [[1, "¿Adónde fueron a comprarlas?"], [2, "¿Por dónde fueron y por dónde volvieron?"], [3, "¿Qué tan lejos estaba ese lugar de la casa?"]],
        [[1, "¿Cómo se dieron cuenta de que hacían falta velitas?"], [2, "¿Qué hicieron apenas llegaron al lugar?"], [3, "Contá en orden tres cosas que hicieron desde que salieron hasta que volvieron."]],
        [[1, "¿Qué se escuchaba en la calle?"], [2, "¿Qué se veía en el lugar donde las compraron?"], [3, "¿Qué detalle del lugar demuestra que estuvieron ahí?"]],
        [[1, "¿Quién propuso ir a buscarlas?"], [2, "¿Quién pagó?"], [3, "¿Quién eligió el tipo de velitas y por qué?"]])
    },
    {
      id: "selfies", acusacion: "Alguien reemplazó todas las fotos históricas de la pared del club por selfies impresas. El cambio dejó marcas de cinta en las paredes.",
      cuando: "ocurrió entre las 20 y las 22 del miércoles", hecho: "el reemplazo de las fotos", lugar: "el pasillo del club",
      dicen: "Los dos aseguran que estaban en una clase de cerámica.", donde: "la clase de cerámica", franja: "de las 19 a las 22",
      ejes: ["Horarios: cuándo llegaron a la clase, cuándo empezaron a trabajar con el barro y cuándo terminó", "El taller: cómo era y en qué lugar trabajó cada uno",
        "Qué hicieron en la clase y en qué orden", "Qué se veía y qué se escuchaba en el taller", "Quién se ocupó de qué (guiar, preparar el barro, limpiar)"],
      q: k([[1, "¿A qué hora empezó la clase?"], [2, "¿Cuánto tiempo estuvieron trabajando con el barro?"], [3, "¿A qué hora terminó la clase y qué hicieron después?"]],
        [[1, "¿Dónde se sentó o se paró cada uno en el taller?"], [2, "¿Quién estaba más cerca de la mesa de trabajo y quién más lejos?"], [3, "Desde tu lugar, ¿qué se veía a la derecha?"]],
        [[1, "¿Qué pieza intentaron hacer?"], [2, "¿Qué hicieron primero al empezar?"], [3, "Contá en orden tres pasos del trabajo."]],
        [[1, "¿Qué ruido o música había en el taller?"], [2, "¿Qué olor tenía el lugar?"], [3, "¿Cómo se sentía el barro y qué se veía en sus manos?"]],
        [[1, "¿Quién daba la clase?"], [2, "¿Quién de los dos tuvo más dificultades y cómo lo ayudaron?"], [3, "¿Quién se ocupó de limpiar o ayudar a guardar al terminar?"]])
    },
    {
      id: "pelota", acusacion: "Desapareció la pelota firmada que se exhibía en una vitrina del buffet del club. La vitrina estaba cerrada, sin signos de forzado.",
      cuando: "pasó entre las 13 y las 15 del domingo", hecho: "la desaparición de la pelota", lugar: "el buffet del club",
      dicen: "Los dos dicen que habían ido a comprar empanadas.", donde: "la empanadería", franja: "de las 12:30 a las 15:30",
      ejes: ["Horarios: cuándo llegaron a comprar empanadas, cuánto esperaron y cuándo volvieron", "El local: cómo era y dónde se ubicó cada uno",
        "Qué hicieron y en qué orden", "Qué se veía y qué se escuchaba en el local", "Quién se ocupó de qué (pedir, pagar, cargar)"],
      q: k([[1, "¿A qué hora llegaron a la empanadería?"], [2, "¿Cuánto tardaron en entregarles el pedido?"], [3, "¿A qué hora volvieron al club y qué estaba pasando?"]],
        [[1, "¿Dónde quedaba el local respecto del club?"], [2, "¿Quién se paró cerca del mostrador y quién cerca de la puerta?"], [3, "¿Cómo era la entrada del local y qué se veía desde ahí?"]],
        [[1, "¿Cuántas empanadas y de qué sabores compraron?"], [2, "¿Qué hicieron mientras esperaban el pedido?"], [3, "Contá en orden dos cosas que pasaron en el local."]],
        [[1, "¿Qué se escuchaba en el local?"], [2, "¿Qué olor había?"], [3, "¿Qué se veía en el mostrador cuando se acercaron?"]],
        [[1, "¿Quién propuso ir a comprar empanadas?"], [2, "¿Quién pagó?"], [3, "¿Quién se ocupó de cargar la caja?"]])
    },
    {
      id: "timbre", acusacion: "El timbre de un edificio sonó sin parar durante la noche. Varios vecinos se quejaron y el portero encontró el botón trabado con cinta.",
      cuando: "ocurrió entre las 22 y las 3 de la madrugada", hecho: "el timbre trabado", lugar: "la entrada del edificio",
      dicen: "Los dos sostienen que estaban en un cine, viendo una película larga.", donde: "el cine", franja: "de las 21 a las 0:30",
      ejes: ["Horarios: cuándo llegaron al cine, cuándo empezó la película y cuándo salieron", "La sala: cómo era y en qué butaca se sentó cada uno",
        "Qué pasó antes, durante y después de la película", "Qué se veía y qué se escuchaba en la sala", "Quién se ocupó de qué (entradas, comprar algo)"],
      q: k([[1, "¿A qué hora empezó la película?"], [2, "¿Cuánto duró la película y a qué hora salieron?"], [3, "¿Cuánto tiempo pasó desde que salieron de la sala hasta que dejaron el cine?"]],
        [[1, "¿En qué parte de la sala se sentaron (adelante, medio, fondo)?"], [2, "¿Quién estaba del lado del pasillo?"], [3, "Desde tu butaca, ¿qué se veía a un lado y al otro?"]],
        [[1, "¿Qué película vieron?"], [2, "¿Qué hicieron antes de que empezara?"], [3, "Contá en orden dos escenas de la película."]],
        [[1, "¿Qué se escuchaba cuando salieron de la sala?"], [2, "¿Qué se veía en la pantalla en la última escena?"], [3, "¿Qué comentó la gente durante la película?"]],
        [[1, "¿Quién compró las entradas?"], [2, "¿Quién eligió la película?"], [3, "¿Quién fue a comprar algo para comer o tomar y cuándo?"]])
    },
    {
      id: "sillas", acusacion: "Se llevaron las sillas de la plaza durante una feria de artesanos. Quedó un espacio vacío frente a los puestos y huellas de arrastre en el piso.",
      cuando: "pasó entre las 16 y las 18 del domingo", hecho: "la falta de sillas", lugar: "la plaza de la feria",
      dicen: "Los dos cuentan que ayudaban a un amigo con una mudanza.", donde: "la mudanza", franja: "de las 14 a las 19",
      ejes: ["Horarios: cuándo llegaron a la mudanza, cuánto cargaron y cuándo terminaron", "Las dos casas y el trayecto del camión o auto",
        "Qué hicieron y en qué orden", "Qué se veía y qué se escuchaba durante la mudanza", "Quién se ocupó de qué (cargar, embalar, manejar)"],
      q: k([[1, "¿A qué hora llegaron a la casa de su amigo?"], [2, "¿Cuánto tardaron en cargar todo?"], [3, "¿A qué hora terminaron y qué quedó pendiente?"]],
        [[1, "¿Dónde estaba la casa de la que se mudaba su amigo?"], [2, "¿Quién trabajó adentro y quién cargando en la calle?"], [3, "¿Cuánto tiempo tardó el traslado entre las dos casas?"]],
        [[1, "¿Qué cosas eran las más pesadas?"], [2, "¿Qué hicieron primero al llegar?"], [3, "Contá en orden tres cosas que hicieron."]],
        [[1, "¿Qué se escuchaba durante la mudanza?"], [2, "¿Qué se veía desde la calle?"], [3, "¿Qué ruido hizo algo al moverlo?"]],
        [[1, "¿Quién los llamó para ayudar?"], [2, "¿Quién manejó el vehículo?"], [3, "¿Quién de los dos cargaba lo más pesado y quién lo más frágil?"]])
    },
    {
      id: "sombrero", acusacion: "Alguien le puso un sombrero de paja, con una cinta, al busto del fundador que está en la entrada del club. Estaba bien calzado, a más de dos metros de altura.",
      cuando: "pasó entre las 22 y las 23:30 del viernes", hecho: "el sombrero en el busto", lugar: "la entrada del club",
      dicen: "Los dos dicen que estaban cantando en un karaoke.", donde: "el karaoke", franja: "de las 21 a las 0",
      ejes: ["Horarios: cuándo llegaron al karaoke, cuánto esperaron para cantar y cuándo se fueron", "El local: dónde quedaba su mesa respecto del escenario y de la salida",
        "Qué pasó esa noche: quién cantó qué y en qué orden", "Qué se veía y se escuchaba desde su mesa", "Quién propuso ir, quién se anotó y quién eligió las canciones"],
      q: k([[1, "¿A qué hora llegaron al karaoke?"], [2, "¿Cuántas canciones pasaron antes de que les tocara cantar y cuánto esperaron?"], [3, "¿A qué hora salieron del karaoke y qué canción sonaba cuando se fueron?"]],
        [[1, "¿Dónde quedaba su mesa respecto del escenario?"], [2, "Desde su mesa, ¿quién veía la pantalla con la letra de frente y quién de costado?"], [3, "¿Por dónde irían desde su mesa hasta la salida sin cruzar frente al escenario?"]],
        [[1, "¿Qué canción cantó cada uno?"], [2, "¿Cómo reaccionó el público con la primera canción que cantaron ustedes?"], [3, "Ordená las canciones que cantaron ustedes y alguna de otra persona, hasta llegar a la última que recuerdan."]],
        [[1, "¿Qué se escuchaba al entrar al local?"], [2, "¿Qué se veía en la pantalla mientras cantaba el primero de ustedes?"], [3, "Mientras cantaba tu compañero, ¿qué veías y escuchabas desde tu lugar?"]],
        [[1, "¿Quién propuso ir al karaoke?"], [2, "¿Quién se anotó en la lista y cómo decidieron el orden?"], [3, "¿Quién eligió qué iba a cantar cada uno?"]])
    },
    {
      id: "llaves", acusacion: "Las llaves de la sede del club desaparecieron la noche antes de la asamblea anual. El llavero con la etiqueta «Sede» ya no estaba en el cajón del escritorio donde siempre se guardaba.",
      cuando: "pasó entre las 20 y las 23 del martes", hecho: "la falta del llavero", lugar: "la sede del club",
      dicen: "Los dos afirman que estuvieron cenando en la casa de un familiar.", donde: "la casa del familiar", franja: "de las 20 a las 23:30",
      ejes: ["Horarios: cuándo llegaron a la casa, cuándo se sirvió la cena y cuándo se fueron", "La casa: dónde cenaron y qué lugar de la mesa ocupó cada uno",
        "Cómo fue la cena y en qué orden pasaron las cosas", "Qué se veía y se escuchaba en la casa durante la cena", "Quién los invitó, quién cocinó y quién ayudó"],
      q: k([[1, "¿A qué hora llegaron a la casa?"], [2, "¿Cuánto pasó entre que llegaron y se sentaron a comer?"], [3, "¿A qué hora se fueron y quién los acompañó hasta la puerta?"]],
        [[1, "¿Qué parentesco tiene ese familiar con cada uno de ustedes?"], [2, "¿Quién se sentó junto a quién en la mesa?"], [3, "Desde donde estabas sentado, ¿qué parte de la casa se veía y cuál no?"]],
        [[1, "¿Qué se cenó?"], [2, "¿De qué se habló durante la cena?"], [3, "Ordená tres momentos de la noche: la llegada, la comida y algo que pasó después."]],
        [[1, "¿Había televisión o música de fondo?"], [2, "¿Qué olía en la casa al llegar?"], [3, "¿Dónde estaba el timbre de la casa respecto de la mesa donde comían?"]],
        [[1, "¿Quién los invitó?"], [2, "¿Quién cocinó y quién ayudó a servir?"], [3, "Al terminar, ¿quién levantó la mesa y quién lavó?"]])
    },
    {
      id: "cartel-pasto", acusacion: "El cartel de «Prohibido pisar el pasto» del parque municipal amaneció del lado de afuera de la reja. En la tierra quedaron marcas de que alguien lo arrastró.",
      cuando: "ocurrió entre las 19 y las 21 del miércoles", hecho: "el cartel fuera de la reja", lugar: "el parque municipal",
      dicen: "Los dos dicen que estaban en una clínica porque a uno se le torció un tobillo.", donde: "la clínica", franja: "de las 18 a las 22",
      ejes: ["Horarios: cuándo llegaron a la clínica, cuánto esperaron y cuándo se fueron", "La clínica: dónde esperaron y dónde los atendieron",
        "Cómo fue la visita y en qué orden pasaron las cosas", "Qué se veía y se escuchaba en la clínica", "Quién se lastimó, quién acompañó y quién hizo los trámites"],
      q: k([[1, "¿A qué hora llegaron a la clínica?"], [2, "¿Cuánto esperaron hasta que atendieron al lastimado?"], [3, "¿A qué hora se fueron y cuánto tiempo estuvieron dentro del consultorio?"]],
        [[1, "¿Dónde esperaron: sala, pasillo u otro lugar?"], [2, "¿Cómo llegaron desde la entrada hasta el consultorio?"], [3, "¿Dónde estaba el acompañante mientras atendían al lastimado?"]],
        [[1, "¿Cómo se torció el tobillo?"], [2, "¿Qué estudio o indicación le hicieron?"], [3, "Ordená tres momentos: la llegada, la atención y la salida."]],
        [[1, "¿Qué se escuchaba en la sala de espera?"], [2, "¿Qué se veía en las paredes o en la recepción?"], [3, "¿Qué se podía ver o escuchar desde el pasillo mientras esperaban?"]],
        [[1, "¿Quién fue el lastimado y quién lo acompañó?"], [2, "¿Quién hizo el trámite en la recepción?"], [3, "¿Quién pagó o presentó los papeles?"]])
    },
    {
      id: "hielo", acusacion: "En el evento benéfico del club se rompieron todas las bolsas de hielo. Quedó un charco enorme junto a la barra y las bolsas, abiertas con un objeto filoso.",
      cuando: "ocurrió entre las 19 y las 20:30 del sábado", hecho: "el hielo derramado", lugar: "la barra del evento",
      dicen: "Los dos aseguran que estaban repartiendo volantes del evento en una esquina del barrio.", donde: "la esquina de los volantes", franja: "de las 18:30 a las 21",
      ejes: ["Horarios: cuándo llegaron a la esquina, cuánto repartieron y cuándo se fueron", "La esquina: cuál era y dónde se paró cada uno",
        "Qué pasó mientras repartían y en qué orden", "Qué se veía y se escuchaba en la esquina", "Quién les dio los volantes y quién habló con la gente"],
      q: k([[1, "¿A qué hora empezaron a repartir volantes?"], [2, "¿Cuántos volantes repartieron, más o menos, en la primera hora?"], [3, "¿A qué hora terminaron y cuántos volantes les sobraron?"]],
        [[1, "¿En qué esquina estaban?"], [2, "¿Quién se paró del lado del semáforo y quién del lado opuesto?"], [3, "Desde la esquina, ¿en qué dirección quedaba el club y se alcanzaba a ver?"]],
        [[1, "¿Qué decía el volante?"], [2, "¿Qué le decían a la gente al entregarlo?"], [3, "Ordená tres cosas que pasaron: cuando llegaron, cuando se acabó la mitad y cuando terminaron."]],
        [[1, "¿Qué ruido había en la esquina?"], [2, "¿Qué comercios o carteles se veían desde ahí?"], [3, "¿Qué había en el cielo o en la luz de la calle cuando oscureció?"]],
        [[1, "¿Quién les dio los volantes?"], [2, "¿Quién hablaba con la gente y quién solo entregaba?"], [3, "¿Quién de los dos se quedó con los volantes sobrantes?"]])
    },
    {
      id: "cumbia", acusacion: "En un casamiento, la lista de música del DJ fue reemplazada por cumbia justo antes del baile de los novios. Nadie se dio cuenta hasta que sonó el primer tema.",
      cuando: "ocurrió entre las 22 y las 23 del sábado", hecho: "el cambio de la lista de música", lugar: "la cabina del DJ del salón",
      dicen: "Los dos dicen que se estaban sacando fotos en el Jardín Botánico.", donde: "el Jardín Botánico", franja: "de las 21:30 a las 23:30",
      ejes: ["Horarios: cuándo llegaron al jardín, cuánto tiempo sacaron fotos y cuándo se fueron", "El jardín: en qué rincón se ubicaron y cómo llegaron hasta ahí",
        "Qué fotos se sacaron y en qué orden", "Qué se veía y se escuchaba en el jardín al anochecer", "Quién sacó las fotos y quién eligió los lugares"],
      q: k([[1, "¿A qué hora llegaron al jardín?"], [2, "¿Cuánto tiempo estuvieron sacándose fotos?"], [3, "¿A qué hora se fueron y qué luz quedaba?"]],
        [[1, "¿En qué parte del jardín estuvieron (entrada, estanque, árboles, otra)?"], [2, "¿Qué se veía de fondo en las fotos?"], [3, "¿Cómo era el camino desde la entrada hasta el rincón elegido?"]],
        [[1, "¿Qué fotos se sacaron (individuales, juntos, con alguna planta o estatua)?"], [2, "¿Qué pose hizo cada uno?"], [3, "Ordená tres fotos o momentos desde que llegaron hasta que se fueron."]],
        [[1, "¿Qué se escuchaba en el jardín?"], [2, "¿Qué olores o plantas recuerdan?"], [3, "¿Cómo cambió la luz mientras sacaban las fotos?"]],
        [[1, "¿Quién sacó las fotos?"], [2, "¿Quién eligió cada lugar?"], [3, "¿Quién se ocupó de mirar y elegir cuáles guardar?"]])
    },
    {
      id: "trofeo-truco", acusacion: "Faltó el trofeo del campeonato de truco del club poco antes de la entrega. Sobre la mesa de premios solo quedó la base.",
      cuando: "pasó entre las 20:30 y las 21:15 del sábado", hecho: "la falta del trofeo", lugar: "el salón principal del club",
      dicen: "Los dos dicen que estaban acomodando mesas en el salón de al lado.", donde: "el salón de al lado", franja: "de las 20 a las 22",
      ejes: ["Horarios: cuándo empezaron a acomodar mesas y cuándo terminaron", "El salón de al lado: cómo quedó armado y dónde trabajó cada uno",
        "Qué hicieron y en qué orden", "Qué se veía y se escuchaba desde ese salón", "Quién les pidió ayuda y quién se ocupó de qué"],
      q: k([[1, "¿A qué hora empezaron a acomodar mesas?"], [2, "¿Cuánto tardaron en dejar el salón listo?"], [3, "¿A qué hora terminaron y qué quedó pendiente?"]],
        [[1, "¿Cómo quedaron ubicadas las mesas?"], [2, "¿Quién trabajó cerca de la puerta que da al otro salón?"], [3, "Desde ahí, ¿qué se veía o no se veía del salón principal?"]],
        [[1, "¿Para qué se armaba ese salón?"], [2, "¿Qué hicieron primero al llegar?"], [3, "Ordená tres tareas que hicieron para armarlo."]],
        [[1, "¿Qué se escuchaba desde el salón principal?"], [2, "¿Qué se veía por la puerta o las ventanas?"], [3, "¿Qué ruido hacían las mesas al moverlas?"]],
        [[1, "¿Quién les pidió que ayudaran?"], [2, "¿Quién decidió cómo ubicar las mesas?"], [3, "¿Quién se ocupó de las tareas más pesadas?"]])
    },
    {
      id: "cartelera", acusacion: "La cartelera de anuncios del club amaneció con todos los mensajes escritos al revés, como en un espejo, y firmados con marcador negro.",
      cuando: "ocurrió entre las 21 y las 23 del martes", hecho: "los mensajes al revés", lugar: "la cartelera del club",
      dicen: "Los dos dicen que estaban viendo un partido en un bar.", donde: "el bar del partido", franja: "de las 20 a las 23",
      ejes: ["Horarios: cuándo llegaron al bar, cuándo empezó el partido y cuándo se fueron", "El bar: dónde se ubicó cada uno respecto de la pantalla",
        "Cómo fue el partido y en qué orden pasaron las jugadas", "Qué se veía y se escuchaba en el bar durante el partido", "Quién propuso ir, quién pidió y quién pagó"],
      q: k([[1, "¿A qué hora empezó el partido?"], [2, "¿Cuánto faltaba para que empezara cuando llegaron?"], [3, "¿A qué hora se fueron y en qué momento del partido?"]],
        [[1, "¿Dónde se ubicaron en el bar?"], [2, "¿Quién quedó más cerca de la pantalla?"], [3, "Desde ahí, ¿qué más se veía del bar?"]],
        [[1, "¿Qué partido era?"], [2, "¿Qué jugada importante recuerdan?"], [3, "Ordená tres jugadas o momentos del partido."]],
        [[1, "¿Qué se escuchaba en el bar?"], [2, "¿Cómo reaccionó la gente ante un gol o una jugada peligrosa?"], [3, "¿Qué se veía y oía en el momento más tenso?"]],
        [[1, "¿Quién propuso ir?"], [2, "¿Quién pidió las bebidas?"], [3, "¿Quién pagó la cuenta y cómo la repartieron?"]])
    },
    {
      id: "guitarra", acusacion: "La guitarra criolla del rincón de música del club desapareció. Quedaron el soporte vacío y la funda abierta en el piso.",
      cuando: "pasó entre las 19 y las 21 del jueves", hecho: "la falta de la guitarra", lugar: "el rincón de música del club",
      dicen: "Los dos juran que estaban en una charla de vecinos sobre el estacionamiento del barrio.", donde: "el lugar de la charla de vecinos", franja: "de las 18:30 a las 21:30",
      ejes: ["Horarios: cuándo llegaron a la charla, cuándo se trató el tema principal y cuándo se fueron", "El lugar: dónde se hizo y dónde se sentó cada uno",
        "De qué se habló y en qué orden", "Qué se veía y se escuchaba durante la charla", "Quién tomó la palabra y quién anotó lo que se decidió"],
      q: k([[1, "¿A qué hora empezó la charla?"], [2, "¿Cuánto duró el tema del estacionamiento?"], [3, "¿A qué hora se fueron y qué se había resuelto?"]],
        [[1, "¿Dónde se hizo la charla (salón, plaza, casa de alguien)?"], [2, "¿Quién se sentó más cerca de quien coordinaba?"], [3, "Desde ahí, ¿qué se veía del barrio?"]],
        [[1, "¿Qué problema del estacionamiento se discutió?"], [2, "¿Qué propuestas hubo?"], [3, "Ordená tres temas o propuestas tal como aparecieron."]],
        [[1, "¿Qué se escuchaba mientras hablaban?"], [2, "¿Quién hablaba con más energía?"], [3, "¿Qué se veía o escuchaba en el momento más discutido?"]],
        [[1, "¿Quién los invitó?"], [2, "¿Quién tomó la palabra por ustedes?"], [3, "¿Quién anotó lo que se decidió?"]])
    },
    {
      id: "luz", acusacion: "En una fiesta de cumpleaños, alguien bajó la llave térmica del salón justo cuando iban a traer la torta. El salón quedó a oscuras unos minutos.",
      cuando: "ocurrió alrededor de las 22:45", hecho: "el corte de luz", lugar: "el salón de la fiesta",
      dicen: "Los dos dicen que estaban en la terraza del mismo edificio, mirando las estrellas.", donde: "la terraza", franja: "de las 22 a las 23:30",
      ejes: ["Horarios: cuándo subieron a la terraza, cuánto estuvieron y cuándo bajaron", "La terraza: cómo se llegaba y dónde se ubicó cada uno",
        "Qué hicieron arriba y en qué orden", "Qué se veía y se escuchaba desde la terraza", "Quién propuso subir y quién se ocupó de qué"],
      q: k([[1, "¿A qué hora subieron a la terraza?"], [2, "¿Cuánto tiempo estuvieron arriba?"], [3, "¿A qué hora bajaron y qué pasaba en el salón cuando volvieron?"]],
        [[1, "¿Cómo se llegaba a la terraza (escalera, ascensor)?"], [2, "¿Quién se ubicó más cerca del borde?"], [3, "Desde ahí, ¿se podían ver las ventanas del salón?"]],
        [[1, "¿Qué hicieron arriba?"], [2, "¿Qué estrella, planeta o constelación miraron?"], [3, "Ordená tres cosas que pasaron desde que subieron."]],
        [[1, "¿Qué se escuchaba desde la terraza?"], [2, "¿Qué luces se veían en la ciudad?"], [3, "¿Qué notaron en las luces del edificio y a qué hora?"]],
        [[1, "¿Quién propuso subir?"], [2, "¿Quién abrió la puerta de la terraza?"], [3, "¿Quién llevó algo para abrigarse o para mirar?"]])
    },
    {
      id: "pinguino", acusacion: "Apareció un disfraz de pingüino, completo y acomodado en la silla, en la oficina del presidente del consorcio. Nadie recuerda haberlo visto antes.",
      cuando: "pasó entre las 18 y las 20 del viernes", hecho: "el disfraz en la oficina", lugar: "la oficina del presidente del consorcio",
      dicen: "Los dos dicen que estaban jugando al bingo en un club de barrio.", donde: "el bingo", franja: "de las 17:30 a las 21",
      ejes: ["Horarios: cuándo llegaron al bingo, cuántas rondas jugaron y cuándo se fueron", "El salón: dónde se sentó cada uno respecto de quien cantaba los números",
        "Qué pasó y en qué orden", "Qué se veía y se escuchaba en el salón", "Quién compró los cartones y quién marcó los números"],
      q: k([[1, "¿A qué hora llegaron al bingo?"], [2, "¿Cuántas rondas jugaron y cuánto duró cada una?"], [3, "¿A qué hora se fueron y en qué ronda estaban?"]],
        [[1, "¿Dónde se sentaron?"], [2, "¿Quién quedó más cerca de quien cantaba los números?"], [3, "Desde ahí, ¿qué se veía del resto del salón?"]],
        [[1, "¿Qué premios había?"], [2, "¿Alguno de ustedes ganó algo o estuvo cerca?"], [3, "Ordená tres rondas o momentos importantes."]],
        [[1, "¿Qué se escuchaba entre número y número?"], [2, "¿Cómo cantaban los números?"], [3, "¿Qué ruido o reacción hubo cuando alguien cantó bingo?"]],
        [[1, "¿Quién compró los cartones?"], [2, "¿Quién marcaba los números?"], [3, "¿Quién se ocupó de pedir bebidas o comida?"]])
    }
  ];

  Kit.coartadaCases = CASES;
})();

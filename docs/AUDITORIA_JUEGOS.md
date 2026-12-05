# Auditoría de los 99 juegos de Previón

5 de diciembre de 2026 · Versión local 9b79bda2c8a80bb5

## Resultado

Las 99 fichas alcanzaron el cierre en la simulación. Hay **11 juegos con fallos**, **43 con ajustes de diseño** y **45 cuyo núcleo funciona de forma coherente en lo probado**. Conviene resolver primero la filtración de roles, el puntaje que premia acciones sin hacer y la desigualdad de turnos. Son problemas que cambian la partida aunque la app llegue al resultado.

### Hallazgos con impacto directo

| Prioridad | Juego | Qué pasa | Criterio para darlo por corregido |
|---|---|---|---|
| Alta | **Contrabando de Datos** | La pantalla «Pasale el celu a…» muestra «Tu rol: Saboteador» o «Tu rol: Agente» antes de tocar «Ver mi turno». Se puede saber quién sabotea durante el reparto público. | Todas las pantallas de pase usan texto neutro. El rol aparece después de revelar y se vuelve a ocultar al pasar al próximo turno. [Pantalla de pase](../app.js) · [Juego](../games/contrabando-datos.js) |
| Alta | **Diccionario en Extinción** | Con cinco personas, el equipo de tres juega seis turnos y el de dos juega cuatro. Un acierto por turno da 6–4. Además, acertar vuelve a mostrar el reloj detenido en 60 s y habilita iniciarlo de nuevo. | Ambos equipos tienen la misma cantidad de turnos. Cambiar, pasar o acertar una tarjeta conserva el segundo de vencimiento del turno. [Motor](../games/diccionario-extincion.js) |
| Alta | **Contrabando** | Marqué «Terminé mi frase» y «Nada» en los doce turnos de una mesa de cuatro, sin registrar una sola palabra usada. Los puntajes finales fueron 8, 8, 10 y 10. Se premia cualquier palabra sin decomisar, aunque quede sin usar. | Cada palabra cobra solo si fue usada en un turno concreto y escapó a la acusación. Una partida sin palabras jugadas no otorga ese premio. [Motor](../games/contrabando.js) |
| Alta | **Frente en Alto** | En Original con ocho personas, la partida se cierra después de que adivinan los asientos 1 a 4. Los otros cuatro no pueden anotar. | Toda persona tiene un turno de adivinación, o el armado anuncia un formato distinto con equipos y puntaje compartido. [Motor](../games/social-palabras.js) |
| Alta | **Cadena Pinchada** | Con tres personas, el único eslabón intermedio es siempre el saboteador. La votación muestra un solo candidato. | En los modos de engaño, la votación ofrece al menos dos sospechosos legítimos con cualquier tamaño admitido. Con tres puede quedar habilitada la versión cooperativa. [Motor](../games/social-palabras.js) |
| Alta | **Sobreviviente** | Al vencer los 10 s, o los 6 s de Reloj, CSS oculta las opciones. La lógica sigue esperando a que la persona se declare fuera de tiempo con un botón. La siguiente persona depende de ese aviso manual. | Un vencimiento real registra exactamente un fallo, cubre el próximo turno y funciona al recargar sin duplicar el resultado. [Motor](../games/sobreviviente.js) · [Reloj compartido](../app.js) |
| Alta | **Expedición Antártica** y **Telepatía** | En una expedición perdida por cuatro personas, las cuatro quedan empatadas arriba y cumplen la condición de victoria de la Liga. Telepatía también deja a todos con el mismo puntaje incluso cuando falla la convergencia. Ambos juegos entran al ranking individual por falta de clasificación cooperativa. | La Liga distingue victoria y derrota del equipo. Una expedición fallida y una telepatía sin convergencia registran cero victorias. [Liga](../app.js) · [Expedición](../games/expedicion-antartica.js) · [Telepatía](../games/telepatia.js) |
| Media | **Doblaje de Emergencia** | En Original con cinco personas, las oportunidades de actuación por asiento fueron 2, 1, 1, 1 y 1. Los puntos que se comparan se ganan actuando. | Un mismo desempeño por escena produce el mismo puntaje comparable, independientemente del asiento y de cuántas veces actúa. [Motor](../games/doblaje-emergencia.js) |
| Media | **Lo Saco en 3** | El botón «Lo dijo bien» dio seis puntos en una prueba sin cargar respuesta. La mesa debe certificar el nombre aunque el juego todavía no lo mostró. | Quien responde carga un nombre y la app valida variantes aceptadas, o una persona árbitra puede ver la respuesta sin que la vea quien adivina. [Motor](../games/lo-saco-en-3.js) |
| Media | **Último Vuelo a Ezeiza** | El motivo del inspector anuncia 250 puntos si se queda en tierra cuando fracasa el chárter. Se comprobó que, con el mismo escenario y una puja individual mínima, embarcar le da 350. El premio más alto contradice la condición que destaca el rol. | Alinear el objetivo y el pago. Si su misión incluye quedarse, ese resultado debe superar a embarcar. Si solo importa que fracase el chárter, la pantalla debe explicar los dos premios. [Motor](../games/ultimo-vuelo.js) |

### Dónde conviene cambiar la mecánica

- **Abogado del Diablo S.A.** Colar una palabra puede regalarle $15.000 al rival y fallar esa palabra no le resta puntos. Convertir el sabotaje en una apuesta que premia a quien arriesga cuando el orador no consigue incorporar el giro.
- **El Golpe al Banco Central.** La coordinación de salas permite compartir una respuesta directa y el dilema más importante queda para la bóveda. Darle a cada rol una parte de la restricción y una decisión que implique sacrificar herramientas, tiempo o alerta.
- **La Sala de Espejos.** Resolver el acertijo y detectar la pantalla cambiada son dos tareas distintas. Hacer que la variante importe para la respuesta y que el grupo tenga que identificar el dato incompatible antes de votar.
- **Rueda de Reconocimiento.** La ronda final reutiliza un sospechoso que ya se reveló durante las rondas. Conviene usar una exposición inicial reservada o una rueda nueva; así el último acierto mide memoria sin repetir una solución recién mostrada.
- **La Subasta del Tiempo.** Mostrar el costo de quedarte por un segundo más y lo que vale tu reserva al final. Permite discutir si una retirada fue buena sin hacer cuentas mientras corren todos los relojes.

## Alcance de las comprobaciones

- **Motores — PASS.** `npm test` pasó las 204 pruebas. Una segunda pasada recorrió 40.656 partidas y 2.993.562 transiciones con los bots del juego. Incluyó los 99 juegos, 188 configuraciones por combinación de opciones, todos los tamaños admitidos y 24 semillas por combinación y tamaño. Después de cada acción probada se serializó y restauró el estado. Se controlaron cierres, referencias de turno, errores de render del motor y marcadores finitos.
- **Banco de fútbol — PASS estructural.** Se inspeccionaron las 11.282 tarjetas de `Kit.footballPool()`, con 57.810 campos. Todos tenían índice correcto válido, opciones distintas después de normalizar y puntaje máximo alcanzable con las respuestas del banco. La revisión mide consistencia interna. Verificar la exactitud histórica de cada dato y alias requiere un relevamiento de fuentes aparte.
- **Navegador — PASS de arranque.** Chrome abrió las 99 fichas con mesas ficticias del tamaño mínimo, usando catálogo, armado e inicio. Se verificó el turno privado y arbitraje de Tabú Armado y el vencimiento de Mano a mano con reloj, incluido su resultado después de recargar sin red. Se reprodujeron los fallos de reloj de Sobreviviente y Diccionario y se vio el rol de Saboteador en la pantalla de pase de Contrabando de Datos.
- **Casos dirigidos — FAIL de producto.** Se reprodujeron las conductas de la tabla usando las acciones que ofrece cada juego. Terminar una partida automática prueba el flujo, aunque no garantiza que la forma de ganar sea justa.
- **Mesa real — NOT_RUN.** La gracia de un reto, la calidad de una actuación, el tiempo real de conversación y las pruebas físicas requieren jugadores. Las sugerencias de diseño de abajo son hipótesis para probar.

## Dictamen por juego

**Fallo** señala un problema comprobado. **Ajuste** señala una oportunidad de diseño o una inconsistencia observada cuyo impacto requiere calibración. **Sólido** indica que, en lo verificado, la decisión encaja con el objetivo. La columna de flujo se informa arriba y cubre las 99 filas. Las pruebas ejercitan al motor, no sustituyen el criterio de una mesa cuando la partida se arbitra de palabra.

### Clásicos, deducción y estrategia

| Juego | Dictamen | Lógica revisada y mejora concreta |
|---|---|---|
| Efecto Dominó | Sólido | Rota quién abre, complica y cierra. La votación rechaza el autovoto. Separar «mejor giro» de «mejor continuidad» en un piloto si siempre gana el cierre. |
| Código de Mesa | Sólido | Los códigos tienen solución única con las pistas completas y el juego cobra la cantidad por persona. Mostrar en la devolución qué condición eliminaba la última alternativa. |
| La Subasta | Sólido | La cifra está encuadrada por el margen y sus extremos cuentan. Añadir la distancia entre estimación y cifra en el resultado para que la elección de riesgo se pueda discutir. |
| Minuto 90 | Sólido | Cada fecha da un tiro y una atajada por persona, con una ficha que se consume una vez. Mostrar tras revelar cuánto habría valido la alternativa cubierta por el arquero. |
| Pacto Ciego | Sólido | Unanimidad, traición dentro del cupo y sobrecupo producen incentivos distintos. Etiquetar a cuántas personas les convenía sostener el pacto con el reparto real. |
| Doble Lectura | Sólido | El autor cobra más con una interpretación plausible que divide y el público cobra por deducir. Mostrar el reparto de votos por lectura al revelar. |
| All In | Ajuste | Sella cada respuesta y después abre información y apuestas. El crédito automático financia otra apuesta a cambio de deuda. Hacer visible el saldo neto y medir si una remontada después de varios préstamos sigue siendo viable. |
| Bolsa de Valores Humana | Ajuste | El capital se liquida por distancia, puesto y multiplicador del desplome. Una apuesta mínima cuenta como inversor para la concentración. Considerar medir esa concentración por capital invertido. |
| Cártel de Medianoche | Ajuste | El precio y la demanda deciden ventas y el excedente tiene costo. El resultado dice «por debajo del pacto» aunque solo compara ofertas. Registrar el pacto o decir «hubo precios distintos». |
| Código Búnker | Ajuste | Cada diagnóstico compra información y los fallos revelan coincidencias por posición. Mostrar en una misma vista qué consultas ya se vendieron y quién puede volver a pujar. |
| El Congreso | Sólido | El voto tiene peso por favores y hay una pérdida de oportunidad al gastarlos. Revelar al cierre cuánto del resultado se debió al voto base y cuánto a favores. |
| Desactivación a Ciegas | Sólido | Hay cinco módulos y el mismo plazo y límite de errores para el grupo. En mesa real, verificar si pasar el único celu entre pantallas ocupa demasiado del reloj. |
| Efecto Mariposa | Ajuste | El tablero conserva una carta por sitio y el Oráculo informa tramos distintos. Si varios quieren mover cartas a una misma posición, mostrar quién propuso cada alternativa antes de arbitrar. |
| El Oráculo | Ajuste | Predice antes de registrar la nueva elección y usa historial separado por persona. La precisión se compara con azar en solo doce intentos. Agregar una revancha corta para verificar si una estrategia se sostiene. |
| El Prófugo | Ajuste | Transporte limitado, postal pública y policías con posición visible. Solo el primer asiento juega de prófugo. Sortearlo y ofrecer revancha con rol invertido. |
| Ensayo contrarreloj | Sólido | Cada problema exige un refuerzo ganador único y revela un cronograma. Puntuar por separado una estimación exacta de un plan subóptimo podría distinguir cálculo de planificación. |
| Expedición Antártica | Fallo | El motor calcula victoria o derrota conjunta, pero la Liga registra empate ganador al perder. Aplicar resultado de equipo y probar reserva de energía en mesas mínimas y máximas. |
| Expediente | Ajuste | Las cartas falsas y contaminadas se pueden contrastar con autenticación. Probar una vista de evidencias ya verificadas para que la mesa discuta qué prueba merece la siguiente hora. |
| El Farol Enciclopédico | Sólido | Las apuestas siguen hasta la revelación y el último aumento cobra si todos erraron. Explicar en el resumen cuándo ganó el dato y cuándo ganó el farol. |
| El Golpe al Banco Central | Ajuste | Reparte información por sala y combina alerta y dilema de la bóveda. Mostrar de dónde salen los lingotes extra de acaparar para que el reparto tenga un costo comprensible para el grupo. |
| Hipótesis | Sólido | Las pruebas guiadas separan reglas del tablero público. Patovica verifica la regla con casos nuevos y Diván suma regla y testigo raro por separado. Un resumen de pruebas descartadas serviría a la mesa que recién empieza. |
| El Laberinto de Pareto | Ajuste | El radar ajeno crea negociación y la colisión de tres cambia el pago. En grupo grande, una predicción pública opcional de la sala más disputada ayudaría a que el diálogo tenga una apuesta concreta. |
| Laboratorio | Ajuste | Los experimentos distintos cierran y suman al perfil. Para la clasificación, revisar distintas escalas de premios para que un experimento no opaque los demás. |
| Margen de Error | Sólido | El rango más estrecho entre aciertos y la apuesta contra otros son decisiones distintas. Publicar por ronda cuán lejos quedó la cifra del rango para distinguir apretar de adivinar. |
| Monopolio de Favores | Ajuste | Ejecuta contratos a fecha y multa el incumplimiento. Antes de firmar, mostrar entregas pendientes y qué inventario quedaría si todos cumplen. |
| Pacto de Caballeros | Ajuste | Original aplica seguro y usa un pago distinto en el trío cuando traicionan varias personas. Mostrar los casos de trío antes de decidir. Tribuna agrega pronóstico. |
| Reparto de emergencia | Sólido | La capacitación y la asignación se corrigen por separado. El generador verifica que una opción permita cubrir todos los roles. Mostrar primero qué puesto quedó sin candidato en el intento de la mesa. |
| Refugio | Ajuste | Dos informes, niebla y voto de ruta cambian el suministro. Los votos de las seis noches podrían formar un registro público para apoyar la acusación final con evidencia. |
| La Sala de Espejos | Ajuste | El marcador distingue resolver, acusar y pasar camuflado. Hacer que elegir el dato que estaba alterado explique el resultado, además de denunciar al jugador. |
| La Subasta del Tiempo | Ajuste | Acepta detener un reloj y cobra al adjudicar. Probar una pantalla de cierre con tiempo de espera, costo fijo y ahorro perdido para cada decisión. |
| Mayor o Menor con Escalada | Ajuste | Cobrar, arriesgar o ceder cambian quién se queda el pozo. En La banca miente, mostrar al fin de la mano qué pista se auditó y en qué decisión influyó. |
| Mazo de Leyes | Sólido | Rota reglas y votan testigos excluyendo a las partes. El empate no mueve el marcador. Una opción de retirar una ley con consenso serviría si se vuelve imposible de arbitrar. |

### Fútbol y juegos de conocimiento

| Juego | Dictamen | Lógica revisada y mejora concreta |
|---|---|---|
| Mapa futbolero | Sólido | Las tarjetas por país y confederación puntúan respuestas distintas. Ciudades y distancia da puntaje gradual. Mostrar la ciudad correcta y el error en km junto a la opción elegida. |
| Tribunas gemelas | Sólido | Relaciona el rival y el nombre del cruce. Un acierto textual condicionado no se duplica si falla el emparejamiento. Priorizar tarjetas que crucen dos rivalidades plausibles de la misma zona. |
| Archivo de selecciones | Sólido | Las preguntas enlazan camisetas y ediciones. Mostrar siempre la rama y el corte temporal cuando puedan cambiar la respuesta. |
| El orden | Sólido | No admite fichas duplicadas y cuenta pares en orden relativo. Resaltar el primer par invertido permite entender por qué un orden parecido cambió el puntaje. |
| La pista que separa | Sólido | Una prueba útil distingue hipótesis y condiciona el puntaje cuando es el requisito decisivo. Hacer visibles las predicciones de ambas reglas después de elegir. |
| Conexiones de plantel | Sólido | Original une entidades, Grilla comprueba cuatro por grupo y Rutas y desvíos evalúa camino y veto. En la grilla, devolver qué vínculos completos acertó la mesa. |
| Un caso alcanza | Ajuste | El formato abierto exige caso y prueba, pero reconoce una lista cerrada. Agregar arbitraje con fuente para un contraejemplo válido que quedó fuera del banco. |
| La tabla y el cuadro | Sólido | El resultado depende del reglamento de la tarjeta y sus desempates. Una devolución que resalte la primera posición que cambia facilitaría entender el segundo escenario. |
| Rebobiná el fallo | Sólido | Compara fallos entre dos jugadas y exige el detalle explicativo. Reforzar los escenarios que cambian solo una condición para aislar lo que se está evaluando. |
| Sala de video | Sólido | Las preguntas usan el diagrama o la secuencia de la tarjeta. Probar una consigna de anticipar primero el movimiento y después confirmar la consecuencia. |
| Laboratorio de números | Sólido | Separa total, tasa y eficiencia de la conclusión. Mostrar numerador y denominador usados cuando se confunde volumen con proporción. |
| Copa del Saber | Sólido | El puntaje perfecto llega a 100 con cinco áreas de igual peso. Una comparación con la última Copa propia ayudaría a ver el avance en cada área. |
| Once raro | Ajuste | La respuesta válida y la no repetida tienen premios separados, con tope por selección en el once. Si falta un nombre del banco, permitir que la mesa lo revise sin aplicar puntos hasta decidir. |
| Mano a mano con reloj | Sólido | El reloj cambia solo con una respuesta válida y puede vencer de verdad. En mesa en paralelo se premian casos válidos y poco repetidos. Para los duelos, mostrar las dos reservas juntas al cambiar de turno. |
| Chamuyo de cancha | Sólido | No deja votar el propio invento y reparte el premio si se repite un chamuyo. Al revelar, un contraste de los señuelos elegidos puede explicar qué detalle los hizo creíbles. |
| Prode de la banda | Sólido | Se guardan los pronósticos y se liquidan al cargar resultados, con presupuesto y premio distintos por modo. Una confirmación de los cuatro marcadores antes de cerrar reduciría correcciones. |
| Picadito mental | Sólido | Pase corto, largo y remate requieren aciertos distintos y dejan una atajada al rival. Mostrar el riesgo de la zona y la jugada anterior en el mismo tablero. |
| El Relator | Ajuste | Los aciertos antes y después de la mitad puntúan distinto y el reloj vence. La mesa certifica si adivinaron. Ofrecer una palabra de control privada al rival para que el fallo tenga evidencia. |
| El Hilo Rojo del Vestuario | Sólido | Veto, nombres usados y atajo se cruzan con rutas todavía posibles. Dar puntos menores por preparar un camino corto aunque el siguiente cobre el pozo. |
| El Infiltrado de la Selección | Ajuste | Original oculta el futbolista distinto y permite una última respuesta. El Topo usa palabra, cómplice según mesa y pista vetada. Medir el acierto de la mesa por pareja para evitar contrastes que se delatan de inmediato. |
| La Pared | Ajuste | La mesa decide si hubo coincidencia real y cobra la penalidad al lado equivocado. Registrar club y período de manera separada para que las verificaciones sean concretas. |
| Lo Saco en 3 | Fallo | La puja baja recibe menos pistas y más premio, pero el acierto depende de un botón previo a la revelación. Escribir el nombre o mostrar la respuesta a un árbitro. |
| Mercado de Pases: Clausura | Ajuste | Reserva de presupuesto por vacante y rescisión afectan la composición final. Mostrar cuántos lotes de cada puesto faltan para que el costo de esperar se pueda estimar. |
| Partido Arreglado | Sólido | Las pistas honestas descartan, la comprada informa lo contrario y el partido puntúa aparte de la acusación. Al revelar, marcar qué descartes se contradijeron para reconstruir la jugada. |
| La Pizarra del DT | Ajuste | Cambiar de planteo en el entretiempo puede alterar probabilidades. Mostrar qué ventajas aportaron esquema y estilo, sobre todo cuando el azar produce un resultado inesperado. |
| ¿Quién es este Crack? | Sólido | El costo de abrir reduce el pozo, errar bloquea y doblar es escaso. Distinguir visiblemente el peaje personal del descuento público antes de abrir. |
| Sobreviviente | Fallo | El fin visual del tiempo no registra el fallo. Usar un vencimiento por turno y documentar qué pasa si dos maldiciones apuntan a la misma persona. |
| Trunfo a Ciegas | Ajuste | El draft alterna el orden y el desempate no transfiere cartas. Si doblan ganador y perdedor, ambos efectos pueden acumularse sobre el mismo perdedor. Anunciar ese máximo antes de confirmar. |
| VAR en la Cabina | Ajuste | El VAR muestra los criterios al fallar y el voto de la Tribuna puede sancionarlo. Probar votos individuales en el celu para reducir el arrastre de la votación a mano alzada. |

### Interpretación, engaño y conversación

| Juego | Dictamen | Lógica revisada y mejora concreta |
|---|---|---|
| Abogado del Diablo S.A. | Ajuste | El directorio controla palabras e inversión. Integrar un supuesto sabotaje suma al rival y fallarlo carece de costo directo. Convertir cada lanzamiento en una apuesta bilateral. |
| Bomba de Reglas | Ajuste | La mecha oculta aplica la pérdida al portador y la acusación se resuelve por la mesa. Dar a cada regla una frase de veredicto verificable para evitar peleas sobre qué contaba como infracción. |
| El Censo | Sólido | Original distorsiona y publica un agregado. Al Blanco usa una meta escrita por alguien de la mesa. Mostrar con claridad si se está estimando el total transformado o el total real de cada modo. |
| Coartada | Ajuste | Los sospechosos deciden antes de que la fiscalía coteje. La penalidad de delatar con coartada sólida puede ser fuerte. Probar una tabla compacta de pagos antes de elegir. |
| Contrabando de Datos | Fallo | Dossier y acusación separan el dato falso de la identidad, pero la portada privada muestra el rol antes de tiempo. Ocultar el texto de rol hasta revelar. |
| Contrabando | Fallo | Otorga premio por cartas intactas sin comprobar que se jugaron. Registrar uso real en cada intervención y separar la declaración de la confirmación del grupo. |
| Crónicas Paralelas | Ajuste | Votos, poderes y destino secreto cambian el relato. Con más personas que actos, no todos protagonizan. En mesa grande, rotar un segundo rol con una decisión propia o extender el número de actos. |
| Decreto | Ajuste | La ley nueva sale de quien pierde y el conjunto acota reglas activas. Si se repite quién decide el marcador físico, dar a la mesa un paso claro para resolver empate o réplica. |
| Diccionario en Extinción | Fallo | Une desgaste del vocabulario con equipos, pero reinicia el reloj por tarjeta y da más turnos al equipo numeroso. Arreglar ambos antes de medir el Cementerio. |
| Doblaje de Emergencia | Fallo | En Original con mesa impar, el primer asiento actúa dos veces con marcador acumulado. Cambiar rotación o normalizar por oportunidades. Palabra Bomba tiene una ventana separada por palabra. |
| Doble Agente en la Previa | Sólido | Los durmientes cambian el bando desde la tercera operación y el umbral se anuncia. Agregar una recapitulación de qué operaciones contaron para cada bando al revelar. |
| Escena Oculta | Ajuste | El actor suma si el público no adivina y si cumple. Conviene hacer que el objetivo cumplido pese más que esconderlo si el grupo empieza a ganar actuando de forma incoherente. |
| El Interruptor | Ajuste | La validación de misiones y la inversión de tabla son mecanismos distintos. Ofrecer una opción de duración para que la ventana del vuelco no absorba todo lo que se hizo al comienzo. |
| Nuestra Historia | Sólido | El intervalo se disputa antes de revelar y los recuerdos se mezclan con historia. Distinguir fecha aproximada de confirmada cuando los amigos no recuerdan el mes exacto. |
| Paciente Cero | Ajuste | Rastreo público y resultados privados respaldan la acusación. La resolución usa el candidato más votado sin empate, sin exigir más de la mitad. Especificar «primero sin empate» o exigir mayoría real. |
| El Polígrafo Social | Sólido | El interrogado cobra por dividir y quien pregunta cobra por acierto. Mostrar el porcentaje que creyó el relato y cuál era el umbral de premio. |
| Prestado | Sólido | Distingue fuente y persona dueña, que no vota en su anécdota prestada. Al cerrar, dejar que el dueño confirme si quiere revelar más detalles. |
| Previsible | Ajuste | Premia acertar a otros y ser adivinado por una cantidad exacta. En mesas grandes, el formulario tiene un selector por rival. Probar dos pronósticos por ronda con rotación para agilizar el turno. |
| ¿Qué preferís? | Sólido | Separar la elección propia del pronóstico evita que la charla defina el resultado. La ronda extra de conteo suma otra decisión. Registrar qué llevó a las personas a cambiar de opinión solo tras la revelación. |
| Rueda de Reconocimiento | Ajuste | Testigo, Abogada y Jurado ganan por resultados diferentes. Usar una rueda final que recupere un perfil no revelado para sostener el desafío de memoria. |
| Minoría Ruidosa | Sólido | Solo el grupo minoritario original que sostiene su voto cobra por cambios. En Oveja Negra la meta cambia según la ronda. Hacer visibles el punto de partida y el movimiento con dos conteos comparables. |
| Retos Negociados | Ajuste | La oferta más baja recibe la actuación y la Tribuna pronostica. En Cadena se agregan condiciones. El premio puede quedarse muy bajo porque quien acepta pide lo mínimo. Probar una base de puntos por dificultad con prima de puja. |
| La Mesa Señala | Ajuste | Los tres modos cambian entre deducir consigna, pronosticar favorito y anticipar a una dupla. Dar una opción de saltar pregunta sin debatir por qué para cuidar el ritmo. |
| Ida y Vuelta | Sólido | Funciona como conversación por turnos y quedó fuera del ranking. Mostrar con claridad que pasar mantiene el ritmo y no requiere justificarlo. |
| Frente en Alto | Fallo | Los presupuestos de preguntas e Interferencia generan decisiones, pero Original excluye del puntaje a los asientos 5 a 8. Rotar una vez por participante. |
| Tabú Armado | Sólido | El rival elige palabras prohibidas distintas y recién después explica el otro equipo. Limitar el tiempo que el rival tiene para armar el tabú ayuda al ritmo. |
| Barco Pirata | Ajuste | La subasta exige subir, defender el número y respetar vetos. Corregir las equivalencias de respuestas que representan cosas distintas y medir cuántos ejemplos quedan tras cada veto. |
| Sílaba Trampa | Ajuste | Rechaza repetir una palabra o quemar el único final disponible. Indicar al cierre si se perdió por pasar o porque el banco dejó de ofrecer una cadena que continúe. |
| Ni Tan Raro | Sólido | Los duplicados exactos y la unanimidad se puntúan de forma distinta. Mostrar la coincidencia objetivo junto al conteo por respuesta. |
| Cadena Pinchada | Fallo | Con tres personas el único sospechoso es el saboteador. Con más, la votación puede aprovechar el rastro sin certezas. Reservar los canales de engaño para un mínimo que deje alternativas. |
| Desconfío en Yunta | Sólido | La pila cambia de mano según si el desafío al farol fue correcto. Reconocer pareja y vaciar la mano da dos objetivos. Probar una pista de pareja si nadie la deduce hasta el final. |
| Pueblo con Fantasmas | Ajuste | La votación de quienes salen puede publicar una pareja útil y la paridad cierra la partida. Probar un indicador de cuántas noches puede llevar ejecutar una pista para que los fantasmas sigan involucrados. |
| Pong con Poderes | Ajuste | Se resuelve al completar los dos tiros de la vuelta y los poderes tienen cupo. Probar los poderes con vasos reales y registrar si Escudo alarga un empate más de lo que aporta. |
| Voz Cambiada | Sólido | Se comparan tres posiciones y el premio de orden perfecto es distinto. Escuchar al menos una vez a cada persona como voz antes de una segunda participación podría mejorar la equidad. |
| Telepatía | Fallo | La convergencia funciona y se cierra al llegar al límite, pero una derrota empata a toda la mesa en la Liga. Registrar el resultado compartido y dejar las asociaciones a criterio del grupo. |
| Titulares del Mañana | Sólido | Humor y deducción puntúan por separado. Firma Oculta pide autorías únicas y premia ocultarlas. Mostrar al cierre cuántas personas acertaron cada remate. |
| Tribunal de Medianoche | Ajuste | Los roles manipulan pruebas y el jurado decide culpabilidad y autor. Conviene ayudar a distinguir «el acusado es inocente» de «quién cometió el hecho» en el mismo voto. |
| Último Vuelo a Ezeiza | Fallo | El inspector cobra más si logra embarcar con su puja que si se queda en tierra. Ajustar la condición o el texto del objetivo y volver a probar el incentivo. |

## Reparaciones aplicadas (PREVION-021, 5 de diciembre de 2026)

Se volvieron a verificar en el código los hallazgos de prioridad alta y media. Los diez seguían presentes y quedaron corregidos, cada uno con una prueba de regresión en `tests/audit-fixes.test.js`. Versión local 6dc9b3fb3aec4a90, 218 pruebas PASS.

| Juego | Corrección |
|---|---|
| Contrabando de Datos, Tribunal de Medianoche, Golpe al Banco, Último Vuelo, Sobreviviente | La pantalla «Pasale el celu a…» usa el texto neutro «Turno privado» (`coverTag`). El rol o la maldición ya no se ven antes de tocar «Ver mi turno». |
| Diccionario en Extinción | Ambos equipos juegan los mismos turnos con mesa impar (la gente del equipo chico explica más veces). El reloj de 60 s vive en el estado: acertar, pasar o cambiar de tarjeta no lo reinicia y al vencer pasa solo a «Al cementerio». |
| Contrabando | Se declara en secreto qué palabras se metieron en cada frase. Solo se decomisa lo declarado en ese turno. Cobra únicamente la palabra usada, no decomisada y no objetada por la mesa en una auditoría final. Sin palabras usadas nadie suma. |
| Frente en Alto | Cada persona tiene un turno de adivinación (antes solo los asientos 1 a 4). |
| Cadena Pinchada | El saboteador puede ser cualquiera salvo quien cierra la cadena. Con tres personas hay dos sospechosos posibles. |
| Sobreviviente | El vencimiento (10 s, 6 s con Reloj) corre desde que se revela el turno, se registra una sola vez y pasa al siguiente. Hay cuenta regresiva visible. |
| Expedición Antártica y Telepatía | Pasan a ser cooperativos para la Liga: una expedición perdida o una telepatía sin convergencia registran cero victorias. |
| Doblaje de Emergencia | Todos actúan exactamente una vez. En mesa impar, quien completa la última pareja actúa de invitado y esa escena no le suma. Se quitó el tope de cuatro escenas que dejaba afuera a las personas 9 y 10. |
| Lo Saco en 3 | La app valida el nombre (completo, apellido o con un error de tipeo) en lugar de un botón «Lo dijo bien». |
| Último Vuelo a Ezeiza | El inspector cobra 250 si se queda en tierra y solo 25 extra si igual embarca (225 contra 250). El texto del objetivo explica las dos cifras. |

Cambios de mecánica adicionales (de la sección «Dónde conviene cambiar la mecánica»):

- **Abogado del Diablo S.A.** Disparar una palabra es una apuesta. Si el orador no la integra, cobra $10.000 quien la disparó. Si la integra, suma quien vende. Antes, disparar solo podía ayudar al rival.
- **Rueda de Reconocimiento.** La rueda final usa un sospechoso nuevo, mostrado una sola vez a toda la mesa. Antes repetía el perfil de la primera ronda, que ya se había revelado.

Sin cambios todavía: Golpe al Banco, Sala de Espejos y Subasta del Tiempo (rediseños más grandes que conviene probar con una mesa), y los ajustes finos de la tabla de dictámenes. Mesa real sigue en NOT_RUN.

### Segunda pasada (PREVION-022, 5 de diciembre de 2026)

Se recorrieron los 78 módulos con bots (primera opción, azar, todos los tamaños y opciones) y se leyó la lógica de los que terminaban siempre empatados. Versión local 685b085e928231f9, 220 pruebas PASS.

- **Liga.** Un empate de toda la mesa daba victoria a todos. Pasaba, por ejemplo, en el Golpe al Banco cuando los atrapan y todos quedan en 0. Ahora un empate total no cuenta como victoria.
- **Coartada.** Si la coartada era sólida y ambos la bancaban, los sospechosos no ganaban nada, así que bancar sin premio era una apuesta a perder o empatar. Ahora cada sospechoso suma 2.
- **Descartado.** El «asiento 0 gana» del escaneo es un artefacto de los bots (en Interruptor siempre reclaman el asiento 0). Los empates al 100 % en Diccionario y El Relator son puntajes por equipo. Los ceros de Mano a mano vienen de que los bots nunca agotan el reloj real.
- **Sigue pendiente.** El Prófugo lo juega siempre el primer asiento. Falta rediseñar Golpe al Banco, Sala de Espejos y Subasta del Tiempo. Hace falta una mesa real y verificar las fuentes históricas.

### Rediseños pendientes resueltos (PREVION-023, 5 de diciembre de 2026)

Versión local be8098e3082d67f0, 225 pruebas PASS. Cada cambio tiene su regresión en `tests/audit-fixes.test.js`.

- **El Prófugo.** El rol se sortea con la semilla (antes era siempre el primer asiento). Opción nueva «Con revancha (roles invertidos)»: la segunda partida arma un mapa nuevo y el prófugo pasa a ser la persona siguiente. Los puntajes se acumulan.
- **Golpe al Banco.** Las dos últimas salas exigen la herramienta correcta usada por al menos dos personas. Cada herramienta tiene dos cargas por persona en todo el golpe, y existe «No usar nada». Gastar una carga hoy puede faltar mañana, así que ya no alcanza con que una persona diga la respuesta de su sala.
- **La Sala de Espejos.** Acusar a alguien con la pantalla real resta 30. La revelación muestra la respuesta de cada persona, para ver quién resolvió otro problema.
- **La Subasta del Tiempo.** Cada lote muestra su valor en segundos de reserva y hasta cuántos segundos de espera conviene (estrellas × 30 − costo). Cada fila muestra la reserva en puntos.

Sigue sin hacerse, y no se puede hacer desde aquí: **la prueba con mesa real** y **la verificación de los datos históricos con sus fuentes**. Ninguna de las dos se resuelve desde el código.

### Tercera pasada (PREVION-024, 5 de diciembre de 2026)

Versión local de8d6b296a333014, 226 pruebas PASS. Dos controles nuevos sobre los 78 módulos:

- **Botones muertos.** En cada pantalla de cada partida simulada se extrajeron todos los `data-g` y se llamó a `act` con ellos. Ningún botón devuelve «Ese paso no está disponible» ni lanza una excepción. Resultado: sin hallazgos.
- **Entradas basura.** Se probaron valores inválidos (texto, `-1`, `NaN`, listas vacías, objetos sin campos) en cada acción disponible. Ninguna dejó puntajes no finitos ni una vista rota. Único hallazgo: Telepatía lanzaba una excepción con un valor que no era texto; corregido.
- **Textos.** El Cártel de Medianoche decía «por debajo del pacto» aunque no registra ningún pacto; ahora dice «precios distintos». El Oráculo muestra la vara del azar (6 de 12) para interpretar su resultado.

No aparecieron fallos de lógica nuevos en esta pasada. Lo que sigue sin verificarse es lo que un bot no puede medir: diversión, ritmo en mesa real y exactitud histórica de los datos.

### Mejoras de portada y grafo (PREVION-025, 5 de diciembre de 2026)

Versión local lo indica `npm run build`; 228 pruebas PASS. Verificado en Chrome local.

- **Favoritos.** Cada tarjeta tiene una ★. Se guardan en el navegador (`previon.favs.v1`), aparecen primero en «Todos» y hay un filtro «★ Favoritos».
- **Búsqueda por nombre.** Campo sobre los filtros. Ignora tildes y mayúsculas, busca en título, categoría y resumen, y se combina con el filtro de categoría.
- **Cancelar partida.** La tarjeta «Partida en pausa» de la portada tiene «Cancelar partida» (con confirmación; también para la Copa). El diálogo de reglas del juego en pausa ofrece lo mismo.
- **Reglas legibles.** Cada regla es una tarjeta numerada con la idea principal en negrita y el resto en líneas cortas. Se resaltan cifras, comillas «…» y verbos de puntaje. Las 405 reglas conservan su texto completo; también se acepta `**negrita**` manual en el texto de una regla.
- **Grafo de fútbol.** Archivo de selecciones suma Eurocopa (1960–2024), Copa América (1999–2024) y Copa Mundial Femenina (1991–2023): quién ganó, quién perdió la final, sede y «Definición de…». Si una edición tiene muchas sedes no se pregunta por la sede. El banco de fútbol (≈250 ms la primera vez) ahora se prepara en un rato libre al abrir la app. Los datos nuevos están marcados como pendientes de verificar con fuente, igual que el resto del banco.
- **Segunda revisión de lógica.** Botones muertos y entradas basura sobre los 78 módulos: sin hallazgos.

## Coartada: rediseño de preguntas (PREVION-027)
- Problema: las 22 preguntas eran genéricas y se sorteaban sin mirar la acusación; algunas daban por hecho sucesos no establecidos (música, mantel, mascota, chiste) y quedaban incoherentes con escenarios como una clínica o un cine.
- Cambio: cada uno de los 26 escenarios tiene ficha (acusación, ventana del hecho, coartada declarada, franja, cinco ejes) y 17-19 preguntas propias de cinco clases (horarios, lugar, hechos, sentidos, responsabilidades) en tres niveles. Cada ronda toma una por clase, con mezcla de niveles según Suave/Mixto/Exigente, sin repetir dentro de la partida.
- Justicia: la ficha y los cinco ejes se muestran a los sospechosos en los 90 segundos; ninguna pregunta usa horas arbitrarias ni da por hecho algo fuera de la ficha; la fiscalía ve el criterio de coincidencia de cada clase.
- Pruebas: tests/coartada.test.js revisa cantidad y niveles por escenario, frases prohibidas, selección por clase y dificultad, todas las combinaciones de caso, consigna y fase, partidas completas y estados viejos.

# Rules

Updated 2026-12-04. Agent Codex. Verificado por engine.js y tests/engine.test.js.

- BR-01. Los seis juegos originales admiten hasta ocho nombres distintos de hasta 24 caracteres. Efecto Dominó y Doble Lectura requieren tres participantes y juegan una ronda por persona. Las fichas modulares respetan su propio mínimo y máximo.
- BR-02. Cada etapa secreta exige traspaso y sólo acepta una respuesta por turno. Al recargar o pausar, el turno se vuelve a cubrir. Se revelan resultados al cerrar la ronda.
- BR-03. Efecto Dominó rota los tres papeles y cada voto válido da un punto. El autor de un giro no puede votarse.
- BR-04. Código de Mesa exige tres dígitos distintos, admite cero inicial y ofrece +3/+2/+1 según cuántas pistas se abran. Cada carta tiene solución única con las tres pistas.
- BR-05. La Subasta ofrece márgenes inclusivos y premios +5/+3/+1, con −2/−1/0 al quedar afuera.
- BR-06. Minuto 90 asigna un tiro y una atajada por fecha a cada jugador. Gol +1, atajada +2 y una ficha doble para una de las dos decisiones en todo el partido.
- BR-07. Pacto Ciego otorga +2 por unanimidad. Hasta la mitad que toma ventaja gana +3, con 0 para el resto. Si aprovecha la mayoría pierde 1 y el resto suma 1.
- BR-08. Doble Lectura valida seis palabras, excluye las bloqueadas y puntúa +2 por acierto. El autor recibe 3 si divide a la mesa, 1 si todos aciertan y 0 si nadie lo hace.
- BR-09. En el Prode de la banda cada persona distribuye 10 fichas, de 1 a 4 en cada uno de cuatro partidos. Un acierto paga las fichas colocadas y el acierto único paga el doble.
- BR-10. La Copa del Saber reparte un máximo de 20 puntos en cada una de cinco áreas. El Carnet promedia por persona y área sólo copas terminadas.
- BR-11. Ida y Vuelta cierra sin ganador ni puntos para la Liga. Las variantes se eligen en el armado de mesa y conservan las partidas viejas sin edición como versión original.
- BR-12. La semilla se conserva al reanudar. Una partida nueva avanza la semilla de su ficha. Las extracciones priorizan lo inédito en ese navegador y rotan cuando se agota el banco. En los mazos reservados, sólo se registra cada carta cuando se abre su ronda.
- BR-13. El nivel adaptativo usa aciertos agregados por dominio en ese navegador. Una ronda mantiene el mismo desafío para toda la mesa. El motor sólo admite preguntas de inferencia con una respuesta válida en el dominio considerado.
- BR-13. En modo exacto del prode, el resultado se deriva de los goles y acertar ambos añade dos puntos al pago base. El modo por desenlace respeta las partidas anteriores.
- BR-14. Monopolio de Favores arma proyectos con materiales que al menos una persona de la mesa produce. El Relator reparte la misma cantidad de turnos por lado y acumula en equipo.
- BR-15. La Copa de la Previa admite de 3 a 12 jugadores y 3, 5 o 7 juegos distintos con puntaje competitivo. Cada juego otorga puntos de copa por posición con el mismo valor para quienes empatan. La app guarda la ruta confirmada y deja retomar desde el resultado de una partida.
- BR-16. En los cuestionarios de fútbol el diagnóstico aparece con las respuestas cerradas. Los aciertos brutos, vínculos y bloque decisivo salen del mismo cálculo del puntaje. La adaptación registra proporciones de mesa por concepto y los mazos priorizan las cartas inéditas.
- BR-17. Sorprendeme respeta la cantidad de personas guardada o la de la partida anterior, el filtro explícito y el máximo de la duración publicada. Abrir el filtro requiere acción de la mesa. Durante una vuelta ofrece cada ficha elegible una vez y, si puede, deja afuera los juegos de las tres últimas partidas.
- BR-18. Cada partida nueva terminada permite guardar una opinión de mesa, opcional y editable, vinculada al ID de ficha y la semilla. Los puntajes, nombres y respuestas no forman parte de esa señal de recomendación.
- BR-19. Para aprender la duración se requieren tres partidas estándar completas del mismo juego y tamaño, con mediciones plausibles. La estimación mezcla historial local y ficha de catálogo. Sorprendeme compara el límite con el extremo superior. Las pausas, diálogos y tiempo en segundo plano no cuentan.
- BR-20. Hilo Rojo sólo ofrece atajos que conservan al menos una ruta abierta al destino con los vetos activos. Una cadena bloqueada permite pasar si el bloqueo es temporal, retroceder si queda un eslabón anterior o cerrarla sin ganador al quedar aislada en el origen.
- BR-21. Las tarjetas de Rutas y desvíos requieren una ruta inicial mínima única y un desvío alcanzable. Cada refuerzo de Ensayo contrarreloj se evalúa con dos equipos, sin dividir tareas y respetando los requisitos. La mejor intervención debe ser única, vale 2 puntos y da 1 extra si se acierta el tiempo.
- BR-22. Con tiempo máximo de Copa, sólo se ofrece la cantidad completa de juegos si la suma de los máximos estimados entra en el tope. Pedir otro recorrido mantiene el tope.
- BR-23. Ensayo contrarreloj decide el próximo caso cuando la mesa termina la ronda. Con 75 % de refuerzos correctos y 50 % de cálculos exactos sube un nivel. Con 25 % o menos de refuerzos correctos baja un nivel. Se prioriza contenido inédito y se comparte el mismo caso en la ronda.
- BR-24. Reparto exige asignar roles distintos. Una sola capacitación entre las cinco habilita una asignación completa. Elegirla paga 3 puntos, completar el reparto paga 2 y quedar a un puesto paga 1. La ronda siguiente sube de 5 a 7 roles con al menos 75 % de repartos completos, y pasa a 6 en los demás casos.
- BR-25. La Copa toma en cuenta las valoraciones explícitas como preferencia entre rutas compatibles. El tope estimado y la cantidad de juegos se mantienen como restricciones.
- BR-26. El experimento guiado de Hipótesis cuesta un crédito cuando encuentra una prueba válida y se publica al cierre de ronda. La sugerencia usa pruebas públicas y evita repetir tríos del tablero o ya en cola.
- BR-27. Practicar mantiene los límites de mesa, filtro y tiempo. Requiere tres o más rondas agregadas de una habilidad admitida y una media inferior al 65 %. La rotación se conserva dentro del modo.

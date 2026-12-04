# Previón

App en español rioplatense para un grupo de amigos que comparte el celular en una previa. Cada juego crea una discusión distinta en la mesa y tiene un cierre con resultado verificable. Se juega sin cuentas y sin consumos obligatorios.

## Alcance y aceptación

| ID | Capacidad | Criterio verificable |
|---|---|---|
| RF-01 | Catálogo por categoría | Cada uno de los juegos (6 originales y 58 módulos en `games/`) se puede abrir y explica qué se hace, cuántos pueden jugar y cómo se puntúa. |
| RF-02 | Mesa de 2 a 8 personas | Los nombres vacíos y repetidos se rechazan. Efecto Dominó y Doble Lectura requieren 3 personas. La mesa recordada puede editarse. |
| RF-03 | Turnos privados | El siguiente jugador recibe una pantalla de traspaso. Las respuestas individuales se revelan al completar la ronda. |
| RF-04 | Jugabilidad | Cada juego aplica sus reglas, termina sus rondas y muestra resultados parciales y finales, incluidos empates. |
| RF-05 | Retomar | Recargar la misma pestaña recupera la partida y vuelve a cubrir un turno privado. El grupo puede abandonar o volver a jugar desde la misma mesa. |
| RNF-01 | Uso en mesa | Flujo usable con móvil y teclado, lenguaje simple, preferencias de movimiento reducidas y cero dependencias de ejecución de terceros. |

## Juegos

| Juego | Decisión de la ronda |
|---|---|
| Efecto Dominó | Tres narradores reciben giros distintos. Hay que incorporarlos sin contradecir lo anterior. Todos votan en secreto por otro narrador. |
| Código de Mesa | Descifrar tres dígitos. Cada pista adicional reduce el premio individual y un intento cierra el turno. |
| La Subasta | Estimar una cifra real y elegir cuánto margen comprar. La precisión paga más y los errores arriesgados restan. |
| Minuto 90 | Cada participante ejecuta un penal y ataja otro. Una ficha por partido permite doblar los puntos de una de las dos jugadas. |
| Pacto Ciego | Cooperar o sacar ventaja tras discutir un dilema. La ventaja gana cuando pocos la eligen y penaliza cuando demasiados la buscan. |
| Doble Lectura | Dar una pista de seis palabras para una intención secreta. El autor puntúa más cuando su frase convence a una parte de la mesa. |

Los módulos de `games/*.js` agregan los 30 juegos del catálogo maestro y los de `docs/01` a `docs/03` (ver «Cobertura de ideas» en README). Cada uno se registra con `Kit.register` y está cubierto por `tests/modules.test.js`.

## Arquitectura y experiencia

- data.js guarda el catálogo y los mazos. engine.js valida las partidas, resuelve turnos y calcula puntajes. app.js coordina la interfaz y el almacenamiento de la pestaña.
- HTML, CSS y JavaScript nativos abren directamente desde el archivo o con un servidor estático. React con Vite agregaría un entorno de compilación para pantallas que tienen pocos estados comunes. Un servicio con salas agregaría conectividad y permisos fuera del modo de mesa elegido.
- Los nombres quedan en ese navegador y la partida en esa pestaña cuando el almacenamiento está disponible. La pantalla de traspaso cubre la información para juego presencial.
- Modo Product. Identidad de caja de juego de mesa, fondo crema #FBF8F0, tinta #201C1B, limón #FFDE4D, lila #DCCDF8, menta #BCE8D4 y coral #FFAD98. Titulares de peso alto, texto de sistema y navegación compacta.
- Recorrido visual de cabecera, póster de inicio, filtros y mazo de juegos. Los controles tienen contornos sólidos. Las ilustraciones de tinta distinguen los juegos. El movimiento se limita al feedback al pulsar o cambiar de estado.
- La versión se sirve desde archivos locales, sin cargos de operación. Quedan fuera de este alcance las salas remotas y la publicación.

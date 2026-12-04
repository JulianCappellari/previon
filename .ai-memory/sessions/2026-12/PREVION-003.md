# PREVION-003 — Juegos de fútbol y sociales

- Fecha 2026-12-04, America/Buenos_Aires. Agente Codex. Prompt P-20261204-003.
- Pedido saneado. Incorporar lo pendiente de IDEAS_JUEGOS_FUTBOL_UNIFICADO.md y JUEGOS_SOCIALES_UNIFICADOS.md. El modo ¿Qué preferís? ya existía.
- Punto de partida. 64 fichas, 58 módulos registrados y 67 pruebas verdes. Git informa que la carpeta no es un repositorio.
- Fútbol. 15 juegos, Copa del Saber y Picadito mental en futbol-banco.js y futbol-formatos.js. futbol-variantes.js agrega distancia entre ciudades, grilla de 16, contraejemplos escritos y mano a mano paralelo. Algunas tarjetas muestran una cancha esquemática o una tabla. El prode usa una sola fecha guardada y resultados manuales. El Carnet guarda promedios de las cinco áreas.
- Sociales. social-mesa.js, social-palabras.js y social-roles.js agregan 16 fichas. social-variantes.js agrega Al Blanco, El Topo, Palabra Bomba, Tribuna de Pactos, Patovica, Diván y Firma Oculta. Minoría Ruidosa usa los 252 dilemas existentes a través de Kit.dilemmaOptions.
- Infraestructura. Kit.flow comparte formularios y validación. Kit.variant conserva los estados previos y registra el selector Versión. app.js integra el filtro Nuevos, partidas sin puntaje, almacenamiento local y cortes de reloj al dejar una pantalla. La página enlaza los seis archivos nuevos con tools/sync-games.js. Se corrige el desborde del botón Salir de la partida a 320 px.
- Checkpoint. Los 17 juegos de fútbol alcanzaron 84 pruebas verdes. Con los 16 juegos sociales, el conjunto llegó a 100 antes de recorrer formatos adicionales y bordes de puntaje. La primera prueba de Patovica descubrió que su bot enviaba una frase donde sólo admite una palabra. Se ajustó el bot y se probó el recorrido completo.
- Verificación de entrega. 127 pruebas en Node, con tamaños mínimos, intermedios y máximos, guardado JSON por turno, variantes, cupo del Once, prode, puntos de Copa y Escudo. Chrome confirmó 97 fichas y filtros, privacidad al recargar, texto escapado, prode tras cerrar la pestaña, relojes de Mano a mano y Palabra Bomba, Copa perfecta, Carnet tras recargar y anchos 320/390/768/1440 px.
- Pendiente de evaluar. Balance y facilidad del vocabulario en una juntada real. Algunos juegos se ejecutan oralmente y Pong necesita pelotita y vasos. Respuestas abiertas usan bancos acotados. La variante geográfica usa ciudades seleccionables, con puntaje por distancia.

[Handoff](../../handoffs/LATEST_HANDOFF.md)

# PREVION-013 — Grafos de juego y búsqueda exacta

- 2026-12-04, America/Buenos_Aires. Codex. Prompt P-20261204-013. Inicio en HEAD 2cccca6 con trabajo anterior sin commit.
- Pedido. Reforzar los grafos existentes, crear grafos para posibles juegos y aplicar más ingeniería al contenido.
- Fútbol. games/grafos.js implementa búsqueda en anchura con vetos, nodos quemados, multiplicidad de rutas mínimas y testigo. Hilo Rojo filtra atajos por alcance, deja pasar con bloqueo temporal y permite salir de un callejón irrecuperable. El generador de trayectorias crea 96 casos de club intermedio y desvío con una ruta mínima inicial única. La ficha Conexiones conserva Original y Grilla de 16 y agrega Rutas y desvíos. Se endureció la detección de clubes en común con los pasos extra de ambos jugadores. El banco total quedó en 11.282 tarjetas.
- Ensayo contrarreloj. Ficha jugable para 2 a 12 personas con 230 escenarios publicados. El motor verifica dependencias acíclicas y usa estados memoizados y avance al siguiente evento para minimizar el final con dos equipos. Examina esperas, garantiza un solo refuerzo óptimo y genera un cronograma verificable. Se reservan tres casos y sólo se guardan como vistos al abrirlos.
- Reparto de emergencia. Prototipo por semilla con dos topologías de grafo bipartito. Un buscador por caminos de aumento valida la asignación completa y verifica que sólo una capacitación repara el déficit. Se documentó su regla y ejemplo en docs/GRAFOS_Y_JUEGOS.md. Sin ficha en el catálogo en esta entrega.
- Pruebas PASS. 193 pruebas Node. Se verificaron rutas mínimas por proyección independiente, veto y recuperación del Hilo Rojo, empate de rutas, cronograma con espera, rechazo de ciclos, reserva de rondas y asignaciones. Un ensayo previo de cruces suponía un único tipo de tarjeta y se actualizó para seguir comprobando el tipo original junto con la prueba específica de las rutas nuevas.
- Chrome PASS. Ensayo completado con respuestas privadas, puntajes 3/2/0 y cronograma visible. Conexiones reanudada y resuelta offline. Pasar, atajo y solución de Hilo Rojo. Anchos de 320, 390, 768, 1024 y 1440 px y capturas revisadas a 390. Sin errores de JavaScript en esos flujos.
- Entrega PASS. Versión 8dfd27d92d1be0e0. 98 archivos cotejados byte a byte con el ZIP, dist y fuentes. 97 hashes del worker verificados. ZIP de 651.995 B y 1.147.982 B de JavaScript sin compresión.
- Límites. Las deducciones de fútbol se certifican dentro del banco existente. NOT_RUN para auditoría de fuentes históricas, playtest presencial, accesibilidad integral, rendimiento poblacional y hosting.

- Entrega Git solicitada. Se comprobó que main y origin/main partían de 2cccca6. La preparación de la entrega volvió a dar 193 pruebas PASS y produjo el mismo build 8dfd27d92d1be0e0. Se usó el conjunto de fuentes, pruebas y documentación del proyecto. Dist y ZIP son salidas locales ignoradas por Git.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

# PREVION-001 — Primera versión de Previón

- Fecha 2026-12-04, America/Buenos_Aires. Agente Codex. Prompt P-20261204-001.
- Pedido saneado. Crear una app para previas con amigos, varios juegos propios o fusiones y variedad de historias, lógica, cultura y fútbol. Priorizar la calidad de las reglas.
- Punto de partida. Carpeta vacía según Get-ChildItem y git status informó ausencia de repositorio. Se inicializó la memoria con bridge.py init.
- Decisiones. App HTML/CSS/JS que funciona localmente con un celu compartido. Mesa de 2–8, rotación equitativa en los juegos creativos. Motor separado de pantalla, estado de partida por pestaña y nombres locales. Alcance en [producto](../../../docs/PRODUCT.md).
- Implementación. index.html y styles.css, catálogo y mazos en data.js, reglas en engine.js, pantalla y almacenamiento en app.js, siete ilustraciones WebP y un icono en assets, pruebas en tests/engine.test.js, arranque en README.md.
- Hitos. Primero catálogo, reglas y traspaso. Luego implementación de seis juegos. La prueba de unicidad detectó dos cartas cuya segunda pista resolvía solas, y se variaron sus pistas. La inspección detectó un salto inicial en el catálogo, se reservó espacio para filtros y se demoró la visibilidad de bloques inferiores hasta tener cartas.
- Pruebas PASS. Los tres scripts con node --check, 9 con node --test, 80 combinaciones de modo, tamaño y longitud en la matriz del motor. Chrome con Playwright completó los seis modos y la revancha de cada uno a 390 px. También comprobó filtros, azar, altas y bajas de jugadores, foco al cerrar el modal, pausa y recarga y reingreso al turno cubierto. Sin errores de consola ni desborde horizontal a 320/390/768/1024/1440 px.
- Rendimiento observado. 294.208 bytes de HTML, CSS, JS y medios locales. CLI Chrome midió una pasada por ancho tras corregir el salto. LCP 68–120 ms y CLS 0–0,014 de archivo local. INP de campo, lector de pantalla y sesión presencial no ejecutados.
- La revisión de seguridad comprobó validación de turnos, un solo uso de la ficha y textos de usuario escapados. La privacidad es de pantalla para juego presencial.
- Estado final. Primera versión local jugable. Pendientes externos declarados en la evidencia. No se creó repositorio, se publicó ni se conectó un servicio externo de ejecución.

## Recursos visuales

Se usó ImageGen integrado para dos fuentes raster. Pillow exportó el póster a WebP 1050×700 con calidad 86 y las seis cartas 440×440 con calidad 80, tras dividir la lámina en celdas.

- assets/previon.webp. Póster de juegos con dos dados marfil y dos cartas violeta y rojo tomate en diagonal, uno con destello y el otro con signo de pregunta. Fondo amarillo cálido plano, bordes de tinta negra gruesa, textura de serigrafía retro y sin texto.
- assets/domino.webp, codigo.webp, subasta.webp, futbol.webp, pacto.webp y lectura.webp. Lámina de 3×2 en estilo de empaque de juego de los años 70, celdas iguales y sin letras ni márgenes. Globos de diálogo sobre lila, encastre sobre menta, mazo de subasta sobre azul pastel, pelota sobre coral, meñiques enlazados sobre manteca y nota con un ojo sobre rosa.

[Evidencia](../../../docs/EXECUTION_EVIDENCE.json) · [Handoff](../../handoffs/LATEST_HANDOFF.md)

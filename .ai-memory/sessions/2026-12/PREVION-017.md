# PREVION-017 — Experimentos guiados y práctica contextual

- 2026-12-04, America/Buenos_Aires. Prompt P-20261204-017. HEAD f5f3eba con PREVION-015 y PREVION-016 presentes de antemano.
- Pedido. Seguir mejorando la inteligencia de los juegos y de la app. Se eligió unir deducción guiada y sugerencias de práctica.
- Hipótesis. El jugador puede gastar un crédito en un trío sugerido. El juego busca separar la lista de reglas compatibles con evidencia pública, equilibra los grupos de resultados y evita pruebas en el tablero o ya solicitadas. Si el muestreo no encuentra una separación, usa un contraejemplo certificado cuando existe. El turno conserva privado el resultado hasta la publicación. La devolución mide cuántas reglas siguen compatibles con el tablero. Si todos pasan y ninguna nueva prueba puede separar las reglas, no descuenta créditos.
- Práctica. Kit.skillProfile usa hasta 12 proporciones por dominio y exige al menos tres rondas válidas. Sorprendeme usa ocho señales en lógica, fútbol y estimación con media menor a 65 %. Mantiene la mesa, el filtro, el tope y la rotación y explica el acierto local que la motivó. Hipótesis añade únicamente la proporción de hipótesis publicadas correctas.
- Pruebas PASS. 204 pruebas Node. Chrome verificó dos guías distintas, cobro correcto, confidencialidad hasta el cierre y recarga offline. Práctica con y sin evidencia, filtros, tiempos y rotación. Capturas móviles revisadas y cinco anchos comprobados. Regresión de sugerencias generales y valoraciones en Chrome PASS.
- Entrega PASS. Build 007ab722e3af114d, ZIP de 2.537.843 B. 192 archivos cotejados byte a byte y 191 hashes del trabajador de servicio verificados.
- Límites. El nivel se calcula con las rondas de ese navegador. NOT_RUN para balance presencial, lector de pantalla, Core Web Vitals y hosting.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

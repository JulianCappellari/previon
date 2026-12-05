# Project State

Updated 2026-12-05. Agent Codex.

| Capacidad | Estado | Evidencia |
|---|---|---|
| Catálogo, filtros y azar | DONE | index.html, app.js y verificación Chrome |
| Mesa editable y partidas locales | DONE | app.js, pruebas de recarga y reválida de nombres |
| Seis motores de juego y marcador | DONE | engine.js, tests/engine.test.js y seis recorridos completos |
| Catálogo modular de 93 fichas adicionales | DONE | kit.js, games/, pruebas de módulos y catálogo de 99 fichas |
| Guías específicas de juego | DONE | 99 fichas con pasos, turnos, variantes y condiciones de resultado, visibles en el catálogo y Sorprendeme |
| Variedad en estimación, deducción, fútbol y palabras | DONE | PREVION-028 añadió 4.142 casos en 10 juegos. Sobresalen duelos abiertos, clasificación de terceros y conversión por sede |
| Auditoría de lógica y mecánica | DONE | [Informe](../docs/AUDITORIA_JUEGOS.md) con 99 dictámenes y 11 fichas con correcciones pendientes |
| Dos bancos unificados de fútbol y sociales | DONE | 33 fichas nuevas, 7 modos en fichas existentes y 4 formatos alternativos de fútbol |
| Prode entre fechas y Carnet de Hincha | DONE | Pronósticos y medias por área en localStorage, verificados al reabrir o recargar en Chrome |
| Publicación PWA | DONE | dist/ y ZIP de 192 archivos cotejados. Chrome verificó la lectura de reglas offline en 9b79bda2c8a80bb5 |
| Actualizaciones y sesión de la app instalada | DONE | Chrome confirmó que una descarga incompleta conserva la versión anterior, una válida espera el cierre y la sesión instalada se recupera sin red |
| Dificultad, rotación y generación autónoma | DONE | 97 fichas con arranques variables, 11.205 tarjetas de fútbol, 720 claves con 7.090 combinaciones de pistas, 300 dilemas y 176 pruebas |
| Planificación de la Copa de la Previa | DONE | 90 configuraciones y 30 límites exactos verificados. Recorrido editable, afinidad según valoraciones, mínimo viable y recuperación del torneo |
| Diagnóstico y adaptación por concepto en fútbol | DONE | 12 cuestionarios con devolución de la mesa y ajustes de selección por concepto. 179 pruebas totales en PREVION-009 |
| Recomendaciones locales con preferencias | DONE | Sorprendeme respeta mesa, filtro y tiempo estimado. La valoración editable aprende afinidad por juego y familia. 182 pruebas totales en PREVION-010 |
| Práctica por habilidad y experimentos guiados | DONE | Hipótesis separa reglas a partir del tablero público. Sorprendeme usa ocho señales locales para proponer un juego para practicar. 204 pruebas |
| Estimación de duración de partidas | DONE | Medición visible en juegos estándar, estimación robusta por tamaño, Copa y recomendaciones comparten el rango ajustado. 185 pruebas totales en PREVION-012 |
| Grafos y planificación exacta | DONE | Hilo Rojo con rutas válidas bajo vetos. 96 tarjetas de Rutas y desvíos y 230 casos de Ensayo contrarreloj. 193 pruebas totales |
| Adaptación de Ensayo contrarreloj | DONE | Ajuste por ronda, calibración agregada, pistas mediante cotas y devolución de decisión y tiempo |
| Reparto de emergencia | DONE | 225 casos verificados de asignación, turnos privados y avance adaptativo con 5, 6 o 7 roles |
| Diseño y arte de cada juego | DONE | 99 ilustraciones WebP en catálogo, 93 bajo assets/covers con la portada de Reparto |
| Teléfono físico, accesibilidad integral y balance con amigos | PLANNED | Sin sesión presencial en esta entrega |

Entrega local lista para hosting HTTPS. Dominio público y verificación en teléfonos físicos pendientes.

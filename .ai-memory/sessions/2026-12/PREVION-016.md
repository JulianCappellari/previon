# PREVION-016 — Reparto de emergencia y afinidad en la Copa

- 2026-12-04, America/Buenos_Aires. Codex. Prompt P-20261204-016. HEAD f5f3eba, con PREVION-015 ya presente en el workspace.
- Pedido. Continuar la inteligencia de los juegos y de la app. Se convirtió el prototipo bipartito en juego y se reutilizó la afinidad local para el torneo.
- Reparto de emergencia. Hay 225 casos verificados con 5, 6 o 7 roles. Un grupo de personas compite por menos puestos de los que necesita. El generador acepta sólo una capacitación ganadora entre cinco. La app calcula el emparejamiento máximo, encuentra un conjunto deficitario mínimo y muestra una asignación. El jugador propone su propio reparto, con roles únicos. El segundo caso se elige según los repartos completos de la mesa.
- Afinidad. La Copa reutiliza gamePreferences con prior neutro. Las valoraciones positivas y negativas ponderan los recorridos elegibles sin cambiar el límite válido ni la cantidad de juegos. La vista previa indica una valoración directa o por estilo cuando corresponde.
- Portada. ImageGen integrado, exportación WebP de 440 px en assets/covers/reparto-emergencia.webp. 24.776 B. Prompt en .ai-memory/visual-check/previon-016-portada.md. Catálogo de 99 fichas.
- Verificación PASS. 201 pruebas Node. Chrome comprobó roles duplicados, asignación correcta, puntaje, privacidad, segunda ronda de siete roles, portada y cierre offline. Validó afinidad y tope de la Copa offline. Regresión de Ensayo y tope de Copa PASS. Cinco anchos revisados.
- Entrega PASS. Build d83145845770922b. 192 archivos del ZIP de 2.536.307 B cotejados byte a byte y 191 hashes del worker verificados.
- Límites. NOT_RUN para dificultad y tiempos presenciales, accesibilidad integral y hosting.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

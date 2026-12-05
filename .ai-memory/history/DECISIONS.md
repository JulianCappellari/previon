# Decisions (append-only ADRs)

ADR-001 · 2026-12-04 · Aceptada · PREVION-001. Web estática para un dispositivo compartido. Se prefirió mantener reglas y puntajes en un motor JS independiente del DOM. Un framework de compilación o salas multiservidor agregaban instalación y conectividad al modo presencial. Evidencia en docs/PRODUCT.md, engine.js y app.js.

ADR-002 · 2026-12-04 · Aceptada · PREVION-001. Persistir nombres en el navegador y partida en la pestaña. Cubrir de nuevo un turno privado cuando se reanuda. Esta decisión permite continuar tras recarga y preservar el orden de mesa entre juegos.
- 2026-12-05: la pantalla de pase usa `coverTag` neutro en juegos con rol secreto; los relojes por turno privado usan `watch.ms` y arrancan al revelar.

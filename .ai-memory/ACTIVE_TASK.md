# Active task
- Status: DONE
- Task ID: PREVION-013
- Prompt IDs: P-20261204-013
- Agent: Codex
- Updated: 2026-12-04 (America/Buenos_Aires)
- Branch / HEAD: Git HEAD 2cccca6 con cambios previos hasta PREVION-012 sin commit.
- Goal: mejorar la deducción de los grafos de fútbol y crear modelos para nuevos juegos.
- Verified progress: 96 rutas y desvíos en Conexiones. Hilo Rojo calcula atajos con vetos y ofrece salidas válidas. Ensayo contrarreloj se incorporó al catálogo con 230 casos. Reparto de emergencia quedó como prototipo de motor de asignación.
- Tests: 193 pruebas Node PASS. Chrome verificó los tres flujos, incluida Conexiones offline. ZIP de 98 archivos verificado, versión 8dfd27d92d1be0e0.
- Assumptions: Conservar la PWA sin conexión, datos locales y partidas guardadas.
- Exact next action: evaluar dificultad en mesa real y usar el prototipo de reparto si se decide incorporarlo al catálogo.
- Session record: sessions/2026-12/PREVION-013.md

- 2026-12-04: juegos modulares y Copa implementados; pendiente playtest y juegos extra.
- 2026-12-04 (tarde): implementadas las ideas de docs/01–03 (57 módulos totales, 66 tests verdes); README y docs/PRODUCT.md actualizados. Próximo: sistemas de ecosistema y playtest.
- 2026-12-04 (Claude Code): opciones de fútbol a 8 con distractores del mismo dominio, 47 clásicos, 8.616 tarjetas combinatorias, +45 cracks, +42 trayectorias, +112 arranques de La Pared. 171 pruebas PASS, build 2fe3c82ccbf2d0cb. Próximo: ampliar Farol, Coartada, El Relator, Titulares, Expedición, Tribunal. Ver sessions/2026-12/PREVION-007.md.

# Active task
- Status: DONE
- Task ID: PREVION-014
- Prompt IDs: P-20261204-014
- Agent: Codex
- Updated: 2026-12-04 (America/Buenos_Aires)
- Branch / HEAD: main. Las portadas se prepararon sobre 93edfb6. Consultar Git para la revisión actual.
- Goal: crear portadas originales para todas las fichas de Previón y mantenerlas disponibles offline.
- Verified progress: las 98 fichas tienen una portada propia. 92 ilustraciones nuevas en assets/covers, 6 anteriores conservadas. El catálogo renderiza WebP con carga diferida.
- Tests: 194 pruebas Node PASS. Chrome decodificó las 98 imágenes online y offline y verificó cinco anchos. 190 archivos del ZIP cotejados. Versión 77d2270b2027e0e0.
- Assumptions: Conservar la PWA sin conexión, datos locales y partidas guardadas.
- Exact next action: si se agrega una ficha, incluir su WebP y correr la prueba de cobertura.
- Session record: sessions/2026-12/PREVION-014.md

- 2026-12-04: juegos modulares y Copa implementados; pendiente playtest y juegos extra.
- 2026-12-04 (tarde): implementadas las ideas de docs/01–03 (57 módulos totales, 66 tests verdes); README y docs/PRODUCT.md actualizados. Próximo: sistemas de ecosistema y playtest.
- 2026-12-04 (Claude Code): opciones de fútbol a 8 con distractores del mismo dominio, 47 clásicos, 8.616 tarjetas combinatorias, +45 cracks, +42 trayectorias, +112 arranques de La Pared. 171 pruebas PASS, build 2fe3c82ccbf2d0cb. Próximo: ampliar Farol, Coartada, El Relator, Titulares, Expedición, Tribunal. Ver sessions/2026-12/PREVION-007.md.

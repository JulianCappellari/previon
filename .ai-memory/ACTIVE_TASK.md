# Active task

## PREVION-028 · Bancos de contenido

- Status: IN_PROGRESS
- Task ID: PREVION-028
- Prompt IDs: P-20261205-028
- Agent: Codex
- Updated: 2026-12-05 (America/Buenos_Aires)
- Branch / HEAD: main 66eb0fe. Cambios de Coartada y consignas ya presentes en el workspace.
- Goal: ampliar preguntas, distractores y material jugable con bancos procedurales y curados.
- Verified progress: identificados bancos numéricos, fases abiertas de Sobreviviente y bancos sociales cortos. Auditoría y Coartada en otro frente.
- Tests: pendientes para este incremento.
- Assumptions: mantener datos locales, entradas y partidas guardadas. No modificar el rediseño ajeno de Coartada.
- Exact next action: ampliar generadores y comprobar corrección, variedad y compatibilidad.
- Session record: sessions/2026-12/PREVION-028.md

## Último checkpoint de Coartada
- Status: DONE (sin commit)
- Task ID: PREVION-027
- Agent: Claude Code
- Updated: 2026-12-05
- Branch / HEAD: main, cambios sin commitear sobre 66eb0fe.
- Goal: auditar y rediseñar Coartada (coherencia entre acusación y preguntas).
- Verified progress: games/coartada-casos.js (26 escenarios), games/coartada.js (motor), games/consignas-mesa.js (4 consignas), tests/coartada.test.js; npm run build y npm test PASS.
- Exact next action: si se pide, commitear y publicar; probar Coartada en celus reales con jugadores; revisar si algún escenario resulta flojo en la práctica.

# Active task

## PREVION-030 · Publicación en main

- Status: DONE
- Task ID: PREVION-030
- Prompt IDs: P-20261205-030
- Agent: Codex
- Updated: 2026-12-05 (America/Buenos_Aires)
- Branch / HEAD: main, entrega basada en cd23be9. El puntero remoto previo fue 66eb0fe.
- Goal: publicar bancos, pruebas y resolución del hook en origin/main.
- Verified progress: contenido de PREVION-028 y ajuste de PREVION-029 listos para el push solicitado.
- Tests: build 13e1c3be69e5b093, 259 pruebas PASS, 2 omitidas por jsdom, detector y Chrome PASS, 198 archivos del ZIP cotejados.
- Exact next action: cotejar HEAD contra origin/main después de publicar; Git conserva la evidencia del commit.
- Session record: sessions/2026-12/PREVION-030.md

## PREVION-029 · Estado de espera en sala

- Status: DONE
- Task ID: PREVION-029
- Prompt IDs: P-20261205-029
- Agent: Codex
- Updated: 2026-12-05 (America/Buenos_Aires)
- Branch / HEAD: main cd23be9 con validación anterior en el workspace.
- Goal: clasificar el hallazgo pulsing-dot de Impeccable y resolverlo si es real.
- Verified progress: se retiró el pulso decorativo de las tres pantallas de espera. La conexión inicial muestra «Buscando al anfitrión». Sin supresiones.
- Tests: detector PASS y Chrome con transporte simulado PASS. Capturas móvil y escritorio en carpeta de validación local.
- Exact next action: seguimiento mediante la validación de publicación de PREVION-030.
- Session record: sessions/2026-12/PREVION-029.md

## PREVION-028 · Bancos de contenido

- Status: DONE
- Task ID: PREVION-028
- Prompt IDs: P-20261205-028
- Agent: Codex
- Updated: 2026-12-05 (America/Buenos_Aires)
- Branch / HEAD: main cd23be9. El commit concurrente incluye los cuatro bancos modificados y el trabajo de Coartada.
- Goal: ampliar preguntas, distractores y material jugable con bancos procedurales y curados.
- Verified progress: 4.142 casos nuevos con alcance en diez juegos. Preservados índices de duelos y preguntas numéricas para partidas guardadas.
- Tests: 259 PASS, 2 omitidas por jsdom, Chrome offline PASS y ZIP de 198 archivos verificado. Build 2806003f67ff94a8.
- Assumptions: mantener datos locales, entradas y partidas guardadas. No modificar el rediseño ajeno de Coartada.
- Exact next action: medir si la mezcla de familias resulta manejable dentro del reloj de Sobreviviente en una mesa real.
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

# Project Context — Previón
- Memory schema: 2.0
- Updated: 2026-12-05 (America/Buenos_Aires)
- Last agent: Codex
- Branch/HEAD: rama main. La actualización de PREVION-005 a PREVION-013 toma 2cccca6 como punto de partida. Consultar Git para verificar la revisión actual.
- Evidence freshness: PREVION-028 amplió 4.142 casos en 10 juegos. PREVION-029 retiró el pulso decorativo de la sala. PREVION-030 validó el build 13e1c3be69e5b093 para publicar. Ver [estado](PROJECT_STATE.md).

## Purpose and scope
Previón reúne juegos presenciales de fútbol, lógica, conversación, creatividad y engaño para grupos de amigos. Cada ficha indica los tamaños compatibles. Un dispositivo compartido y texto en español rioplatense.
## Current implementation status
See [PROJECT_STATE.md](PROJECT_STATE.md).
## Confirmed stack, versions, commands
HTML, CSS y JavaScript nativo. npm run build enlaza los juegos, genera el worker y prepara dist/. npm test ejecuta las pruebas. npm run serve abre dist/ en loopback. La PWA se publica en un hosting estático con HTTPS.
## Architecture and navigation
See [architecture/SYSTEM.md](architecture/SYSTEM.md).
## Critical security and business invariants
See [business/RULES.md](business/RULES.md) and [business/PERMISSIONS.md](business/PERMISSIONS.md).
## Active work
See [ACTIVE_TASK.md](ACTIVE_TASK.md).
## Recent tasks and next actions
See [history/TASK_LOG.md](history/TASK_LOG.md), [handoffs/LATEST_HANDOFF.md](handoffs/LATEST_HANDOFF.md).
## Unknowns, risks and freshness
Se probó en Chrome y con emulación móvil. Quedan pendientes uso en un teléfono físico y playtest con un grupo real. La versión del workspace se ejecuta localmente.

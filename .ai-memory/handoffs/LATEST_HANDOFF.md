# Latest handoff
- From agent: Codex
- To agent: any
- Timestamp: 2026-12-04 (America/Buenos_Aires)
- Branch / HEAD: El directorio no es un repositorio Git.
- Active task ID: PREVION-004
- Prompt ID: P-20261204-004
- Status: DONE
- Verified completed work: Catálogo de 97 fichas con preparación PWA, iconos y guía de instalación. Worker descarga compilaciones consistentes y aísla caché por ruta. La ventana instalada retoma partida y Copa. dist/ y previon-pwa.zip listos, versión 0a6dd09ee51d82ce.
- Unfinished work and known failures: Falta publicar en un hosting elegido y verificar allí en teléfonos físicos. Balance presencial pendiente.
- Tests: 130 pruebas Node. Chrome arrancó las 97 fichas y verificó flujo PWA en raíz y subcarpeta, offline, prode, actualización fallida y válida, sesión privada y 320/390/768/1024/1440 px. ZIP verificado byte a byte.
- Decisions / invariants: Servir archivos de una misma compilación sin reescritura y por HTTPS. Una partida por pestaña o por instalación. El worker espera el cierre de las ventanas anteriores.
- Next action: Alojar el contenido de dist/ cuando el usuario dé el destino. Tras cada cambio generar de nuevo con npm run build.
- Read next: [Contexto](../PROJECT_CONTEXT.md), [checkpoint](../ACTIVE_TASK.md), [sesión](../sessions/2026-12/PREVION-004.md).
- Confidence: Código, pruebas Node y navegador Chromium local verificados. Modo instalado emulado. Dispositivos físicos y hosting público pendientes.


## 2026-12-04 — Catálogo maestro completo + Copa
- Hecho y verificado: `kit.js`, 30 juegos en `games/` (todo el catálogo maestro), Copa de la noche, `tools/sync-games.js` (enlaza `games/*.js` en index.html), `tests/modules.test.js` con bots. 30 módulos pasan; portada con 36 tarjetas; Copa, reloj de la Subasta y grilla de Pareto comprobados en navegador.
- Sin verificar: playtest real; relojes ocultos (Bomba, Desactivación) en pantalla; datos de fútbol/trivia sin fuente.
- Pendiente: los juegos de `docs/01`–`docs/03` que no están en el maestro (ver README, sección Cobertura de ideas); sistemas de ecosistema (perfiles, rivalidades, misiones); actualizar `docs/PRODUCT.md`.

## 2026-12-04 — Ideas de docs/01–03 implementadas (57 módulos)
- Hecho y verificado: 27 módulos nuevos en `games/` (hipotesis, expediente, rueda-reconocimiento, all-in, margen-error, sobreviviente, trunfo-ciegas, la-pared, lo-saco-en-3, partido-arreglado, el-relator, coartada, previsible, prestado, censo, contrabando, escena-oculta, diccionario-extincion, telepatia, decreto, refugio, laboratorio, congreso, paciente-cero, el-oraculo, nuestra-historia, el-profugo). `node --test tests/modules.test.js tests/engine.test.js`: 66/66. En navegador: portada carga 57 módulos sin errores de consola y Sobreviviente se juega desde la UI. CSS nuevo al final de `styles.css` (animaciones pvin/pvout/pvshake).
- Simplificaciones: sin QR, micrófono, acelerómetro ni voz; datos de fútbol/trivia/historia sin fuente (marcados a verificar); Prestado y Nuestra Historia cargan anécdotas/recuerdos al empezar cada partida (sin libro persistente); mapa de El Prófugo generado, no real.
- Sin verificar: playtest real; los efectos de tiempo de Sobreviviente (opciones que desaparecen por CSS) solo se vieron en la lógica; balance de puntajes.
- Pendiente: sistemas de ecosistema (perfiles persistentes, rivalidades, misiones secretas, Contratos, Capa Previa, Anti-Google 🚩, Liga de la Banda, Jefe Final); verificar datos con fuente.

## 2026-12-04 — Liga y ajustes
- Hecho: `app.js` (leagueKey/optsKey, recordLeague, showLeague, flagBadge/flagNote, toastNote, listeners change y visibilitychange) + botón «Liga y ajustes» en index.html. Verificado en navegador: la liga se guarda al terminar un juego y la Capa Previa aparece en el final. 66/66 tests.
- Sin verificar: el 🚩 Anti-Google (depende de cambiar de pestaña de verdad).
- Pendiente: rivalidades/clásicos, misiones secretas, Contratos, Jefe Final, dificultad adaptativa, libro de anécdotas persistente.

## 2026-12-04 — ¿Qué preferís?
- Hecho: `games/que-preferis.js` con los 252 dilemas del .md (datos embebidos, partidos en A/B por «, o »), elección secreta + predicción de la protagonista. 67/67 tests.
- Pendiente: probar el flujo en el navegador; QUE_PREFERIS.md (no unificado) y los otros .md de ideas (IDEAS_JUEGOS_FUTBOL*, JUEGOS_SOCIALES_UNIFICADOS) no se revisaron.

## 2026-12-04 — PWA
- Hecho: manifest.webmanifest, assets/icons (192/512/maskable/apple-touch), sw.js generado por `tools/build-sw.js` (precachea 84+ archivos, versión por hash), registro en app.js (solo http/https), meta tags en index.html, package.json con scripts build/test/serve. Verificado en navegador: SW activo, caché con index/juegos/iconos, manifest e iconos 200, sin overflow en 375 px, sin imágenes sin alt.
- Otro agente/usuario agregó games/futbol-*.js y games/social-*.js (y Kit.flow) en paralelo; los 127 tests pasan con ellos. No los revisé.
- Sin verificar: instalación real en un celular, Lighthouse, comportamiento con red lenta. Pendiente: grupos con nombre (liga por grupo).

# Latest handoff

- From agent: Codex
- To agent: any
- Timestamp: 2026-12-05 (America/Buenos_Aires)
- Branch / HEAD: entrega de main basada en cd23be9. Consultar Git para el hash publicado.
- Active task ID: PREVION-030
- Prompt IDs: P-20261205-030
- Status: DONE
- Verified completed work: build integra los bancos de PREVION-028, Coartada y el retiro del pulso de sala PREVION-029.
- Tests: 259 PASS, 2 omitidas sin jsdom. Detector y Chrome PASS. 198 archivos del ZIP verificados en 13e1c3be69e5b093.
- Unfinished work and known failures: balance presencial y sala en dispositivos físicos pendientes.
- Next action: cotejar el puntero publicado con HEAD. Git registra esa verificación.
- Read next: [Publicación](../sessions/2026-12/PREVION-030.md), [bancos](../sessions/2026-12/PREVION-028.md).

## Checkpoint de bancos

- From agent: Codex
- To agent: any
- Timestamp: 2026-12-05 (America/Buenos_Aires)
- Branch / HEAD: main cd23be9, que incluye los cuatro bancos añadidos junto con Coartada.
- Active task ID: PREVION-028
- Prompt IDs: P-20261205-028
- Status: DONE
- Verified completed work: 4.142 casos nuevos en diez juegos, con rotación por familias en Sobreviviente y tarjetas ficticias de fútbol corregidas por cálculo.
- Tests: npm test 259 PASS, 2 omitidas por jsdom. Chrome verificó dos bancos de fútbol, turno y recarga offline. Build 2806003f67ff94a8, 198 archivos cotejados.
- Unfinished work and known failures: queda medir ritmo, dificultad y variedad percibida en mesa real.
- Next action: evaluar el tiempo de lectura de las deducciones nuevas en Sobreviviente.
- Read next: [Sesión](../sessions/2026-12/PREVION-028.md), [checkpoint](../ACTIVE_TASK.md).

## Checkpoint anterior

- From agent: Claude Code
- To agent: any
- Timestamp: 2026-12-05 (America/Buenos_Aires)
- Branch / HEAD: main, cambios locales sin commitear sobre c3b33cc.
- Active task ID: PREVION-021
- Status: DONE
- Verified completed work: reparación de los 10 hallazgos prioritarios de docs/AUDITORIA_JUEGOS.md y rediseño de Abogado del Diablo (sabotaje como apuesta) y Rueda de Reconocimiento (rueda final con sospechoso nuevo). Nuevos hooks en app.js: `coverTag` y `watch.ms`.
- PREVION-022 (segunda pasada): Liga sin victoria en empate total, Coartada premia la coartada sólida. 220 PASS, build 685b085e928231f9.
- PREVION-023: Prófugo con rol sorteado y revancha; rediseños de Golpe (cargas y 2 personas), Sala de Espejos (acusación falsa resta), Subasta (punto de equilibrio visible). 225 PASS, build be8098e3082d67f0. Pendiente real: mesa real y fuentes históricas.
- PREVION-024: tercera pasada sin fallos de lógica nuevos (botones muertos y fuzz limpios); 226 PASS, build de8d6b296a333014.
- PREVION-025: app.js (favoritos `previon.favs.v1`, búsqueda, `discard`, `ruleHtml`), index.html (campo de búsqueda), styles.css (final), futbol-grafo.js (torneos extra). 228 PASS. Datos de torneos nuevos sin fuente.
- Tests: 218 PASS (`npm test`, incluye tests/audit-fixes.test.js). Build 191 recursos, 6dc9b3fb3aec4a90. Chrome: Sobreviviente y Diccionario verificados.
- Unfinished: rediseños de Golpe al Banco, Sala de Espejos, Subasta del Tiempo; mesa real (NOT_RUN); fuentes de datos históricos.
- Next action: commitear y publicar si el usuario lo pide.
- Read next: [Informe](../../docs/AUDITORIA_JUEGOS.md), [sesión](../sessions/2026-12/PREVION-021.md).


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

## 2026-12-04 — PREVION-007 (Claude Code): opciones confusas y banco casi infinito
- Hecho y verificado: `Kit.footballWiden` arma 8 opciones plausibles por pregunta de entidades (clubes, clásicos, países, pasaportes), 47 clásicos, «Mesa de clásicos» con 8.616 tarjetas, más cracks, trayectorias y arranques de La Pared. 171 pruebas PASS; Chrome sin errores; dist y ZIP regenerados (2fe3c82ccbf2d0cb).
- Sin verificar: dificultad percibida en partida real; los clásicos nuevos no tienen enlace de fuente.
- Pendiente: bancos chicos de Farol (8), Coartada (10), El Relator (10), Titulares (12), Expedición (8), Tribunal (3). Detalle en sessions/2026-12/PREVION-007.md.
- PREVION-007 segunda tanda: bancos chicos ampliados (Farol 20, Coartada 26, Relator 26, Titulares 36, Expedición 22, Tribunal 15). Build 80a58572b6cde910. Pendiente: playtest y verificar datos de Farol/Relator.
- Tercera tanda (2026-12-04). Contrabando premisas 5→20 y palabras 12→36, Bomba de Reglas tareas 12→36, VAR en Cabina debates ~12→28 y criterios 10→18, Previsible situaciones 11→31, Doblaje de Emergencia lugares 18→32, relaciones 14→26, misiones 12→26, Último Vuelo eventos 6→14. 171 pruebas PASS. Sin cambios de reglas.
- Cuarta tanda (2026-12-04). Diccionario 30→60 palabras, Escena Oculta 14→28 escenas, Infiltrado 14→28 pares, Censo 16→36 preguntas, Congreso 16→32 proyectos, leyes sugeridas +14. 171 pruebas PASS. Siguen chicos: Pacto de Caballeros (14 contratos), Hipótesis (18 reglas), Expediente (18 patrones), Rueda (10 rasgos).
- Quinta tanda (2026-12-04). Hipótesis +~40 reglas nuevas de nivel 2 y 3 al final de la lista (índices previos intactos; 17 reglas iniciales distintas en 80 partidas). Pacto de Caballeros 14→26 contratos. Expediente y Rueda ya son combinatorios (patrones y atributos generados). 171 pruebas PASS.
- Sexta tanda (2026-12-04), grafo de fútbol. `games/futbol-grafo.js` arma un grafo jugador–club–país desde las trayectorias (`Kit.footballCareers`) y los clubes con país (`Kit.footballClubCountry`). Genera 1.020 tarjetas en «Conexiones de plantel»: Intruso en la ruta (204), Eslabón entre dos clubes (276) y Club en común (480). La respuesta es única por construcción y los distractores se eligen por cercanía; hay prueba que lo verifica sobre las 1.020. Limitación: trabaja con los clubes principales y una tabla de cesiones (`extras`); las tarjetas lo avisan. 172 pruebas PASS, build f4c9ea4a82cd05ce. Próximo: extender el grafo a selecciones, torneos y rivalidades, y dificultad adaptativa por jugador.
- Séptima tanda (2026-12-04), grafo extendido. `futbol-grafo.js` suma selecciones (futbolista→selección mayor, 53 jugadores), 22 Mundiales masculinos 1930–2022 (sede, campeón, subcampeón) y confederaciones. Nuevas tarjetas: Camiseta de X, Selección y club, Cinco camisetas, Una de otra confederación (+210 en «Conexiones de plantel»), Mundial AAAA y Final de X y Y (40 en «Archivo de selecciones») y Último título (8 de orden en «El orden»). Total del grafo 1.278. Mundial 1950 marcado como ronda final sin final. Se agregaron selecciones faltantes a `confederationOf`. 173 pruebas PASS, build ce975a67c58096cb. Pendiente: Mundial femenino y Eurocopa/Copa América al grafo; rivalidades como aristas; dificultad adaptativa por jugador.

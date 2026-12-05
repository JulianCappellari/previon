# PREVION-021 — Reauditoría y reparación de mecánicas

- 2026-12-05, America/Buenos_Aires. Prompt P-20261205-021: volver a auditar cada juego, confirmar la lógica y mejorar las mecánicas sin sentido.
- Se confirmó en código que los hallazgos de PREVION-019 seguían vigentes y se repararon (ver docs/AUDITORIA_JUEGOS.md, sección «Reparaciones aplicadas»).
- Cambios de plataforma: `app.js` acepta `view.coverTag` para la pantalla de pase y `watch.ms` (reloj que arranca al revelar el turno privado; el span de vencimiento solo se emite con `until` ya fijado).
- Juegos tocados: contrabando, contrabando-datos, diccionario-extincion, social-palabras (frente-alto, cadena-pinchada), sobreviviente, expedicion-antartica, telepatia, doblaje-emergencia, lo-saco-en-3, ultimo-vuelo, abogado-diablo-sa, rueda-reconocimiento, tribunal-medianoche, golpe-banco.
- Tests: `tests/audit-fixes.test.js` (14 regresiones), incluido en `npm test`. 218 PASS. Build 191 recursos, versión 6dc9b3fb3aec4a90.
- Navegador: Sobreviviente (pase neutro, vencimiento real a los 10 s, siguiente turno) y Diccionario (reloj intacto tras acertar, vencimiento a «Al cementerio») verificados en Chrome local.
- Pendiente: rediseño de Golpe al Banco, Sala de Espejos, Subasta del Tiempo; mesa real; verificar fuentes de datos históricos.

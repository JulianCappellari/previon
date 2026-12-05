# PREVION-028 — Ampliación de bancos

- 2026-12-05, America/Buenos_Aires. Prompt P-20261205-028. Ampliar preguntas, respuestas y otros contenidos con variedad y corrección.
- Alcance. 1.080 preguntas repartidas entre All In, Margen de Error y Bolsa de Valores Humana. 704 deducciones de orden y rasgos y 456 preguntas abiertas en Sobreviviente. 882 tarjetas de terceros y conversión por sede para La tabla y el cuadro, Laboratorio de números y Copa del Saber. 960 frases y 60 conceptos o tabúes para tres juegos de palabras. Total 4.142 casos y diez juegos.
- Decisiones. Usar problemas autocontenidos con respuestas calculables. Las familias se alternan en Sobreviviente. El duelo conserva los índices históricos y trata un negativo como numéricamente distinto. Los nuevos casos numéricos se agregan después de los antiguos. Los otros juegos reusan el historial local de contenido.
- Archivos. games/calculo-numerico.js, games/sobreviviente.js, games/futbol-fabrica.js, games/social-palabras.js y tests/modules.test.js. Se generaron dist/, sw.js y el ZIP. Se conservaron los cambios de Coartada preexistentes. El commit concurrente cd23be9 incluye los cuatro archivos de bancos.
- PASS. npm test: 259 pruebas ejecutadas sin error y 2 de sala omitidas por falta de jsdom. Se recalcularon 882 tarjetas de fútbol y se recorrieron 192 órdenes, 512 filtros, 462 preguntas abiertas totales y 1.029 frases sin repetición antes de agotar el mazo.
- PASS en navegador. Chrome abrió dos tarjetas de fútbol nuevas y una deducción, aceptó la respuesta y restauró el turno offline. Captura del resultado en la salida de previon-028-browser.cjs en el área local de validación.
- PASS de entrega. npm run build, worker 2806003f67ff94a8, 197 recursos y ZIP de 198 archivos con cotejo de hashes y bytes. 4.242.461 bytes.
- NOT_RUN. Calibración del reloj con personas reales y pruebas de sala dependientes de jsdom. Trabajo de validación local.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

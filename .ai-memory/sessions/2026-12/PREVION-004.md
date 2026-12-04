# PREVION-004 — Preparación PWA para publicar

- Fecha 2026-12-04, America/Buenos_Aires. Agente Codex. Prompt P-20261204-004.
- Pedido saneado. Auditar el funcionamiento de Previón y entregar el sitio en condiciones de subirlo como PWA.
- Baseline. Había manifiesto, cuatro iconos y service worker que activaba al instalarse. 127 pruebas Node verdes. La carpeta de trabajo no es un repositorio Git.
- Cambios. tools/build-sw.js genera un worker con hashes y los 86 archivos públicos de dist/. tools/sw-runtime.js verifica las descargas, restringe la caché al alcance y espera el cierre de las ventanas previas. pwa.js e index.html agregan instalación y estados de conexión. app.js conserva partida y Copa en ventanas instaladas y mantiene el almacenamiento por pestaña para las web. Ajustes de foco, márgenes de pantalla y dimensión del manifiesto. README explica el despliegue.
- Validación. npm test, 130 PASS. Chrome temporal comprobó los 97 inicios desde la interfaz, ancho de 320 px y campos etiquetados en la primera pantalla. QA PWA por HTTP de loopback autorizado, perfil limpio, CDP sin errores de instalabilidad, 85 recursos, sesión offline, prode desde nueva pestaña, actualización con archivo inconsistente rechazada, versión válida en espera y luego activa, cachés separadas en raíz y subcarpeta. Ventana instalada emulada recuperó turno privado tras cerrar y volver a abrir sin conexión. Portada y diálogo revisados en capturas. Anchos de 320/390/768/1024/1440 px sin desborde en portada. Sin errores de JavaScript en la página durante esos recorridos.
- Artifacts. dist/ contiene 86 archivos y 1.110.030 bytes sin comprimir. previon-pwa.zip contiene los mismos archivos byte a byte y pesa 547.796 bytes. Capturas pwa-390-home.png, pwa-390-instalar.png y pwa-1440-home.png en visual-check/.
- Pendiente. Instalación en Android e iPhone físicos y verificación del hosting público. No hubo medición de Web Vitals en campo ni playtest presencial de balance.

[Handoff](../../handoffs/LATEST_HANDOFF.md)

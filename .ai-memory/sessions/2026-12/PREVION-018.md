# PREVION-018 — Guías para empezar a jugar

- 2026-12-05, America/Buenos_Aires. Prompt P-20261205-018. HEAD f5f3eba con cambios anteriores en el workspace.
- Pedido. Desarrollar y aclarar las explicaciones. Se interpretó que deben explicar acciones y resultado sin datos que resuelvan el juego ni párrafos de relleno.
- Cambios. data.js y definiciones de games/ tienen guías distintas para las 99 fichas. futbol-banco.js pasó de una guía general a instrucciones propias de cada tipo de desafío. Las variantes se explican dentro de la ficha correspondiente. La configuración y Sorprendeme muestran las mismas reglas escapadas en listas.
- Validación PASS. npm test, 204 pruebas. npm run build, 191 recursos precacheados. Chrome verificó 99/99 listas, navegación desde y hacia el armado, semántica de diálogo, retorno del foco con Escape y ausencia de desborde medido entre 320 y 1440 px. Reglas del catálogo y de Sorprendeme consultadas sin conexión. Capturas 390 y 1440 inspeccionadas. La primera ejecución desde sandbox dio ERR_NETWORK_ACCESS_DENIED al acceder a loopback. La ejecución autorizada contra el servidor local pasó.
- Paquete PASS. Versión 9b79bda2c8a80bb5, 2.543.626 B. 192 archivos iguales a dist y fuentes, incluidos los 191 hashes del worker.
- Límites. NOT_RUN para prueba de comprensión presencial, lector de pantalla, métricas de rendimiento poblacionales y publicación en hosting. El incremento es de contenido estático y conserva los flujos de juego.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

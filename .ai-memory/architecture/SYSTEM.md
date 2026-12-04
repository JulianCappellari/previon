# System

Updated 2026-12-04. Agent Codex. Verificado en PREVION-004.

- index.html carga styles.css, data.js, engine.js, kit.js, games/*.js y app.js con scripts diferidos. tools/sync-games.js enlaza los archivos de juegos en orden alfabético.
- data.js contiene catálogo, reglas visibles y 62 cartas. Fútbol enfrenta decisiones entre pares, con rivales rotativos.
- engine.js guarda estado de mesa, turno y puntajes y aplica las reglas sin DOM. Node importa el mismo código para verificarlo.
- Kit.register agrega fichas al catálogo. Kit.flow convierte etapas y campos declarados en pantallas y valida acciones. Kit.variant agrega versiones a la ficha original y despacha usando la edición guardada en el estado.
- app.js coordina catálogo, diálogo, etapas de ronda, render seguro de textos y reproducción de una partida.
- localStorage guarda nombres bajo previon.table.v1. sessionStorage guarda una partida por pestaña bajo previon.game.v1. La ventana instalada usa previon.standalone.game.v1 y previon.standalone.cup.v1 en localStorage, con recuperación del estado al abrirla de nuevo. Los dos admiten fallback a memoria.
- localStorage guarda una fecha del prode bajo previon.forecast.v1 después de que todos cierran sus pronósticos. previon.carnet.v1 acumula puntos por área y cantidad de copas terminadas por persona.
- La app funciona sin backend, cuentas, claves, base de datos ni dependencias remotas de ejecución. Las fuentes públicas se abren por acción explícita desde los resultados de cultura.
- pwa.js controla el acceso de instalación y los avisos de conexión y actualización. tools/build-sw.js genera el worker desde tools/sw-runtime.js y copia los archivos públicos a dist/. El worker valida las sumas SHA-256 y usa una caché por alcance y versión. La activación espera el cierre de los clientes anteriores.

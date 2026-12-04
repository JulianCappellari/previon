# PREVION-012 — Duraciones adaptativas

- 2026-12-04, America/Buenos_Aires. Codex. Prompt P-20261204-012. HEAD 2cccca6 con cambios previos.
- Pedido. Continuar haciendo más inteligente la app con ingeniería. Se eligió cerrar el ciclo de medición y aprendizaje en las recomendaciones y la planificación de la Copa. Incluye la corrección visual PREVION-011.
- Medición. app.js acumula tiempo monotónico cuando la partida está visible y activa. Conserva el tiempo al ocultar, pausar, cambiar de turno o recargar. Los estados previos sin tiempo completo y las variantes fuera del estándar no aportan muestras. El historial existente registra tamaño y milisegundos al terminar. Salir de un resultado guarda el catálogo como vista para la próxima recarga.
- Estimación. games/duracion.js requiere tres muestras plausibles por ficha y tamaño. Usa hasta ocho muestras, mediana, dispersión alrededor de la mediana y un margen combinado con el rango de catálogo. La Copa usa los rangos para ordenar y mostrar tiempos. Sorprendeme compara el extremo superior con el tope. La interfaz identifica el tiempo ajustado con el historial.
- Pruebas PASS. 185 pruebas Node. Se añadieron tres regresiones para modo estándar, tiempos plausibles, robustez y uso en ambos consumidores. Chrome simuló seis minutos visibles con diez minutos en pausa y cinco oculto, recuperó el reloj al recargar y comprobó que registra una sola muestra al terminar. Probó filtro con estimación aprendida, persistencia offline, borde y cinco anchos. Regresiones de Copa, devoluciones y valoración PASS. El ensayo anterior de recomendaciones recargaba antes de terminar la instalación inicial y se ajustó para esperar el control del worker.
- Entrega PASS. Build b2dd13957016d2bc. ZIP 644.488 B con 94 archivos idénticos a dist y las fuentes. 93 hashes del worker verificados. 1.129.050 B de JavaScript sin compresión. Detector de estilos PASS sin supresión del aviso.
- Límites. El tiempo sigue siendo estimado y mide tiempo visible. NOT_RUN para calibración presencial, accesibilidad integral, Core Web Vitals y hosting.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

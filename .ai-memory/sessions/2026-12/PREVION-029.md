# PREVION-029 — Indicador de espera

- 2026-12-05, America/Buenos_Aires. Prompt P-20261205-029. La regla pulsing-dot señaló la hoja de estilo cargada desde index.html.
- Decisión. El pulso era CSS continuo, separado de cualquier cambio de estado en la red. Se eliminaron los tres puntos decorativos y sus reglas CSS en room-ui.js y styles.css. La conexión, el anfitrión y los demás turnos se comunican con los textos de estado. No se agregó una excepción.
- PASS. Detector focalizado de Impeccable con código 0. Chrome con transporte simulado verificó conexión, selección del anfitrión y espera de turno, con capturas en 390 y 1024 px.
- Pendiente. Verificación de sala entre dispositivos físicos fuera de este ajuste.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

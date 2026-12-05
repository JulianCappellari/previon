# PREVION-019 — Auditoría de lógica y funcionamiento

- 2026-12-05, America/Buenos_Aires. Prompt P-20261205-019. HEAD f5f3eba con PREVION-015 a PREVION-018 presentes. PWA auditada 9b79bda2c8a80bb5.
- Pedido. Auditar cada juego, verificar funcionamiento y detectar mecánicas que no cierran o se pueden mejorar.
- Entrega. docs/AUDITORIA_JUEGOS.md incluye 99 dictámenes distintos cotejados por título contra el catálogo, 11 fichas con fallos, 43 con ajustes y 45 sólidas en las pruebas. Hallazgos con impacto, modo de reproducir y criterio para corregir. Sin modificación de las reglas ni del paquete.
- Validación PASS de recorridos. npm test, 204 pruebas. Simulación por todos los tamaños y combinaciones de opciones, 188 configuraciones y 24 semillas por combinación y tamaño. 40.656 partidas terminadas y 2.993.562 acciones con restauración del estado. Chequeo estructural de 11.282 tarjetas de Kit.footballPool() y 57.810 campos.
- Validación Chrome. 99 arranques reales desde catálogo y configuración. Evidencia de rol visible en Contrabando de Datos, reinicio de reloj de Diccionario y ausencia de cierre automático de turno de Sobreviviente. Tabú Armado validado con selecciones distintas. Vencimiento real de Mano a mano inyectando el reloj y recarga offline del resultado.
- Reproducciones dirigidas. Contrabando cobra 8/8/10/10 sin usar palabras. Frente en Alto solo rota 4 de 8 en Original. Cadena de 3 da un único sospechoso. Diccionario da 6–4 con un acierto por turno. Doblaje reparte actuación 2/1/1/1/1 con 5. Lo Saco en 3 paga por validación manual sin respuesta. Expedición fallida entra a Liga como empate ganador. Último Vuelo paga 350 al inspector embarcado sin chárter y 250 si se queda en tierra.
- Evidencia local. Scripts y JSON de auditoría en .ai-memory/visual-check/previon-019-*. Archivos de prueba locales ignorados por Git. Diff y estructura de memoria verificados al cierre.
- NOT_RUN. Partidas presenciales de actuación y reglas físicas. Revisión histórica de todas las fuentes, métricas de rendimiento y despliegue. Próximo trabajo posible: corregir primero pantallas privadas, puntaje y relojes.

[Informe](../../../docs/AUDITORIA_JUEGOS.md) · [Último handoff](../../handoffs/LATEST_HANDOFF.md)

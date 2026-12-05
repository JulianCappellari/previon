# PREVION-014 — Portadas del catálogo

- 2026-12-04, America/Buenos_Aires. Codex. Prompt P-20261204-014. Base main limpia en 93edfb6 antes de la edición.
- Pedido. Crear portadas para todos los juegos. Alcance de 98 fichas del catálogo. Se conservaron las seis ilustraciones anteriores y se generaron 92 nuevas con ImageGen integrado, una por juego, usando un motivo ligado a su mecánica.
- Dirección visual. Ilustración impresa de juego de mesa, siluetas simples, tinta oscura, fondo de la ficha y textura fina. .ai-memory/visual-check/previon-014-prompts.md conserva prompts y motivos. Se exportaron a WebP cuadrado de 440 px con FFmpeg. Cotejo SHA-256 confirma 92 archivos distintos. Media cercana a 20 kB y 1.836.794 B en conjunto.
- Integración. Kit.register agrega la ruta por ID. app.js carga las imágenes de forma diferida con dimensiones conocidas y alternativa vacía, ya que el nombre accesible está en el título de la ficha. styles.css elimina la regla del glifo. El worker incluye todas las portadas.
- Verificación PASS. 194 pruebas Node. Chrome decodificó las 98 portadas online y offline tras la descarga inicial, probó filtro por teclado y verificó 320, 390, 768, 1024 y 1440 px. Se revisaron cuatro mosaicos y capturas de catálogo y móvil. Sin errores JavaScript ni HTTP en esos flujos.
- Paquete PASS. build 77d2270b2027e0e0. ZIP de 2.506.695 B validado contra 190 archivos de dist y fuentes y 189 hashes del worker. NOT_RUN para teléfono físico, accesibilidad integral, tiempos en red real y hosting.

- Entrega Git solicitada. Antes de preparar el commit, main y origin/main coincidían en 93edfb6. Se repitieron las 194 pruebas y el build 77d2270b2027e0e0.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

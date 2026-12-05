# PREVION-015 — Ensayo adaptativo y Copa con tiempo máximo

- 2026-12-04, America/Buenos_Aires. Codex. Prompt P-20261204-015. Base main limpia en f5f3eba.
- Pedido. Continuar mejorando inteligencia de los juegos y la app. Se eligió mejorar una ficha de lógica y un flujo del catálogo.
- Ensayo. Se clasificaron sus 230 casos en tres niveles. El nivel inicial usa aciertos agregados previos. Abre el caso siguiente tras cerrar la ronda, prioriza inéditos, ajusta por resultados y distingue calidad de la elección de exactitud del tiempo. La pista explica el trabajo repartido y la cadena de requisitos. El resultado puede identificar el refuerzo que ahorra más en una tarea pero da un final posterior. Las partidas anteriores mantienen sus tarjetas preasignadas.
- Copa. Topes opcionales de 30, 45, 60 y 90 min. La cota más barata de los lugares restantes descarta de la búsqueda cualquier ruta que ya no se pueda completar dentro del máximo estimado. Se mantiene variedad, ritmo e historial. Agrupar estados equivalentes evita gastar el haz en permutaciones redundantes. El error indica el menor máximo estimado posible.
- Pruebas PASS. 197 pruebas Node. Se añadieron adaptación, compatibilidad anterior y un barrido de los 30 límites de tamaño y cantidad. Se ajustó la prueba preexistente de duración para distinguir el tope del recomendador y de la copa. Pruebas Chrome con pista, privacidad, ascenso de nivel, recarga sin red, rechazo de 30 min con siete juegos y dos recorridos de siete juegos con tope de 90. Cinco anchos comprobados y dos capturas revisadas.
- Entrega PASS. build 1078e3ffb9960083. ZIP de 2.508.088 B verificado en 190 archivos con 189 hashes. Sin errores de consola en los flujos probados.
- Límites. El tope usa estimaciones, no tiempo de conversación adicional. NOT_RUN para playtest presencial, lector de pantalla, Core Web Vitals y hosting.

[Último handoff](../../handoffs/LATEST_HANDOFF.md)

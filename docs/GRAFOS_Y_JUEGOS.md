# Grafos y juegos de Previón

## Rutas y desvíos

En Conexiones de plantel, esta versión juega con las carreras que carga Previón. Para enlazar dos clubes, cada futbolista del camino debe haber pasado por los dos clubes vecinos. En el Hilo Rojo cada vínculo corresponde a una relación de compañeros del banco manual. Las dos fichas comparten el algoritmo de recorrido y cada una conserva el significado de sus vínculos.

La búsqueda en anchura calcula la distancia y guarda una prueba del camino. El generador publica una tarjeta si el camino original tiene una sola solución de longitud mínima y queda un desvío jugable al retirar el club intermedio. Los distractores de clubes y futbolistas salen del entorno de los dos extremos. La devolución muestra la ruta original y una ruta mínima alternativa. El Hilo Rojo vuelve a calcular las opciones del atajo con los vetos y los nombres quemados de ese turno.

## Ensayo contrarreloj

Jugable en la PWA. Para 2 a 12 personas. Cada escena presenta seis tareas, con algunos requisitos entre sí y sólo dos equipos para hacerlas. La mesa debe asignar un único refuerzo y anticipar en qué minuto termina todo.

```mermaid
flowchart LR
  Consola --> Escenas
  Focos --> Escenas
  Guion --> Marcas
  Escenas --> Prueba
  Marcas --> Prueba
```

El planificador comprueba que las dependencias no formen ciclos. Busca el mejor cronograma por estados, identificados por tareas completas y minutos restantes de las que están en marcha. Puede probar esperar a que se libere una tarea aunque quede un equipo disponible. Cada ronda tiene una sola intervención óptima y muestra un cronograma que cumple las dependencias y el límite de dos equipos.

## Reparto de emergencia

Juego para 2 a 12 personas. Cada integrante de un elenco ficticio está habilitado para algunos roles. Un rol sólo puede ocuparlo una persona. Al comienzo falta un puesto aunque todos tengan alguna opción. Hay que elegir a quién capacitar y para qué.

Por ejemplo, si tres personas sólo pueden optar por Luces o Sonido, cambiar quién cubre esos dos puestos no alcanza. Una capacitación para Vestuario puede permitir que entren las tres y que otra persona pase de Vestuario a Cámara.

- Cada participante elige una de cinco capacitaciones y distribuye los roles en privado. La capacitación correcta vale 3 puntos y la asignación vale hasta 2.
- En 225 casos con 5, 6 o 7 roles, cada capacitación agrega una habilidad, pero sólo una habilita un reparto completo. La segunda ronda usa 7 roles si al menos el 75 % de la mesa completó la primera.
- El emparejamiento máximo busca caminos de aumento que reasignan personas sin repetir roles. El generador verifica todas las capacitaciones. Al cierre, el juego muestra el grupo trabado por falta de puestos y una asignación completa.

# Modo multidispositivo (sala en tiempo real) — análisis

Fecha: 2026-12-05. Estado: implementado (PREVION-022/023). Ver sección «Implementación».

## Punto de partida (verificado en el código)
- Cada juego es una máquina de estados pura: `create / view / act / auto`, con estado serializable a JSON (las pruebas ya lo hacen en cada paso). `view(s).private = asiento` marca las pantallas que sólo debe ver una persona; `app.js` las tapa con "Pasale el celu a X".
- Hoy todo es 1 celu que se pasa. Los turnos privados son secuenciales (el cursor avanza asiento por asiento), y eso es lo lento.
- No hay backend (invariante del proyecto). El multidispositivo exige al menos un canal de mensajes.

## Arquitectura propuesta
Anfitrión autoritativo: el celu del anfitrión corre el mismo `Kit.games[id]` y es la única fuente de verdad. Los demás celus son clientes ligeros:
1. Cliente → anfitrión: `{seat, acción, valor}`.
2. El anfitrión valida con `act()` y emite a cada asiento su vista: pública a todos, `private` sólo al dueño y "esperando a X" al resto.
3. Reconexión: el cliente guarda sala + asiento y pide el estado al volver.
Código de sala de 4 letras y QR para unirse. Los nombres salen de la sala, no de la mesa local.

## Tres niveles de beneficio
**Nivel 1 — genérico, sin tocar los juegos.** Cada celu ve sólo lo suyo; se elimina el "pasale el celu". Sirve a los 99 juegos.

**Nivel 2 — modo paralelo.** Donde hoy se responde de a uno, todos responden a la vez y se revela al llegar la última respuesta. Requiere declarar por juego qué fase es paralela (los cursores son internos y distintos por juego), con un adaptador pequeño: `parallel: { phase, submit(seat, valor) }`. Fases candidatas (cantidad de pantallas privadas sobre un partido de 4 personas):
- Trivia/cuestionarios de fútbol y lógica (`brief → answer* → result`, ~20 juegos, incluye Copa del Saber): 12–40 pasadas de celu por partida.
- Telepatía, Censo, ¿Qué preferís?, Titulares de Mañana, Prestado, Mesa Señala, Minoría Ruidosa, Retos Negociados, Polígrafo Social, Sala de Espejos, Chamuyo Futbolero, Prode de la Banda, Cadena Pinchada, Margen de Error, All In, Laboratorio, Bolsa de Valores.
- Votaciones de rol oculto (`vote*`) en Refugio, Pueblo de Fantasmas, Partido Arreglado, Congreso, Expediente, Paciente Cero.

**Nivel 3 — juegos que ganan un modo nuevo.** Sólo tienen sentido con varios celus:
- Desconfío Yunta (112 turnos privados + 210 públicos): cada quien baja cartas en su mano real.
- Rol oculto con fase nocturna simultánea (Pueblo de Fantasmas, Doble Agente, Partido Arreglado): los roles se despiertan en paralelo sin "cerrá los ojos".
- Farol Enciclopédico, Trunfo a Ciegas, Mercado de Pases, Subasta del Tiempo: pujas simultáneas con cuenta regresiva compartida.
- El Prófugo: movimientos ocultos reales; el policía ve un mapa distinto.
- Mano a Mano, Quién es el Crack, Hilo Rojo, La Pared: turnos públicos; mejora menor (cada quien ve el tablero en su celu).

## Qué no gana nada
Juegos presenciales por voz/actuación (Tabú Armado, Voz Cambiada, Frente Alto, Silaba Trampa, Barco Pirata): el celu sólo hace de árbitro. Se pueden dejar en 1 celu o mostrar la consigna privada a cada uno.

## Transporte (decisión pendiente)
| Opción | Costo | Pro | Contra |
|---|---|---|---|
| WebRTC P2P con señalización por QR/código | 0 | Sin servidor, respeta "sin backend" | Más pasos para unirse; puede fallar en redes móviles (NAT) |
| WebRTC + servidor público de señalización (PeerJS) | 0 | Unirse con código; muy poco código | Depende de un tercero; sin TURN falla en algunas redes |
| Servicio de tiempo real (Ably, Supabase Realtime, Firebase) | gratis hasta un tope | Muy fiable, reconexión | Cuenta y claves; rompe "sin backend" |
| Servidor propio de WebSocket (PartyKit/Cloudflare, Fly) | bajo | Control total | Hay que mantenerlo; Vercel no sirve WebSocket |

## Orden sugerido
1. Capa de sala + Nivel 1 con Telepatía, Censo y un juego `brief/answer*` como prueba de punta a punta.
2. Adaptador paralelo y migración de las fases de la lista.
3. Nivel 3 por valor: Desconfío Yunta, Pueblo de Fantasmas, Farol.
4. Pruebas: simulación de N clientes con orden de llegada aleatorio y desconexiones; los tests existentes de bots se reutilizan.

## Implementación (verificada)
- `room.js`: lógica pura de sala (anfitrión autoritativo). Unirse, reconexión por token, vistas por asiento, fase paralela (`parallel(s)` declarado por el juego), jugar por alguien desconectado, exportar/retomar sala.
- `room-ui.js`: pantallas (crear, unirse, lobby, partida, final), red PeerJS (`vendor/peerjs.min.js`, carga diferida), latidos de conexión, reconexión del invitado (hasta 20 intentos), retomar sala si el anfitrión recarga, sanitización del HTML recibido, aviso de turno accesible y vibración.
- Fases paralelas activas en 30+ juegos (roles, votos, respuestas y apuestas secretas). Se eligieron por semántica (entrada secreta simultánea) y se comprobó que jugar en paralelo da el mismo estado final que por turnos (`tests/room.test.js`). Quedan por turnos las fases donde cada acción depende de la anterior (pujas, movimientos, manos abiertas).
- Pruebas: `tests/room.test.js` (lógica) y `tests/room-ui.test.js` (interfaz con jsdom y red simulada; se omite si jsdom no está instalado: `npm i --no-save jsdom`).
- Sin verificar: conexión real entre celus (WebRTC/NAT, servicio público de señalización) y uso táctil. Sin QR: se comparte código y enlace `#sala=XXXX`.

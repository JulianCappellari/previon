# Previón

97 fichas para jugar entre amigos, más la **Copa de la Previa**, un torneo de 3, 5 o 7 juegos. La mesa comparte un dispositivo y cada persona confirma su turno cuando recibe el celu.

## Jugar

Elegí un juego, leé las reglas y cargá los nombres. Podés usar **Mi mesa** para guardar los jugadores, **Sorprendeme** para elegir al azar y **Salir de la partida** para pausarla.

En una pestaña, la partida se conserva al recargarla. Desde la app instalada, también podés recuperarla al volver a abrirla. Si estás en un turno privado, volvés a descubrirlo. Cada ficha indica cuántos jugadores admite.

El filtro **Nuevos** reúne las fichas de los dos bancos recién incorporados y las que tienen una variante nueva. Las variantes se eligen en **Versión** al armar la mesa.

- **Fútbol.** 15 juegos de los listados, la Copa del Saber y Picadito mental. La Copa guarda un promedio por área en el **Carnet de Hincha**. En el **Prode de la banda** queda guardada una fecha por navegador y los desenlaces se cargan a mano. [Banco de fútbol](IDEAS_JUEGOS_FUTBOL_UNIFICADO.md)
- **Sociales.** 16 juegos y 7 modos en las fichas de El Censo, El Infiltrado de la Selección, Doblaje de Emergencia, Pacto de Caballeros, Hipótesis y Titulares del Mañana. Algunos se juegan hablando o con materiales de mesa, y la app registra las decisiones. [Banco social](JUEGOS_SOCIALES_UNIFICADOS.md)

## Probar y publicar la PWA

Para generar el paquete y probarlo en esta computadora, ejecutá estos comandos desde la carpeta del proyecto.

```powershell
npm run build
npm test
npm run serve
```

Abrí [Previón local](http://127.0.0.1:8765/). Entrá en **Instalar app**. Después de que se descarguen los juegos, podés desactivar la conexión y recargar. Para probar sólo los juegos sin servidor también podés abrir `index.html` directamente.

Para publicar, subí **el contenido de `dist/`** a un hosting estático con HTTPS. La salida es compatible con la raíz del sitio y con subcarpetas. Configurá una revalidación frecuente de `sw.js`, `index.html` y `manifest.webmanifest`. Publicá todos los archivos de la misma compilación juntos y servilos sin reescrituras de contenido, como la minificación de HTML por parte del hosting. El service worker verifica que cada archivo descargado corresponda a esa compilación.

Las nuevas versiones se descargan mientras la app está abierta. Cuando haya una lista, cerrá todas las ventanas de Previón y abrila de nuevo. La partida guardada sigue disponible. Los datos de mesa, Liga, Carnet y prode se guardan en el almacenamiento local de cada navegador.

La descarga de los juegos requiere una primera visita con conexión. Los enlaces a fuentes externas se abren en el navegador y necesitan conexión. [Instalación de una PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

## Desarrollo

`data.js` guarda el catálogo y las 62 tarjetas de los juegos originales. `engine.js` aplica sus reglas. `kit.js` provee el registro y las pantallas compartidas de los módulos. `app.js` coordina la interfaz y el guardado. `pwa.js` gestiona la instalación. `tools/sw-runtime.js` contiene la lógica del worker que se genera durante `npm run build`.

[Alcance y mecánicas](docs/PRODUCT.md) · [Evidencia de verificación](docs/EXECUTION_EVIDENCE.json)

## Juegos modulares
Los módulos de `games/` registran juegos mediante `Kit.register` y versiones mediante `Kit.variant`. Tras agregar un archivo, corré `node tools/sync-games.js` para enlazarlo en `index.html`.

El contenido nuevo usa tarjetas con cortes definidos y bancos acotados para corregir respuestas. Mapa futbolero puntúa la distancia entre ciudades seleccionadas. Sílaba Trampa y Ni Tan Raro usan vocabularios definidos. Los tiempos y puntajes quedan pendientes de probar en una juntada real.

## Cobertura de ideas
- **Catálogo maestro (30 juegos):** completo. Los módulos son adaptaciones a un celu compartido y varios simplifican el diseño original (por ejemplo, La Pizarra del DT usa planteles abstractos en lugar de futbolistas reales, y Contrabando de Datos no detecta pérdida de foco).
- **`docs/01` a `docs/03`:** implementados Hipótesis, Expediente, Rueda de Reconocimiento, All In, Margen de Error, Sobreviviente, Trunfo a Ciegas, La Pared, Lo Saco en 3, Partido Arreglado, El Relator, Coartada, Previsible, Prestado, Censo, Contrabando (creatividad), Escena Oculta, Diccionario en Extinción, Telepatía, Refugio, Laboratorio, El Congreso, Decreto, Paciente Cero, El Oráculo, Nuestra Historia y El Prófugo. Son adaptaciones a un celu compartido y simplifican el diseño original: sin QR (Paciente Cero registra los brindis a mano), sin micrófono ni acelerómetro (El Relator tiene un «gritómetro» que puntúa la mesa), sin reconocimiento de voz (Diccionario en Extinción anota las palabras a mano), sin arte por capas (la Rueda describe los rasgos con texto), sin base de estadísticas (Trunfo a Ciegas usa 28 futbolistas con datos estables) y sin libro de la banda persistente (Prestado y Nuestra Historia cargan sus anécdotas y recuerdos al empezar cada partida).
- **Descartados por el propio catálogo (no son juegos):** Licitación, La Escalera, Sicario (pasa a sistema), Penales (desempate), Ladrón de Identidad, La Timba y los microjuegos de Decreto (Duelo del Oeste, Reloj Interno y El Mozo, que quedaron dentro de Decreto sin sensores).
- **Sistemas de ecosistema:** Copa de la noche, **Liga de la Banda** (puntos persistentes por persona en el navegador: 3 al ganador y 1 al resto, con Balón de Oro y Pecho Frío), **Anti-Google 🚩** y **Capa Previa 🥂** (ambos opcionales, en «Liga y ajustes»). Faltan rivalidades/clásicos, misiones secretas, Contratos, Jefe Final, dificultad adaptativa y el libro de anécdotas persistente.
- **Datos verificables:** los de fútbol, historia y biología son hechos muy conocidos, pero hay que revisarlos con fuente antes de publicar.
- **¿Qué preferís?:** módulo `games/que-preferis.js` con los 252 dilemas de `QUE_PREFERIS_UNIFICADO.md` (16 temas, filtrables). Si cambia el .md, hay que regenerar los datos embebidos en el módulo.


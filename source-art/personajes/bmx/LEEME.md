# BMX azul y cuarto de tubo · La Trolina Fighters

Extrae el ZIP y abre `visor.html`. El selector muestra la entrada en la BMX azul, el ultimate de fachada, el ultimate de interior, el combate y la galería de la bici y las rampas. Este paquete incluye el atlas y los retratos del luchador y puede importarse por sí solo.

| Recurso | Archivos |
|---|---|
| BMX de la foto | `objetos/bmx-azul-perfil.png`, `bmx-azul-frontal-34.png`, `bmx-azul-trasera-34.png` y `bmx-azul-caballito.png`. También están juntos en `objetos/bmx-azul-vistas.png`. |
| Entrada con la bici azul | `tiras/bmx-rodar.png`, `bmx-frenar.png` y `bmx-bajar.png`. Dos poses por tira. |
| Salto, contacto y bajada | `tiras/bmx-salto-rampa.png`. Ocho poses de 256 × 224 px, cuatro columnas y dos filas. |
| Cuartos de tubo de cemento | `objetos/rampa-exterior.png` y `objetos/rampa-interior.png`. Cada sprite compacto tiene su propio perfil de rodadura. |
| Datos y movimiento | `fighter.json`, `extension.json`, `bmx-rampa.json` y `bmx-movimiento.js`. |

## Secuencia del ultimate

1. Monta el andamio y el cuarto de tubo. Los eventos `scaffold-build` y `ramp-build` se emiten desde la tira `montar-andamio`. En la fachada usa el segundo piso y el cuarto de tubo alto. Dentro del bar usa el piso único y el cuarto de tubo bajo.
2. Desde la plataforma, reproduce el lanzamiento del ladrillo y la calada del puro. El evento de curación sigue siendo único por activación y propone un 12 % de la vida máxima.
3. El luchador monta en la BMX, despega del andamio, pasa por el ápice del salto y aterriza en la rampa con la bici inclinada en la dirección de la pendiente.
4. Recorre la rampa hasta el suelo con las poses de descenso y pedaleo. Al terminar, enlaza con `bmx-bajar` y `idle` si el motor necesita recuperar la guardia.

## Integración

`bmx-rampa.json` describe las ocho poses con rectángulo de atlas, anclaje, inclinación nativa y contactos de rueda en coordenadas de celda. `track` describe la superficie de cada rampa desde su extremo alto a la izquierda hasta el suelo a la derecha. `landingX` es la fracción del recorrido a la que llega el centro de la bici.

El módulo `bmx-movimiento.js` permite convertir el perfil a coordenadas del escenario con `trackInWorld(ramp, x, y, scale)`, consultar la posición y el ángulo de la bici con `rampPosition(track, x, axleSpan)`, y dibujar el salto con `jumpPosition(t, start, landing, arcHeight)`. `t` va de 0 a 1. Convierte `axleSpan` y la altura de arco a la escala del escenario. Al dibujar, usa el anclaje de cada cuadro y aplica la diferencia entre la inclinación devuelta y el ángulo nativo. Para la otra dirección, refleja la escena y sus anclajes respecto al origen de la maniobra.

Los fotogramas de entrada y salto ya incorporan al ciclista y su bicicleta. La bici independiente sirve para aparcarla, mostrarla en la plataforma o componer otras poses. El atlas de combate mantiene celdas de 192 × 176 px y el ancla (56,160). Usa vecino más próximo para escalar.

El visor demuestra los tiempos y el recorrido. Los nombres de eventos en `bmx-rampa.json` sirven para conectar el control de la maniobra al motor, que sigue a cargo de las colisiones y el balance.

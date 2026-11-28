# Originales gráficos seleccionados

Imágenes ya generadas durante el trabajo, conservadas para volver a empaquetar los assets sin solicitar nuevas generaciones.

| Archivo | Uso |
| --- | --- |
| `fighter-base.png` | 18 poses originales de guardia, puño y patada |
| `fighter-throw.png` | 6 poses originales para lanzamiento, con manos sin botella |
| `bottle-estrella-galicia.png` | Botellín pixel art correspondiente a la última referencia |
| `stage-wall.png` | Fachada y pavimento sin mobiliario |
| `stage-tables.png` | Mobiliario sobre transparencia |

`tools/rebuild_assets.py` reconstruye los recursos finales a partir de estos originales. Los ajustes de recorte, ancla, escala y extracción de la franja frontal están codificados en los scripts. La dirección visual está descrita en `ART_DIRECTION.txt`.

## Originales policiales de v1.4

- `police-officer.png`: 24 poses del agente sobre transparencia; espera, caminar, alto y radio.
- `police-patrol.png`: coche base sin escena ni personas. Los cuatro estados geométricos de luz se empaquetan desde este original.

`tools/build_police.py` produce los PNG y metadatos. No necesita una nueva generación de imágenes.

## Interior del bar (v0.16)

`escenarios/interior/`: lo necesario del paquete `la-trolina-interior-assets` (fondos, mostradores, muebles, `escenario.json` y `LEEME.md`). `tools/integrate_interior.py` lo reescala y escribe `assets/stages/interior/`. Sin argumentos usa esta copia.

## Menú del bar (v0.17)

`menu-bar/`:

| Carpeta o archivo | Contenido |
| --- | --- |
| `paquete/` | El paquete `la-trolina-assets-menu-bar`: capas del menú, interfaz, **objetos jugables y efectos para el interior** (aún sin usar) y `LEEME.txt` |
| `vistas/` | Las seis vistas de `la-trolina-vista-entrada` |
| `alineacion.json` | Cómo pasan las capas del paquete a las vistas |
| `mascaras/` | Siluetas de los objetos que se iluminan; se pueden retocar a mano |

`tools/integrate_menu_bar.py` escribe `assets/menu/`.


## BMX (v0.18)

`personajes/bmx/`: del paquete `la-trolina-bmx-assets` se guardan el atlas (`fighter.png`, `fighter.json`), los retratos y `LEEME.md`; en `extras/`, `extension.json`, las tiras de la entrada y de la ultimate, los objetos (bici, andamios con sus fases de montaje, ladrillo, puro) y los efectos (humo, curación). Las tiras sueltas del atlas, el visor y las vistas previas se quedan en el paquete. `juego.json` lleva los ajustes a mano (boca, y piso, escalera y fase final de cada andamio). `tools/integrate_character.py` (sin argumentos) lo vuelve a integrar.

### v0.19: BMX azul y cuarto de tubo

Del paquete `la-trolina-bmx-cuarto-de-tubo` se guardan el atlas (el mismo), los retratos y su `LEEME.md`. En `extras/` van la entrada con la BMX azul, `bmx-rampa.json`, la tira del salto (`tiras/bmx-salto-rampa.png`), las rampas y las vistas de la bici azul. La bici verde de antes (entrada, bici suelta, su `extension.json` y su `LEEME.md`) está en `extras/bici-verde/`. Lo que se ajusta a mano está en `juego.json`: bicis y su color para el salto, escala del salto y hueco entre el andamio y la rampa.

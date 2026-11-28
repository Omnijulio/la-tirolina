/* Plantel de personajes.
 * Todos comparten las animaciones de assets/fighter.json (celdas 192x176, ancla 56,160).
 * Las variantes son recoloreados PROVISIONALES generados con tools/build_characters.py.
 * Arte propio (desde v0.13, Rizos): tools/integrate_character.py genera su atlas con la misma
 * distribución de filas y assets/characters/art-data.js con su retrato y la mano del botellín.
 * Tiempos y cajas de golpe son comunes: el equilibrio lo marcan las stats.
 *
 * stats:
 *   hp         vida base
 *   power      multiplicador de daño
 *   speed      multiplicador de velocidad al andar/saltar
 *   tolerance  aguante al alcohol (0 = normal, positivo reduce el "puntillo")
 *   aim        puntería: reduce fallos e imprecisión del lanzamiento (1 = normal)
 * special: ultimate propio del personaje (se carga encadenando golpes).
 *   id 'dardo' (El Barbas), 'fuente' (El Peñista), 'piti' (Rizos), 'bolsa' (El Sombrerero) o 'andamio' (BMX).
 *   El resto lo recibirá más adelante.
 * weapon: arma que lleva (id de TrolinaRules.WEAPONS, p. ej. 'baston'). Se la pueden quitar y la recupera;
 *   ver game/data/weapons.js. Con arte propio, su atlas sin arma está en assets/characters/art-data.js.
 * stab: su bebida y su tabaco (ids de game/data/items.js). Si los lleva, su fuerza se
 *   multiplica (TrolinaRules.STAB, como el STAB de Pokémon).
 * size: tamaño en pantalla (1 = normal). Escala el dibujo y sus cajas de golpe; los
 *   botellines que lanza vuelan igual que los de todos.
 * unlock:
 *   start: true  -> disponible desde el principio (también en partidas guardadas de antes)
 *   story: n     -> se desbloquea al ganar el combate n del modo historia
 *   price: cents -> precio en la tienda para desbloquearlo antes
 */
(function (root) {
  const CHARACTERS = [
    {
      id: 'barbas', name: 'El Barbas', color: '#9fb35e',
      atlas: 'assets/characters/barbas.png',
      tagline: 'El de toda la vida. Equilibrado y fiel a la terraza.',
      stats: { hp: 100, power: 1.0, speed: 1.0, tolerance: 0.10, aim: 1.0 },
      unlock: { start: true, price: 0 },
      special: {
        id: 'dardo', name: 'Dardo certero', short: 'DARDO',
        desc: 'Lanza un dardo ultrapreciso que busca al rival, no se puede bloquear y hace muchísimo daño. Se carga encadenando combos.'
      },
      stab: { drink: 'redlabel', smoke: 'camel' },
      cpu: { bottles: 0, style: 'balanced' }
    },
    {
      // Arte propio (source-art/personajes/rizos). Nombre provisional. Un tanque bajito:
      // mucha vida y aguante, más lento, y una ultimate que cura. Números para ajustar jugando.
      id: 'rizos', name: 'Rizos', color: '#c98a52',
      atlas: 'assets/characters/rizos.png', size: 0.85,
      tagline: 'Bajito, melenudo y duro como una pared. Llega en patinete y aguanta lo que le eches.',
      stats: { hp: 150, power: 0.95, speed: 0.86, tolerance: 0.4, aim: 0.9 },
      unlock: { start: true, price: 0 },
      special: {
        id: 'piti', name: 'Pausa para el piti', short: 'PITI',
        desc: 'Para la pelea 2 segundos: se sienta en un taburete, se fuma un cigarro y recupera casi media vida. Al levantarse le lanza la china al rival y lo manda para atrás. Mientras, el rival solo puede fumar. Se carga encadenando golpes.'
      },
      stab: { drink: 'destornillador', smoke: 'ducados' },
      cpu: { bottles: 1, style: 'brawler' }
    },
    {
      // Arte propio con y sin bastón (source-art/personajes/sombrero). Nombre provisional. Flojo a pelo
      // y fuerte con el bastón: el rival tiene que quitárselo (guardia justa o combo) y él, recuperarlo.
      id: 'sombrero', name: 'El Sombrerero', color: '#b4b0c4',
      atlas: 'assets/characters/sombrero.png',
      tagline: 'Gorro de pescador y bastón de paseo. Con el bastón no hay quien le tosa; sin él, se le ve el plumero. Llega en bici.',
      stats: { hp: 96, power: 0.85, speed: 1.0, tolerance: 0.1, aim: 1.0 },
      weapon: 'baston',
      unlock: { start: true, price: 0 },
      special: {
        id: 'bolsa', name: 'La bolsita', short: 'BOLSA',
        desc: 'Recupera el bastón si se le había caído, saca una bolsa blanca atada con hilo verde, se la sopla en la cara al rival y le arrea un bastonazo que lo tumba. Se carga encadenando golpes.'
      },
      cpu: { bottles: 1, style: 'balanced' }
    },
    {
      // Arte propio (source-art/personajes/bmx, paquete la-trolina-bmx-assets). Nombre provisional.
      // Bajito (al 90 %: como Rizos, un pelo más alto), ágil y con buena puntería; su ultimate le da algo de vida.
      // STAB (v0.19.1): Barceló con cola y chiflo.
      id: 'bmx', name: 'BMX', color: '#86b7a3',
      atlas: 'assets/characters/bmx.png', size: 0.9,
      stab: { drink: 'barcelo', smoke: 'chiflo' },
      tagline: 'Gorra, barba y brazos tatuados. Llega en BMX y, si hace falta, monta un andamio y una rampa en un momento.',
      stats: { hp: 98, power: 1.0, speed: 1.1, tolerance: 0.15, aim: 1.15 },
      unlock: { start: true, price: 0 },
      special: {
        id: 'andamio', name: 'El andamio', short: 'ANDAMIO',
        desc: 'Monta un andamio y un cuarto de tubo, se sube y le tira un ladrillo al rival que no se puede bloquear y lo tumba. Arriba se fuma un puro que le devuelve un poco de vida, y baja saltando con la BMX a la rampa, que empuja al rival hacia atrás. Mientras, el rival solo puede fumar. Se carga encadenando golpes.'
      },
      cpu: { bottles: 1, style: 'rushdown' }
    },
    {
      id: 'runner', name: 'El Runner', color: '#3fd0d4',
      atlas: 'assets/characters/runner.png',
      tagline: 'Sale a correr… y acaba en el bar. Rápido pero frágil.',
      stats: { hp: 86, power: 0.9, speed: 1.22, tolerance: -0.10, aim: 1.05 },
      unlock: { story: 0, price: 12000 },
      cpu: { bottles: -1, style: 'rushdown' }
    },
    {
      id: 'penista', name: 'El Peñista', color: '#e8424a',
      atlas: 'assets/characters/penista.png',
      tagline: 'Lleva desde las fiestas sin dormir. Pega muy fuerte.',
      stats: { hp: 104, power: 1.15, speed: 0.94, tolerance: 0.30, aim: 0.9 },
      unlock: { story: 1, price: 20000 },
      special: {
        id: 'fuente', name: 'Al pilón', short: 'PILÓN',
        desc: 'Se lanza a por el rival, lo agarra y lo tira a la fuente de la izquierda (en el interior del bar, por encima de la barra al fregadero): le quita muchísima vida y lo deja empapado y más lento un buen rato. No se puede bloquear. Se carga encadenando combos.',
        // En el interior del bar no hay fuente (v0.16): mismo golpe, al fregadero.
        interior: { name: 'Al fregadero', short: 'FREGADERO' }
      },
      cpu: { bottles: 2, style: 'brawler' }
    },
    {
      id: 'camarero', name: 'El Camarero', color: '#e9e6dc',
      atlas: 'assets/characters/camarero.png',
      tagline: 'Lanza botellines con precisión de bandeja.',
      stats: { hp: 108, power: 1.0, speed: 1.02, tolerance: 0.15, aim: 1.3 },
      unlock: { story: 2, price: 30000 },
      cpu: { bottles: 1, style: 'zoner' }
    },
    {
      id: 'motero', name: 'El Motero', color: '#b07a45',
      atlas: 'assets/characters/motero.png',
      tagline: 'Duro como el asfalto. Lento, pero aguanta lo que le echen.',
      stats: { hp: 122, power: 1.2, speed: 0.86, tolerance: 0.25, aim: 0.85 },
      unlock: { story: 3, price: 45000 },
      cpu: { bottles: 2, style: 'brawler' }
    },
    {
      id: 'dueno', name: 'El Dueño', color: '#c2406f', boss: true,
      atlas: 'assets/characters/dueno.png',
      tagline: 'Jefe final de La Trolina. Aquí se hace lo que él dice.',
      stats: { hp: 128, power: 1.18, speed: 1.05, tolerance: 0.35, aim: 1.15 },
      unlock: { story: 4, price: 80000 },
      cpu: { bottles: 1, style: 'balanced' }
    }
  ];

  // Orden de rivales del modo historia. El índice coincide con unlock.story.
  // Los personajes con unlock.start no están en la historia.
  const STORY = ['runner', 'penista', 'camarero', 'motero', 'dueno'];

  root.TROLINA_CHARACTERS = CHARACTERS;
  root.TROLINA_STORY = STORY;
  if (typeof module !== 'undefined') module.exports = { CHARACTERS, STORY };
})(typeof window !== 'undefined' ? window : globalThis);

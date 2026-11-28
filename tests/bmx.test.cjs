/* BMX (v0.18; v0.19 con la BMX azul, el cuarto de tubo y bici a elegir): paquetes completos integrados con
 * tools/integrate_character.py. Comprueba los datos generados, que la ultimate cabe en pantalla, que las
 * dos bicis solo cambian el dibujo y que la simulación no rompe el multijugador. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.join(__dirname, '..');
const R = require(path.join(root, 'game/core/rules.js'));
const { CHARACTERS } = require(path.join(root, 'game/data/characters.js'));
const scope = { window: {} };
vm.createContext(scope);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/characters/art-data.js'), 'utf8'), scope);
const ART = JSON.parse(JSON.stringify(scope.window.TROLINA_CHARACTER_ART));
const bmx = CHARACTERS.find((c) => c.id === 'bmx');
const rizos = CHARACTERS.find((c) => c.id === 'rizos');
const art = ART.bmx, ex = art && art.extras;
const S = 2, GROUND = 486;

function pngSize(rel) {
  const b = fs.readFileSync(path.join(root, rel));
  assert.equal(b.toString('ascii', 1, 4), 'PNG', rel + ' no es un PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
const total = (a) => a.frames.reduce((n, f) => n + f[2], 0);

test('BMX: en el plantel desde el principio, del tamaño de Rizos (un pelo más alto) y con su ultimate', () => {
  assert.ok(bmx && bmx.unlock.start, 'disponible desde el principio');
  assert.equal(bmx.atlas, 'assets/characters/bmx.png');
  assert.equal(bmx.special.id, 'andamio');
  assert.ok(bmx.size > rizos.size && bmx.size < 1, 'algo más alto que Rizos y más bajo que los demás');
  assert.ok(art && art.portrait && fs.existsSync(path.join(root, art.portrait)));
  assert.ok(art.mouth, 'boca para el pitillo');
  // STAB (v0.19.1): Barceló con cola y chiflo, en La Barra y con su icono.
  const { BAR_ITEMS } = require(path.join(root, 'game/data/items.js'));
  assert.deepEqual(bmx.stab, { drink: 'barcelo', smoke: 'chiflo' });
  const barcelo = BAR_ITEMS.find((i) => i.id === 'barcelo');
  assert.ok(barcelo && barcelo.kind === 'drink' && barcelo.name === 'Barceló con cola');
  assert.ok(fs.existsSync(path.join(root, barcelo.icon.replace(/^img:/, ''))), 'icono del Barceló con cola');
  // Las poses en el aire del paquete venían altas: se bajan como las de los demás.
  for (const k of ['jump:1', 'jump:2', 'jump:3', 'air:0', 'air:2', 'hit:4', 'grabbed:1']) assert.ok(art.loweredAirborne[k] > 0, k);
  assert.ok(!Object.keys(art.loweredAirborne).some((k) => k.startsWith('idle') || k.startsWith('walk')), 'de pie no se toca');
});

test('BMX: segunda hoja con la entrada, la ultimate y el salto en BMX', () => {
  assert.ok(ex, 'falta extras en art-data.js');
  const [w, h] = pngSize(ex.image);
  for (const [n, a] of Object.entries(ex.anims)) {
    for (const f of a.frames) assert.ok(f[0] % ex.cell[0] === 0 && f[1] % ex.cell[1] === 0 && f[0] < w && f[1] < h && f[2] > 0, n);
    if (!n.startsWith('bmx-salto')) assert.equal(a.ref[1], ex.cell[1] - 16, n + ': el pie, a 16 px del borde de abajo');
  }
  assert.deepEqual(ex.entrance.sequence, ['bmx-rodar', 'bmx-frenar', 'bmx-bajar']);
  assert.ok(ex.anims['bmx-rodar'].loop, 'pedalea en bucle mientras llega');
  assert.deepEqual(ex.ultimate.sequence, ['montar-andamio', 'trepar', 'lanzar-ladrillo', 'fumar-puro']);
  assert.deepEqual(ex.anims['montar-andamio'].build, [1, 2, 3], 'cada cuadro, una fase del montaje');
  assert.deepEqual(ex.anims['montar-andamio'].rampAlpha, [0, 0.55, 1], 'la rampa aparece a la vez');
  const L = ex.anims['lanzar-ladrillo'], F = ex.anims['fumar-puro'];
  assert.ok(L.release && L.release.frame === 2, 'suelta el ladrillo en el tercer cuadro');
  assert.ok(F.heal && F.emit && F.heal.frame === F.emit.frame, 'la calada cura y echa humo');
  // Salto: ocho poses con su ancla (centro de la bici en el suelo) y su inclinación.
  const J = ex.anims[ex.ride.anim], poses = Object.keys(ex.ride.poses);
  assert.deepEqual(poses, ['montado', 'despegue', 'apice', 'descenso', 'contacto', 'rampa', 'rodar-a', 'rodar-b']);
  assert.equal(J.frames.length, 8);
  for (const f of J.frames) assert.ok(f.length === 6 && f[4] > 150 && f[4] <= ex.cell[1] && Math.abs(f[5]) < 0.5);
  assert.ok(ex.ride.zoom > 0.8 && ex.ride.zoom <= 1, 'el ciclista del salto, a la escala de la entrada');
  for (const k of ['ladrillo', 'humo', 'curacion']) assert.ok(fs.existsSync(path.join(root, ex.fx[k].image)), k);
});

test('BMX: dos bicis (la azul nueva y la verde de antes) que solo cambian el dibujo', () => {
  assert.deepEqual(ex.bikes.map((b) => b.id), ['azul', 'verde']);
  assert.deepEqual(ex.bikes[0].scooter, ex.scooter, 'la primera es la de siempre');
  for (const b of ex.bikes) {
    assert.ok(fs.existsSync(path.join(root, b.scooter.image)), b.id);
    assert.ok(b.scooter.scale > 0.7 && b.scooter.scale < 0.95, b.id + ': escala de la bici aparcada');
    assert.ok(b.scooter.at[0] > ex.anims['bmx-bajar' + b.suffix].ref[0] + 40, b.id + ': la bici queda delante');
  }
  // Mismos cuadros y tiempos con cualquier bici (el multijugador no depende de la que elija cada uno).
  const v = ex.bikes[1].suffix;
  for (const n of ex.entrance.sequence.concat(ex.ride.anim)) {
    const a = ex.anims[n], b = ex.anims[n + v];
    assert.ok(b, n + v);
    assert.deepEqual(b.frames.map((f) => [f[2], f.slice(3)]), a.frames.map((f) => [f[2], f.slice(3)]), n);
  }
  const screens = fs.readFileSync(path.join(root, 'game/ui/screens.js'), 'utf8');
  assert.ok(screens.includes('bike-pick') && screens.includes('data-bike'), 'se elige en la selección de luchador');
  const main = fs.readFileSync(path.join(root, 'game/main.js'), 'utf8');
  assert.ok(/type: 'ready', char: s\.p1, bike:/.test(main), 'en el multijugador cada uno ve la bici del otro');
});

test('BMX: el andamio y el cuarto de tubo caben en pantalla', () => {
  // Se dibujan a su tamaño (como él): subido al piso, la cabeza no sube más que en un salto normal.
  const k = S * bmx.size, apex = (940 * 940) / (2 * 2700);
  for (const place of ['exterior', 'interior']) {
    const sc = ex.scaffold[place];
    assert.ok(sc, place);
    assert.deepEqual(pngSize(sc.image), [sc.frames * sc.cell[0], sc.cell[1]], place + ': fases del montaje en fila');
    assert.ok(sc.rise * k <= apex + 4, place + ': el piso no queda más alto que un salto');
    // De pie arriba (pie de atrás en su ancla, el de delante a ~85 px al lanzar), el piso está debajo.
    assert.ok(sc.at + sc.deck[0] < 0 && sc.at + sc.deck[1] >= 80, place + ': el piso le queda debajo');
    // La rampa, después del andamio (hacia el rival), del alto al suelo.
    const rp = sc.ramp, tr = rp.track;
    assert.deepEqual(pngSize(rp.image), rp.cell, place + ': rampa');
    assert.equal(rp.at, sc.at + sc.cell[0] - sc.anchor[0], place + ': la rampa, pegada al andamio (v0.19.1)');
    assert.ok(tr.every((p, i) => i === 0 || p[0] > tr[i - 1][0]), place + ': perfil de izquierda a derecha');
    assert.ok(Math.abs(tr[tr.length - 1][1] - rp.anchor[1]) < 1, place + ': acaba en el suelo');
    assert.ok(tr[0][1] < rp.anchor[1] - 40 && sc.rise > rp.anchor[1] - tr[0][1], place + ': alta, pero más baja que el piso');
    assert.ok(rp.landing > 0.2 && rp.landing < 0.8);
  }
  // Fuera se queda en el primer piso (a su tamaño, el segundo no cabe); dentro, el de ruedas.
  assert.equal(ex.scaffold.exterior.level, 1);
  assert.equal(ex.scaffold.exterior.frames, 2);
  assert.equal(ex.scaffold.interior.frames, 4);
});

test('BMX: reglas de la ultimate (ladrillo imbloqueable que tumba, algo de vida y salto a la rampa)', () => {
  const m = R.MOVES.ladrillo;
  assert.ok(m && m.unblockable && m.knockdown);
  assert.ok(R.ULT_MOVES.ladrillo, 'sin escala de combo');
  assert.ok(R.SCORE.hit.ladrillo > 0);
  assert.ok(m.damage < R.MOVES.dart.damage, 'pega menos que el dardo: además cura');
  assert.ok(R.ANDAMIO.heal > 0 && R.ANDAMIO.heal < R.PITI.heal, 'cura menos que la pausa para el piti');
  assert.ok(R.ANDAMIO.jumpArc > 0 && R.ANDAMIO.jumpArc < 1, 'el salto, más bajo que en el visor para no salirse por arriba');
  // Dura más que la pausa para el piti: unos 7–8 s con el salto.
  const A = ex.anims, P = R.ANDAMIO, len = (n) => A[n].frames.reduce((k, f) => k + f[2], 0), F = A['fumar-puro'].frames, M = ex.ride.ms;
  for (const place of ['exterior', 'interior']) {
    const ms = P.buildMs + ex.scaffold[place].rise * P.climbMsPerPx + P.aimMs + len('lanzar-ladrillo') + F[0][2] + P.puffs * (F[1][2] + F[2][2]) + F[3][2] +
      M.mount + M.jump[place] + M.roll[place] + len('bmx-bajar');
    assert.ok(ms >= 6500 && ms <= 8500, place + ': ' + Math.round(ms) + ' ms');
  }
  assert.ok(R.GAME_VERSION >= '0.19.0');
});

test('BMX: la ultimate solo usa el combate (sin azar ni trigonometría: multijugador)', () => {
  const src = fs.readFileSync(path.join(root, 'game/combat/match.js'), 'utf8');
  const sim = src.slice(src.indexOf('    startScaffold(att) {'), src.indexOf('    /** Trozos de ladrillo'));
  assert.ok(sim.includes('placeRider') && sim.includes('rampPos'), 'falta el salto a la rampa en match.js');
  assert.ok(!/Math\.(random|sin|cos|atan2|hypot|pow)|Date\.now|performance\.now/.test(sim));
  assert.ok(!/extras\.def\b/.test(sim.slice(0, sim.indexOf('    updateScaffold(tr, dt) {'))), 'la simulación, con extras.base (igual con cualquier bici)');
  const ai = fs.readFileSync(path.join(root, 'game/combat/ai.js'), 'utf8');
  assert.ok(ai.includes("sp === 'andamio'"), 'la CPU sabe cuándo usarla');
  const net = fs.readFileSync(path.join(root, 'game/net/net.js'), 'utf8');
  assert.ok(net.includes("'ladrillos='"), 'los ladrillos entran en la comprobación de sincronía');
});

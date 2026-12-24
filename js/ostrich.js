// The mail ostrich: rushes in, looks at you, tosses a fire chili behind a hard jump.
const OSTRICH_SCORE = 100;            // no visit before this score
const FIRE_TIME = 8, FIRE_REACH = 160;

// phase: '' | clear | in | toss | chase | sad | out
const ostrich = { phase: '', t: 0, x: 0, wait: 0, fire: 0 };

function resetOstrich() {
  Object.assign(ostrich, { phase: '', t: 0, x: 0, wait: 8 + Math.random() * 7, fire: 0 });
}

const ostrichBusy = () => ostrich.phase !== '';
// The world almost stops while the ostrich is standing.
const ostrichPace = () => ostrich.phase === 'sad' ? 0.15 : 1;

function go(phase) { ostrich.phase = phase; ostrich.t = 0; }

function breatheFire() {
  ostrich.fire = FIRE_TIME;
  beep(200, 900, .5, 'sawtooth');
}

// Chili challenges. Obstacle times are seconds of travel to the obstacle centre.
const CHILI_MOVES = {
  tall:   { chili: [0.33, 162], add: ['tall', 0.33] },
  cut:    { chili: [0.46, 18],  add: ['barrel', 0.2] },
  hop:    { chili: [0.3, 75],   add: ['barrel', 0.3, 'bird', 0.3] },
  stomp:  { chili: [0.3, 45],   add: ['dry', 0.2] },
  double: { chili: [0.46, 18],  add: ['barrel', 0.2, 'barrel', 0.75] },
};
const BIRD_OVER_HOP = 142;            // a short hop passes under it, a full jump does not
const HOP_BARREL_HIT = [[9, 9, 15, 27]];   // slimmer, or the hop is impossible at low speed

function tossChallenge(name = Object.keys(CHILI_MOVES)[Math.random() * 5 | 0]) {
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  const { chili, add } = CHILI_MOVES[name];
  // "keep" obstacles do not burn, so the move still has to be finished after the chili.
  let lock;                             // the chili stays locked until this cactus breaks
  const cactus = (kind, x, extra) => {
    const w = IMG[kind].width / 2 || 34;
    const o = { kind, x: x - w / 2, y: GROUND - CACTI[kind].h, w, hit: CACTI[kind].hit, keep: true, ...extra };
    obstacles.push(o);
    return o;
  };
  for (let i = 0; i < add.length; i += 2) {
    const kind = add[i], x = width + v * add[i + 1];
    if (kind === 'bird') {
      obstacles.push({ bird: true, x: x - BIRD.w / 2, y: GROUND - BIRD_OVER_HOP, w: BIRD.w, hit: BIRD.hit, keep: true });
    } else if (kind === 'dry') {
      const group = [];
      for (const dx of [0, 31]) group.push(cactus('barrel', x + dx, { dry: true, group }));
      lock = group[0];
    } else cactus(kind, x, name === 'hop' ? { hit: HOP_BARREL_HIT } : {});
  }
  items.push({ type: 'chili', x: width + v * chili[0], y: GROUND - chili[1], lock });
}

function updateOstrich(dt, scroll) {
  const o = ostrich;
  o.fire -= dt;
  if (o.fire > 0) {
    for (const b of obstacles) {
      // Volcanic rocks do not burn.
      if (!b.rock && !b.keep && b.broken === undefined && b.x < DINO_X + 70 + FIRE_REACH && b.x + b.w > DINO_X + 60) {
        b.broken = 0.05;
        b.passed = true;
      }
    }
  }

  if (!o.phase) {
    if (score() >= OSTRICH_SCORE && o.fire <= 0 && !storm.time && !storm.reward && !volcano.shown && !worldSwitching() && !stampedeBusy() && (o.wait -= dt) <= 0) go('clear');
    return;
  }
  o.t += dt;
  if (o.phase === 'clear') {
    if (!obstacles.length && !items.length) { go('in'); o.x = -130; beep(500, 1400, .35, 'square'); }
  } else if (o.phase === 'in') {
    o.x += 900 * dt;
    if (o.x >= width * 0.45) go('toss');
  } else if (o.phase === 'toss') {                   // throws without stopping
    o.x += 450 * dt;
    if (o.t > 0.35) { tossChallenge(); go('chase'); }
  } else if (o.phase === 'chase') {
    o.x += 900 * dt;                                 // zooms off while you try
    if (!items.some(i => i.type === 'chili')) {
      if (o.fire > 0) finishVisit();
      else { go('sad'); o.x = width * 0.6; }
    }
  } else if (o.phase === 'sad') {
    o.x -= scroll;
    if (o.t > 1) go('out');
  } else {
    o.x += 900 * dt;
    if (o.x > width) finishVisit();
  }
}

function finishVisit() {
  go('');
  ostrich.wait = 45 + Math.random() * 25;
  nextSpawn = speed * 0.8;
}

function drawOstrich() {
  const o = ostrich, img = IMG.ostrich;
  if (o.phase && o.phase !== 'clear' && img.naturalWidth && o.x < width) {
    const run = (time * 14 | 0) % 2;
    const frame = { in: run, chase: run, out: run, toss: 4, sad: 5 }[o.phase];
    const shake = o.phase === 'sad' && !reducedMotion ? Math.sin(o.t * 22) * 3 : 0;
    ctx.drawImage(img, frame * 240, 0, 240, 200, o.x + shake, GROUND - 98, 120, 100);
  }
  if (o.phase === 'toss') {                          // the chili flies ahead
    const k = Math.min(1, o.t / 0.35);
    drawSprite('chili', o.x + 90 + (width - o.x - 90) * k, GROUND - 90 - Math.sin(k * Math.PI) * 70);
  }
  if (o.fire > 0 && state !== 'over' && IMG.fire.naturalWidth) {
    const frame = reducedMotion ? 0 : (time * 12 | 0) % 4;
    ctx.drawImage(IMG.fire, 0, frame * 100, 300, 100, DINO_X + 70, GROUND - (isLow() ? 50 : 67) + y, FIRE_REACH, 52);
    fillRect('#3b2414', width / 2 - 62, 40, 124, 10);      // time left
    fillRect('#ff7a1f', width / 2 - 60, 42, 120 * o.fire / FIRE_TIME, 6);
  }
}
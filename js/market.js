// Market obstacles and gameplay sequences: groups of obstacles made to be played together.

// Hitbox of each obstacle as shares of its picture: [left, top, width, height]
const MARKET_KINDS = {
  jar_s:       { hit: [0.14, 0.1, 0.72, 0.9] },
  jar_m:       { hit: [0.16, 0.08, 0.68, 0.92] },
  jar_l:       { hit: [0.18, 0.06, 0.64, 0.94] },
  // Cracked jars can be smashed from above (hold duck while landing).
  cracked_s:   { hit: [0.02, 0.04, 0.96, 0.92], smash: { coins: 1, bounce: -440, shards: 8 } },
  cracked_m:   { hit: [0.02, 0.04, 0.96, 0.92], smash: { coins: 2, bounce: -480, shards: 10 } },
  cracked_l:   { hit: [0.02, 0.04, 0.96, 0.92], smash: { coins: 3, bounce: -520, shards: 12 } },
  cage:        { hit: [0.14, 0.2, 0.72, 0.78] },     // the hook on top is harmless
  cart:        { hit: [0.3, 0.1, 0.66, 0.9] },       // the handles are harmless
  clothesline: { hit: [0.04, 0.12, 0.92, 0.82], over: true },  // hangs in the air: duck
};
const CLOTHES_LIFT = 40;     // space under the washing, enough for a ducking dino
const SEQUENCE_REST = 1.2;   // seconds of empty road between two sequences

// at = seconds of travel after the sequence starts, so it stays fair at any speed.
// type: a market obstacle, 'bird' (low flyer), 'awning', 'arc' (coins over a jump),
// 'cut' (cut jump coins), 'high' (coins that only an awning bounce can reach),
// 'vendor' or 'horse_cart' (chasers from behind, see vendor.js),
// 'cracks' (a road tile that cracks and opens a hole, see collapse.js)
// or 'chickens' (scenery only, see crowd.js).
// After an awning, leave 1.6 seconds before the next obstacle so the dino can land.
// Keep at least 0.85 seconds between two obstacles.
const SEQUENCES = [
  { name: 'arcade', steps: [
    { at: 0,    type: 'cage' },
    { at: 0.95, type: 'clothesline' },
    { at: 1.95, type: 'awning' }, { at: 1.95, type: 'high' },
    { at: 2.9,  type: 'chickens' },
    { at: 3.65, type: 'cart' },
  ] },
  { name: 'trampoline', steps: [
    { at: 0,    type: 'jar_s' },
    { at: 1.0,  type: 'awning' }, { at: 1.0, type: 'high' },
    { at: 2.7,  type: 'clothesline' },
    { at: 3.65, type: 'jar_m' },
  ] },
  { name: 'rush', steps: [
    { at: 0,    type: 'cage' },
    { at: 0.95, type: 'clothesline' },
    { at: 2.0,  type: 'cart' }, { at: 2.0, type: 'arc' },
  ] },
  { name: 'potter', steps: [
    { at: 0,    type: 'jar_s' },
    { at: 0.9,  type: 'jar_m' },
    { at: 1.9,  type: 'clothesline' },
    { at: 2.9,  type: 'jar_l' }, { at: 2.9, type: 'arc' },
  ] },
  { name: 'smash', steps: [
    { at: 0,    type: 'cracked_s' },
    { at: 1.3,  type: 'cracked_m' },
    { at: 2.6,  type: 'cracked_l' },
    { at: 3.9,  type: 'clothesline' },
  ] },
  { name: 'kiln', steps: [
    { at: 0,    type: 'jar_s' },
    { at: 1.0,  type: 'cracked_m' },
    { at: 2.15, type: 'clothesline' },
    { at: 3.2,  type: 'cracked_l' }, { at: 3.2, type: 'arc' },
  ] },
  { name: 'breakage', steps: [
    { at: 0,    type: 'cage' },
    { at: 1.15, type: 'cracked_s' },
    { at: 2.45, type: 'cracked_l' },
    { at: 3.6,  type: 'cart' }, { at: 3.6, type: 'arc' },
  ] },
  { name: 'drop', steps: [
    { at: 0.2,  type: 'jar_s' }, { at: 0.2, type: 'cut' },
    { at: 1.25, type: 'clothesline' },
    { at: 2.25, type: 'cage' },
  ] },
  { name: 'flyer', steps: [
    { at: 0,    type: 'cart' },
    { at: 0.95, type: 'bird' },
    { at: 1.9,  type: 'jar_l' }, { at: 1.9, type: 'arc' },
  ] },
  { name: 'laundry', steps: [
    { at: 0,    type: 'clothesline' },
    { at: 0.95, type: 'jar_m' },
    { at: 1.9,  type: 'clothesline' },
    { at: 2.95, type: 'cart' },
  ] },
  { name: 'chase', steps: [
    { at: 0,    type: 'jar_s' },
    { at: 1.7,  type: 'vendor' },
    { at: 3.0,  type: 'clothesline' },
    { at: 3.95, type: 'jar_m' },
  ] },
  { name: 'pursuit', steps: [
    { at: 0,    type: 'cage' },
    { at: 1.8,  type: 'vendor' },
    { at: 3.1,  type: 'cart' },
  ] },
  { name: 'gallop', steps: [
    { at: 0,    type: 'jar_s' },
    { at: 1.75, type: 'horse_cart' },
    { at: 3.35, type: 'clothesline' },
    { at: 4.3,  type: 'jar_m' }, { at: 4.3, type: 'arc' },
  ] },
  { name: 'stampede', steps: [
    { at: 0,    type: 'cage' },
    { at: 1.85, type: 'horse_cart' },
    { at: 3.55, type: 'cart' }, { at: 3.55, type: 'arc' },
  ] },
  { name: 'fissure', steps: [
    { at: 0,    type: 'cracks' },
    { at: 2.1,  type: 'jar_m' },
    { at: 3.05, type: 'clothesline' },
  ] },
  { name: 'sinkhole', steps: [
    { at: 0,    type: 'jar_s' },
    { at: 0.95, type: 'cracks' },
    { at: 2.9,  type: 'cart' }, { at: 2.9, type: 'arc' },
  ] },
];

// Crazy sequences: harder mixes of everything in the market (cracks, chases, awnings
// and the normal obstacles). Kept out of the normal random pool; one appears every
// few normal sequences, never during a sandstorm.
SEQUENCES.push(
  { name: 'meltdown', crazy: true, steps: [
    { at: 0,    type: 'cracks' },
    { at: 1.2,  type: 'clothesline' },
    { at: 2.2,  type: 'vendor' },
    { at: 3.65, type: 'jar_l' }, { at: 3.65, type: 'arc' },
  ] },
  { name: 'tremor', crazy: true, steps: [
    { at: 0,    type: 'jar_s' },
    { at: 1.1,  type: 'cracks' },
    { at: 2.85, type: 'awning' }, { at: 2.85, type: 'high' },
    { at: 4.75, type: 'horse_cart' },
  ] },
  { name: 'trample', crazy: true, steps: [
    { at: 0,    type: 'cage' },
    { at: 1.8,  type: 'horse_cart' },
    { at: 3.5,  type: 'cracks' },
    { at: 5.15, type: 'jar_m' }, { at: 5.15, type: 'arc' },
  ] },
  { name: 'overdrive', crazy: true, steps: [
    { at: 0,    type: 'jar_s' },
    { at: 1.7,  type: 'vendor' },
    { at: 3.3,  type: 'cracks' },
    { at: 5.05, type: 'horse_cart' },
    { at: 6.8,  type: 'clothesline' },
  ] },
);
const CRAZY_EVERY = [4, 6];    // normal sequences before a crazy one: at least, at most

// The Crazy Escape: a rare, harder sequence. Kept out of the normal random pool.
// Jump the jar, drop under the bird, stomp the cracked jars, bounce over the boulder, bounce on the awning.
SEQUENCES.push({ name: 'escape', rare: true, steps: [
  { at: 0,    type: 'jar_s' },
  { at: 0.8,  type: 'bird' },
  { at: 1.65, type: 'cracked' },
  { at: 2.0,  type: 'boulder' },
  { at: 2.95, type: 'awning' }, { at: 2.95, type: 'high' },
] });
const ESCAPE_EVERY = [3, 5];   // normal sequences before an escape: at least, at most
let sinceEscape = 0, sinceCrazy = 0;

// Picks the next sequence: never the same one twice, the escape only now and then,
// and a crazy mix every few normal sequences (not during a sandstorm).
function nextSequence() {
  const escape = SEQUENCES.find(s => s.rare);
  const due = !storm.time && sinceEscape >= ESCAPE_EVERY[0] &&
    (sinceEscape >= ESCAPE_EVERY[1] || Math.random() < 0.4);
  if (due) return escape;
  const crazyDue = !storm.time && sinceCrazy >= CRAZY_EVERY[0] &&
    (sinceCrazy >= CRAZY_EVERY[1] || Math.random() < 0.35);
  if (crazyDue) {
    const pool = SEQUENCES.filter(s => s.crazy && s !== lastSequence);
    return pool[Math.random() * pool.length | 0];
  }
  const others = SEQUENCES.filter(s => !s.rare && !s.crazy && s !== lastSequence);
  return others[Math.random() * others.length | 0];
}

// The awning is a trampoline, not an obstacle: it can never end the run.
const AWNING_W = 116;            // drawn width
const AWNING_TOP = 46;           // height of the cloth above the ground
const AWNING_VELOCITY = -800;    // bounce speed (a normal jump is -720)
const AWNING_TEAR = 0.4;         // chance that it collapses after you use it

let lastSequence = null;
let awnings = [];
let bounced = false, rush = 0, lastHeight = 0;   // rush: seconds of speed lines left

const inMarket = () => world.phase === 'market';
function resetMarket() {
  lastSequence = null;
  awnings = [];
  bounced = false; rush = 0; lastHeight = 0;
  sinceEscape = 0; sinceCrazy = 0;
  resetEscape();
  resetReward();
  resetVendor();
  resetCollapse();
}

// Places a whole sequence past the right edge. Called from spawn().
function spawnSequence(sequence) {
  if (!sequence) sequence = nextSequence();
  lastSequence = sequence;
  // Both waits count only normal sequences; either special resets its own.
  sinceEscape = sequence.rare ? 0 : sequence.crazy ? sinceEscape : sinceEscape + 1;
  sinceCrazy = sequence.crazy ? 0 : sequence.rare ? sinceCrazy : sinceCrazy + 1;
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  const stretch = storm.time ? stormLevel().gap : 1;              // more room during a storm
  let end = 0;
  if (sequence.rare) startEscape();
  const firstObstacle = obstacles.length, firstItem = items.length;
  for (const { at, type } of sequence.steps) {
    const t = at * stretch, x = width + v * t;                    // x is the centre
    end = Math.max(end, t);
    if (type === 'arc') {
      for (const s of [0.08, 0.2, 0.33, 0.45, 0.57]) {
        items.push({ type: 'coin', x: x + v * (s - 0.33), y: GROUND - 31 - jumpHeight(s) });
      }
    } else if (type === 'cut') {
      for (const [s, up] of [[0.08, 82], [0.2, 131], [0.3, 131], [0.38, 92], [0.46, 18]]) {
        items.push({ type: 'coin', x: x + v * (s - 0.2), y: GROUND - up });
      }
    } else if (type === 'awning') {
      awnings.push({ x: x - AWNING_W / 2, used: 0, torn: Math.random() < AWNING_TEAR });
    } else if (type === 'high') {
      // s = seconds after the bounce. All of them are above the reach of a normal jump.
      for (const [s, up] of [[0.2, 193], [0.29, 208], [0.37, 214], [0.45, 208], [0.54, 193]]) {
        items.push({ type: 'coin', x: x + v * s, y: GROUND - up });
      }
    } else if (type === 'chickens') {
      addChickens(width + v * t * CROWD_DEPTH);   // they move with the houses
    } else if (type === 'bird') {
      obstacles.push({ bird: true, x: x - BIRD.w / 2, y: GROUND - 74, w: BIRD.w, hit: BIRD.hit });
    } else if (type === 'vendor') {
      sendVendor(x);
    } else if (type === 'horse_cart') {
      sendHorseCart(x);
    } else if (type === 'cracks') {
      collapseTile(x);
    } else if (type === 'cracked') {
      obstacles.push(crackedJars(x));
    } else if (type === 'boulder') {
      obstacles.push(boulder(x));
    } else {
      obstacles.push(marketObstacle(type, x));
    }
  }
  // Mark the escape's obstacles and coins, to know when it is over.
  if (sequence.rare) {
    for (const o of obstacles.slice(firstObstacle)) o.escape = true;
    for (const i of items.slice(firstItem)) i.escape = true;
  }
  nextSpawn = v * (end + SEQUENCE_REST + Math.random() * 0.4);
}

function marketObstacle(type, centre) {
  const img = IMG['market_' + type], { hit: [hx, hy, hw, hh], over, smash } = MARKET_KINDS[type];
  const w = img.width / 2 || 40, h = img.height / 2 || 40;
  const y = GROUND - h - (over ? CLOTHES_LIFT : 0);
  const o = { market: type, over, x: centre - w / 2, y, w, h, hit: [[w * hx, h * hy, w * hw, h * hh]] };
  if (smash) Object.assign(o, { breakable: true, coins: smash.coins, bounce: smash.bounce, shards: smash.shards });
  return o;
}

// Called after the dino moves: bounces it when it falls onto an awning.
function updateAwnings(dt, scroll) {
  rush -= dt;
  const height = -y;
  for (const a of awnings) {
    a.x -= scroll;
    if (a.used) a.used += dt;
    const under = a.x < DINO_X + 70 && a.x + AWNING_W > DINO_X + 30;
    if (!a.used && under && vy > 0 && lastHeight >= AWNING_TOP && height <= AWNING_TOP) bounce(a);
  }
  awnings = awnings.filter(a => a.x + AWNING_W > 0);
  lastHeight = -y;
}

function bounce(a) {
  a.used = 0.001;
  y = -AWNING_TOP;
  vy = AWNING_VELOCITY;
  bounced = true;
  rush = 0.35;
  fx.shake = 0.15;
  clothBits(DINO_X + 48, 10);
  beep(140, 560, .2, 'sine');              // rubber
  beep(560, 280, .22, 'triangle', .1);
}

function clothBits(x, count) {
  for (let i = 0; i < count; i++) {
    fx.bits.push({ x: x + Math.random() * 30 - 15, y: GROUND - AWNING_TOP,
      vx: Math.random() * 200 - 100, vy: -40 - Math.random() * 120,
      life: 0.3 + Math.random() * 0.3, size: 3 + Math.random() * 3, color: i % 2 ? '#c4472f' : '#f2dfb8' });
  }
}

// Frames: 0 flat, 1 pushed down, 2 springing back, 3 torn.
function drawAwnings() {
  const img = IMG.market_awning;
  if (!img.naturalWidth) return;
  const fw = img.width / 4, h = img.height * AWNING_W / fw;
  for (const a of awnings) {
    const frame = !a.used ? 0 : a.used < 0.1 ? 1 : a.used < 0.22 ? 2 : a.torn ? 3 : 0;
    ctx.drawImage(img, frame * fw, 0, fw, img.height, a.x, GROUND - AWNING_TOP - 10, AWNING_W, h);
    if (!a.used && !bounced) drawText('▲ bounce', a.x + AWNING_W / 2, GROUND - AWNING_TOP - 18, 13);
  }
}

// Speed lines while the bounce throws the dino up.
function drawSpeedLines() {
  if (reducedMotion || rush <= 0 || state !== 'run') return;
  ctx.globalAlpha = Math.min(1, rush * 4) * 0.8;
  for (let i = 0; i < 9; i++) {
    const x = DINO_X + 4 + i * 9 % 70, top = GROUND + y + 6 + i * 23 % 40;
    fillRect('#fff6e3', x, top, 2, 14 + i % 3 * 10);
  }
  ctx.globalAlpha = 1;
}

// A sound when an obstacle comes into view, and the tear of a used awning.
function updateMarket() {
  for (const a of awnings) {
    if (a.used < 0.22 || !a.torn || a.fell) continue;
    a.fell = true;
    clothBits(a.x + AWNING_W / 2, 14);
    beep(300, 70, .25, 'sawtooth');
  }
  for (const o of obstacles) {
    if (!o.market || o.heard || o.x > width - 20) continue;
    o.heard = true;
    if (o.market === 'cage') { beep(1500, 2200, .07, 'triangle'); beep(1700, 2400, .07, 'triangle', .12); }
    else if (o.market === 'clothesline') beep(240, 120, .16, 'triangle');
    else if (o.market === 'cart') beep(110, 80, .18, 'square');
  }
}

function drawMarketObstacle(o) {
  if (o.over) {                        // two ropes holding the line from above
    fillRect('#6b4023', o.x + 2, 0, 2, o.y + 6);
    fillRect('#6b4023', o.x + o.w - 4, 0, 2, o.y + 6);
  } else {                             // a shadow separates it from the background
    ctx.fillStyle = 'rgba(40,15,5,.35)';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, GROUND + 1, o.w * 0.55, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawSprite('market_' + o.market, o.x, o.y);
}

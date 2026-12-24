// Market obstacles and gameplay sequences: groups of obstacles made to be played together.

// Hitbox of each obstacle as shares of its picture: [left, top, width, height]
const MARKET_KINDS = {
  jar_s:       { hit: [0.14, 0.1, 0.72, 0.9] },
  jar_m:       { hit: [0.16, 0.08, 0.68, 0.92] },
  jar_l:       { hit: [0.18, 0.06, 0.64, 0.94] },
  cage:        { hit: [0.14, 0.2, 0.72, 0.78] },     // the hook on top is harmless
  cart:        { hit: [0.3, 0.1, 0.66, 0.9] },       // the handles are harmless
  clothesline: { hit: [0.04, 0.12, 0.92, 0.82], over: true },  // hangs in the air: duck
};
const CLOTHES_LIFT = 40;     // space under the washing, enough for a ducking dino
const SEQUENCE_REST = 1.2;   // seconds of empty road between two sequences

// at = seconds of travel after the sequence starts, so it stays fair at any speed.
// type: a market obstacle, 'bird' (low flyer), 'arc' (coins over a jump) or 'cut' (cut jump coins).
// Keep at least 0.85 seconds between two obstacles.
const SEQUENCES = [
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
];

let lastSequence = null;

const inMarket = () => world.phase === 'market';
function resetMarket() { lastSequence = null; }

// Places a whole sequence past the right edge. Called from spawn().
function spawnSequence(sequence) {
  if (!sequence) {
    const others = SEQUENCES.filter(s => s !== lastSequence);    // never the same one twice
    sequence = others[Math.random() * others.length | 0];
  }
  lastSequence = sequence;
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  const stretch = storm.time ? stormLevel().gap : 1;              // more room during a storm
  let end = 0;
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
    } else if (type === 'bird') {
      obstacles.push({ bird: true, x: x - BIRD.w / 2, y: GROUND - 74, w: BIRD.w, hit: BIRD.hit });
    } else {
      obstacles.push(marketObstacle(type, x));
    }
  }
  nextSpawn = v * (end + SEQUENCE_REST + Math.random() * 0.4);
}

function marketObstacle(type, centre) {
  const img = IMG['market_' + type], { hit: [hx, hy, hw, hh], over } = MARKET_KINDS[type];
  const w = img.width / 2 || 40, h = img.height / 2 || 40;
  const y = GROUND - h - (over ? CLOTHES_LIFT : 0);
  return { market: type, over, x: centre - w / 2, y, w, h, hit: [[w * hx, h * hy, w * hw, h * hh]] };
}

// A sound when an obstacle comes into view.
function updateMarket() {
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

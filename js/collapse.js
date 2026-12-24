// Ground collapse: a road tile cracks, gives way and leaves a hole the dino must jump.
// Cracks start a short fuse once they scroll into view, then the tile falls in with debris.

const CRACK_FRAMES = 3;              // frames in assets/market/ground_cracks.png
const CRACK_CELL_W = 432;            // source cell size (drawn at half size)
const CRACK_CELL_H = 300;
const CRACK_W = 112;                 // drawn crack tile size
const CRACK_H = 78;
const CRACK_TOP = 8;                 // crack tile starts this far above the road line

const HOLE_W = 100;                  // drawn hole section width
const HOLE_H = 86;                   // drawn hole section height (pit goes below ground)
const HOLE_HIT = [20, 0, 60, 18];    // opening at ground level: [left, top, width, height]

const COLLAPSE_MIN = 0.2;            // shortest crack warning (seconds)
const COLLAPSE_MAX = 0.5;            // longest crack warning
const COLLAPSE_LEAD = 0.55;          // time kept after the collapse to jump
const COLLAPSE_GRAVITY = 1400;

const DEBRIS_FRAMES = 6;             // 4 stones + 2 planks in assets/market/debris.png
const DEBRIS_CELL_W = 210;
const DEBRIS_CELL_H = 200;

let collapseDebris = [];

function resetCollapse() {
  collapseDebris = [];
}

// centre is where a still obstacle would start, like every other sequence step.
function collapseTile(centre) {
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  const visible = Math.max(0.15, (width - DINO_X - 70) / v);
  const fuse = Math.max(COLLAPSE_MIN, Math.min(COLLAPSE_MAX, visible - COLLAPSE_LEAD));
  obstacles.push({
    collapse: true, state: 'crack', x: centre - HOLE_W / 2,
    y: GROUND - HOLE_HIT[3], w: HOLE_W, h: HOLE_HIT[3],
    hit: [], t: 0, fuse, heard: false,
  });
}

function breakGround(o) {
  o.state = 'hole';
  o.t = 0;
  o.hit = [[HOLE_HIT[0], 0, HOLE_HIT[2], HOLE_HIT[3]]];
  const cx = o.x + HOLE_W / 2;
  const count = reducedMotion ? 3 : 7;
  for (let i = 0; i < count; i++) {
    const plank = i % 4 === 3;
    const frame = plank ? 4 + i % 2 : i % 4;
    const spread = reducedMotion ? 0.5 : 1;
    collapseDebris.push({
      frame,
      x: cx + (Math.random() - 0.5) * HOLE_W * 0.8,
      y: GROUND - 4 - Math.random() * 8,
      vx: (Math.random() - 0.5) * 240 * spread,
      vy: -70 - Math.random() * 220 * spread,
      angle: Math.random() * Math.PI * 2,
      spin: reducedMotion ? 0 : (Math.random() - 0.5) * 10,
      size: 18 + Math.random() * 10,
      life: 0.7 + Math.random() * 0.35,
    });
  }
  for (let i = 0; i < (reducedMotion ? 4 : 10); i++) {
    dust.push({ x: cx + (Math.random() - 0.5) * HOLE_W * 0.8, y: GROUND - 2 - Math.random() * 9,
      life: 0.3 + Math.random() * 0.25 });
  }
  if (!reducedMotion) fx.shake = 0.16;
  beep(110, 45, .28, 'sawtooth');
  beep(70, 40, .2, 'square', .02);
}

function updateCollapse(dt, scroll) {
  for (const o of obstacles) {
    if (!o.collapse || o.state !== 'crack') continue;
    if (o.x > width - 20) continue;          // start the warning once the tile is in view
    if (!o.heard) { o.heard = true; beep(360, 180, .12, 'triangle'); }
    o.t += dt;
    if (o.t >= o.fuse) breakGround(o);
  }
  collapseDebris = collapseDebris.filter(p => {
    p.vy += COLLAPSE_GRAVITY * dt;
    p.x += p.vx * dt - scroll;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    p.life -= dt;
    return p.life > 0 && p.y < HEIGHT + 40 && p.x > -50 && p.x < width + 60;
  });
}

function drawCollapse(o) {
  if (o.state === 'crack') {
    const img = IMG.market_ground_cracks;
    if (!img.naturalWidth) return;
    const frame = reducedMotion ? 1 : Math.min(CRACK_FRAMES - 1, Math.floor(o.t / o.fuse * CRACK_FRAMES));
    const x = o.x + (HOLE_W - CRACK_W) / 2;
    ctx.drawImage(img, frame * CRACK_CELL_W, 0, CRACK_CELL_W, CRACK_CELL_H,
      x, GROUND - CRACK_TOP, CRACK_W, CRACK_H);
  } else {
    const img = IMG.market_ground_hole;
    if (!img.naturalWidth) return;
    ctx.drawImage(img, o.x, GROUND - 2, HOLE_W, HOLE_H);
  }
}

function drawCollapseDebris() {
  const img = IMG.market_debris;
  if (!img.naturalWidth) return;
  for (const p of collapseDebris) {
    const s = p.size;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life * 4);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.drawImage(img, p.frame * DEBRIS_CELL_W, 0, DEBRIS_CELL_W, DEBRIS_CELL_H,
      -s / 2, -s / 2, s, s * DEBRIS_CELL_H / DEBRIS_CELL_W);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

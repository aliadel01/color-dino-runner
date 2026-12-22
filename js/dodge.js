// Perfect Dodge: clearing an obstacle at the last moment earns bonus points.
const DODGE_MARGIN = 10;      // max gap in pixels for a perfect jump
const DUCK_WINDOW = 0.1;     // ducking this late (seconds) counts as perfect
const DODGE_POINTS = 10;      // multiplied by the combo
const MAX_COMBO = 5;

const dodge = { bonus: 0, combo: 0, show: 0, points: 0, duckStart: 0, wasDucking: false };

function resetDodge() {
  Object.assign(dodge, { bonus: 0, combo: 0, show: 0, points: 0, duckStart: -1, wasDucking: false });
}

// Smallest gap between the dino and an obstacle
function gapTo(o) {
  let best = Infinity;
  for (const [x, y, w, h] of dinoBoxes()) {
    for (const [ox, oy, ow, oh] of o.hit) {
      const dx = Math.max(o.x + ox - (x + w), x - (o.x + ox + ow));
      const dy = Math.max(o.y + oy - (y + h), y - (o.y + oy + oh));
      best = Math.min(best, Math.max(dx, dy));
    }
  }
  return best;
}

function updateDodge(dt) {
  dodge.show -= dt;
  if (ducking && !dodge.wasDucking) dodge.duckStart = time;
  dodge.wasDucking = ducking;

  for (const o of obstacles) {
    if (o.passed) continue;
    // Birds ducked under are judged by timing, everything else by distance.
    if (o.bird && isLow()) {
      if (o.ducked === undefined && o.x <= DINO_X + 78) o.ducked = time - dodge.duckStart <= DUCK_WINDOW;
    } else {
      o.gap = Math.min(o.gap ?? Infinity, gapTo(o));
    }
    if (o.x + o.w < DINO_X + 18) finishDodge(o);
  }
}

function finishDodge(o) {
  o.passed = true;
  const perfect = o.ducked || o.gap <= DODGE_MARGIN;
  // Cacti standing side by side count as one obstacle.
  const next = obstacles[obstacles.indexOf(o) + 1];
  if (next && !o.bird && !next.bird && next.x - o.x < o.w) {
    next.gap = Math.min(next.gap ?? Infinity, perfect ? 0 : Infinity);
    return;
  }
  if (!perfect) { dodge.combo = 0; return; }
  dodge.combo++;
  dodge.points = DODGE_POINTS * Math.min(dodge.combo, MAX_COMBO);
  dodge.bonus += dodge.points;
  dodge.show = 0.8;
  beep(660, 1320, .1, 'triangle');
}

function drawPerfect() {
  if (dodge.show <= 0 || state === 'over') return;
  if (!reducedMotion && dodge.show > 1.3) fillRect('rgba(255,255,255,.3)', 0, 0, width, HEIGHT);

  const rise = reducedMotion ? 0 : (1.4 - dodge.show) * 30;
  const x = DINO_X + 90, y = 140 - rise;
  const line = (text, size, dy) => {
    ctx.font = 'bold ' + size + 'px ui-monospace,Consolas,monospace';
    ctx.strokeText(text, x, y + dy);
    ctx.fillText(text, x, y + dy);
  };

  ctx.textAlign = 'center';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#3b2414';
  ctx.fillStyle = '#ffe45c';
  line('+' + dodge.points, 40, 0);
  line('PERFECT!' + (dodge.combo > 1 ? ' COMBO x' + dodge.combo : ''), 18, 26);
}
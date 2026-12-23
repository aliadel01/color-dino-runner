// Dino personality: looks only. Hitboxes are never changed here.
// Eye position as [x from the left, y from the feet], in sprite heights.
const EYE = { run: [0.8, -0.83], duck: [1.45, -0.66] };

const FACES = {};
for (const name of ['happy_run1', 'happy_run2', 'squint_run1', 'squint_run2', 'sleep']) {
  FACES[name] = new Image();
  FACES[name].src = 'assets/' + name + '.png';
}
const NEAR_GAP = 22;    // a miss closer than this (but not perfect) makes the dino sweat

const persona = {};

function resetPersona() {
  Object.assign(persona, { stride: 0, squash: 0, hop: 0, sweat: 0, happy: 0, lastY: 0, lastVy: 0, seen: 0 });
}

function updatePersona(dt) {
  persona.stride += dt * 10 * speed / START_SPEED;    // legs speed up with the game
  persona.squash = Math.max(0, persona.squash - dt * 1.6);
  persona.hop -= dt;
  persona.sweat -= dt;
  persona.happy -= dt;
  if (dodge.show > 0 && persona.happy <= 0) persona.happy = 1.4;   // Perfect Dodge smile
  if (persona.lastY < 0 && y === 0) persona.squash = ducking ? 0.3 : 0.18;   // landing
  if (persona.lastVy > 0 && vy < 0 && y < 0) persona.squash = 0.3;           // stomp bounce
  persona.lastY = y;
  persona.lastVy = vy;
  if (milestone > persona.seen) { persona.seen = milestone; persona.hop = 0.6; }
  for (const o of obstacles) {
    if (o.passed && !o.reacted) {
      o.reacted = true;
      if (o.gap > DODGE_MARGIN && o.gap <= NEAR_GAP) persona.sweat = 0.7;
    }
  }
}

const redCopies = new Map();
function redCopy(img) {
  if (!redCopies.has(img)) {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = '#ff1e00';
    g.fillRect(0, 0, c.width, c.height);
    redCopies.set(img, c);
  }
  return redCopies.get(img);
}

function drawPersona() {
  const over = state === 'over', idle = state === 'ready';
  const frame = state === 'run' ? (persona.stride | 0) % 2 : 0;
  const name = over ? 'dead' : isLow() ? 'duck' : y < 0 ? 'jump' : frame ? 'run2' : 'run1';
  const img = IMG[name];
  if (!img.naturalWidth) return;
  const w = img.width / 2, h = img.height / 2;
  const calm = reducedMotion ? 0.3 : 1;

  let dx = 0, lift = 0, sx = 1, sy = 1, lean = 0;
  if (over) {
    const k = Math.min(1, (time - deadAt) / 0.25);
    if (!reducedMotion) { dx = -14 * k; lift = Math.sin(k * Math.PI) * 14; }
  } else if (idle) {
    sy = 1 + Math.sin(time * 2.5) * 0.025 * calm;     // breathing
  } else {
    const stretch = y < 0 && vy < 0 ? Math.min(0.12, -vy / 6000) : 0;
    const k = (stretch - persona.squash) * calm;
    sy = 1 + k;
    sx = 1 - k;
    if (!reducedMotion) {
      if (y === 0 && !ducking) lean = 0.08 * (speed - START_SPEED) / (MAX_SPEED - START_SPEED);
      if (persona.hop > 0) lift = Math.abs(Math.sin(persona.hop * 10)) * 7;   // milestone joy
    }
    if (y === 0) lift += frame * 2;
  }

  // Scale and lean around the feet.
  ctx.save();
  ctx.translate(DINO_X + w / 2 + dx, GROUND + (over ? 0 : y) + 2 - lift);
  ctx.rotate(lean);
  ctx.scale(sx, sy);
  // Swap in an expression on the running pose, or while waiting to start.
  let face;
  if (idle) face = time > 5 ? 'sleep' : time % 3 > 2.85 ? 'squint_run1' : null;   // doze or blink
  else if (!over && y === 0 && !ducking) {
    if (storm.time > 0) face = 'squint_run' + (frame + 1);
    else if (persona.happy > 0) face = 'happy_run' + (frame + 1);
  }
  const art = face && FACES[face].naturalWidth ? FACES[face] : img;
  const artHeight = face === 'sleep' && art !== img ? IMG.duck.height / 2 || h : h;
  ctx.drawImage(art, -w / 2, -artHeight, artHeight * art.width / art.height, artHeight);
  // Glows red while breathing fire, and blinks in the last two seconds.
  if (!over && ostrich.fire > 0 && (ostrich.fire > 2 || reducedMotion || (ostrich.fire * 6 | 0) % 2)) {
    ctx.globalAlpha = 0.45;
    ctx.drawImage(redCopy(art), -w / 2, -artHeight, artHeight * art.width / art.height, artHeight);
    ctx.globalAlpha = 1;
  }
  if (!over && dodge.combo >= MAX_COMBO) {            // sunglasses at full combo
    const [ex, ey] = EYE[isLow() ? 'duck' : 'run'];
    const gx = ex * h - w / 2, gy = ey * h;
    fillRect('#111', gx - 8, gy - 4, 17, 8);
    fillRect('#111', gx - 18, gy - 4, 11, 3);
    fillRect('#fff', gx - 5, gy - 2, 3, 2);
  }
  ctx.restore();

  const headX = DINO_X + 60 + dx, headY = GROUND + (over ? -34 : y - 56) - lift;
  if (over) {
    for (let i = 0; i < 3; i++) {
      const a = (reducedMotion ? 0 : time * 4) + i * 2.1;
      drawText('★', headX + Math.cos(a) * 18, headY + Math.sin(a) * 6, 14);
    }
  } else if (persona.hop > 0) drawText('!', headX + 18, headY - lift, 22);
  if (!over && persona.sweat > 0) {
    fillRect('#6fd3ff', headX + 14, headY + 6, 4, 7);
    fillRect('#6fd3ff', headX + 15, headY + 3, 2, 3);
  }
  if (idle && time > 5) drawText('z Z', headX + 22, headY + Math.sin(time * 2) * 3, 16);
}
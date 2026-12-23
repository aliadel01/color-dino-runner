// Volcano: appears dormant, may or may not wake up. Then tremor, glow and falling rocks.
const VOLCANO_SCORE = 150;                  // no eruption before this score
const RUMBLE = 2, ERUPT = 4;                // seconds: tremor, first rocks
const volcanoLevel = () => levelOf(VOLCANO_LEVELS, volcano.level);
const ROCK_SIZE = 30;

// time is 0 while the volcano sleeps
const volcano = { time: 0, wait: 0, nextRock: 0, message: 0, level: 0,
  shown: 0, x: 0, pace: 0, wake: 0, fake: false, faked: false, leaving: false, heat: 0 };
const DORMANT_CHANCE = 0.35;               // share of visits with no eruption

function resetVolcano() {
  Object.assign(volcano, { time: 0, wait: 3 + Math.random() * 7, nextRock: ERUPT, message: 0, level: START_LEVEL,
    shown: 0, faked: false, leaving: false, heat: 0 });
}

// Stops normal spawns early enough to clear the road before the first rock.
const volcanoBusy = () => volcano.time > RUMBLE;

function updateVolcano(dt) {
  volcano.message -= dt;
  moveVolcano(dt);
  if (volcano.time > 0) {
    const before = volcano.time;
    volcano.time += dt;
    if (before < RUMBLE && volcano.time >= RUMBLE) beep(70, 40, 1.8, 'sawtooth');
    if (before < ERUPT && volcano.time >= ERUPT) beep(160, 40, .8, 'sawtooth');
    if (volcano.time >= volcano.nextRock && volcano.time < volcanoLevel().end - 1.5) {
      dropRock();
      if (volcano.level > 0) beep(90, 35, .25, 'square', .4);   // heavier thuds
      volcano.nextRock += volcanoLevel().every + Math.random() * 0.25;
    }
    if (volcano.time >= volcanoLevel().end) {
      Object.assign(volcano, { time: 0, wait: 30 + Math.random() * 20, leaving: true, nextRock: ERUPT, message: 1.5 });
      volcano.level++;
      nextSpawn = speed * 0.8;
    }
  }

  for (const o of obstacles) {
    if (!o.rock || o.fly) continue;
    o.age += dt;
    const p = Math.min(1, o.age / o.fall);
    o.y = -ROCK_SIZE + GROUND * p * p;      // lands with its bottom on the ground
  }
}

// 0, 1 or 2: how violent this eruption looks and sounds.
const fury = () => Math.min(volcano.level, VOLCANO_LEVELS.length - 1);

function moveVolcano(dt) {
  if (!volcano.shown) {
    if (storm.time || storm.reward || score() < VOLCANO_SCORE || (volcano.wait -= dt) > 0) return;
    // Never two quiet visits in a row.
    const fake = !volcano.faked && Math.random() < DORMANT_CHANCE;
    const wake = 5 + Math.random() * 4;
    // One steady speed, chosen so it is still on screen when the eruption ends.
    const pace = (width + 140) / (wake + volcanoLevel().end);
    Object.assign(volcano, { shown: dt, x: width + 200, pace, wake, fake, faked: fake, leaving: false });
    return;
  }
  volcano.shown += dt;
  volcano.x -= volcano.pace * dt;
  volcano.heat = volcano.time > RUMBLE ? Math.min(1, volcano.heat + dt * 2) : Math.max(0, volcano.heat - dt * 0.6);

  if (!volcano.time && !volcano.leaving) {
    if (volcano.fake) {
      if (volcano.shown > volcano.wake + 3) { volcano.leaving = true; volcano.wait = 12 + Math.random() * 8; }
    } else if (volcano.shown >= volcano.wake) volcano.time = dt;
  }
  if (volcano.x < -210 && !volcano.time) volcano.shown = 0;
}

function dropRock() {
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  // Never closer to the obstacle before it than 0.8 seconds.
  const last = obstacles[obstacles.length - 1];
  const spaced = x => last ? Math.max(x, last.x + v * volcanoLevel().space) : x;
  const rock = { rock: true, w: ROCK_SIZE, hit: [[4, 6, 22, 24]], age: 0 };
  if (Math.random() < volcanoLevel().fly) {       // flies in low: duck under it
    obstacles.push({ ...rock, bird: true, fly: true, x: spaced(width), y: GROUND - 74 });
    return;
  }
  // It lands ahead of the dino, leaving time to react.
  const land = DINO_X + 84 + v * 0.5;
  const fall = Math.max(0.3, Math.min(0.9, (width - ROCK_SIZE - land) / v));
  const x = spaced(land + v * fall);
  obstacles.push({ ...rock, x, y: -ROCK_SIZE, fall });
  // Sometimes two land side by side.
  if (Math.random() < volcanoLevel().pair) obstacles.push({ ...rock, x: x + ROCK_SIZE - 2, y: -ROCK_SIZE, fall });
}

function circle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// The mountain in the background. Higher levels darken the sky and throw more ash.
function drawVolcano() {
  const img = IMG.volcano, hot = IMG.volcano_hot;
  if (!volcano.shown || !img.naturalWidth) return;
  const t = volcano.time, k = fury(), heat = volcano.heat, x = volcano.x;
  const w = 400, h = w * img.height / img.width, top = GROUND - h;
  const moving = reducedMotion ? 0 : volcano.shown;
  if (heat) fillRect(`rgba(110,20,10,${(0.1 + 0.17 * k) * heat})`, 0, 0, width, GROUND);

  // A faint puff before deciding: a quiet visit looks the same at first.
  const puff = volcano.fake && volcano.shown > volcano.wake && volcano.shown < volcano.wake + RUMBLE;
  if (t || puff) {
    const angry = t > RUMBLE;
    const count = angry ? 8 + k * 6 : 5;
    for (let i = 0; i < count; i++) {
      const p = (moving * (0.45 + 0.15 * k) + i / count) % 1;
      const r = 7 + p * (angry ? 18 + k * 12 : 14);
      circle(x - p * (50 + k * 90), top - 4 - p * 85, r, angry ? `rgba(${55 - k * 15},${34 - k * 9},32,.75)` : 'rgba(150,135,130,.6)');
    }
  }

  ctx.drawImage(img, x - w / 2, top, w, h);
  if (heat && hot.naturalWidth) {
    ctx.globalAlpha = heat;
    ctx.drawImage(hot, x - w / 2, top, w, h);
    ctx.globalAlpha = 1;
    circle(x, top + 5, 28 + k * 14, `rgba(255,120,30,${0.3 * heat})`);
  }

  if (t > RUMBLE && !reducedMotion) {
    for (let i = 0; i < k * 9; i++) {          // lava fountain
      const p = (t * 1.2 + i * 0.137) % 1, side = (i % 7 - 3) * 22;
      fillRect(i % 2 ? '#ffb028' : '#ff5a1f', x + side * p, top - (260 * p - 250 * p * p), 4, 4);
    }
    for (let i = 0; i < 15 + k * 45; i++) {     // falling ash
      const ax = (i * 97 - t * (30 + i % 5 * 12)) % width;
      fillRect('rgba(60,45,45,.55)', ax < 0 ? ax + width : ax, (i * 53 + t * (40 + i % 4 * 15)) % GROUND, 3, 3);
    }
  }
}

// Screen rumble in pixels, for eruptions and strong storms.
function eventShake() {
  if (volcano.time > RUMBLE) return 3 + fury() * 2.5;
  return storm.time > WARNING ? Math.min(storm.level, 2) * 1.5 : 0;
}

function drawRock(o) {
  const cx = o.x + ROCK_SIZE / 2, p = Math.min(1, o.age / o.fall);
  if (o.fly) {                               // fire trail behind a flying rock
    for (let i = 3; i > 0; i--) circle(cx + i * 11, o.y + 15, 13 - i * 3, i > 1 ? 'rgba(255,100,30,.6)' : '#ffb028');
    drawSprite('rock', o.x, o.y);
    return;
  }
  if (p < 1) {                               // the shadow grows where it will land
    ctx.fillStyle = `rgba(40,15,5,${0.3 + 0.4 * p})`;
    ctx.beginPath();
    ctx.ellipse(cx, GROUND + 3, 10 + 14 * p, 3 + 3 * p, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(cx + 3, o.y + 4, 11, 'rgba(255,170,40,.8)');   // flame trail
  }
  drawSprite('rock', o.x, o.y);
}

function drawVolcanoWarning() {
  const t = volcano.time, warning = t > RUMBLE && t < ERUPT;
  if (state !== 'run' || !(warning || volcano.message > 0)) return;
  const blink = warning && !reducedMotion && (t * 4 | 0) % 2;
  fillRect(blink ? '#ff9a52' : '#fff6e3', width / 2 - 100, 76, 200, 34);
  drawText(warning ? '⚠ Volcano!' : 'Survived!', width / 2, 100, 20);
}
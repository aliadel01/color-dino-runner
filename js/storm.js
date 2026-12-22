// Sandstorm: a random event with a clear warning and a reward for surviving.
const STORM_SCORE = 200;                 // no storms before this score
const WARNING = 3, FADE = 1, FULL = 7;   // seconds
const STORM_END = WARNING + FADE + FULL + FADE;

// time is 0 when there is no storm
const storm = { time: 0, wait: 0, reward: false, message: 0 };

function resetStorm() {
  Object.assign(storm, { time: 0, wait: 3 + Math.random() * 15, reward: false, message: 0 });
}

function updateStorm(dt) {
  storm.message -= dt;
  if (storm.time > 0) {
    storm.time += dt;
    if (storm.time >= STORM_END) {
      storm.time = 0;
      storm.wait = 40 + Math.random() * 25;
      storm.reward = true;
      storm.message = 1.5;
    }
  } else if (score() >= STORM_SCORE && (storm.wait -= dt) <= 0) {
    storm.time = dt;
    for (let i = 0; i < 3; i++) beep(300, 600, .3, 'triangle', i * 0.45);
  }
}

// The storm uncovers a buried fossil or a few coins. Called from spawn().
function spawnReward() {
  if (!storm.reward) return false;
  storm.reward = false;
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  if (loot.fossils < FOSSIL_PARTS.length && Math.random() < 0.5) {
    items.push({ type: 'fossil', x: width, y: GROUND - 18 });
  } else {
    for (let i = 0; i < 3; i++) items.push({ type: 'coin', x: width + i * 34, y: GROUND - 31 });
  }
  nextSpawn = v * 0.8;
  return true;
}

function drawStorm() {
  const t = storm.time;
  if (t > 0) {
    // 0 during the warning, then fades in, holds and fades out
    const k = Math.max(0, Math.min(1, (t - WARNING) / FADE, (STORM_END - t) / FADE));
    fillRect(`rgba(222,176,92,${0.38 * k})`, 0, 0, width, HEIGHT);

    // Haze thickens smoothly with distance, from the dinosaur to the right edge.
    // At high speed or on narrow screens it thins out, to leave time to react.
    const x0 = DINO_X + 100;
    const react = DINO_X + 84 + speed * Math.max(0.75, Math.min(1, width / 800)) * 0.65;
    const haze = ctx.createLinearGradient(x0, 0, Math.max(width, x0 + (react - x0) * 2), 0);
    for (let i = 0; i <= 10; i++) {
      const p = i / 10;
      haze.addColorStop(p, `rgba(218,164,66,${0.9 * k * p * p * (3 - 2 * p)})`);
    }
    fillRect(haze, 0, 0, width, HEIGHT);

    // Soft dust clouds of different sizes drifting past
    const drift = reducedMotion ? 0 : time;
    for (let i = 0; i < 9; i++) {
      const r = 60 + i * 37 % 70;
      const span = width + r * 2;
      const x = span - (drift * (90 + i % 3 * 45) + i * 211) % span - r;
      const y = 90 + i * 67 % 180;
      const puff = ctx.createRadialGradient(x, y, 0, x, y, r);
      const far = Math.max(0.2, Math.min(1, x / width));
      puff.addColorStop(0, `rgba(232,184,96,${0.42 * k * far})`);
      puff.addColorStop(1, 'rgba(232,184,96,0)');
      fillRect(puff, x - r, y - r, r * 2, r * 2);
    }

    if (!reducedMotion) {
      const count = 40 + Math.round(120 * k);
      for (let i = 0; i < count; i++) {
        const x = width - (time * (380 + i % 7 * 70) + i * 97) % (width + 30);
        const y = (i * 53) % HEIGHT + Math.sin(time * 3 + i) * 6;
        fillRect(`rgba(255,228,160,${0.25 + i % 4 * 0.15})`, x, y, 2 + i % 4 * 2, 1 + i % 2);
      }
    }
  }

  const warning = t > 0 && t < WARNING;
  if (state === 'run' && (warning || storm.message > 0)) {
    const blink = warning && !reducedMotion && (t * 4 | 0) % 2;
    fillRect(blink ? '#ffd23f' : '#fff6e3', width / 2 - 100, 76, 200, 34);
    drawText(warning ? '⚠ Sandstorm!' : 'Survived!', width / 2, 100, 20);
  }
}
// Game state and rules. No drawing here.
let width = 800;          // logical canvas width, set by resize()
let state = 'ready';      // ready | run | pause | over
let time = 0, deadAt = 0;
let y, vy, ducking = false, jumpBuffer;
let obstacles, dust, distance, speed, nextSpawn, milestone, flash;
let best = loadBest();

function loadBest() {
  try { return +localStorage.getItem(BEST_KEY) || 0; } catch (e) { return 0; }
}

function saveBest() {
  try { localStorage.setItem(BEST_KEY, best); } catch (e) {}
}

function reset() {
  y = 0; vy = 0; jumpBuffer = 0;
  obstacles = []; dust = [];
  distance = 0; speed = START_SPEED; nextSpawn = 500;
  milestone = 0; flash = 0;
  resetDodge();
  resetLoot();
  resetStorm();
  resetVolcano();
  resetOstrich();
  resetEffects();
  resetBirdKill();
  resetPersona();
  resetTutorial();
  resetWorld();
  resetMarket();
  resetStampede();
  resetCrowd();
  resetMissionRun();
  resetContinue();
}

const score = () => Math.floor(distance / 25) + dodge.bonus;
const isLow = () => ducking && y === 0;

function jump() {
  unlockAudio();
  if (achievementsOpen) { closeAchievements(); return; }
  if (state === 'pause') { state = 'run'; return; }
  if (state !== 'run') {
    if (state === 'over') {
      if (time - deadAt < RETRY_DELAY) return;
      continueOrRestart();
      return;
    }
    reset();
    state = 'run';
    return;
  }
  jumpBuffer = JUMP_BUFFER;
}

function togglePause() {
  if (achievementsOpen) { closeAchievements(); return; }
  if (state === 'run') state = 'pause';
  else if (state === 'pause') state = 'run';
}

function spawn() {
  if (stampedeBusy()) return;
  if (volcanoBusy() || ostrichBusy() || worldClearing()) return;
  if (spawnReward()) return;
  if (inMarket()) return spawnSequence();
  if (!storm.time && spawnTreasure()) return;
  if (score() > 60 && Math.random() < 0.35) {
    const lift = BIRD.lifts[Math.random() * BIRD.lifts.length | 0];
    obstacles.push({ bird: true, x: width, y: GROUND - lift, w: BIRD.w, hit: BIRD.hit });
  } else {
    const kind = ['barrel', 'cluster', 'tall'][Math.random() * 3 | 0];
    const cactus = CACTI[kind];
    const w = IMG[kind].width / 2 || 34;
    const count = 1 + (Math.random() * Math.min(cactus.max, score() > 60 ? 3 : 2) | 0);
    // No cactus groups during a sandstorm.
    const total = storm.time ? 1 : count;
    // A group is all dry or all green.
    const dry = !storm.time && score() > DRY_SCORE && Math.random() < DRY_CHANCE;
    const group = [];
    for (let i = 0; i < total; i++) {
      group.push({ kind, x: width + i * (w - 3), y: GROUND - cactus.h, w, hit: cactus.hit, dry, group });
      obstacles.push(group[i]);
    }
  }
  nextSpawn = speed * (0.7 + Math.random() * 0.65) + 90;
  if (storm.time) nextSpawn *= stormLevel().gap;   // more room during a storm
}

function dinoBoxes() {
  return isLow()
    ? [[DINO_X + 44, GROUND - 36, 34, 22], [DINO_X + 18, GROUND - 22, 40, 20]]
    : [[DINO_X + 40, GROUND - 56 + y, 34, 20], [DINO_X + 24, GROUND - 36 + y, 28, 30]];
}

function collides() {
  const dino = dinoBoxes();
  return obstacles.some(o => o.hit.some(([hx, hy, hw, hh]) => dino.some(([x, top, w, h]) =>
    x < o.x + hx + hw && x + w > o.x + hx && top < o.y + hy + hh && top + h > o.y + hy)));
}

function gameOver() {
  state = 'over';
  deadAt = time;
  sounds.crash();
  if (!TEST_RUN && score() > best) { best = score(); saveBest(); }
}

function updateDust(dt, scroll) {
  if (y === 0 && Math.random() < 0.2) {
    dust.push({ x: DINO_X + 22, y: GROUND - 3 - Math.random() * 5, life: .35 });
  }
  for (const d of dust) { d.x -= scroll * 0.4; d.y -= 12 * dt; d.life -= dt; }
  dust = dust.filter(d => d.life > 0);
}

function updateDino(dt) {
  jumpBuffer -= dt;
  if (jumpBuffer > 0 && y === 0) { vy = JUMP_VELOCITY; jumpBuffer = 0; sounds.jump(); }
  const inAir = y < 0;
  vy += GRAVITY * (ducking ? DUCK_FALL_FACTOR : 1) * dt;
  y += vy * dt;
  if (y >= 0) {
    if (inAir) landDust(ducking);
    y = 0; vy = 0;
  }
}

function updateObstacles(scroll) {
  nextSpawn -= scroll;
  if (nextSpawn <= 0) spawn();
  for (const o of obstacles) o.x -= scroll;
  obstacles = obstacles.filter(o => o.x + o.w > 0);
}

function step(dt) {
  updateContinue(dt);
  // The game does not speed up during a sandstorm or an eruption.
  if (!storm.time && !volcano.time) speed = Math.min(MAX_SPEED, speed + ACCELERATION * dt);
  updateStorm(dt);
  updateWorld();
  updateVolcano(dt);
  // Narrow screens scroll a bit slower to leave time to react.
  const scroll = speed * Math.max(0.75, Math.min(1, width / 800)) * ostrichPace() * dt;
  distance += scroll;
  moveGate(scroll);

  flash -= dt;
  if (Math.floor(score() / 100) > milestone) { milestone++; flash = 1; sounds.milestone(); }

  updateDust(dt, scroll);
  updateDino(dt);
  updateAwnings(dt, scroll);
  updateCrowd(dt, scroll);
  updateObstacles(scroll);
  updateMarket();
  updateEscape(dt, scroll);
  updateCollapse(dt, scroll);
  updateChasers(dt);
  updateStampede(dt, scroll);
  updateOstrich(dt, scroll);
  updateStomp(dt);
  if (grace <= 0 && (hitSomething() || hitVendor() || hitStampede())) gameOver();
  else {
    updateDodge(dt);
    if (!TEST_RUN) achieve('runner', score());
    updatePersona(dt);
    updateLoot(dt, scroll);
    updateEffects(dt, scroll);
    updateReward(dt);
    updateMissions();
  }
}

reset();
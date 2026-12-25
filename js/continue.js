// Continue after a crash by spending saved coins from the persistent loot wallet.
const CONTINUE_COSTS = [20, 40, 80];   // cost of the 1st, 2nd and 3rd revive in one run
const CONTINUE_GRACE = 0.9;            // seconds of invulnerability after reviving
const CONTINUE_CLEAR = 1.2;            // seconds before new hazards can spawn
const CONTINUE_BLINK = 0.14;           // blink period while invulnerable

let continueCount = 0;                 // revives used in the current run
let grace = 0, clearTime = 0;
let overK = 1;                         // overlay scale, set by drawOverlay() for hit testing

function resetContinue() {
  continueCount = 0; grace = 0; clearTime = 0;
}

const continueCost = () => continueCount < CONTINUE_COSTS.length ? CONTINUE_COSTS[continueCount] : 0;
const canContinue = () => state === 'over' &&
  continueCount < CONTINUE_COSTS.length && loot.coins >= continueCost();
const continuedTag = () => continueCount > 0
  ? '  +' + continueCount + (continueCount === 1 ? ' CONTINUE' : ' CONTINUES') : '';

function updateContinue(dt) {
  if (grace > 0) grace = Math.max(0, grace - dt);
  if (clearTime > 0) clearTime = Math.max(0, clearTime - dt);
}

function restartRun() {
  reset();
  state = 'run';
}

// Put the dino back on a clean road with the score intact, at the cost of the combo.
function continueRun() {
  if (!canContinue()) return;
  loot.coins -= continueCost();
  saveLoot();
  continueCount++;
  grace = CONTINUE_GRACE;
  clearTime = CONTINUE_CLEAR;

  // Clear only active hazards; keep speed, event levels, timers and sequence progress.
  obstacles = []; dust = []; awnings = [];
  bounced = false; rush = 0;
  items = items.filter(i => !i.escape);
  lootShow = 0;
  resetEscape(); resetReward(); resetVendor(); resetCollapse();
  resetEffects(); resetBirdKill();
  if (stampede.phase === 'run') finishStampedeRun();
  else if (stampede.apex && !stampede.apex.paid) stampede.apex = null;
  if (tut.on) tut.on = false;

  // dodge.bonus is part of the score, so it stays; only the combo is lost.
  dodge.combo = 0; dodge.show = 0; dodge.points = 0;
  dodge.duckStart = -1; dodge.wasDucking = false;

  y = 0; vy = 0; ducking = false; jumpBuffer = 0;
  nextSpawn = speed * CONTINUE_CLEAR + 220;

  state = 'run';
  beep(440, 660, .12, 'triangle');
  beep(660, 990, .14, 'triangle', .1);
}

function continueOrRestart() {
  if (canContinue()) continueRun();
  else restartRun();
}

// Canvas hit test for the two rows on the game-over card (logical canvas coords).
function overAction(x, y) {
  if (state !== 'over' || time - deadAt < RETRY_DELAY) return false;
  const lx = (x - width / 2) / overK, ly = (y - 110) / overK;
  if (Math.abs(lx) > 180) return false;
  if (ly >= -6 && ly <= 16 && canContinue()) { continueRun(); return true; }
  if (ly >= 20 && ly <= 44) { restartRun(); return true; }
  return false;
}

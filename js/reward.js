// The Crazy Escape reward: coin count, +100, CRAZY ESCAPE banner, zoom and shake.
const ESCAPE_BONUS = 100;
const ESCAPE_COINS = 8;        // 3 from the cracked jars + 5 high coins
const BANNER_TIME = 2.2;
const ZOOM_TIME = 0.6;

// active: an escape is on the road.  got: coins collected in it.
const escapeRun = { active: false, got: 0, banner: 0, zoom: 0, power: 0 };

function resetReward() {
  Object.assign(escapeRun, { active: false, got: 0, banner: 0, zoom: 0, power: 0 });
}

function startEscape() {
  escapeRun.active = true;
  escapeRun.got = 0;
}

// A short zoom and shake. power: 1 = full reward, smaller for smaller hits.
function impact(power) {
  escapeRun.zoom = ZOOM_TIME;
  escapeRun.power = power;
}

// Called every step, only while the dino is alive.
function updateReward(dt) {
  escapeRun.banner -= dt;
  escapeRun.zoom -= dt;
  if (!escapeRun.active) return;
  // Anything from the escape still in front of the dino?
  const obstacleLeft = obstacles.some(o => o.escape && o.broken === undefined && o.x + o.w >= DINO_X + 18);
  const coinLeft = items.some(i => i.escape && i.x >= DINO_X + 18);
  if (!obstacleLeft && !coinLeft) finishEscape();
}

function finishEscape() {
  escapeRun.active = false;
  escapeRun.banner = BANNER_TIME;
  escapeRun.won = escapeRun.got >= ESCAPE_COINS;
  if (!escapeRun.won) { beep(330, 220, .25, 'triangle'); return; }   // no reward without all the coins
  dodge.bonus += ESCAPE_BONUS;
  impact(1);
  [523, 659, 784, 1047].forEach((f, i) => beep(f, f, .14, 'square', i * .09));
}

// Zooms and shakes the world only. Call between ctx.save() and ctx.restore().
function applyImpact() {
  if (reducedMotion || state !== 'run' || escapeRun.zoom <= 0) return;
  const t = escapeRun.zoom / ZOOM_TIME;                       // 1 -> 0
  const k = 1 + Math.sin(Math.PI * t) * 0.08 * escapeRun.power;
  const shake = Math.max(0, t - 0.4) * 7 * escapeRun.power;   // first part only
  ctx.translate(DINO_X + 40 + (Math.random() - 0.5) * shake, GROUND + (Math.random() - 0.5) * shake);
  ctx.scale(k, k);
  ctx.translate(-DINO_X - 40, -GROUND);
}

function drawEscapeBanner() {
  if (state !== 'run' || escapeRun.banner <= 0) return;
  const age = BANNER_TIME - escapeRun.banner;
  const pop = reducedMotion ? 1 : 1 + Math.max(0, 0.2 - age) * 2;   // starts big, settles
  ctx.save();
  ctx.globalAlpha = Math.min(1, escapeRun.banner * 3);
  ctx.translate(width / 2, 90);
  ctx.scale(pop, pop);
  fillRect('#3b2414', -150, -40, 300, 80);
  fillRect('#ffd23f', -146, -36, 292, 72);
  drawText(escapeRun.won ? 'CRAZY ESCAPE!' : 'ALMOST!', 0, -10, 28);
  drawText(escapeRun.won ? '+' + ESCAPE_BONUS : 'Get all the coins', 0, 14, escapeRun.won ? 20 : 15);
  drawText('Coins ' + escapeRun.got + '/' + ESCAPE_COINS, 0, 30, 13);
  ctx.restore();
}

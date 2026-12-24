// Desert stampede: short, readable predator set-pieces that only happen in the desert.
// They have their own sequence list, timers and attackers; the market sequences are untouched.
const STAMPEDE_SCORE = 75;          // first stampede can start at this score
const STAMPEDE_WAIT = [10, 16];     // seconds between stampedes (range)
const DOUBLE_EVERY = [3, 5];        // normal stampedes before the rare Double Predator Chase

// Dino A — Low Lunge (amber = danger near the ground -> JUMP).
const DINO_A_W = 180, DINO_A_H = 110;       // drawn cell (source 360x220)
const DINO_A_FRAMES = { run: 4, roar: 2, lunge: 3 };
const DINO_A_REL = 600;                     // px/s while running off after the lunge
const DINO_A_WARN = 1.15, DINO_A_LEAD = 0.30, DINO_A_PASS = 0.28; // seconds
const DINO_A_LAUNCH = 0.45;                 // seconds from cue to the end of the lunge
const DINO_A_START_X = DINO_X - DINO_A_W + 20;
const DINO_A_END_X = DINO_X + 190;
const DINO_A_HIT = [16, 64, 148, 44];       // low strip: top 42 px above ground, bottom at the sand
const DINO_A_DRAW_Y = GROUND - DINO_A_H + 4; // 4 px of the source cell is empty under the feet

const STAMPEDE_SEQUENCES = [
  { name: 'low_lunge', steps: [{ at: 1.70, type: 'dino_a' }] },
  { name: 'lunge_pair', steps: [{ at: 1.70, type: 'dino_a' }, { at: 4.40, type: 'dino_a' }] },
];

// phase: '' | 'clear' | 'run'. wait counts down in the desert before the road is cleared.
const stampede = { phase: '', wait: 0, sinceDouble: 0, last: '', seq: null, rumble: 0, apex: null, forcePath: null };
let attackers = [];

const stampedeBusy = () => stampede.phase !== '';

function resetStampede() {
  attackers = [];
  Object.assign(stampede, {
    phase: '', wait: STAMPEDE_WAIT[0] + Math.random() * (STAMPEDE_WAIT[1] - STAMPEDE_WAIT[0]),
    sinceDouble: 0, last: '', seq: null, rumble: 0, apex: null, forcePath: null,
  });
}

function pickStampedeSequence() {
  const rares = STAMPEDE_SEQUENCES.filter(s => s.rare);
  const normals = STAMPEDE_SEQUENCES.filter(s => !s.rare);
  // The first stampede of a run is always the simple Low Lunge lesson.
  if (!stampede.last) {
    stampede.sinceDouble++;
    return normals[0];
  }
  if (rares.length && stampede.sinceDouble >= DOUBLE_EVERY[0] &&
      (stampede.sinceDouble >= DOUBLE_EVERY[1] || Math.random() < 0.35)) {
    stampede.sinceDouble = 0;
    return rares[0];
  }
  const pool = normals.filter(s => s.name !== stampede.last);
  stampede.sinceDouble++;
  return pool[Math.floor(Math.random() * pool.length)] || normals[0];
}

function makeAttacker(step) {
  if (step.type === 'dino_a') {
    return {
      kind: 'dino_a', left: step.at, x: DINO_A_START_X - 25,
      warned: false, cued: false, passed: false, done: false,
    };
  }
  return null;
}

// Starts one stampede immediately (also used by the debug keys).
function spawnStampede(seq) {
  if (!seq) return;
  stampede.phase = 'run';
  stampede.seq = seq;
  stampede.rumble = 0;
  stampede.apex = seq.rare ? { banner: 0 } : null;
  attackers = seq.steps.map(makeAttacker).filter(Boolean);
  beep(64, 42, .9, 'sawtooth');            // distant stampede rumble
}

function dinoAWarningX(left) {
  const k = Math.max(0, Math.min(1, 1 - (left - DINO_A_LEAD) / DINO_A_WARN));
  return DINO_A_START_X - 25 + 25 * k * k; // eases forward a little while thundering behind
}

function dinoAX(left) {
  if (left > DINO_A_LEAD) return dinoAWarningX(left);
  const t = DINO_A_LEAD - left;
  if (t <= DINO_A_LAUNCH) {
    const k = Math.min(1, t / DINO_A_LAUNCH);
    return DINO_A_START_X + (DINO_A_END_X - DINO_A_START_X) * k * k; // accelerates into the lunge
  }
  return DINO_A_END_X + DINO_A_REL * (t - DINO_A_LAUNCH);            // skids off to the right
}

function cueDinoA(a) {
  beep(660, 990, .07, 'square');
  beep(880, 1320, .09, 'square', .09);
  beep(1175, 1760, .11, 'square', .19);
  if (!reducedMotion) burst(Math.max(8, a.x + 36), 10, '#f6d29a', 1.1);
}

function updateAttacker(a, dt) {
  if (a.kind !== 'dino_a') return;
  a.left -= dt;

  if (!a.warned && a.left <= DINO_A_WARN + DINO_A_LEAD) {
    a.warned = true;
    // Low growl from behind the dino.
    beep(150, 85, .18, 'sawtooth');
    beep(110, 65, .24, 'sawtooth', .18);
  }
  if (!a.cued && a.left <= DINO_A_LEAD) {
    a.cued = true;
    cueDinoA(a);
  }
  if (!a.passed && a.left <= -DINO_A_PASS) a.passed = true;
  a.x = dinoAX(a.left);

  // Heels kick up sand while it runs behind and launches.
  if (a.warned && !a.passed && a.x + DINO_A_W > 0 && a.x < width + 40) {
    const chasing = a.left > DINO_A_LEAD ? 0.25 : 0.6;
    if (Math.random() < chasing) {
      dust.push({
        x: Math.max(4, a.x + 32 + Math.random() * 70),
        y: GROUND - 2 - Math.random() * 7,
        life: 0.3,
      });
    }
  }
  if (a.passed && a.x > width + 40) a.done = true;
}

function finishStampedeRun() {
  attackers = [];
  stampede.phase = '';
  stampede.seq = null;
  stampede.wait = STAMPEDE_WAIT[0] + Math.random() * (STAMPEDE_WAIT[1] - STAMPEDE_WAIT[0]);
  nextSpawn = speed * 0.9;          // a little room on the road after the show
}

function updateStampede(dt, scroll) {
  if (stampede.phase === '') {
    const canStart = world.phase === 'desert' && !storm.time && !volcano.shown && !ostrich.phase &&
      !worldSwitching() && score() >= STAMPEDE_SCORE;
    if (canStart) {
      stampede.wait -= dt;
      if (stampede.wait <= 0) stampede.phase = 'clear';
    }
    return;
  }
  if (stampede.phase === 'clear') {
    if (!obstacles.length && !items.length) {
      const seq = pickStampedeSequence();
      stampede.last = seq.name;
      spawnStampede(seq);
    }
    return;
  }
  stampede.rumble += dt;
  for (const a of attackers) updateAttacker(a, dt);
  attackers = attackers.filter(a => !a.done);
  if (!attackers.length) finishStampedeRun();
}

// Hitbox of an attacker while its danger is active, or null. Also used by the debug hitbox view.
function stampedeBox(a) {
  if (a.kind === 'dino_a') {
    if (!a.cued || a.passed) return null;
    const [hx, hy, hw, hh] = DINO_A_HIT;
    return [a.x + hx, DINO_A_DRAW_Y + hy, hw, hh];
  }
  return null;
}

function hitStampede() {
  if (!attackers.length) return false;
  const dino = dinoBoxes();
  for (const a of attackers) {
    const box = stampedeBox(a);
    if (!box) continue;
    const [x, y, w, h] = box;
    for (const [dx, dy, dw, dh] of dino) {
      if (dx < x + w && dx + dw > x && dy < y + h && dy + dh > y) return true;
    }
  }
  return false;
}

// The attacker that should own the warning HUD / telegraph right now.
function activeStampede() {
  let active = null;
  for (const a of attackers) {
    if (a.kind === 'dino_a') {
      if (!a.warned || a.passed) continue;
      if (a.left > DINO_A_WARN + DINO_A_LEAD) continue;
      if (!active || a.left < active.left) active = a;
    }
  }
  return active;
}

// Amber ground lane: dashed while the dino is thundering behind, solid and bright on the cue.
function drawStampedeTelegraphs() {
  const active = activeStampede();
  if (!active) return;
  const cue = active.cued && !active.passed;
  ctx.save();
  ctx.strokeStyle = cue ? '#ffd23f' : '#ffb028';
  ctx.globalAlpha = cue ? 1 : 0.8;
  ctx.lineWidth = cue ? 3 : 2;
  ctx.setLineDash(cue ? [] : [12, 8]);
  ctx.lineDashOffset = reducedMotion ? 0 : -time * 40;
  ctx.beginPath();
  ctx.moveTo(0, GROUND - 3);
  ctx.lineTo(DINO_X + 90, GROUND - 3);
  ctx.stroke();
  ctx.restore();
}

function dinoAArt(a) {
  if (a.left > DINO_A_LEAD) {
    // Running in, then a two-frame roar just before the launch.
    if (a.left <= DINO_A_LEAD + 0.38) {
      return { name: 'desert_dino_a_roar', frame: reducedMotion ? 1 : Math.floor(time * 9) % DINO_A_FRAMES.roar };
    }
    return { name: 'desert_dino_a_run', frame: reducedMotion ? 0 : Math.floor(time * 13) % DINO_A_FRAMES.run };
  }
  const t = DINO_A_LEAD - a.left;
  if (t <= DINO_A_LAUNCH + 0.18) {
    const frame = t < 0.14 ? 0 : t < DINO_A_LAUNCH ? 1 : 2;  // launch -> full lunge -> skid
    return { name: 'desert_dino_a_lunge', frame: reducedMotion ? 1 : frame };
  }
  return { name: 'desert_dino_a_run', frame: reducedMotion ? 0 : Math.floor(time * 13) % DINO_A_FRAMES.run };
}

function drawDinoA(a) {
  const { name, frame } = dinoAArt(a);
  const img = IMG[name];
  if (!img || !img.naturalWidth) return;
  if (a.x > width + DINO_A_W || a.x + DINO_A_W < -20) return;
  const running = a.left > DINO_A_LEAD + 0.38 || a.left < DINO_A_LEAD - DINO_A_LAUNCH - 0.18;
  const bob = !reducedMotion && running ? Math.abs(Math.sin(time * 12)) * 2 : 0;
  const y = DINO_A_DRAW_Y - bob;

  ctx.fillStyle = 'rgba(40,15,5,.3)';
  ctx.beginPath();
  ctx.ellipse(a.x + DINO_A_W * 0.52, GROUND + 1, DINO_A_W * 0.4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(img, frame * 360, 0, 360, 220, a.x, y, DINO_A_W, DINO_A_H);
}

function drawStampede() {
  for (const a of attackers) {
    if (!a.warned) continue;
    if (a.kind === 'dino_a') drawDinoA(a);
  }
}

function drawStampedeWarning() {
  if (state !== 'run' || world.phase === 'market') return;
  const active = activeStampede();
  if (!active) return;
  const cue = active.cued && !active.passed;
  const x = 8, y = 44, w = 212, h = 52;
  const blink = !reducedMotion && (time * 8 | 0) % 2;

  ctx.fillStyle = '#3b2414';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  fillRect(cue ? (blink ? '#ff7a1f' : '#ffd23f') : '#fff6e3', x, y, w, h);
  if (cue) {
    drawText('JUMP!', x + w / 2, y + 35, 27);
    const pop = reducedMotion ? 1 : 1 + Math.sin(Math.min(1, (DINO_A_LEAD - active.left) / 0.15) * Math.PI) * 0.15;
    ctx.save();
    ctx.translate(DINO_X + 150, 154);
    ctx.scale(pop, pop);
    ctx.font = 'bold 30px ui-monospace,Consolas,monospace';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#3b2414';
    ctx.fillStyle = '#ffd23f';
    ctx.strokeText('JUMP!', 0, 0);
    ctx.fillText('JUMP!', 0, 0);
    ctx.restore();
  } else {
    drawText('! LOW LUNGE !', x + w / 2, y + 21, 15);
    const fill = Math.max(0, Math.min(1, 1 - (active.left - DINO_A_LEAD) / DINO_A_WARN));
    fillRect('#3b2414', x + 14, y + 29, w - 28, 14);
    fillRect(fill > 0.7 ? '#ff7a1f' : '#ffd23f', x + 16, y + 31, (w - 32) * fill, 10);
  }
}

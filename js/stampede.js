// Desert stampede: short, readable predator set-pieces that only happen in the desert.
// They have their own sequence list, timers and attackers; the market sequences are untouched.
const STAMPEDE_SCORE = 75;          // first stampede can start at this score
const STAMPEDE_WAIT = [10, 16];     // seconds between stampedes (range)
const DOUBLE_EVERY = [3, 5];        // normal stampedes before the rare Double Predator Chase
const APEX_BONUS = 150, APEX_BANNER = 2.2;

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
const DINO_A_CLEAR = 0.06;                  // seconds after the hit instant once the lunge has fully passed the dino

// Dino B — High Pounce (violet = danger in the air -> DUCK, or CUT JUMP + DUCK while airborne).
const DINO_B_W = 180, DINO_B_H = 110;       // drawn cell (source 360x220)
const DINO_B_FRAMES = { run: 4, crouch: 2, pounce: 3 };
const DINO_B_REL = 760;                     // px/s while running off after the pounce
const DINO_B_WARN = 1.05, DINO_B_LEAD = 0.42, DINO_B_PASS = 0.22; // seconds
const DINO_B_COIL = 0.24;                   // brief spring-loaded coil on the cue before the leap
const DINO_B_LAUNCH = 0.62;                 // seconds from cue to the end of the pounce
const DINO_B_LIFT = 45;                     // drawn px the pounce frames rise off the ground
const DINO_B_START_X = DINO_X - DINO_B_W + 20;
const DINO_B_END_X = DINO_X + 190;
// High hitbox: heights 42..145 above ground (ducking top is 36, jump apex lowest point is 123.8).
const DINO_B_HIT = [16, -39, 148, 103];
const DINO_B_DRAW_Y = GROUND - DINO_B_H + 4;
const DINO_B_CLEAR = 0.12;                  // seconds after the hit instant once the pounce has fully passed the dino

const STAMPEDE_SEQUENCES = [
  { name: 'low_lunge', steps: [{ at: 1.70, type: 'dino_a' }] },
  { name: 'lunge_pair', steps: [{ at: 1.70, type: 'dino_a' }, { at: 4.40, type: 'dino_a' }] },
  { name: 'high_pounce', steps: [{ at: 1.60, type: 'dino_b' }] },
  { name: 'one_two', steps: [{ at: 1.70, type: 'dino_a' }, { at: 4.50, type: 'dino_b' }] },
  { name: 'double_chase', rare: true, steps: [{ at: 1.70, type: 'dino_a' }, { at: 2.26, type: 'dino_b' }, { at: 3.25, type: 'dino_a' }] },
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
  if (step.type === 'dino_b') {
    return {
      kind: 'dino_b', left: step.at, x: DINO_B_START_X - 25,
      warned: false, cued: false, passed: false, landed: false, done: false,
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
  stampede.apex = seq.rare ? { banner: 0, paid: false } : null;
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

function dinoBWarningX(left) {
  const k = Math.max(0, Math.min(1, 1 - (left - DINO_B_LEAD) / DINO_B_WARN));
  return DINO_B_START_X - 25 + 25 * k * k; // bounds behind, coiling for the leap
}

function dinoBX(left) {
  if (left > DINO_B_LEAD) return dinoBWarningX(left);
  const t = DINO_B_LEAD - left;
  if (t < DINO_B_COIL) return DINO_B_START_X;                        // spring-loaded coil
  if (t <= DINO_B_LAUNCH) {
    const k = (t - DINO_B_COIL) / (DINO_B_LAUNCH - DINO_B_COIL);
    return DINO_B_START_X + (DINO_B_END_X - DINO_B_START_X) * k * k; // fast high pounce
  }
  return DINO_B_END_X + DINO_B_REL * (t - DINO_B_LAUNCH);            // skids off to the right
}

function dinoBLift(left) {
  if (left > DINO_B_LEAD) return 0;
  const t = DINO_B_LEAD - left - DINO_B_COIL;
  const rise = 0.14, hold = 0.24, fall = DINO_B_LAUNCH - DINO_B_COIL;
  const smooth = k => k * k * (3 - 2 * k);
  if (t <= 0) return 0;
  if (t < rise) return DINO_B_LIFT * smooth(t / rise);
  if (t < hold) return DINO_B_LIFT;
  if (t < fall) return DINO_B_LIFT * (1 - smooth((t - hold) / (fall - hold)));
  return 0;
}

function cueDinoA(a) {
  beep(660, 990, .07, 'square');
  beep(880, 1320, .09, 'square', .09);
  beep(1175, 1760, .11, 'square', .19);
  if (!reducedMotion) burst(Math.max(8, a.x + 36), 10, '#f6d29a', 1.1);
}

function cueDinoB(a) {
  beep(988, 1480, .07, 'triangle');
  beep(1175, 1760, .10, 'triangle', .10);
  if (!reducedMotion) burst(Math.max(8, a.x + 50), 10, '#f6d29a', 1.0);
}

function updateAttacker(a, dt) {
  const isB = a.kind === 'dino_b';
  if (a.kind !== 'dino_a' && !isB) return;
  const warn = isB ? DINO_B_WARN : DINO_A_WARN;
  const lead = isB ? DINO_B_LEAD : DINO_A_LEAD;
  const pass = isB ? DINO_B_PASS : DINO_A_PASS;
  a.left -= dt;

  if (!a.warned && a.left <= warn + lead) {
    a.warned = true;
    if (isB) {
      // Quick high yips / chitter from behind the dino.
      beep(1350, 1800, .045, 'triangle');
      beep(1250, 1700, .045, 'triangle', .07);
      beep(1400, 1900, .05, 'triangle', .14);
    } else {
      // Low growl from behind the dino.
      beep(150, 85, .18, 'sawtooth');
      beep(110, 65, .24, 'sawtooth', .18);
    }
  }
  if (!a.cued && a.left <= lead) {
    a.cued = true;
    isB ? cueDinoB(a) : cueDinoA(a);
  }
  if (!a.passed && a.left <= -pass) a.passed = true;
  a.x = isB ? dinoBX(a.left) : dinoAX(a.left);

  if (isB && !a.landed && a.cued && a.left <= DINO_B_LEAD - DINO_B_LAUNCH) {
    a.landed = true;
    if (!reducedMotion) burst(Math.max(8, Math.min(width - 8, a.x + 40)), 8, '#f6d29a', 1);
  }

  // Heels kick up sand while it runs behind and launches.
  if (a.warned && !a.passed && a.x + (isB ? DINO_B_W : DINO_A_W) > 0 && a.x < width + 40) {
    const chasing = a.left > lead ? (isB ? 0.3 : 0.25) : (isB ? 0.7 : 0.6);
    if (Math.random() < chasing) {
      dust.push({
        x: Math.max(4, a.x + (isB ? 46 : 32) + Math.random() * 70),
        y: GROUND - 2 - Math.random() * 7,
        life: 0.3,
      });
    }
  }
  if (a.passed && a.x > width + 40) a.done = true;
}

function finishApex() {
  if (!stampede.apex || stampede.apex.paid) return;
  stampede.apex.paid = true;
  stampede.apex.banner = APEX_BANNER;
  dodge.bonus += APEX_BONUS;
  impact(1);
  [392, 523, 659, 1047].forEach((f, i) => beep(f, f, .14, 'square', i * .09));
  persona.hop = 0.6;
}

function finishStampedeRun() {
  attackers = [];
  stampede.phase = '';
  stampede.seq = null;
  stampede.wait = STAMPEDE_WAIT[0] + Math.random() * (STAMPEDE_WAIT[1] - STAMPEDE_WAIT[0]);
  nextSpawn = speed * 0.9;          // a little room on the road after the show
}

function updateStampede(dt, scroll) {
  if (stampede.apex && stampede.apex.banner > 0) {
    stampede.apex.banner = Math.max(0, stampede.apex.banner - dt);
  }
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
  if (stampede.apex && !stampede.apex.paid && attackers.length && attackers.every(a => a.passed)) {
    finishApex();
  }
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
  if (a.kind === 'dino_b') {
    if (!a.cued || a.passed) return null;
    const [hx, hy, hw, hh] = DINO_B_HIT;
    return [a.x + hx, DINO_B_DRAW_Y + hy, hw, hh];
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

function attackerTiming(a) {
  return a.kind === 'dino_b'
    ? [DINO_B_WARN, DINO_B_LEAD, DINO_B_CLEAR]
    : [DINO_A_WARN, DINO_A_LEAD, DINO_A_CLEAR];
}

// The attacker that should own the warning HUD / telegraph right now.
function activeStampede() {
  const candidates = [];
  for (const a of attackers) {
    if (a.kind !== 'dino_a' && a.kind !== 'dino_b') continue;
    if (!a.warned || a.passed) continue;
    const [warn, lead] = attackerTiming(a);
    if (a.left > warn + lead) continue;
    candidates.push(a);
  }
  if (!candidates.length) return null;
  const live = candidates.filter(a => a.left > -attackerTiming(a)[2]);
  const pool = live.length ? live : candidates;
  let active = null;
  for (const a of pool) if (!active || a.left < active.left) active = a;
  return active;
}

function drawHighArc(active) {
  const cue = active.cued && !active.passed;
  const x0 = 0, y0 = GROUND - 20;
  const cx = DINO_X + 100, cy = GROUND - 219;
  const x1 = DINO_X + 250, y1 = GROUND - 22;
  ctx.save();
  ctx.strokeStyle = cue ? '#d9a7ff' : '#c77dff';
  ctx.globalAlpha = cue ? 1 : 0.8;
  ctx.lineWidth = cue ? 3 : 2;
  ctx.setLineDash(cue ? [] : [10, 8]);
  ctx.lineDashOffset = reducedMotion ? 0 : -time * 40;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  if (cue) {
    ctx.setLineDash([]);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const t of [0.36, 0.5, 0.64]) {
      const u = 1 - t;
      const px = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const py = u * u * y0 + 2 * u * t * cy + t * t * y1;
      ctx.beginPath();
      ctx.moveTo(px - 5, py - 5);
      ctx.lineTo(px, py + 3);
      ctx.lineTo(px + 5, py - 5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Violet overhead arc: dashed while coiling behind, solid with downward ticks on the cue.
function drawStampedeTelegraphs() {
  const active = activeStampede();
  if (!active) return;
  if (active.kind === 'dino_b') {
    drawHighArc(active);
    return;
  }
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

function dinoBArt(a) {
  if (a.left > DINO_B_LEAD) {
    if (a.left <= DINO_B_LEAD + 0.42) {
      const frame = a.left <= DINO_B_LEAD + 0.18 ? 1
        : reducedMotion ? 1 : Math.floor(time * 10) % DINO_B_FRAMES.crouch;
      return { name: 'desert_dino_b_crouch', frame };
    }
    return { name: 'desert_dino_b_run', frame: reducedMotion ? 0 : Math.floor(time * 15) % DINO_B_FRAMES.run };
  }
  const t = DINO_B_LEAD - a.left;
  if (t < DINO_B_COIL) return { name: 'desert_dino_b_crouch', frame: 1 };
  const u = t - DINO_B_COIL;
  if (reducedMotion) {
    if (u < 0.10) return { name: 'desert_dino_b_pounce', frame: 0 };
    if (u < 0.28) return { name: 'desert_dino_b_pounce', frame: 1 };
    if (u < 0.52) return { name: 'desert_dino_b_pounce', frame: 2 };
    return { name: 'desert_dino_b_run', frame: 0 };
  }
  if (u < 0.10) return { name: 'desert_dino_b_pounce', frame: 0 };  // explosive launch
  if (u < 0.28) return { name: 'desert_dino_b_pounce', frame: 1 };  // high airborne leap
  if (u < 0.52) return { name: 'desert_dino_b_pounce', frame: 2 };  // landing skid
  return { name: 'desert_dino_b_run', frame: Math.floor(time * 15) % DINO_B_FRAMES.run };
}

function drawDinoB(a) {
  const { name, frame } = dinoBArt(a);
  const img = IMG[name];
  if (!img || !img.naturalWidth) return;
  if (a.x > width + DINO_B_W || a.x + DINO_B_W < -20) return;
  const lift = dinoBLift(a.left);
  const running = a.left > DINO_B_LEAD + 0.42 || a.left < DINO_B_LEAD - DINO_B_LAUNCH - 0.15;
  const bob = !reducedMotion && running ? Math.abs(Math.sin(time * 14)) * 2 : 0;
  const y = DINO_B_DRAW_Y - lift - bob;
  const k = 1 - Math.min(0.45, (lift / DINO_B_LIFT) * 0.45);

  ctx.fillStyle = 'rgba(40,15,5,' + (0.3 * k).toFixed(3) + ')';
  ctx.beginPath();
  ctx.ellipse(a.x + DINO_B_W * 0.52, GROUND + 1, DINO_B_W * 0.4 * k, 6 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(img, frame * 360, 0, 360, 220, a.x, y, DINO_B_W, DINO_B_H);
}

function drawStampede() {
  for (const a of attackers) {
    if (!a.warned) continue;
    if (a.kind === 'dino_a') drawDinoA(a);
    else if (a.kind === 'dino_b') drawDinoB(a);
  }
}

function drawStampedeWarning() {
  if (state !== 'run' || world.phase === 'market') return;
  const active = activeStampede();
  if (!active) return;
  const isB = active.kind === 'dino_b';
  const lead = isB ? DINO_B_LEAD : DINO_A_LEAD;
  const warn = isB ? DINO_B_WARN : DINO_A_WARN;
  const cue = active.cued && !active.passed;
  const px = 8, py = 44, w = 212, h = 52;
  const blink = !reducedMotion && (time * 8 | 0) % 2;

  ctx.fillStyle = '#3b2414';
  ctx.fillRect(px - 3, py - 3, w + 6, h + 6);
  const panel = cue
    ? (isB ? (blink ? '#8e44ad' : '#c77dff') : (blink ? '#ff7a1f' : '#ffd23f'))
    : '#fff6e3';
  fillRect(panel, px, py, w, h);
  if (cue) {
    const cueText = isB ? (y < 0 ? 'CUT JUMP!' : 'DUCK!') : 'JUMP!';
    drawText(cueText, px + w / 2, py + 35, cueText.length > 6 ? 23 : 27);
    const pop = reducedMotion ? 1 : 1 + Math.sin(Math.min(1, (lead - active.left) / 0.15) * Math.PI) * 0.15;
    ctx.save();
    ctx.translate(DINO_X + 150, 154);
    ctx.scale(pop, pop);
    ctx.font = 'bold ' + (cueText.length > 6 ? 27 : 30) + 'px ui-monospace,Consolas,monospace';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#3b2414';
    ctx.fillStyle = isB ? '#e6c8ff' : '#ffd23f';
    ctx.strokeText(cueText, 0, 0);
    ctx.fillText(cueText, 0, 0);
    ctx.restore();
  } else {
    drawText(isB ? '! HIGH POUNCE !' : '! LOW LUNGE !', px + w / 2, py + 21, 15);
    const fill = Math.max(0, Math.min(1, 1 - (active.left - lead) / warn));
    fillRect('#3b2414', px + 14, py + 29, w - 28, 14);
    const barColor = isB
      ? (fill > 0.7 ? '#7b3fd1' : '#c77dff')
      : (fill > 0.7 ? '#ff7a1f' : '#ffd23f');
    fillRect(barColor, px + 16, py + 31, (w - 32) * fill, 10);
  }
}

function drawApexBanner() {
  if (state !== 'run' || !stampede.apex || stampede.apex.banner <= 0) return;
  const age = APEX_BANNER - stampede.apex.banner;
  const pop = reducedMotion ? 1 : 1 + Math.max(0, 0.2 - age) * 2;
  ctx.save();
  ctx.globalAlpha = Math.min(1, stampede.apex.banner * 3);
  ctx.translate(width / 2, 90);
  ctx.scale(pop, pop);
  fillRect('#3b2414', -150, -40, 300, 80);
  fillRect('#ffd23f', -146, -36, 292, 72);
  drawText('APEX SURVIVOR!', 0, -10, 28);
  drawText('+' + APEX_BONUS, 0, 14, 20);
  drawText('Outran both predators', 0, 30, 13);
  ctx.restore();
}

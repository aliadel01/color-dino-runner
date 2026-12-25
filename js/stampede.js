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

// Sand Worm — Ground Burst (amber = low danger -> JUMP twice: rear lunge, then front pillar).
const WORM_LUNGE = { w: 160, h: 90, frames: 4 };     // drawn cell (source 320x180)
const WORM_BURST = { w: 120, h: 130, frames: 4 };    // drawn cell (source 240x260)
const WORM_MOUND = { w: 64, h: 36, frames: 3 };      // drawn cell (source 128x72)
const WORM_REL = 600, WORM_WARN = 1.35, WORM_LEAD = 0.30, WORM_PASS = 0.28;
const WORM_SECOND = 1.75;                            // seconds from the rear hit to the front burst hit
const WORM_BURST_LEAD = 0.30;                        // cue 2 before the pillar reaches the dino
const WORM_BURST_HOLD = 0.42;                        // pillar stays after the hit before it is gone
const WORM_BURST_HIT = [14, 0, 46, 82];              // w=46, h=82 maximum
const WORM_LAUNCH = 0.45;                            // seconds from cue 1 to the end of the lunge
const WORM_START_X = DINO_X - WORM_LUNGE.w + 20;
const WORM_END_X = DINO_X + 190;
const WORM_LUNGE_HIT = [16, 44, 128, 42];            // low strip: top 42 px above ground, bottom at the sand
const WORM_LUNGE_DRAW_Y = GROUND - WORM_LUNGE.h + 4;
const WORM_BURST_DRAW_Y = GROUND - WORM_BURST.h + 4;
const WORM_MOUND_DRAW_Y = GROUND - WORM_MOUND.h + 4;
const WORM_LUNGE_DIVE = 0.42;                        // lunge time when the nose dives
const WORM_LUNGE_END = WORM_LAUNCH + 0.18;           // sprite is gone after the dive
const WORM_BURST_WARN = WORM_SECOND - WORM_PASS - WORM_BURST_LEAD; // burst bar duration
const WORM_BURST_PASS_X = DINO_X + 18;               // leftmost dino box edge
// Scorpion: Tail Strike (amber = low danger -> JUMP, violet = high danger -> DUCK / CUT JUMP).
const SC_W = 200, SC_H = 120;        // drawn cell (source 400x240)
const SC_FRAMES = { scuttle: 4, low: 3, high: 3 };
const SC_HOLD_X = DINO_X + 200;    // holds here before the tail sweep
const SC_WARN = 1.00, SC_LEAD = 0.32; // seconds
const SC_SWEEP = 0.22;            // tail sweep duration, centred on the hit instant
const SC_CLEAR = SC_SWEEP / 2;    // seconds after the hit instant the tail sweep is over
const SC_DRAW_Y = GROUND - SC_H + 4;
const SC_LOW_HIT = [0, GROUND - 44 - SC_DRAW_Y, SC_W, 46];   // low tail: top 44 px above ground
const SC_HIGH_HIT = [0, GROUND - 145 - SC_DRAW_Y, SC_W, 103]; // high tail: heights 42..145 above ground

const STAMPEDE_SEQUENCES = [
  { name: 'low_lunge', steps: [{ at: 1.70, type: 'dino_a' }] },
  { name: 'lunge_pair', steps: [{ at: 1.70, type: 'dino_a' }, { at: 4.40, type: 'dino_a' }] },
  { name: 'high_pounce', steps: [{ at: 1.60, type: 'dino_b' }] },
  { name: 'one_two', steps: [{ at: 1.70, type: 'dino_a' }, { at: 4.50, type: 'dino_b' }] },
  { name: 'double_chase', rare: true, steps: [{ at: 1.70, type: 'dino_a' }, { at: 2.26, type: 'dino_b' }, { at: 3.25, type: 'dino_a' }] },
  { name: 'sandtrap', steps: [{ at: 2.00, type: 'sandworm' }] },
  { name: 'quicksand', steps: [{ at: 2.00, type: 'sandworm' }, { at: 5.60, type: 'sandworm' }] },
  { name: 'sting', steps: [{ at: 2.50, type: 'scorpion' }] },
  { name: 'twinsting', steps: [{ at: 2.50, type: 'scorpion' }, { at: 5.20, type: 'scorpion' }] },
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

function stampedeScrollSpeed() {
  return speed * Math.max(0.75, Math.min(1, width / 800));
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
  if (step.type === 'sandworm') {
    const burstAt = step.at + WORM_SECOND;
    return {
      kind: 'sandworm', at: step.at, left: step.at, x: WORM_START_X - 25,
      warned: false, cued: false, lungePassed: false, dived: false,
      mx: DINO_X + stampedeScrollSpeed() * burstAt, tBurst: burstAt,
      burstCued: false, burstPassed: false, burstDone: false, done: false,
    };
  }
  if (step.type === 'scorpion') {
    return {
      kind: 'scorpion', left: step.at,
      x: SC_HOLD_X + stampedeScrollSpeed() * (step.at - SC_WARN - SC_LEAD),
      warned: false, cued: false, swept: false, skitter: false,
      path: stampede.forcePath || (Math.random() < 0.5 ? 'low' : 'high'),
      done: false,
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

function wormWarningX(left) {
  const k = Math.max(0, Math.min(1, 1 - (left - WORM_LEAD) / WORM_WARN));
  return WORM_START_X - 25 + 25 * k * k;
}

function wormLungeX(left) {
  if (left > WORM_LEAD) return wormWarningX(left);
  const t = WORM_LEAD - left;
  if (t <= WORM_LAUNCH) {
    const k = Math.min(1, t / WORM_LAUNCH);
    return WORM_START_X + (WORM_END_X - WORM_START_X) * k * k;
  }
  return WORM_END_X + WORM_REL * (t - WORM_LAUNCH);
}

function cueWormLunge(a) {
  beep(330, 440, .07, 'square');
  beep(440, 587, .09, 'square', .09);
  beep(587, 784, .11, 'square', .19);
  if (!reducedMotion) burst(Math.max(8, Math.min(width - 8, a.x + 60)), 10, '#f6d29a', 1.2);
}

function cueWormBurst(a) {
  beep(180, 65, .24, 'square');
  beep(100, 50, .30, 'sawtooth', .03);
  if (!reducedMotion) {
    burst(Math.max(8, Math.min(width - 8, a.mx + WORM_BURST.w / 2)), 16, '#f6d29a', 1.7);
    fx.shake = 0.18;
  }
}

function updateSandworm(a, dt, scroll) {
  a.left -= dt;
  if (!a.warned && a.left <= WORM_WARN + WORM_LEAD) {
    a.warned = true;
    beep(120, 70, .22, 'sawtooth');           // worm hiss / rumble
    beep(320, 120, .16, 'triangle', .10);
  }
  if (!a.cued && a.left <= WORM_LEAD) {
    a.cued = true;
    cueWormLunge(a);
  }
  if (!a.lungePassed && a.left <= -WORM_PASS) a.lungePassed = true;
  if (a.left > WORM_LEAD - WORM_LUNGE_END) a.x = wormLungeX(a.left);

  // Sand splash when the lunge nose-dives back into the sand.
  if (a.cued && !a.dived && a.left <= WORM_LEAD - WORM_LUNGE_DIVE) {
    a.dived = true;
    if (!reducedMotion) burst(Math.max(8, Math.min(width - 8, a.x + 100)), 12, '#f6d29a', 1.4);
  }

  // Beat 2 is a world-scrolled mound/pillar ahead of the dino.
  a.mx -= scroll;
  const vNow = dt > 0 ? scroll / dt : 0;
  a.tBurst = vNow > 1 ? (a.mx - DINO_X) / vNow : a.left + WORM_SECOND;
  if (!a.burstCued && a.tBurst <= WORM_BURST_LEAD) {
    a.burstCued = true;
    cueWormBurst(a);
  }
  if (a.burstCued && !a.burstPassed &&
      a.mx + WORM_BURST_HIT[0] + WORM_BURST_HIT[2] < WORM_BURST_PASS_X) {
    a.burstPassed = true;
  }
  if (a.burstCued && a.tBurst <= -WORM_BURST_HOLD) a.burstDone = true;

  // Light track rumble while the worm is under the road.
  if (!reducedMotion && a.warned) {
    if (!a.lungePassed) fx.shake = Math.max(fx.shake, 0.05);
    else if (a.burstCued && !a.burstPassed) fx.shake = Math.max(fx.shake, 0.06);
  }

  // Sand kicked up while the worm lunges.
  if (a.warned && a.cued && !a.lungePassed && a.x + WORM_LUNGE.w > 0 && a.x < width + 40) {
    if (Math.random() < 0.55) {
      dust.push({
        x: Math.max(4, a.x + 24 + Math.random() * 70),
        y: GROUND - 2 - Math.random() * 6,
        life: 0.3,
      });
    }
  }
  if (a.burstDone) a.done = true;
}

function scorpionX(a) {
  if (a.left > SC_WARN + SC_LEAD) return SC_HOLD_X + stampedeScrollSpeed() * (a.left - SC_WARN - SC_LEAD); // enters from the right at road speed
  return SC_HOLD_X;
}

function scorpionSweepX(a) {
  // Tail hitbox x while the tail sweeps: from SC_HOLD_X+10 to DINO_X-80, centred on the hit instant.
  if (a.left > SC_SWEEP / 2 || a.left < -SC_SWEEP / 2) return null;
  const k = (SC_SWEEP / 2 - a.left) / SC_SWEEP;
  return (SC_HOLD_X + 10) + (DINO_X - 80 - (SC_HOLD_X + 10)) * k;
}

function updateScorpion(a, dt, scroll) {
  a.left -= dt;
  if (!a.warned && a.left <= SC_WARN + SC_LEAD) {
    a.warned = true;
    // Skitter ticks + stinger whip.
    beep(700, 900, .05, 'square');
    beep(900, 1100, .05, 'square', .05);
  }
  if (!a.cued && a.left <= SC_LEAD) {
    a.cued = true;
    if (a.path === 'high') {
      // High tail: quick high ticks from behind the dino.
      beep(1100, 1500, .05, 'triangle');
      beep(1400, 1900, .05, 'triangle', .05);
    } else {
      // Low tail: low growl.
      beep(150, 85, .18, 'sawtooth');
      beep(110, 65, .24, 'sawtooth', .18);
    }
  }
  if (a.left <= -SC_CLEAR) a.swept = true;
  if (a.swept) {
    // Skitters off right at road speed + 220 px/s.
    a.x = SC_HOLD_X + (stampedeScrollSpeed() + 220) * Math.max(0, -SC_CLEAR - a.left);
  } else {
    a.x = scorpionX(a);
  }
  // Sand kicked up while it scuttles around the hold position.
  if (a.warned && !a.swept && a.x + SC_W > 0 && a.x < width + 40) {
    if (Math.random() < 0.5) {
      dust.push({ x: Math.max(4, a.x + 60 + Math.random() * 80), y: GROUND - 2 - Math.random() * 6, life: 0.3 });
    }
  }
  if (a.x > width + SC_W + 40) a.done = true;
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

function updateAttacker(a, dt, scroll) {
  const isB = a.kind === 'dino_b';
  if (a.kind === 'sandworm') {
    updateSandworm(a, dt, scroll || 0);
    return;
  }
  if (a.kind === 'scorpion') {
    updateScorpion(a, dt, scroll || 0);
    return;
  }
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
  for (const a of attackers) updateAttacker(a, dt, scroll);
  if (stampede.apex && !stampede.apex.paid && attackers.length && attackers.every(a => a.passed)) {
    finishApex();
    missionEvent('double');
  }
  for (const a of attackers) if (a.done) missionEvent(a.kind);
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
  if (a.kind === 'sandworm') {
    if (a.cued && !a.lungePassed) {
      const [hx, hy, hw, hh] = WORM_LUNGE_HIT;
      return [a.x + hx, WORM_LUNGE_DRAW_Y + hy, hw, hh];
    }
    if (a.burstCued && !a.burstPassed) {
      const [hx, , hw, hh] = WORM_BURST_HIT;
      return [a.mx + hx, GROUND - hh, hw, hh];
    }
  }
  if (a.kind === 'scorpion') {
    // The tail sweep hitbox: x moves from SC_HOLD_X+10 to DINO_X-80, centred on the hit instant.
    if (!a.cued) return null;
    const sx = scorpionSweepX(a);
    if (sx === null) return null;
    const [hx, hy, hw, hh] = a.path === 'high' ? SC_HIGH_HIT : SC_LOW_HIT;
    return [sx + hx, SC_DRAW_Y + hy, hw, hh];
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
  if (a.kind === 'dino_b') return [DINO_B_WARN, DINO_B_LEAD, DINO_B_CLEAR];
  if (a.kind === 'sandworm') return [WORM_WARN, WORM_LEAD, WORM_PASS];
  if (a.kind === 'scorpion') return [SC_WARN, SC_LEAD, SC_CLEAR];
  return [DINO_A_WARN, DINO_A_LEAD, DINO_A_CLEAR];
}

// The attacker that should own the warning HUD / telegraph right now.
function activeStampede() {
  const candidates = [];
  for (const a of attackers) {
    if (a.kind === 'sandworm') {
      if (!a.warned) continue;
      if (!a.lungePassed) {
        if (a.left > WORM_WARN + WORM_LEAD) continue;
        candidates.push({ a, key: a.left, clear: WORM_PASS });
      } else if (!a.burstPassed && !a.burstDone) {
        candidates.push({ a, key: a.tBurst, clear: WORM_BURST_HOLD });
      }
      continue;
    }
    if (a.kind !== 'dino_a' && a.kind !== 'dino_b' && a.kind !== 'scorpion') continue;
    if (a.kind === 'scorpion') {
      if (!a.warned) continue;
      const [warn, lead] = attackerTiming(a);
      if (a.left > warn + lead) continue;
      candidates.push({ a, key: a.left, clear: attackerTiming(a)[2] });
      continue;
    }
    if (!a.warned || a.passed) continue;
    const [warn, lead] = attackerTiming(a);
    if (a.left > warn + lead) continue;
    candidates.push({ a, key: a.left, clear: attackerTiming(a)[2] });
  }
  if (!candidates.length) return null;
  const live = candidates.filter(c => c.key > -c.clear);
  const pool = live.length ? live : candidates;
  let active = null;
  for (const c of pool) if (!active || c.key < active.key) active = c;
  return active.a;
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

function drawWormRings() {
  for (const a of attackers) {
    if (a.kind !== 'sandworm' || a.burstDone) continue;
    if (a.burstCued && a.burstPassed) continue;
    const cx = a.mx + WORM_BURST.w / 2;
    if (cx < -70 || cx > width + 90) continue;
    const cue = a.burstCued;
    const k = Math.max(0, Math.min(1, (a.tBurst - WORM_BURST_LEAD) / WORM_BURST_WARN));
    const radius = cue ? 12 : 12 + 22 * k;
    const blink = !reducedMotion && (time * 12 | 0) % 2;
    ctx.save();
    ctx.strokeStyle = cue ? (blink ? '#ffd23f' : '#ff7a1f') : '#ffb028';
    ctx.globalAlpha = cue ? 1 : 0.85;
    ctx.lineWidth = cue ? 3.5 : 2.5;
    ctx.setLineDash(cue ? [] : [8, 6]);
    ctx.lineDashOffset = reducedMotion ? 0 : -time * 30;
    ctx.beginPath();
    ctx.ellipse(cx, GROUND - 2, radius, radius * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// Amber ground lane / violet overhead arc / worm closing rings.
function drawStampedeTelegraphs() {
  drawWormRings();
  const active = activeStampede();
  if (!active) return;
  if (active.kind === 'dino_b' || (active.kind === 'scorpion' && active.path === 'high')) {
    drawHighArc(active);
    return;
  }
  if (active.kind === 'sandworm' && active.lungePassed) return; // the burst uses the closing ring
  const cue = active.kind === 'sandworm'
    ? (active.cued && !active.lungePassed)
    : (active.cued && (active.kind !== 'scorpion' || !active.swept));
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

function wormLungeArt(a) {
  if (!a.warned) return null;
  if (a.left > WORM_LEAD) return { name: 'desert_worm_lunge', frame: 0 };
  const t = WORM_LEAD - a.left;
  if (t >= WORM_LUNGE_END) return null;
  if (t < 0.12) return { name: 'desert_worm_lunge', frame: 1 };
  if (t < WORM_LUNGE_DIVE) return { name: 'desert_worm_lunge', frame: 2 };
  return { name: 'desert_worm_lunge', frame: 3 };
}

function sandMoundArt(a) {
  if (reducedMotion) return 1;
  if (a.tBurst <= WORM_BURST_LEAD + 0.35) return 2;
  if (a.tBurst <= WORM_BURST_LEAD + 1.05) return 1;
  return 0;
}

function wormBurstArt(a) {
  if (reducedMotion) return a.tBurst > -0.06 ? 2 : 3;
  const e = WORM_BURST_LEAD - a.tBurst;
  if (e < 0.08) return 0;
  if (e < 0.18) return 1;
  if (a.tBurst > -0.06) return 2;
  return 3;
}

function drawSandworm(a) {
  const lunge = wormLungeArt(a);
  if (lunge) {
    const img = IMG[lunge.name];
    if (img && img.naturalWidth && a.x < width + WORM_LUNGE.w && a.x + WORM_LUNGE.w > -20) {
      const bob = !reducedMotion && a.left > WORM_LEAD ? Math.abs(Math.sin(time * 10)) * 2 : 0;
      const y = WORM_LUNGE_DRAW_Y - bob;
      ctx.fillStyle = 'rgba(40,15,5,.3)';
      ctx.beginPath();
      ctx.ellipse(a.x + WORM_LUNGE.w * 0.5, GROUND + 1, WORM_LUNGE.w * 0.4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(img, lunge.frame * 320, 0, 320, 180, a.x, y, WORM_LUNGE.w, WORM_LUNGE.h);
    }
  }
  if (!a.burstCued && !a.burstDone) {
    const mx = a.mx + (WORM_BURST.w - WORM_MOUND.w) / 2;
    const img = IMG.desert_sand_mound;
    if (img && img.naturalWidth && mx < width + WORM_MOUND.w && mx + WORM_MOUND.w > -20) {
      const frame = sandMoundArt(a);
      ctx.drawImage(img, frame * 128, 0, 128, 72, mx, WORM_MOUND_DRAW_Y, WORM_MOUND.w, WORM_MOUND.h);
    }
  }
  if (a.burstCued && !a.burstDone) {
    const img = IMG.desert_worm_burst;
    if (img && img.naturalWidth && a.mx < width + WORM_BURST.w && a.mx + WORM_BURST.w > -20) {
      const frame = wormBurstArt(a);
      ctx.drawImage(img, frame * 240, 0, 240, 260, a.mx, WORM_BURST_DRAW_Y, WORM_BURST.w, WORM_BURST.h);
    }
  }
}

function scorpionArt(a) {
  if (a.left > SC_SWEEP / 2 || a.left < -SC_CLEAR) {
    // Entering/holding: scuttle cycle.
    return { name: 'desert_scorpion_scuttle', frame: reducedMotion ? 0 : Math.floor(time * 10) % SC_FRAMES.scuttle };
  }
  // Telegraph / sweep / retract frames for the chosen tail path.
  const name = a.path === 'high' ? 'desert_scorpion_high' : 'desert_scorpion_low';
  const frame = a.left > -SC_SWEEP / 2 ? 1 : 2;
  return { name, frame };
}

function drawScorpion(a) {
  const art = scorpionArt(a);
  const img = IMG[art.name];
  if (!img || !img.naturalWidth) return;
  if (a.x > width + SC_W || a.x + SC_W < -20) return;
  ctx.fillStyle = 'rgba(40,15,5,.3)';
  ctx.beginPath();
  ctx.ellipse(a.x + SC_W * 0.52, GROUND + 1, SC_W * 0.4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(img, art.frame * 400, 0, 400, 240, a.x, SC_DRAW_Y, SC_W, SC_H);
}

function drawStampede() {
  for (const a of attackers) {
    if (a.kind === 'sandworm') {
      drawSandworm(a);
      continue;
    }
    if (a.kind === 'scorpion') {
      drawScorpion(a);
      continue;
    }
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
  const isWorm = active.kind === 'sandworm';
  const isSC = active.kind === 'scorpion';
  const violet = isB || (isSC && active.path === 'high');
  const wormBurst = isWorm && active.lungePassed;
  const lead = isB ? DINO_B_LEAD : (isSC ? SC_LEAD : DINO_A_LEAD);
  const warn = isB ? DINO_B_WARN : (isSC ? SC_WARN : DINO_A_WARN);
  const cue = isWorm
    ? (wormBurst ? active.burstCued && !active.burstPassed : active.cued && !active.lungePassed)
    : (active.cued && (active.kind !== 'scorpion' || !active.swept));
  const px = 8, py = 44, w = 212, h = 52;
  const blink = !reducedMotion && (time * 8 | 0) % 2;

  ctx.fillStyle = '#3b2414';
  ctx.fillRect(px - 3, py - 3, w + 6, h + 6);
  const panel = cue
    ? (violet ? (blink ? '#8e44ad' : '#c77dff') : (blink ? '#ff7a1f' : '#ffd23f'))
    : '#fff6e3';
  fillRect(panel, px, py, w, h);
  if (cue) {
    const cueText = violet ? (y < 0 ? 'CUT JUMP!' : 'DUCK!') : 'JUMP!';
    drawText(cueText, px + w / 2, py + 35, cueText.length > 6 ? 23 : 27);
    const cueAge = isWorm
      ? (wormBurst ? WORM_BURST_LEAD - active.tBurst : WORM_LEAD - active.left)
      : lead - active.left;
    const pop = reducedMotion ? 1 : 1 + Math.sin(Math.min(1, Math.max(0, cueAge) / 0.15) * Math.PI) * 0.15;
    ctx.save();
    ctx.translate(DINO_X + 150, 154);
    ctx.scale(pop, pop);
    ctx.font = 'bold ' + (cueText.length > 6 ? 27 : 30) + 'px ui-monospace,Consolas,monospace';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#3b2414';
    ctx.fillStyle = violet ? '#e6c8ff' : '#ffd23f';
    ctx.strokeText(cueText, 0, 0);
    ctx.fillText(cueText, 0, 0);
    ctx.restore();
  } else {
    const label = isWorm
      ? (wormBurst ? '! BURST AHEAD !' : '! SAND WORM !')
      : (isSC ? '! SCORPION TAIL STRIKE !' : (isB ? '! HIGH POUNCE !' : '! LOW LUNGE !'));
    drawText(label, px + w / 2, py + 21, 15);
    let fill;
    if (isWorm) {
      fill = wormBurst
        ? 1 - (active.tBurst - WORM_BURST_LEAD) / WORM_BURST_WARN
        : 1 - (active.left - WORM_LEAD) / WORM_WARN;
    } else {
      fill = 1 - (active.left - lead) / warn;
    }
    fill = Math.max(0, Math.min(1, fill));
    fillRect('#3b2414', px + 14, py + 29, w - 28, 14);
    const barColor = violet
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

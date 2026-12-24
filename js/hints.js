// Tutorial hints: each one shows the first time its event happens.
const HINTS_KEY = 'desertRunHints';
const HINT_PACE = 0.65;     // game speed while an important hint is on screen
const touch = matchMedia('(pointer: coarse)').matches;
const JUMP = touch ? 'Tap Jump' : 'Press Space', DUCK = touch ? 'Duck' : '↓';

const near = o => o.x > DINO_X + 100 && o.x < Math.min(width - 40, DINO_X + 500);
const cactus = () => obstacles.find(o => !o.bird && !o.dry && near(o));
const item = test => () => items.find(i => near(i) && test(i));

// [name, text, find the thing it is about, slow the game]
const HINTS = [
  ['jump', JUMP + ' to jump over the cactus', cactus, true],
  ['duck', 'Hold ' + DUCK + ' to get under the flyer', () => obstacles.find(o => o.bird && GROUND - o.y >= 74 && near(o)), true],
  ['stomp', 'Dry cactus: jump, then hold ' + DUCK + ' to stomp it', () => obstacles.find(o => o.dry && near(o)), true],
  ['cracked', 'Cracked jar: jump, then hold ' + DUCK + ' to smash it', () => obstacles.find(o => o.breakable && near(o)), true],
  ['cut', 'In the air, press ' + DUCK + ' to drop and grab low coins', item(i => i.type === 'coin' && i.y === GROUND - 18), true],
  ['relic', 'Golden Relic: jump right up to it', item(i => i.type === 'relic'), true],
  ['storm', 'Sandstorm coming: watch closely', () => storm.time > 0 && storm.time < WARNING && storm, false],
  ['perfect', 'Jump late, just in time, for a PERFECT! bonus', () => score() > 40 && cactus(), false],
];

const seenHints = loadHints();
let hint = null;            // the hint on screen: { name, text, target, slow, age }

function loadHints() {
  try { return JSON.parse(localStorage.getItem(HINTS_KEY)) || {}; } catch (e) { return {}; }
}

function resetHints() { hint = null; }

function updateHints(dt) {
  if (hint) {
    hint.age += dt;
    const t = hint.target;
    const done = t === storm ? storm.time === 0 || hint.age > 3
      : t.x < DINO_X || !(obstacles.includes(t) || items.includes(t));
    if (done) {
      seenHints[hint.name] = 1;    // remembered only once you get past it
      try { localStorage.setItem(HINTS_KEY, JSON.stringify(seenHints)); } catch (e) {}
      hint = null;
    }
    return;
  }
  for (const [name, text, find, slow] of HINTS) {
    const target = !seenHints[name] && find();
    if (target) { hint = { name, text, target, slow, age: 0 }; return; }
  }
}

const hintPace = () => hint && hint.slow ? HINT_PACE : 1;

function drawHints() {
  if (!hint || state !== 'run') return;
  const w = Math.min(410, width - 16);
  fillRect('#3b2414', (width - w) / 2 - 3, 257, w + 6, 34);
  fillRect('#fff6e3', (width - w) / 2, 260, w, 28);
  drawText(hint.text, width / 2, 279, 13);
}

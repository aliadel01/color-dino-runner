// Interactive tutorial: the game freezes until you act, and repeats a lesson you miss.
const TUTORIAL_KEY = 'desertRunTutorial';
const touch = matchMedia('(pointer: coarse)').matches;
const JUMP = touch ? 'TAP JUMP' : 'PRESS SPACE';
const DUCK = touch ? 'HOLD DUCK' : 'HOLD ↓';

const addBarrel = (x, dry, group) => {
  const o = { kind: 'barrel', x, y: GROUND - CACTI.barrel.h, w: IMG.barrel.width / 2 || 34, hit: CACTI.barrel.hit, dry, group };
  obstacles.push(o);
  if (group) group.push(o);
};
const passed = () => obstacles.every(o => o.x + o.w < DINO_X + 18) && y === 0;

// Each step freezes the game when `at` is true, until the player does `want`.
const LESSONS = [
  { title: 'Jump over cacti',
    start: () => addBarrel(width, false),
    steps: [{ want: 'jump', say: JUMP, at: v => obstacles[0].x + 17 <= DINO_X + 49 + v * 0.3 }],
    won: passed },
  { title: 'Duck under flyers',
    start: () => obstacles.push({ bird: true, x: width, y: GROUND - 74, w: BIRD.w, hit: BIRD.hit }),
    steps: [{ want: 'duck', say: DUCK + ' and keep holding', at: v => obstacles[0].x <= DINO_X + 84 + v * 0.2 }],
    won: () => passed() && tut.step > 0 },
  { title: 'Short hop: duck + jump',
    start: () => {
      addBarrel(width, false);
      obstacles[0].hit = HOP_BARREL_HIT;
      obstacles.push({ bird: true, x: width + obstacles[0].w / 2 - BIRD.w / 2, y: GROUND - BIRD_OVER_HOP, w: BIRD.w, hit: BIRD.hit });
    },
    // One step for both buttons: freezing late is safe because the jump starts before any hit test.
    steps: [{ want: 'hop', say: DUCK + ' + ' + JUMP, at: v => obstacles[0].x + 9 <= DINO_X + 52 + v * 0.05 }],
    won: () => passed() && tut.step > 0 },
  { title: 'Stomp dry cacti',
    start: () => { const g = []; addBarrel(width, true, g); addBarrel(width + 31, true, g); },
    steps: [
      { want: 'jump', say: JUMP, at: v => obstacles[0].x + 32 <= DINO_X + 49 + v * 0.48 },
      { want: 'duck', say: 'Now ' + DUCK + ' to stomp!', at: () => y < 0 && vy > -40 }],
    won: () => !obstacles.length && y === 0 },
  { title: 'Drop fast to grab low coins',
    start: v => {
      addBarrel(width + v * 0.2 - 17, false);
      for (const [t, up] of [[0.08, 82], [0.2, 131], [0.3, 131], [0.38, 92], [0.46, 18]]) {
        items.push({ type: 'coin', x: width + v * t, y: GROUND - up, last: up === 18 });
      }
    },
    steps: [
      { want: 'jump', say: JUMP, at: () => items[0].x - DINO_X - 49 <= items.v * 0.08 },
      { want: 'duck', say: 'Now ' + DUCK + ' to drop', at: () => y < -95 }],
    won: () => tut.gotLast && y === 0 },
];

const tut = {};

function tutorialDone() {
  try { return !!localStorage.getItem(TUTORIAL_KEY); } catch (e) { return false; }
}

function resetTutorial() {
  Object.assign(tut, { on: !tutorialDone(), lesson: 0, step: 0, waiting: false, pause: 0, result: '', fresh: true, gotLast: false });
}

function finishTutorial() {
  try { localStorage.setItem(TUTORIAL_KEY, '1'); } catch (e) {}
}

// The Tutorial button or T: skip it, or play it again.
function toggleTutorial() {
  if (museumOpen) closeMuseum();
  if (achievementsOpen) closeAchievements();
  if (tut.on) finishTutorial();
  else try { localStorage.removeItem(TUTORIAL_KEY); } catch (e) {}
  reset();
  state = 'run';
}

function startLesson(v) {
  obstacles = []; items = []; y = 0; vy = 0; jumpBuffer = 0;
  Object.assign(tut, { step: 0, waiting: false, result: '', fresh: false, gotLast: false });
  items.v = v;
  LESSONS[tut.lesson].start(v);
}

function tutorialStep(dt) {
  const v = 360 * Math.max(0.75, Math.min(1, width / 800));
  // A short freeze after each try, so the player sees what happened.
  if (tut.pause > 0) {
    if ((tut.pause -= dt) > 0) return;
    if (tut.result === 'Great!') tut.lesson++;
    if (tut.lesson >= LESSONS.length) { finishTutorial(); reset(); return; }
    tut.fresh = true;
  }
  if (tut.fresh) startLesson(v);

  const lesson = LESSONS[tut.lesson], next = lesson.steps[tut.step];
  if (next && !tut.waiting && next.at(v)) { tut.waiting = true; jumpBuffer = 0; }
  if (tut.waiting) {
    const done = next.want === 'duck' ? ducking : jumpBuffer > 0 && (next.want !== 'hop' || ducking);
    if (done) { tut.waiting = false; tut.step++; }
    else { jumpBuffer = 0; return; }
  }

  const scroll = v * dt;
  updateDino(dt);
  for (const o of obstacles) o.x -= scroll;
  const boxes = dinoBoxes();
  items.forEach(i => {
    i.x -= scroll;
    i.got = i.got || boxes.some(([x, top, w, h]) =>
      x < i.x + 11 && x + w > i.x - 11 && top < i.y + 11 && top + h > i.y - 11);
    if (i.got && i.x > -100) { if (i.last) tut.gotLast = true; beep(990, 1480, .07, 'square'); i.x = -100; }
  });
  updateStomp(dt);
  const coins = loot.coins;
  const hurt = hitSomething();
  if (loot.coins !== coins) { loot.coins = coins; saveLoot(); }   // practice coins do not count
  updateEffects(dt, scroll);
  updatePersona(dt);

  const missed = hurt || (y === 0 && !lesson.won() && (
    lesson.title === 'Drop fast to grab low coins' ? items.some(i => i.last && i.x < DINO_X - 20)
    : obstacles.length && obstacles.every(o => o.broken === undefined && o.x + o.w < DINO_X + 18)));
  if (missed) { tut.result = 'Oops! Try again'; tut.pause = 1.3; sounds.crash(); }
  else if (lesson.won()) { tut.result = 'Great!'; tut.pause = 1; sounds.milestone(); }
}

function drawTutorial() {
  if (!tut.on || state !== 'run' || tut.lesson >= LESSONS.length) return;
  const lesson = LESSONS[tut.lesson];
  if (tut.waiting) fillRect('rgba(20,10,5,.35)', 0, 0, width, HEIGHT);
  const big = tut.result || (tut.waiting ? lesson.steps[tut.step].say : '');
  fillRect('rgba(255,246,227,.95)', width / 2 - 180, 46, 360, big ? 62 : 30);
  drawText((tut.lesson + 1) + '/' + LESSONS.length + '  ' + lesson.title, width / 2, 66, 14);
  if (big) drawText(big, width / 2, 96, 20);
}
// Market life: chickens, the vendor, townspeople and falling goods, back by the houses.
// Scenery only. Nothing here has a hitbox or changes the game rules.
// People are silent. Only the chickens make a sound.

const CROWD_DEPTH = 0.3;          // same scroll speed as the houses
const CROWD_GAP = [150, 300];     // pixels of background between two arrivals
const CROWD_SCALE = 0.78;         // smaller, because they are further back
const FEET = GROUND - 9;          // at the foot of the houses, above the road
const GATHERING_CHANCE = 0.18;
const CHICKEN_CHANCE = 0.12;

const crowd = { list: [], fruit: [], next: 0, cluckWait: 0 };

function resetCrowd() {
  Object.assign(crowd, { list: [], fruit: [], next: 60, cluckWait: 0 });
}

function addChickens(x) {
  const count = 2 + (Math.random() * 2 | 0);
  for (let i = 0; i < count; i++) {
    crowd.list.push({ kind: 'chicken', x: x + i * 24, scared: 0, step: Math.random() * 4 });
  }
}

const addPerson = (x, row) => crowd.list.push({ kind: 'person', x, row, cheer: 0 });
const addVendor = x => crowd.list.push({ kind: 'vendor', x, dropped: false });

// A group of 5 to 7 people around a vendor. Returns its width.
function addGathering(x) {
  const count = 5 + (Math.random() * 3 | 0);
  const middle = count / 2 | 0;
  for (let i = 0; i < count; i++) {
    if (i === middle) addVendor(x + i * 22);
    else addPerson(x + i * 22 + Math.random() * 6, Math.random() * 3 | 0);
  }
  return count * 22;
}

// Returns the width used, so the next arrival does not overlap.
function addSomeone(x) {
  const roll = Math.random();
  if (roll < GATHERING_CHANCE) return addGathering(x);
  if (roll < GATHERING_CHANCE + CHICKEN_CHANCE) addChickens(x);
  else if (roll < 0.55) addVendor(x);
  else addPerson(x, Math.random() * 3 | 0);
  return 0;
}

function updateCrowd(dt, scroll) {
  const back = scroll * CROWD_DEPTH;
  crowd.cluckWait -= dt;
  if (inMarket() && (crowd.next -= back) <= 0) {
    const used = addSomeone(width + 40);
    crowd.next = used + CROWD_GAP[0] + Math.random() * (CROWD_GAP[1] - CROWD_GAP[0]);
  }
  // A special move: a Perfect Dodge or an awning bounce.
  const wow = dodge.show > 0 || rush > 0;
  for (const c of crowd.list) {
    c.x -= back;
    if (c.kind === 'chicken') updateChicken(c, dt);
    else if (c.kind === 'vendor') updateVendor(c);
    else {
      c.cheer -= dt;
      if (wow && c.cheer <= 0 && c.x > 0 && c.x < width - 20) c.cheer = 1;
    }
  }
  crowd.list = crowd.list.filter(c => c.x > -80 && !(c.scared && c.x > width + 80));
  updateFruit(dt, back);
}

// A chicken runs along the houses when you get close, then tires and falls behind.
function updateChicken(c, dt) {
  c.step += dt * (c.scared ? 14 : 3);
  if (!c.scared) {
    if (c.x < DINO_X + 220) {
      c.scared = 0.001;
      c.boost = 60 + Math.random() * 40;
      if (crowd.cluckWait <= 0) {          // one call for the whole flock
        crowd.cluckWait = 2.5;
        chickenSound();
      }
    }
    return;
  }
  c.scared += dt;
  if (c.scared < 1.4) c.x += (speed * CROWD_DEPTH + c.boost) * dt;
}

// Sometimes some of the goods fall off the stall.
function updateVendor(c) {
  if (c.dropped || c.x > DINO_X + 280) return;
  c.dropped = true;
  if (Math.random() < 0.5) return;
  for (let i = 0; i < 3; i++) {
    crowd.fruit.push({ x: c.x + 14 + i * 6, y: FEET - 40 - i * 7, vx: 20 + Math.random() * 40,
      vy: -40 - Math.random() * 40, kind: Math.random() * 5 | 0, angle: 0, life: 2 });
  }
}

function updateFruit(dt, scroll) {
  for (const f of crowd.fruit) {
    f.vy += 700 * dt;
    f.x += f.vx * dt - scroll;
    f.y += f.vy * dt;
    f.angle += f.vx * dt / 7;
    f.life -= dt;
    if (f.y > FEET - 6) { f.y = FEET - 6; f.vy *= -0.45; }
  }
  crowd.fruit = crowd.fruit.filter(f => f.life > 0 && f.x > -20);
}

// One cell of a sprite sheet, with its feet at (x, FEET).
function drawCell(name, cols, rows, col, row, x, lift = 0) {
  const img = IMG[name];
  if (!img.naturalWidth) return;
  const w = img.width / cols, h = img.height / rows;
  const dw = w / 2 * CROWD_SCALE, dh = h / 2 * CROWD_SCALE;
  ctx.drawImage(img, col * w, row * h, w, h, x - dw / 2, FEET - dh - lift, dw, dh);
}

function drawCrowd() {
  ctx.globalAlpha = 0.9;
  for (const c of crowd.list) {
    if (c.x > width + 60) continue;
    if (c.kind === 'chicken') {
      drawCell('market_chicken', 4, 1, (c.step | 0) % (c.scared ? 4 : 2), 0, c.x);
    } else if (c.kind === 'vendor') {
      drawCell('market_vendor', 3, 1, 0, 0, c.x);
    } else {
      const hop = c.cheer > 0 && !reducedMotion ? Math.abs(Math.sin(c.cheer * 9)) * 5 : 0;
      drawCell('market_people', 2, 3, c.cheer > 0 ? 1 : 0, c.row, c.x, hop);
    }
  }
  for (const f of crowd.fruit) {
    const img = IMG.market_fruit;
    if (!img.naturalWidth) break;
    const w = img.width / 5, size = CROWD_SCALE / 2;
    ctx.save();
    ctx.globalAlpha = Math.min(0.9, f.life * 2);
    ctx.translate(f.x, f.y);
    ctx.rotate(f.angle);
    ctx.drawImage(img, f.kind * w, 0, w, img.height, -w * size / 2, -img.height * size / 2, w * size, img.height * size);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

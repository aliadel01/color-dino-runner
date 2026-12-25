// Dino Stomp: hold duck in the air and land on dry cacti to break the whole group.
const DRY_CHANCE = 0.3;      // share of cactus groups that are dry
const DRY_SCORE = 50;        // no dry cacti before this score
const STOMP_SLACK = 14;      // how far below the cactus top still counts
const STOMP_BOUNCE = -420;

function stomp(cactus) {
  const coins = 3;
  loot.coins += coins;
  saveLoot();
  for (let i = 0; i < coins; i++) {
    fx.bits.push({ x: cactus.x + 10 + i * 16, y: cactus.y, vx: i * 40, vy: -260, life: .6, size: 8, color: '#ffd23f' });
  }
  // Break from the cactus that was hit, one after another. Broken ones are harmless.
  const at = cactus.group.indexOf(cactus);
  cactus.group.forEach((o, i) => {
    o.broken = 0.001 + Math.abs(i - at) * 0.08;
    o.passed = true;          // no Perfect Dodge, and the combo is kept
  });
  if (!tut.on) cactiBroken(cactus.group.length);
  vy = STOMP_BOUNCE;
  fx.shake = 0.12;
  beep(180, 60, .18, 'square');
  beep(990, 1480, .1, 'square', .08);
}

// Returns true for a deadly hit. A hit from above on a dry cactus is a stomp.
function hitSomething() {
  const dino = dinoBoxes();
  for (const o of obstacles) {
    if (o.broken !== undefined) continue;
    let touching = false, fromAbove = false;
    for (const [hx, hy, hw, hh] of o.hit) {
      for (const [x, top, w, h] of dino) {
        if (!(x < o.x + hx + hw && x + w > o.x + hx && top < o.y + hy + hh && top + h > o.y + hy)) continue;
        touching = true;
        // Judged against the part that was touched: a shoulder or an arm counts like the very top.
        // Cracked jars are short and the dino falls fast, so any falling contact smashes them.
        if (top + h <= o.y + hy + (o.breakable ? hh : STOMP_SLACK)) fromAbove = true;
      }
    }
    if (!touching) continue;
    // Volcano rocks are never smashable, even the flying ones that use bird flight timing.
    if (o.rock) { deathCause = obstacleCause(o); return true; }
    if ((o.dry || o.bird || o.breakable) && ducking && y < 0 && vy > 0 && fromAbove) (o.bird ? killBird : o.cracked || o.breakable ? smashJars : stomp)(o);
    else { deathCause = obstacleCause(o); return true; }
  }
  return false;
}

function updateStomp(dt) {
  obstacles = obstacles.filter(o => {
    if (o.broken === undefined || (o.broken -= dt) > 0) return true;
    burst(o.x + o.w / 2, 12, '#8a5a2b', 1.6);
    burst(o.x + o.w / 2, 6, '#c49a5c', 1.2);
    return false;
  });
}

// A brown, cracked copy of each cactus sprite, made once.
const drySprites = {};
function drawDryCactus(o) {
  const img = IMG[o.kind];
  if (!img.naturalWidth) return;
  if (!drySprites[o.kind]) {
    const c = document.createElement('canvas');
    const w = c.width = img.width, h = c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-atop';  // paint only on the cactus
    g.fillStyle = 'rgba(150,95,40,.82)';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3b2414';
    g.lineWidth = 3;
    for (const [px, py] of [[0.45, 0.12], [0.55, 0.45], [0.42, 0.7]]) {
      g.beginPath();
      g.moveTo(w * px, h * py);
      g.lineTo(w * (px + 0.1), h * (py + 0.08));
      g.lineTo(w * (px - 0.02), h * (py + 0.14));
      g.lineTo(w * (px + 0.06), h * (py + 0.24));
      g.stroke();
    }
    drySprites[o.kind] = c;
  }
  ctx.drawImage(drySprites[o.kind], o.x, o.y, img.width / 2, img.height / 2);
}
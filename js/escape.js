// The Crazy Escape pieces: a stack of cracked jars to stomp and a rolling boulder.
const CRACKED_BOUNCE = -520;   // higher than a cactus stomp, to carry over the boulder
const BOULDER_SIZE = 44;       // drawn diameter
const BOULDER_ROLL = 1.25;     // times the road speed

let jarShards = [];
function resetEscape() { jarShards = []; }

// centre is where a still obstacle would start, like every other sequence step.
function crackedJars(centre) {
  const w = 47, h = 58;
  return { cracked: true, dry: true, x: centre - w / 2, y: GROUND - h, w, h,
    hit: [[12, 4, 23, 24], [4, 30, 39, 28]] };
}

// The boulder is faster than the road, so it starts further away and arrives on time.
function boulder(centre) {
  const x = DINO_X + 50 + (centre - DINO_X - 50) * BOULDER_ROLL;
  return { boulder: true, x: x - BOULDER_SIZE / 2, y: GROUND - BOULDER_SIZE, w: BOULDER_SIZE,
    angle: 0, hit: [[9, 5, 26, 39], [4, 13, 36, 24]] };
}

// Called by hitSomething() when the dino lands on the stack or a market jar.
function smashJars(jars) {
  obstacles = obstacles.filter(o => o !== jars);
  const coins = jars.coins || 3, shards = jars.shards || 10;
  loot.coins += coins;
  saveLoot();
  if (jars.escape) { escapeRun.got += coins; impact(0.5); }
  const x = jars.x + jars.w / 2;
  for (let i = 0; i < shards; i++) {
    jarShards.push({ frame: i % 6, x: x + Math.random() * 20 - 10, y: jars.y + Math.random() * 40,
      vx: Math.random() * 260 - 130, vy: -80 - Math.random() * 240,
      angle: Math.random() * 6, spin: Math.random() * 14 - 7, life: 0.6 + Math.random() * 0.4 });
  }
  burst(x, Math.round(shards * 1.4), '#d8b98a', 1.4);
  vy = jars.bounce || CRACKED_BOUNCE;
  fx.shake = 0.18;
  beep(160, 50, .2, 'square');
  beep(900, 250, .15, 'sawtooth', .03);
}

function updateEscape(dt, scroll) {
  for (const o of obstacles) {
    if (!o.boulder) continue;
    const extra = scroll * (BOULDER_ROLL - 1);
    o.x -= extra;
    o.angle -= (scroll + extra) / (BOULDER_SIZE / 2);
    if (!o.heard && o.x < width) { o.heard = true; beep(90, 45, .5, 'sawtooth'); }
    if (o.x < width && Math.random() < 0.15) {
      dust.push({ x: o.x + o.w, y: GROUND - 3 - Math.random() * 8, life: .35 });
    }
  }
  jarShards = jarShards.filter(p => {
    p.vy += 900 * dt;
    p.x += p.vx * dt - scroll * 0.5;
    p.y = Math.min(GROUND - 6, p.y + p.vy * dt);
    p.angle += p.spin * dt;
    return (p.life -= dt) > 0;
  });
}

function drawCrackedJars(o) {
  drawSprite('market_cracked_jars', o.x, o.y);
}

function drawBoulder(o) {
  const img = IMG.market_boulder, half = BOULDER_SIZE / 2;
  if (!img.naturalWidth) return;
  ctx.save();
  ctx.translate(o.x + half, o.y + half);
  ctx.rotate(reducedMotion ? 0 : o.angle);
  ctx.drawImage(img, -half, -half, BOULDER_SIZE, BOULDER_SIZE);
  ctx.restore();
}

function drawJarShards() {
  const img = IMG.market_jar_shards;
  if (!img.naturalWidth) return;
  for (const p of jarShards) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life * 3);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.drawImage(img, p.frame * 48, 0, 48, 48, -9, -9, 18, 18);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

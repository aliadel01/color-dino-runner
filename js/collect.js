// Collectibles: coins, dinosaur fossils and golden relics.
const LOOT_KEY = 'desertRunLoot';
const TREASURE_CHANCE = 0.28;   // share of spawns that carry items
const RELIC_COMBO = 3;
const FOSSIL_PARTS = [
  'T. rex skull', 'T. rex tail', 'T. rex leg',
  'Triceratops skull', 'Triceratops tail', 'Triceratops leg',
];

const loot = loadLoot();        // saved: coins, fossils (parts found), relics
let items = [], lootMsg = '', lootShow = 0;

function loadLoot() {
  const empty = { coins: 0, fossils: 0, relics: 0 };
  try { return Object.assign(empty, JSON.parse(localStorage.getItem(LOOT_KEY))); } catch (e) { return empty; }
}

function saveLoot() {
  try { localStorage.setItem(LOOT_KEY, JSON.stringify(loot)); } catch (e) {}
}

function resetLoot() { items = []; lootShow = 0; }

const isNight = () => score() % 1000 >= 450 && score() % 1000 < 950;

// Height of a full jump above the ground, t seconds after takeoff
const jumpHeight = t => -JUMP_VELOCITY * t - GRAVITY * t * t / 2;

// Replaces a normal spawn with an item pattern. Returns false to spawn normally.
function spawnTreasure() {
  if (score() < 30 || Math.random() > TREASURE_CHANCE) return false;
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  // t = seconds after the pattern starts, up = item centre above the ground
  const add = (type, t, up) => items.push({ type, x: width + v * t, y: GROUND - up });
  const barrel = t => {
    const w = IMG.barrel.width / 2 || 34;
    obstacles.push({ kind: 'barrel', x: width + v * t - w / 2, y: GROUND - CACTI.barrel.h, w, hit: CACTI.barrel.hit });
  };
  let end = 0.6;

  if (isNight() && dodge.combo >= RELIC_COMBO && Math.random() < 0.35) {
    add('relic', 0.33, 162);    // only the very top of a jump reaches it
  } else if (score() > 120 && loot.fossils < FOSSIL_PARTS.length && !items.some(i => i.type === 'fossil') && Math.random() < 0.3) {
    if (Math.random() < 0.5) {
      // Jump the barrel, then press Duck in the air to drop onto the fossil.
      barrel(0.2);
      add('fossil', 0.34, 18);
    } else {
      // Jumping this pterodactyl misses the fossil, so duck under it.
      obstacles.push({ bird: true, x: width, y: GROUND - 74, w: BIRD.w, hit: BIRD.hit });
      add('fossil', (BIRD.w / 2) / v, 14);
      end = 0.3;
    }
  } else if (score() > 80 && Math.random() < 0.35) {
    // Cut jump: clear the barrel, then press Duck in the air to follow the coins down.
    barrel(0.2);
    for (const [t, up] of [[0.08, 82], [0.2, 131], [0.3, 131], [0.38, 92], [0.46, 18]]) add('coin', t, up);
  } else {
    // Coins trace the shape of a jump, sometimes over a barrel.
    for (const t of [0.08, 0.2, 0.33, 0.45, 0.57]) add('coin', t, 31 + jumpHeight(t));
    if (Math.random() < 0.5) barrel(0.33);
  }
  nextSpawn = v * (end + 0.6 + Math.random() * 0.3);
  return true;
}

function collect(item) {
  if (item.type === 'chili') return breatheFire();
  if (item.type === 'coin') {
    loot.coins++;
    beep(990, 1480, .07, 'square');
  } else {
    if (item.type === 'relic') {
      loot.relics++;
      lootMsg = 'GOLDEN RELIC!';
    } else {
      if (loot.fossils >= FOSSIL_PARTS.length) return;
      lootMsg = FOSSIL_PARTS[loot.fossils++] + ' fossil found!';
      if (loot.fossils % 3 === 0) lootMsg = 'Skeleton complete!';
    }
    lootShow = 1.5;
    beep(520, 1560, .25, 'triangle');
  }
  saveLoot();
}

function updateLoot(dt, scroll) {
  lootShow -= dt;
  const boxes = dinoBoxes();
  items = items.filter(item => {
    item.x -= scroll;
    // A relic vanishes if the combo drops before you reach it.
    if (item.type === 'relic' && dodge.combo < RELIC_COMBO) return false;
    const hit = boxes.some(([x, y, w, h]) =>
      x < item.x + 11 && x + w > item.x - 11 && y < item.y + 11 && y + h > item.y - 11);
    const got = hit && !(item.lock && item.lock.broken === undefined);
    if (got) collect(item);
    return !got && item.x > -20;
  });
}

function drawItems() {
  const dot = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const { type, x, y, lock } of items) {
    if (type === 'coin') {
      dot(x, y, 9, '#8a4a25'); dot(x, y, 7, '#ffd23f'); fillRect('#8a4a25', x - 1, y - 4, 3, 8);
    } else if (type === 'chili') {
      if (lock && lock.broken === undefined) ctx.globalAlpha = 0.45;
      drawSprite('chili', x - 16, y - 16);
      ctx.globalAlpha = 1;
    } else if (type === 'fossil') {
      for (const [dx, dy] of [[-10, -4], [-10, 4], [10, -4], [10, 4]]) dot(x + dx, y + dy, 6, '#3b2414');
      fillRect('#3b2414', x - 10, y - 5, 20, 10);
      for (const [dx, dy] of [[-10, -4], [-10, 4], [10, -4], [10, 4]]) dot(x + dx, y + dy, 4, '#fff6e3');
      fillRect('#fff6e3', x - 10, y - 3, 20, 6);
    } else {
      ctx.fillStyle = '#ffd23f';
      ctx.strokeStyle = '#fff6e3';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 14); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 14); ctx.lineTo(x - 11, y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
}

function drawLootHud() {
  fillRect('rgba(255,246,227,.85)', 8, 8, 212, 28);
  drawText('Coins ' + loot.coins + '  Fossil ' + loot.fossils + '/6  Relic ' + loot.relics, 14, 27, 12, 'left');
  if (lootShow > 0 && state === 'run') {
    fillRect('rgba(255,246,227,.9)', width / 2 - 110, 44, 220, 26);
    drawText(lootMsg, width / 2, 62, 15);
  }
}
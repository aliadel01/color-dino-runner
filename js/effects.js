// Ground effects: crumbling pebbles and landing dust. Visual only, no collisions.
const fx = { pebbles: [], bits: [], next: 0, shake: 0 };

function resetEffects() {
  Object.assign(fx, { pebbles: [], bits: [], next: 300, shake: 0 });
}

// Throws small pieces up and outwards from a point.
function burst(x, count, color, power) {
  for (let i = 0; i < count; i++) {
    fx.bits.push({
      x: x + Math.random() * 16 - 8, y: GROUND - 3,
      vx: (Math.random() - 0.6) * 160 * power,
      vy: -(40 + Math.random() * 120) * power,
      life: 0.3 + Math.random() * 0.3, size: 2 + Math.random() * 3 * power, color,
    });
  }
}

// Called when the dino touches the ground. A fast fall is heavier.
function landDust(fast) {
  burst(DINO_X + 30, fast ? 14 : 6, '#f6d29a', fast ? 1.5 : 0.9);
  burst(DINO_X + 52, fast ? 14 : 6, '#e8b878', fast ? 1.5 : 0.9);
  if (fast) fx.shake = 0.15;
}

function updateEffects(dt, scroll) {
  fx.shake -= dt;
  updateBirdKill(dt, scroll);
  if ((fx.next -= scroll) <= 0) {
    fx.pebbles.push({ x: width, size: 4 + Math.random() * 5 });
    fx.next = 120 + Math.random() * 320;
  }
  fx.pebbles = fx.pebbles.filter(p => {
    p.x -= scroll;
    // Stepped on: it breaks. Jumping over it leaves it whole.
    if (y === 0 && p.x < DINO_X + 56 && p.x + p.size > DINO_X + 28) {
      burst(p.x, 6, '#8a4a25', 0.8);
      return false;
    }
    return p.x > -10;
  });
  for (const b of fx.bits) {
    b.vy += 600 * dt;
    b.x += b.vx * dt - scroll * 0.5;
    b.y = Math.min(GROUND + 4, b.y + b.vy * dt);
    b.life -= dt;
  }
  fx.bits = fx.bits.filter(b => b.life > 0);
}

function drawEffects() {
  for (const { x, size } of fx.pebbles) {
    fillRect('#8a4a25', x, GROUND - size * 0.7, size, size * 0.7);
    fillRect('#c07a3a', x + 1, GROUND - size * 0.7, size - 2, 2);
  }
  for (const b of fx.bits) {
    ctx.globalAlpha = Math.min(1, b.life * 3);
    fillRect(b.color, b.x, b.y, b.size, b.size);
  }
  ctx.globalAlpha = 1;
}

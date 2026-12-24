// Bird kill: the body tumbles down, the wing flies off and feathers scatter.
let birdParts = [];
function resetBirdKill() { birdParts = []; }

function killBird(bird) {
  obstacles = obstacles.filter(o => o !== bird);
  loot.coins += 3;
  saveLoot();
  const x = bird.x + bird.w / 2, y = bird.y + 27;
  const part = (img, o) => birdParts.push(Object.assign(
    { img, x, y, vx: 0, vy: 0, g: 900, angle: 0, spin: 0, life: 1.6 }, o));
  part('bird_hit', { vx: 60, vy: -120, g: 1300, spin: 4 });
  part('bird_wing', { x: x + 8, y: y - 12, vx: 190, vy: -420, spin: 13 });
  for (let i = 0; i < 12; i++) {
    part('feather', { vx: Math.random() * 340 - 170, vy: -80 - Math.random() * 260, g: 420,
      angle: Math.random() * 6, spin: Math.random() * 12 - 6, life: .7 + Math.random() * .6 });
  }
  part(null, { g: 0, life: .18 });   // impact flash
  vy = STOMP_BOUNCE;
  fx.shake = 0.25;
  beep(220, 50, .2, 'square');
  beep(1400, 300, .18, 'sawtooth', .04);
  birdStomped();
}

function updateBirdKill(dt, scroll) {
  birdParts = birdParts.filter(p => {
    p.vy += p.g * dt;
    p.x += p.vx * dt - scroll * (p.img ? 0.35 : 1);
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    // The body hits the ground with a puff of dust and stays there.
    if (p.img === 'bird_hit' && p.y > GROUND - 18) {
      if (!p.landed) { burst(p.x, 14, '#f6d29a', 1.4); fx.shake = 0.15; p.landed = true; }
      Object.assign(p, { y: GROUND - 18, vx: 0, vy: 0, spin: 0, angle: 0.15 });
      p.x -= scroll * 0.65;
    }
    return (p.life -= dt) > 0;
  });
}

function drawBirdKill() {
  for (const p of birdParts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life * 3);
    ctx.translate(p.x, p.y);
    if (p.img) {
      const img = IMG[p.img];
      ctx.rotate(p.angle);
      if (img.naturalWidth) ctx.drawImage(img, -img.width / 4, -img.height / 4, img.width / 2, img.height / 2);
    } else {
      const r = 46 - p.life * 130;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const d = i % 2 ? r * 0.45 : r, a = i * Math.PI / 8;
        ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffe45c';
      ctx.fill();
    }
    ctx.restore();
  }
}

// Canvas drawing only. Reads game state, never changes it.
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize() {
  // Phones get the Chrome dino size: 150px high, at most 600px wide.
  const small = matchMedia('(max-width: 600px), (max-height: 500px)').matches;
  canvas.style.height = small ? '158px' : '300px'; // 150 + 4px borders
  canvas.style.maxWidth = small ? '608px' : '';
  canvas.style.margin = small ? '0 auto' : '';
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  width = Math.max(420, Math.round(HEIGHT * cw / ch));
  const scale = (window.devicePixelRatio || 1) * cw / width;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(HEIGHT * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
}

// Sprites are stored at 2x resolution.
function drawSprite(name, x, y) {
  const img = IMG[name];
  if (!img.complete || !img.naturalWidth) return;
  ctx.drawImage(img, x, y, img.width / 2, img.height / 2);
}

function fillRect(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawText(str, x, y, size, align = 'center') {
  ctx.font = 'bold ' + size + 'px ui-monospace,Consolas,monospace';
  ctx.textAlign = align;
  ctx.fillStyle = '#3b2414';
  ctx.fillText(str, x, y);
}

function mixColors(a, b, k) {
  const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return 'rgb(' + [1, 3, 5].map(i => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * k)) + ')';
}

function drawSky(phase) {
  const i = SKY.findIndex(s => s[0] > phase), from = SKY[i - 1], to = SKY[i];
  const k = (phase - from[0]) / (to[0] - from[0]);
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND);
  gradient.addColorStop(0, mixColors(from[1], to[1], k));
  gradient.addColorStop(1, mixColors(from[2], to[2], k));
  fillRect(gradient, 0, 0, width, HEIGHT);
}

function drawCelestials(night) {
  ctx.globalAlpha = 1 - night;
  drawSprite('sun', width * 0.62, 14);
  ctx.globalAlpha = night;
const moon = IMG.moon, sun = IMG.sun;
if (moon.width) {
  const h = MOON_WIDTH * moon.height / moon.width;
  const centerX = width * 0.62 + sun.width / 4;
  const centerY = 14 + sun.height / 4;
  ctx.drawImage(moon, centerX - MOON_WIDTH / 2, centerY - h / 2, MOON_WIDTH, h);
}

  const drift = (x, k) => ((x - distance * k - time * 6) % (width + 160) + width + 160) % (width + 160) - 110;
  const x1 = drift(120, 0.04), x2 = drift(width * 0.7, 0.06);
  ctx.globalAlpha = 1 - night;
  drawSprite('cloud1', x1, 45); drawSprite('cloud2', x2, 95);
  ctx.globalAlpha = night;
  drawSprite('ncloud1', x1, 45); drawSprite('ncloud2', x2, 95);
  ctx.globalAlpha = 1;
}

function drawParallax(name, factor, height, alpha) {
  const img = IMG[name];
  if (!img.width) return;
  const w = img.width * height / img.height;
  ctx.globalAlpha = alpha;
  for (let x = -((distance * factor) % w); x < width; x += w) ctx.drawImage(img, x, GROUND - height, w + 1, height);
  ctx.globalAlpha = 1;
}

function drawGround(night) {
  fillRect('#e8a45c', 0, GROUND, width, HEIGHT - GROUND);
  fillRect('#8a4a25', 0, GROUND, width, 3);
  for (let i = 0; i < 30; i++) {
    const x = ((i * 137 - distance) % (width + 20) + width + 20) % (width + 20) - 10;
    fillRect('#c07a3a', x, GROUND + 10 + i * 17 % 34, 3 + i % 4 * 2, 3);
  }
  ctx.globalAlpha = night * 0.35;
  fillRect('#1b0d3e', 0, GROUND, width, HEIGHT - GROUND);
  ctx.globalAlpha = 1;
}

function drawObstacles() {
  for (const o of obstacles) {
    if (o.rock) drawRock(o);
    else if (o.cracked) drawCrackedJars(o);
    else if (o.boulder) drawBoulder(o);
    else if (o.collapse) drawCollapse(o);
    else if (o.market) drawMarketObstacle(o);
    else if (o.dry) drawDryCactus(o);
    else drawSprite(o.bird ? 'bird' + ((time * 6 | 0) % 2) : o.kind, o.x, o.y);
  }
}

function drawDust() {
  for (const d of dust) {
    ctx.globalAlpha = Math.min(1, d.life * 3);
    fillRect('#f6d29a', d.x, d.y, 4, 4);
  }
  ctx.globalAlpha = 1;
}

function drawScore() {
  fillRect('rgba(255,246,227,.85)', width - 192, 8, 182, 28);
  if (flash > 0 && !((flash * 8 | 0) % 2)) return; // blink on milestones
  const pad = n => String(n).padStart(5, '0');
  drawText('HI ' + pad(best) + '  ' + pad(score()), width - 18, 28, 18, 'right');
}

function drawOverlay() {
  if (state === 'run') return;
  const k = Math.min(canvas.clientHeight < 200 ? 1.5 : 1, width / 380);
  overK = k;
  ctx.save();
  ctx.translate(width / 2, 110);
  ctx.scale(k, k);
  if (state === 'over') {
    fillRect('rgba(255,246,227,.92)', -180, -72, 360, 140);
    drawText('Game over', 0, -44, 26);
    drawText('Score ' + score() + continuedTag(), 0, -20, 14);
    const cost = continueCost();
    const hasContinues = continueCount < CONTINUE_COSTS.length;
    if (hasContinues) {
      drawText(canContinue()
        ? 'CONTINUE FOR ' + cost + ' COINS (HAVE ' + loot.coins + ')'
        : 'NEED ' + cost + ' COINS TO CONTINUE (HAVE ' + loot.coins + ')', 0, 2, 12);
    } else {
      drawText('NO CONTINUES LEFT', 0, 2, 12);
    }
    const drawButton = (r, label, active) => {
      fillRect(active ? '#b4532a' : '#d9c7a8', r.x, r.y, r.w, r.h);
      fillRect(active ? '#7a3014' : '#b8a587', r.x, r.y + r.h - 4, r.w, 4);
      ctx.font = 'bold 13px ui-monospace,Consolas,monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = active ? '#fff6e3' : '#7d6a55';
      ctx.fillText(label, r.x + r.w / 2, r.y + 22);
    };
    drawButton(OVER_CONTINUE_BTN, hasContinues ? 'CONTINUE - ' + cost : 'CONTINUE', canContinue());
    drawButton(OVER_RESTART_BTN, 'NO - RESTART', true);
  } else {
    const [title, subtitle, action] = {
      ready: ['DESERT RUN', 'Jump the cacti, duck the flyers', 'start'],
      pause: ['Paused', 'Score ' + score(), 'resume'],
    }[state];
    fillRect('rgba(255,246,227,.9)', -180, -50, 360, 100);
    drawText(title, 0, -14, 28);
    drawText(subtitle, 0, 12, 15);
    drawText('Press Space or Jump to ' + action, 0, 36, 15);
  }
  ctx.restore();
}

function drawHitboxes() {
  ctx.strokeStyle = '#f0f';
  ctx.lineWidth = 1;
  for (const box of dinoBoxes()) ctx.strokeRect(...box);
  for (const o of obstacles) {
    for (const [x, y, w, h] of o.hit) ctx.strokeRect(o.x + x, o.y + y, w, h);
  }
  for (const c of chasers) ctx.strokeRect(...chaserBox(c));
  for (const a of attackers) {
    const box = stampedeBox(a);
    if (box) ctx.strokeRect(...box);
  }
}

function shakeScreen() {
  const shaking = !reducedMotion && state === 'over' && time - deadAt < 0.3;
  const rumbling = !reducedMotion && state === 'run' && eventShake() > 0;
  canvas.style.transform = shaking
    ? 'translate(' + (Math.random() * 10 - 5) + 'px,' + (Math.random() * 8 - 4) + 'px)'
    : rumbling ? 'translateX(' + ((Math.random() - 0.5) * eventShake()) + 'px)'
    // A light shake after a fast landing.
    : !reducedMotion && state === 'run' && fx.shake > 0 ? 'translateY(' + (Math.random() * 4 - 2) + 'px)' : '';
}

function draw(showHitboxes) {
  const phase = score() % 1000;
  // Night fades in from 450 to 550 and out from 850 to 950.
  const night = Math.max(0, Math.min(1, (phase - 450) / 100, (950 - phase) / 100));

  shakeScreen();
  ctx.save();
  applyImpact();          // zoom and shake the world, not the HUD
  drawSky(phase);
  drawCelestials(night);
  if (world.mix < 1) {
    drawParallax('far', 0.1, 90, (1 - night * 0.5) * (1 - world.mix));
    drawVolcano();
    drawParallax('near', 0.3, 55, (0.85 - night * 0.35) * (1 - world.mix));
    drawGround(night);
  }
  drawMarket(night);
  drawCrowd();
  drawGate();
  drawAwnings();
  drawEffects();
  drawStampedeTelegraphs();
  drawObstacles();
  drawCollapseDebris();
  drawVendors();
  drawStampede();
  drawItems();
  drawBirdKill();
  drawJarShards();
  drawDust();
  ctx.globalAlpha = grace > 0 && !reducedMotion && ((grace / CONTINUE_BLINK | 0) % 2) ? 0.45 : 1;
  drawPersona();
  ctx.globalAlpha = 1;
  drawSpeedLines();
  drawOstrich();
  ctx.restore();
  drawStorm();
  drawVolcanoWarning();
  drawScore();
  drawWorldMessage();
  drawLootHud();
  if (grace > 0) {
    fillRect('rgba(255,246,227,.9)', width - 164, 44, 156, 26);
    drawText('CONTINUE!', width - 86, 62, 14);
  }
  drawVendorWarning();
  drawStampedeWarning();
  drawPerfect();
  drawEscapeBanner();
  drawApexBanner();
  drawTutorial();
  drawOverlay();
  if (showHitboxes) drawHitboxes();
}

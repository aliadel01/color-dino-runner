// Canvas drawing only. Reads game state, never changes it.
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize() {
  const boxWidth = canvas.getBoundingClientRect().width;
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  width = Math.max(420, Math.round(HEIGHT * cw / ch));
  const scale = (window.devicePixelRatio || 1) * cw / width;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(HEIGHT * scale);
  canvas.style.height = boxWidth < 420 ? cw * HEIGHT / width + 8 + 'px' : '300px';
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
    if (o.dry) drawDryCactus(o);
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

function drawDino() {
  const frame = state === 'run' ? (time * 10 | 0) % 2 : 0;
  const name = state === 'over' ? 'dead' : isLow() ? 'duck' : y < 0 ? 'jump' : frame ? 'run2' : 'run1';
  const bob = state === 'run' && y === 0 ? frame * 2 : 0;
  drawSprite(name, DINO_X, GROUND + y - IMG[name].height / 2 + 2 - bob);
}

function drawScore() {
  fillRect('rgba(255,246,227,.85)', width - 192, 8, 182, 28);
  if (flash > 0 && !((flash * 8 | 0) % 2)) return; // blink on milestones
  const pad = n => String(n).padStart(5, '0');
  drawText('HI ' + pad(best) + '  ' + pad(score()), width - 18, 28, 18, 'right');
}

function drawOverlay() {
  if (state === 'run') return;
  const [title, subtitle, action] = {
    ready: ['DESERT RUN', 'Jump the cacti, duck the flyers', 'start'],
    pause: ['Paused', 'Score ' + score(), 'resume'],
    over: ['Game over', 'Score ' + score(), 'retry'],
  }[state];
  fillRect('rgba(255,246,227,.9)', width / 2 - 180, 60, 360, 100);
  drawText(title, width / 2, 96, 28);
  drawText(subtitle, width / 2, 122, 15);
  drawText('Press Space or Jump to ' + action, width / 2, 146, 15);
}

function drawHitboxes() {
  ctx.strokeStyle = '#f0f';
  ctx.lineWidth = 1;
  for (const box of dinoBoxes()) ctx.strokeRect(...box);
  for (const o of obstacles) {
    for (const [x, y, w, h] of o.hit) ctx.strokeRect(o.x + x, o.y + y, w, h);
  }
}

function shakeScreen() {
  const shaking = !reducedMotion && state === 'over' && time - deadAt < 0.3;
  canvas.style.transform = shaking
    ? 'translate(' + (Math.random() * 10 - 5) + 'px,' + (Math.random() * 8 - 4) + 'px)'
    // A light shake after a fast landing.
    : !reducedMotion && state === 'run' && fx.shake > 0 ? 'translateY(' + (Math.random() * 4 - 2) + 'px)' : '';
}

function draw(showHitboxes) {
  const phase = score() % 1000;
  // Night fades in from 450 to 550 and out from 850 to 950.
  const night = Math.max(0, Math.min(1, (phase - 450) / 100, (950 - phase) / 100));

  shakeScreen();
  drawSky(phase);
  drawCelestials(night);
  drawParallax('far', 0.1, 90, 1 - night * 0.5);
  drawParallax('near', 0.3, 55, 0.85 - night * 0.35);
  drawGround(night);
  drawEffects();
  drawObstacles();
  drawItems();
  drawDust();
  drawDino();
  drawStorm();
  drawScore();
  drawLootHud();
  drawPerfect();
  drawOverlay();
  if (showHitboxes) drawHitboxes();
}

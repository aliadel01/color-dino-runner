// Vendor chase: the market vendor pushes his cart from behind the dino, faster than the road.
// A warning and countdown show first; jump on the JUMP! cue as the cart bursts in from the left.

const VENDOR_H = 52;                  // cart height drawn
const VENDOR_W = 86.5;                // cart width drawn (173 / 2)
const VENDOR_REL = 560;               // logical pixels per second the cart gains on the dino
const VENDOR_REF = 60;                // cart left edge while passing the middle of the dino
const VENDOR_HIT = [14, 10, 50, 36];  // hitbox from the cart's top-left corner
const VENDOR_WARN = 1.4;              // seconds of warning before the jump cue
const VENDOR_CUE_X = -215;            // cart left edge when the cue appears (still off screen)
const VENDOR_CUE_END = 110;           // cart left edge when it has passed the dino
const VENDOR_GAP = 100;               // extra pixels past the right edge before it is removed

// Each chaser: x is the cart's left edge. It starts far to the left (behind) and moves right.
let chasers = [];

function resetVendor() {
  chasers = [];
}

// centre is where a still obstacle would start, like every other sequence step.
function sendVendor(centre) {
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  const t = (centre - VENDOR_REF) / v;       // seconds until it is passing the dino
  chasers.push({ x: VENDOR_REF - VENDOR_REL * t, warned: false, cued: false, passed: false });
}

function updateChasers(dt) {
  const warnStart = VENDOR_CUE_X - VENDOR_WARN * VENDOR_REL;
  for (const c of chasers) {
    c.x += VENDOR_REL * dt;

    if (!c.warned && c.x >= warnStart) {
      c.warned = true;
      if (c.x < VENDOR_CUE_X) {
        beep(196, 147, .16, 'square');
        beep(196, 147, .16, 'square', .2);
      }
    }
    if (!c.cued && c.x >= VENDOR_CUE_X) {
      c.cued = true;
      beep(880, 1320, .07, 'square');
      beep(1175, 1760, .1, 'square', .09);
    }
    if (c.cued && !c.passed && c.x > VENDOR_CUE_END) c.passed = true;

    // Dust racing in from the left edge just before the cart appears.
    if (!c.cued && c.x > VENDOR_CUE_X - VENDOR_REL * 0.55 && Math.random() < 0.22) {
      dust.push({ x: 4 + Math.random() * 16, y: GROUND - 2 - Math.random() * 8, life: .3 });
    }
    // Trail behind the cart while it is on screen.
    if (c.x > -100 && c.x < width + 60 && Math.random() < 0.3) {
      dust.push({ x: c.x + 26 + Math.random() * 46, y: GROUND - 2 - Math.random() * 6, life: .3 });
    }
  }
  chasers = chasers.filter(c => c.x < width + VENDOR_GAP);
}

// A hit from the vendor's cart ends the run, unless the dino is over it.
function hitVendor() {
  if (!chasers.length) return false;
  const dino = dinoBoxes(), [hx, hy, hw, hh] = VENDOR_HIT, top = GROUND - VENDOR_H;
  for (const c of chasers) {
    const x = c.x + hx, y = top + hy;
    if (x > DINO_X + 90 || x + hw < DINO_X + 10) continue;
    for (const [dx, dy, dw, dh] of dino) {
      if (dx < x + hw && dx + dw > x && dy < y + hh && dy + dh > y) return true;
    }
  }
  return false;
}

// Vendor pushing from behind (flipped to face right) and his cart in front.
function drawVendors() {
  const cart = IMG.market_cart, vendor = IMG.market_vendor;
  for (const c of chasers) {
    if (c.x > width + 120 || c.x < -130) continue;
    const bob = !reducedMotion && c.x > -80 ? Math.abs(Math.sin(time * 22)) * 2 : 0;
    ctx.fillStyle = 'rgba(40,15,5,.3)';
    ctx.beginPath();
    ctx.ellipse(c.x + 36, GROUND + 1, 50, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (vendor.naturalWidth) {
      const vx = c.x - 29, vw = 41, vh = 56;
      ctx.save();
      ctx.translate(vx + vw, GROUND - vh - bob);
      ctx.scale(-1, 1);
      ctx.drawImage(vendor, 2 * 82, 0, 82, 112, 0, 0, vw, vh);
      ctx.restore();
    }
    if (cart.naturalWidth) ctx.drawImage(cart, c.x, GROUND - VENDOR_H, VENDOR_W, VENDOR_H);
  }
}

function drawVendorWarning() {
  if (state !== 'run') return;
  const warnStart = VENDOR_CUE_X - VENDOR_WARN * VENDOR_REL;
  const c = chasers.find(c => !c.passed && c.x >= warnStart);
  if (!c) return;
  const cue = c.cued && c.x <= VENDOR_CUE_END;
  const x = 8, y = 44, w = 212, h = 52;
  const blink = !reducedMotion && (time * 8 | 0) % 2;

  ctx.fillStyle = '#3b2414';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  fillRect(cue ? (blink ? '#ff7a1f' : '#ffd23f') : '#fff6e3', x, y, w, h);
  if (cue) {
    drawText('JUMP!', x + w / 2, y + 35, 27);
    // A second cue next to the dino, where the eyes are.
    const pop = reducedMotion ? 1 : 1 + Math.sin(Math.min(1, (c.x - VENDOR_CUE_X) / 120) * Math.PI) * 0.15;
    ctx.save();
    ctx.translate(DINO_X + 150, 154);
    ctx.scale(pop, pop);
    ctx.font = 'bold 30px ui-monospace,Consolas,monospace';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#3b2414';
    ctx.fillStyle = '#ffd23f';
    ctx.strokeText('JUMP!', 0, 0);
    ctx.fillText('JUMP!', 0, 0);
    ctx.restore();
  } else {
    drawText('! VENDOR BEHIND !', x + w / 2, y + 21, 15);
    const k = Math.max(0, Math.min(1, 1 - (VENDOR_CUE_X - c.x) / (VENDOR_WARN * VENDOR_REL)));
    fillRect('#3b2414', x + 14, y + 29, w - 28, 14);
    fillRect(k > 0.7 ? '#ff7a1f' : '#ffd23f', x + 16, y + 31, (w - 32) * k, 10);
  }
}

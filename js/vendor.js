// Chases from behind: the market vendor pushes his hand cart, and a horse-drawn cart
// gallops after the dino. Both start far to the left and travel faster than the road.
// A warning and filling bar show first; jump on the JUMP! cue as the chaser bursts in.

const VENDOR_H = 52;                  // cart height drawn
const VENDOR_W = 86.5;                // cart width drawn (173 / 2)
const VENDOR_REL = 560;               // logical pixels per second the cart gains on the dino
const VENDOR_REF = 60;                // cart left edge while passing the middle of the dino
const VENDOR_HIT = [14, 10, 50, 36];  // hitbox from the cart's top-left corner
const VENDOR_WARN = 1.4;              // seconds of warning before the jump cue
const VENDOR_CUE_X = -215;            // cart left edge when the cue appears (still off screen)
const VENDOR_CUE_END = 110;           // cart left edge when it has passed the dino
const VENDOR_GAP = 100;               // extra pixels past the right edge before it is removed

// Horse cart: bigger, wider and faster than the vendor's hand cart.
const HORSE_FRAMES = 4;               // gallop frames in assets/market/horse_cart.png
const HORSE_FRAME_W = 320;            // source cell size (drawn at half size)
const HORSE_FRAME_H = 140;
const HORSE_W = 160;                  // drawn size (320 / 2, 140 / 2)
const HORSE_H = 70;
const HORSE_REL = 680;                // gains on the dino faster than the vendor cart
const HORSE_REF = 20;                 // cell left edge while passing the middle of the dino
const HORSE_HIT = [8, 12, 146, 56];   // hitbox from the cell's top-left corner
const HORSE_WARN = 1.7;               // longer warning: galloping hoofbeats from far off
const HORSE_CUE_X = -225;             // cell left edge when the cue appears
const HORSE_CUE_END = 160;            // cell left edge when the horse and cart have passed
const HORSE_GAP = 180;                // extra pixels past the right edge before removal

const CHASER_KINDS = {
  vendor: { h: VENDOR_H, w: VENDOR_W, rel: VENDOR_REL, ref: VENDOR_REF, hit: VENDOR_HIT,
    warn: VENDOR_WARN, cueX: VENDOR_CUE_X, cueEnd: VENDOR_CUE_END, gap: VENDOR_GAP,
    label: '! VENDOR BEHIND !', labelSize: 15 },
  horse_cart: { h: HORSE_H, w: HORSE_W, rel: HORSE_REL, ref: HORSE_REF, hit: HORSE_HIT,
    warn: HORSE_WARN, cueX: HORSE_CUE_X, cueEnd: HORSE_CUE_END, gap: HORSE_GAP,
    label: '! HORSE CART BEHIND !', labelSize: 14 },
};

// Each chaser: kind is 'vendor' or 'horse_cart'; x is the left edge of its drawn cell.
// It starts far to the left (behind) and moves right.
let chasers = [];

function resetVendor() {
  chasers = [];
}

// centre is where a still obstacle would start, like every other sequence step.
function sendChaser(kind, centre) {
  const k = CHASER_KINDS[kind];
  const v = speed * Math.max(0.75, Math.min(1, width / 800));
  const t = (centre - k.ref) / v;       // seconds until it is passing the dino
  chasers.push({ kind, x: k.ref - k.rel * t, warned: false, cued: false, passed: false });
}

function sendVendor(centre) {
  sendChaser('vendor', centre);
}

function sendHorseCart(centre) {
  sendChaser('horse_cart', centre);
}

// Hitbox of a chaser in screen coordinates, also used by the debug hitbox view.
function chaserBox(c) {
  const k = CHASER_KINDS[c.kind], [hx, hy, hw, hh] = k.hit;
  return [c.x + hx, GROUND - k.h + hy, hw, hh];
}

function updateChasers(dt) {
  for (const c of chasers) {
    const k = CHASER_KINDS[c.kind];
    c.x += k.rel * dt;
    const warnStart = k.cueX - k.warn * k.rel;

    if (!c.warned && c.x >= warnStart) {
      c.warned = true;
      if (c.x < k.cueX) {
        if (c.kind === 'horse_cart') {
          // Four galloping hoofbeats.
          for (let i = 0; i < 4; i++) beep(150, 90, .05, 'triangle', i * .11);
        } else {
          beep(196, 147, .16, 'square');
          beep(196, 147, .16, 'square', .2);
        }
      }
    }
    if (!c.cued && c.x >= k.cueX) {
      c.cued = true;
      if (c.kind === 'horse_cart') {
        beep(660, 990, .08, 'square');
        beep(880, 1320, .1, 'square', .1);
        beep(1320, 1760, .12, 'square', .21);
      } else {
        beep(880, 1320, .07, 'square');
        beep(1175, 1760, .1, 'square', .09);
      }
    }
    if (c.cued && !c.passed && c.x > k.cueEnd) c.passed = true;

    // Dust racing in from the left edge just before the chaser appears.
    if (!c.cued && c.x > k.cueX - k.rel * 0.55 &&
        Math.random() < (c.kind === 'horse_cart' ? 0.38 : 0.22)) {
      dust.push({ x: 4 + Math.random() * 16, y: GROUND - 2 - Math.random() * 8, life: .3 });
    }
    // Trail under the horse and cart while it is on screen.
    if (c.x > -k.w - 20 && c.x < width + 60) {
      if (c.kind === 'horse_cart') {
        if (Math.random() < 0.5) {
          dust.push({ x: c.x + 8 + Math.random() * 24, y: GROUND - 2 - Math.random() * 6, life: .32 });
        }
        if (Math.random() < 0.35) {
          dust.push({ x: c.x + HORSE_W - 36 + Math.random() * 24, y: GROUND - 2 - Math.random() * 5, life: .26 });
        }
      } else if (Math.random() < 0.3) {
        dust.push({ x: c.x + 26 + Math.random() * 46, y: GROUND - 2 - Math.random() * 6, life: .3 });
      }
    }
  }
  chasers = chasers.filter(c => c.x < width + CHASER_KINDS[c.kind].gap);
}

// A hit from any chaser (vendor cart or horse cart) ends the run, unless the dino is over it.
function hitVendor() {
  if (!chasers.length) return false;
  const dino = dinoBoxes();
  for (const c of chasers) {
    const [x, y, hw, hh] = chaserBox(c);
    if (x > DINO_X + 90 || x + hw < DINO_X + 10) continue;
    for (const [dx, dy, dw, dh] of dino) {
      if (dx < x + hw && dx + dw > x && dy < y + hh && dy + dh > y) return true;
    }
  }
  return false;
}

// Vendor pushing from behind (flipped to face right) and his cart in front;
// the horse cart is one four-frame strip galloping to the right.
function drawVendors() {
  const cart = IMG.market_cart, vendor = IMG.market_vendor, horse = IMG.market_horse_cart;
  for (const c of chasers) {
    const k = CHASER_KINDS[c.kind];
    if (c.x > width + k.w + 20 || c.x < -k.w - 20) continue;
    const bob = !reducedMotion && c.x > -80 ? Math.abs(Math.sin(time * 22)) * 2 : 0;
    ctx.fillStyle = 'rgba(40,15,5,.3)';
    ctx.beginPath();
    if (c.kind === 'horse_cart') {
      ctx.ellipse(c.x + HORSE_W / 2, GROUND + 1, HORSE_W * 0.49, 6, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(c.x + 36, GROUND + 1, 50, 5, 0, 0, Math.PI * 2);
    }
    ctx.fill();
    if (c.kind === 'horse_cart') {
      if (horse.naturalWidth) {
        const frame = reducedMotion ? 1 : Math.floor(time * 16) % HORSE_FRAMES;
        const lift = reducedMotion ? 0 : bob * 0.75;
        ctx.drawImage(horse, frame * HORSE_FRAME_W, 0, HORSE_FRAME_W, HORSE_FRAME_H,
          c.x, GROUND - HORSE_H - lift, HORSE_W, HORSE_H);
      }
      continue;
    }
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
  let active = null, soonest = Infinity;
  for (const c of chasers) {
    const k = CHASER_KINDS[c.kind];
    if (c.passed) continue;
    const warnStart = k.cueX - k.warn * k.rel;
    if (c.x < warnStart) continue;
    const toCue = (k.cueX - c.x) / k.rel;
    if (toCue < soonest) { soonest = toCue; active = c; }
  }
  if (!active) return;
  const k = CHASER_KINDS[active.kind];
  const cue = active.cued && active.x <= k.cueEnd;
  const x = 8, y = 44, w = 212, h = 52;
  const blink = !reducedMotion && (time * 8 | 0) % 2;

  ctx.fillStyle = '#3b2414';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  fillRect(cue ? (blink ? '#ff7a1f' : '#ffd23f') : '#fff6e3', x, y, w, h);
  if (cue) {
    drawText('JUMP!', x + w / 2, y + 35, 27);
    // A second cue next to the dino, where the eyes are.
    const pop = reducedMotion ? 1 : 1 + Math.sin(Math.min(1, (active.x - k.cueX) / 120) * Math.PI) * 0.15;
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
    drawText(k.label, x + w / 2, y + 21, k.labelSize);
    const fill = Math.max(0, Math.min(1, 1 - (k.cueX - active.x) / (k.warn * k.rel)));
    fillRect('#3b2414', x + 14, y + 29, w - 28, 14);
    fillRect(fill > 0.7 ? '#ff7a1f' : '#ffd23f', x + 16, y + 31, (w - 32) * fill, 10);
  }
}

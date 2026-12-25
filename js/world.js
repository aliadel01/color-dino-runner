// Worlds: 1 = desert, 2 = old market. Handles the switch and draws the market.
const MARKET_SCORE = 5000;          // TEST value: set to 2000 before release
const MARKET_CALM = 2.5;         // seconds with no obstacles after entering the market
// Testing: ?world=2 starts in the market, ?gate=1 starts just before the gate.
const params = new URLSearchParams(location.search);
const TEST_MARKET = params.get('world') === '2', TEST_GATE = params.has('gate');
const TEST_RUN = TEST_MARKET || TEST_GATE;   // no high score or runner medals

// phase: desert | clear | gate | market.  mix: 0 = desert look, 1 = market look
const world = { phase: 'desert', mix: 0, gateX: 0, message: 0 };

function resetWorld() {
  Object.assign(world, { phase: TEST_MARKET ? 'market' : 'desert', mix: TEST_MARKET ? 1 : 0, gateX: 0, message: 0 });
  if (TEST_MARKET) nextSpawn = 620 * MARKET_CALM;
  if (!TEST_RUN) return;
  const start = TEST_MARKET ? MARKET_SCORE : Math.max(0, MARKET_SCORE - 80);
  distance = start * 25;
  milestone = Math.floor(start / 100);
  speed = 620;
  tut.on = false;
}

// The market waits until level 3 of both events is survived.
const marketDue = () => score() >= MARKET_SCORE &&
  (TEST_GATE || (storm.level >= 3 && volcano.level >= 3));

// No obstacles from the moment the road starts clearing until the gate is passed.
const worldClearing = () => world.phase === 'clear' || world.phase === 'gate';
// No new events while the game is moving from the desert to the market.
const worldSwitching = () => worldClearing() || (world.phase === 'desert' && marketDue());
// The volcano belongs to the desert only. Sandstorms happen in both worlds.
const worldBlocksVolcano = () => world.phase !== 'desert' || marketDue();

function updateWorld() {
  // Wait for running events to end, then for the road to empty.
  if (world.phase === 'desert' && marketDue() && !storm.time && !volcano.shown && !ostrich.phase && !stampedeBusy()) {
    world.phase = 'clear';
  } else if (world.phase === 'clear' && !obstacles.length && !items.length) {
    world.phase = 'gate';
    world.gateX = width;
    beep(330, 660, .5, 'triangle');
  }
}

const gateWidth = () => IMG.market_gate.width / 2 || 350;

function moveGate(scroll) {
  if (world.phase === 'gate') {
    world.gateX -= scroll;
    // The market fades in while the gate approaches.
    world.mix = Math.max(0, Math.min(1, (width - world.gateX) / (width - DINO_X)));
    if (world.gateX + gateWidth() / 2 < DINO_X + 60) {
      world.phase = 'market';
      world.mix = 1;
      world.message = 2;
      // A calm start: time to look at the new world before the first obstacle.
      nextSpawn = speed * Math.max(0.75, Math.min(1, width / 800)) * MARKET_CALM;
      storm.wait = Math.max(storm.wait, 10);
      beep(520, 1040, .35, 'square');
    }
  } else if (world.phase === 'market') {
    world.gateX -= scroll;                    // let the gate leave the screen
    world.message -= scroll / speed;
  }
}

function drawMarket(night) {
  if (!world.mix) return;
  drawParallax('market_far', 0.1, 128, world.mix);
  drawParallax('market_near', 0.3, 88, world.mix);
  const img = IMG.market_ground;
  ctx.globalAlpha = world.mix;
  if (img.naturalWidth) {
    const h = HEIGHT - GROUND + 4, w = img.width * h / img.height;
    for (let x = -(distance % w); x < width; x += w) ctx.drawImage(img, x, GROUND - 4, w + 1, h);
  }
  ctx.globalAlpha = night * 0.4 * world.mix;  // night shade
  fillRect('#1b0d3e', 0, 0, width, HEIGHT);
  ctx.globalAlpha = 1;
}

function drawGate() {
  const usesGate = world.phase === 'gate' || (world.phase === 'market' && world.gateX);
  if (usesGate && world.gateX > -gateWidth()) drawSprite('market_gate', world.gateX, GROUND - 196);
}

function drawWorldMessage() {
  if (state !== 'run' || world.message <= 0) return;
  fillRect('#fff6e3', width / 2 - 100, 76, 200, 34);
  drawText('Old Market', width / 2, 100, 20);
}

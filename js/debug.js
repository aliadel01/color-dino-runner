// Testing only: number keys start events at once. Remove its <script> tag before release.
let forcedMove;
const realToss = tossChallenge;
tossChallenge = () => realToss(forcedMove);     // undefined keeps the random pick

let testSequence = 0;
const MOVE_KEYS = { Digit3: 'tall', Digit4: 'cut', Digit5: 'hop', Digit6: 'stomp', Digit7: 'double' };

// Start a run with a clear road and no other event.
function cleanRun() {
  if (tut.on) { finishTutorial(); tut.on = false; reset(); }
  else if (state === 'ready' || state === 'over') reset();
  state = 'run';
  resetStorm(); resetVolcano(); resetOstrich();
  storm.wait = volcano.wait = ostrich.wait = 1e9;   // no random events while testing
  obstacles = []; items = []; nextSpawn = 800;
  resetReward(); resetVendor(); resetCollapse(); resetStampede();
}

// Start a clean desert run with no random events, for testing the stampede.
function cleanDesertRun() {
  cleanRun();
  Object.assign(world, { phase: 'desert', mix: 0, gateX: 0, message: 0 });
  resetStampede();
  stampede.wait = 1e9;
}

let testStampede = 0;
function playStampede(name) {
  cleanDesertRun();
  spawnStampede(STAMPEDE_SEQUENCES.find(s => s.name === name));
}

addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'Digit1') { cleanRun(); storm.time = 0.001; }
  else if (e.code === 'Digit2' && world.phase === 'desert') {   // no volcano in the market
    cleanRun();
    const wake = 1;
    Object.assign(volcano, { shown: 0.001, x: width + 200, wake, fake: false,
      pace: (width + 140) / (wake + volcanoLevel().end) });
  } else if (MOVE_KEYS[e.code]) {
    cleanRun();
    forcedMove = MOVE_KEYS[e.code];
    go('clear');
  } else if (e.code === 'Digit9') {                    // market sequences, one after another
    cleanRun();
    awnings = []; resetCrowd();
    Object.assign(world, { phase: 'market', mix: 1, gateX: 0 });
    spawnSequence(SEQUENCES[testSequence++ % SEQUENCES.length]);
  } else if (e.code === 'Digit0') {                    // the Crazy Escape at once
    cleanRun();
    awnings = []; resetCrowd();
    Object.assign(world, { phase: 'market', mix: 1, gateX: 0 });
    spawnSequence(SEQUENCES.find(s => s.rare));
  } else if (e.code === 'KeyV') {                      // the vendor chase at once
    cleanRun();
    awnings = []; resetCrowd();
    Object.assign(world, { phase: 'market', mix: 1, gateX: 0 });
    spawnSequence(SEQUENCES.find(s => s.name === 'chase'));
  } else if (e.code === 'KeyC') {                      // the horse cart chase at once
    cleanRun();
    awnings = []; resetCrowd();
    Object.assign(world, { phase: 'market', mix: 1, gateX: 0 });
    spawnSequence(SEQUENCES.find(s => s.name === 'gallop'));
  } else if (e.code === 'KeyG') {                      // ground collapse at once
    cleanRun();
    awnings = []; resetCrowd();
    Object.assign(world, { phase: 'market', mix: 1, gateX: 0 });
    spawnSequence(SEQUENCES.find(s => s.name === 'fissure'));
  } else if (e.code === 'KeyX') {                      // a crazy mixed sequence at once
    cleanRun();
    awnings = []; resetCrowd();
    Object.assign(world, { phase: 'market', mix: 1, gateX: 0 });
    spawnSequence(SEQUENCES.find(s => s.crazy));
  } else if (e.code === 'KeyB') {                      // Dino A Low Lunge at once
    playStampede('low_lunge');
  } else if (e.code === 'KeyN') {                      // Dino B High Pounce at once
    playStampede('high_pounce');
  } else if (e.code === 'KeyW') {                      // Sand Worm Ground Burst at once
    playStampede('sandtrap');
  } else if (e.code === 'KeyU') {                      // Scorpion Tail Strike at once (Shift forces high tail)
    cleanDesertRun();
    if (e.shiftKey) stampede.forcePath = 'high';
    spawnStampede(STAMPEDE_SEQUENCES.find(s => s.name === 'sting'));
  } else if (e.code === 'KeyR') {                      // rare Double Predator Chase at once
    playStampede('double_chase');
  } else if (e.code === 'KeyY') {                      // cycle all desert stampede sequences
    cleanDesertRun();
    spawnStampede(STAMPEDE_SEQUENCES[testStampede++ % STAMPEDE_SEQUENCES.length]);
  } else if (e.code === 'Digit8') dodge.bonus += (450 - score() % 1000 + 1000) % 1000;   // jump to night
});
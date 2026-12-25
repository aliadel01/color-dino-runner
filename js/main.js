// Wires input to the game and runs the loop.
let showHitboxes = false;

addEventListener('keydown', e => {
  if (e.code === 'KeyM') { if (!e.repeat) toggleMissions(); return; }
  if (missionsOpen) { if (e.code === 'Escape') closeMissions(); return; }
  if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jump(); }
  else if (e.code === 'Enter' && state === 'over') { e.preventDefault(); if (!e.repeat) continueOrRestart(); }
  else if (e.code === 'KeyR' && state === 'over') {
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) restartRun();
  }
  else if (e.code === 'ArrowDown') { e.preventDefault(); ducking = true; }
  else if (e.code === 'KeyA') { if (!e.repeat) toggleAchievements(); }
  else if (e.code === 'KeyT') { if (!e.repeat) toggleTutorial(); }
  else if (e.code === 'KeyS') { if (!e.repeat) pressMute(); }
  else if (e.code === 'KeyH') showHitboxes = !showHitboxes;
  else if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
});
addEventListener('keyup', e => { if (e.code === 'ArrowDown') ducking = false; });
addEventListener('blur', () => { ducking = false; if (state === 'run') state = 'pause'; });
addEventListener('touchend', unlockAudio);
addEventListener('resize', resize);

const jumpButton = document.getElementById('jump');
const duckButton = document.getElementById('duck');

for (const el of [jumpButton, canvas]) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * width / rect.width;
    const y = (e.clientY - rect.top) * HEIGHT / rect.height;
    if (!overAction(x, y)) jump();
  });
}
duckButton.addEventListener('pointerdown', e => { e.preventDefault(); ducking = true; });
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
  duckButton.addEventListener(type, () => ducking = false);
}
document.getElementById('pause').addEventListener('click', e => { togglePause(); e.currentTarget.blur(); });

document.getElementById('achievements').addEventListener('click', e => { toggleAchievements(); e.currentTarget.blur(); });

document.getElementById('tutorial').addEventListener('click', e => { toggleTutorial(); e.currentTarget.blur(); });

const muteButton = document.getElementById('mute');
const showMute = () => muteButton.textContent = muted ? 'Sound: off' : 'Sound: on';
function pressMute() { toggleMute(); showMute(); }
muteButton.addEventListener('click', e => { pressMute(); e.currentTarget.blur(); });
showMute();

let last = performance.now(), pending = 0;
function loop(now) {
  pending += Math.min(0.05, (now - last) / 1000);
  last = now;
  while (pending >= STEP) {
    if (state !== 'pause') time += STEP;
    if (state === 'run') (tut.on ? tutorialStep : step)(STEP);
    pending -= STEP;
  }
  draw(showHitboxes);
  requestAnimationFrame(loop);
}

document.getElementById('missions').addEventListener('click', e => { toggleMissions(); e.currentTarget.blur(); });

resize();
toggleMissions();   // show today's missions when the game opens
requestAnimationFrame(loop);
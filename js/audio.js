let audio;
const MUTE_KEY = 'desertRunMuted';
let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}
let master;               // every sound goes through this volume node

function toggleMute() {
  muted = !muted;
  try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
  if (master) master.gain.value = muted ? 0 : 1;   // also silences sounds already playing
}

// Browsers only allow sound after a user gesture.
function unlockAudio() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (!master) {
      master = audio.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume();
  } catch (e) {}
}

function beep(from, to, duration, type, delay = 0) {
  if (!audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(0.08, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + duration);
}

const sounds = {
  jump: () => beep(320, 640, .12, 'square'),
  milestone: () => { beep(880, 880, .08, 'square'); beep(1320, 1320, .12, 'square', .09); },
  crash: () => beep(220, 50, .4, 'sawtooth'),
};

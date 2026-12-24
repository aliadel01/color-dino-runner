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

// Put a real recording here and the game uses it instead of the made-up cluck.
const chickenClip = new Audio('assets/sounds/chicken.mp3');
chickenClip.volume = 0.025;

function chickenSound() {
  if (muted) return;
  if (chickenClip.readyState >= 2) {
    chickenClip.currentTime = 0;
    chickenClip.play().catch(() => {});
  } else cluck();
}

// "bok bok bok bagaaawk", built from short filtered notes.
function cluck() {
  if (!audio) return;
  const note = (delay, from, peak, to, length) => {
    const start = audio.currentTime + delay;
    const osc = audio.createOscillator(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.linearRampToValueAtTime(peak, start + length * 0.3);
    osc.frequency.exponentialRampToValueAtTime(to, start + length);
    filter.type = 'bandpass';
    filter.frequency.value = 1300;
    filter.Q.value = 3;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.2, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(filter).connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + length);
  };
  note(0, 420, 620, 300, 0.07);
  note(0.13, 440, 640, 310, 0.07);
  note(0.26, 430, 630, 300, 0.07);
  note(0.4, 500, 950, 380, 0.3);
}

const sounds = {
  jump: () => beep(320, 640, .12, 'square'),
  milestone: () => { beep(880, 880, .08, 'square'); beep(1320, 1320, .12, 'square', .09); },
  crash: () => beep(220, 50, .4, 'sawtooth'),
};

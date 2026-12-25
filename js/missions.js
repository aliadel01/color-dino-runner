// Daily missions: 2 medium + 1 hard, picked from the date. All counts are per run.
const MISSION_KEY = 'desertRunMissions';
const MISSION_REWARD = { medium: 20, hard: 50 };   // Ancient Coins

// count() is the progress in the current run. Missions in the same group never share a day.
const MISSIONS = [
  { id: 'raptor', tier: 'medium', group: 'raptor', goal: 4, text: 'Outrun 4 raptor attacks',  count: () => runCount.dino_a + runCount.dino_b },
  { id: 'worm',   tier: 'medium', group: 'worm',   goal: 1, text: 'Escape the Sand Worm',     count: () => runCount.sandworm },
  { id: 'sting',  tier: 'medium', group: 'sting',  goal: 1, text: 'Dodge the Scorpion',       count: () => runCount.scorpion },
  { id: 'bird5',  tier: 'medium', group: 'bird',   goal: 5, text: 'Stomp 5 pterodactyls',     count: () => runCount.bird },
  { id: 'combo5', tier: 'medium', group: 'dodge',  goal: 5, text: 'Reach a x5 dodge combo',   count: () => dodge.combo },
  { id: 'events', tier: 'hard',   group: 'events', goal: 6, text: 'Survive 3 storms and 3 eruptions',
    count: () => Math.min(3, storm.level) + Math.min(3, volcano.level) },
  { id: 'bird10', tier: 'hard',   group: 'bird',   goal: 10, text: 'Stomp 10 pterodactyls',   count: () => runCount.bird },
  { id: 'double', tier: 'hard',   group: 'double', goal: 1, text: 'Survive the Double Chase', count: () => runCount.double },
];

const runCount = {};
function resetMissionRun() {
  Object.assign(runCount, { dino_a: 0, dino_b: 0, sandworm: 0, scorpion: 0, bird: 0, double: 0 });
}
const missionEvent = kind => { runCount[kind]++; };
resetMissionRun();

// Testing: ?day=2026-12-31
const missionDay = () => new URLSearchParams(location.search).get('day') ||
  new Date().toLocaleDateString('en-CA');   // local date, YYYY-MM-DD

function pickMissions(day) {
  let seed = [...day].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const take = list => list[random() * list.length | 0];
  const hard = take(MISSIONS.filter(m => m.tier === 'hard'));
  const chosen = [];
  const used = [hard.group];
  for (let i = 0; i < 2; i++) {
    const m = take(MISSIONS.filter(m => m.tier === 'medium' && !used.includes(m.group)));
    chosen.push(m);
    used.push(m.group);
  }
  return [...chosen, hard];
}

let daily = { day: '', done: [], list: [] };
function refreshDay() {
  const day = missionDay();
  if (daily.day === day) return;
  let done = [];
  try {
    const saved = JSON.parse(localStorage.getItem(MISSION_KEY));
    if (saved && saved.day === day) done = saved.done;
  } catch (e) {}
  daily = { day, done, list: pickMissions(day) };
}

// Called every game step.
function updateMissions() {
  refreshDay();
  if (TEST_RUN) return;
  for (const m of daily.list) {
    if (daily.done.includes(m.id) || m.count() < m.goal) continue;
    daily.done.push(m.id);
    try { localStorage.setItem(MISSION_KEY, JSON.stringify({ day: daily.day, done: daily.done })); } catch (e) {}
    loot.coins += MISSION_REWARD[m.tier];
    saveLoot();
    toasts.push({ html: `<span>Mission complete!<br>${m.text} (+${MISSION_REWARD[m.tier]} coins)</span>` });
    if (toasts.length === 1) showToast();
  }
}

let missionsOpen = false;
const missionsPageEl = document.createElement('section');
missionsPageEl.className = 'game-page';
missionsPageEl.hidden = true;
document.body.append(missionsPageEl);

function closeMissions() {
  missionsOpen = false;
  missionsPageEl.hidden = true;
}

function toggleMissions() {
  if (missionsOpen) return closeMissions();
  closeAchievements();
  refreshDay();
  missionsOpen = true;
  if (state === 'run') state = 'pause';
  missionsPageEl.innerHTML = `<div><h1>Daily Missions</h1><button>Back to game</button>` +
    daily.list.map(m => {
      const done = daily.done.includes(m.id);
      const now = done ? m.goal : state === 'ready' ? 0 : Math.min(m.goal, m.count());
      return `<article class="paper"><h2>${done ? '✓ ' : ''}${m.text}</h2>
        <p>${m.tier === 'hard' ? 'Hard' : 'Medium'} · in one run · ${now}/${m.goal} · +${MISSION_REWARD[m.tier]} coins</p></article>`;
    }).join('') + `</div>`;
  missionsPageEl.querySelector('button').onclick = closeMissions;
  missionsPageEl.hidden = false;
}

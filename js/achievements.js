// Achievements page: six medals with three levels each.
const ACH_KEY = 'desertRunAchievements';
const ACHIEVEMENTS = [
  { id: 'dodge',   name: 'Dodge Master',    goal: n => `Perfect Dodge combo x${n}`,     levels: [3, 5, 10] },
  { id: 'cactus',  name: 'Cactus Breaker',  goal: n => `Break ${n} dry cacti in total`, levels: [5, 25, 75] },
  { id: 'runner',  name: 'Desert Runner',   goal: n => `Score ${n} in one run`,         levels: [2000, 5000, 7000] },
  { id: 'storm',   name: 'Storm Conqueror', goal: n => `Survive a level ${n} sandstorm`, levels: [1, 2, 3] },
  { id: 'volcano', name: 'Volcano Tamer',   goal: n => `Survive a level ${n} eruption`, levels: [1, 2, 3] },
  { id: 'bird',    name: 'Bird Hunter',     goal: n => `Stomp ${n} pterodactyls in total`, levels: [3, 15, 50] },
];
const medal = (a, level) => `assets/medals/${a.id}-${level}.png`;

let achievementsOpen = false;
const progress = loadProgress();   // best value reached per achievement

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(ACH_KEY)) || {}; } catch (e) { return {}; }
}

function saveProgress() {
  try { localStorage.setItem(ACH_KEY, JSON.stringify(progress)); } catch (e) {}
}

const levelReached = a => a.levels.filter(n => (progress[a.id] || 0) >= n).length;

function achieve(id, value) {
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (value <= (progress[id] || 0)) return;
  const before = levelReached(a);
  progress[id] = value;
  const after = levelReached(a);
  // The score changes every frame, so it is only saved when a level is reached.
  if (id !== 'runner' || after > before) saveProgress();
  if (after > before) {
    toasts.push({ a, level: after });
    if (toasts.length === 1) showToast();
  }
}

const cactiBroken = count => achieve('cactus', (progress.cactus || 0) + count);
// Call once for each stomped pterodactyl.
const birdStomped = () => { missionEvent('bird'); achieve('bird', (progress.bird || 0) + 1); };

// Unlock notices wait in line so they never overlap.
const toasts = [];
function showToast() {
  const { a, level, html } = toasts[0];
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = html || `<img src="${medal(a, level)}" alt=""><span>${a.name}<br>Level ${level}</span>`;
  document.body.append(el);
  sounds.milestone();
  setTimeout(() => { el.remove(); toasts.shift(); if (toasts.length) showToast(); }, 2500);
}

const achievementsPageEl = document.createElement('section');
achievementsPageEl.className = 'game-page';
achievementsPageEl.hidden = true;
document.body.append(achievementsPageEl);

function closeAchievements() {
  achievementsOpen = false;
  achievementsPageEl.hidden = true;
}

function toggleAchievements() {
  if (achievementsOpen) return closeAchievements();
  achievementsOpen = true;
  if (state === 'run') state = 'pause';
  achievementsPageEl.innerHTML = `<div><h1>Achievements</h1><button>Back to game</button>` +
    ACHIEVEMENTS.map(a => `<article class="paper"><h2>${a.name}</h2><div class="medals">` +
      a.levels.map((n, i) => `<figure${i < levelReached(a) ? '' : ' class="locked"'}>
        <img src="${medal(a, i + 1)}" alt="Level ${i + 1}"><figcaption>${a.goal(n)}</figcaption></figure>`).join('') +
      `</div></article>`).join('') + `</div>`;
  achievementsPageEl.querySelector('button').onclick = closeAchievements;
  achievementsPageEl.hidden = false;
  achievementsPageEl.scrollTop = 0;
}
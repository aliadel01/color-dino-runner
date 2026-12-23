// Museum page: one paper per dinosaur. Art stays black until it is collected.
let museumOpen = false;

const DINOS = [
  { id: 'trex', name: 'Tyrannosaurus rex', facts: [
    'Lived about 68 to 66 million years ago in western North America.',
    'A meat eater about 12 metres long, with one of the strongest bites of any land animal.',
    'It lived closer in time to us than to Stegosaurus.'] },
  { id: 'trike', name: 'Triceratops', facts: [
    'Lived about 68 to 66 million years ago in western North America.',
    'A plant eater about 8 to 9 metres long, with three horns and a large bony frill.',
    'It had hundreds of teeth, and new ones kept replacing the worn ones.'] },
];
const PARTS = ['skull', 'tail', 'leg'];

const museumPageEl = document.createElement('section');
museumPageEl.className = 'museum';
museumPageEl.hidden = true;
document.body.append(museumPageEl);

function paper({ id, name, facts }, index) {
  // The first three fossils belong to the first dinosaur, the next three to the second.
  const found = Math.max(0, Math.min(3, loot.fossils - index * 3));
  const complete = found === 3;
  const img = (part, shown) =>
    `<img src="assets/museum/${id}_${part}.png" alt=""${shown ? '' : ' class="hidden-art"'}>`;
  const skeleton = img('body', complete) + PARTS.map((part, i) => img(part, i < found)).join('');
  const text = complete
    ? facts.map(f => `<p>${f}</p>`).join('')
    : `<p>Collect the missing fossils to unlock this paper: ${PARTS.slice(found).join(', ')}.</p>`;
  return `<article class="paper">
    <h2>${complete ? name : '???'}</h2><div>Fossils ${found}/3</div>
    <div class="layers">${skeleton}</div>
    <img src="assets/${id}_alive.png" alt="" class="alive${complete ? '' : ' hidden-art'}">
    ${text}</article>`;
}

function closeMuseum() {
  museumOpen = false;
  museumPageEl.hidden = true;
}

function toggleMuseum() {
  if (museumOpen) return closeMuseum();
  if (achievementsOpen) closeAchievements();
  museumOpen = true;
  if (state === 'run') state = 'pause';
  museumPageEl.innerHTML = `<div><h1>Museum</h1>
    <button>Back to game</button>
    <p>Coins ${loot.coins} · Golden Relics ${loot.relics}</p>
    ${DINOS.map(paper).join('')}</div>`;
  museumPageEl.querySelector('button').onclick = closeMuseum;
  museumPageEl.hidden = false;
  museumPageEl.scrollTop = 0;
}
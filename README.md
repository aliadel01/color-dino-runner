# Desert Run: Game Features

Desert Run is a pixel art endless runner. Run as far as you can, avoid obstacles, and collect ancient relics.

## Controls

| Action | Keyboard | Screen |
| --- | --- | --- |
| Start, jump, retry | Space or ↑ | Jump button or tap the game |
| Duck | Hold ↓ | Hold Duck button |
| Pause or resume | P or Esc | Pause button |
| Open or close the museum | M | Museum button |
| Sound on or off | S | Sound button |
| Skip or replay the tutorial | T | Tutorial button |
| Show hitboxes | H | Not available |

Pressing duck in the air makes you fall faster.

### Cut jump

Jump, then press duck in the air at the right moment to shorten the jump and land sooner. It uses the same duck control, so there is no extra button. Some items are placed to reward this move.

## Tutorial

Your first run starts with five short lessons: jumping, ducking, the short hop (hold duck, then jump), stomping dry cacti and dropping fast to grab low coins. The game freezes at the right moment and waits until you do the action. If you miss, the lesson starts again. Practice coins do not count. Press T or the Tutorial button to skip it or play it again. Replaying it ends the current run.

## Obstacles

- **Barrel cactus:** short, can come in groups.
- **Cactus cluster:** medium height, can come in pairs.
- **Tall cactus:** comes alone.
- **Pterodactyls:** appear after 60 points at three heights. Jump over some and duck under others.

## Perfect Dodge

Avoid an obstacle at the last moment to earn bonus points.

- **Jumping:** clear the obstacle with a very small gap.
- **Ducking:** duck under a pterodactyl just before it reaches you.
- **Groups:** cacti standing side by side count as one obstacle.

Each Perfect Dodge in a row raises your combo and your bonus:

| Combo | Bonus |
| --- | --- |
| 1 | +10 |
| 2 | +20 |
| 3 | +30 |
| 4 | +40 |
| 5 or more | +50 |

Clearing an obstacle without a Perfect Dodge resets the combo. A new run resets both the combo and the bonus.

When you make a Perfect Dodge, the bonus number rises on screen with the word PERFECT! and a sound plays.

## Collectibles

Items start to appear after 30 points. Touch an item to collect it.

| Item | How it appears | How to get it |
| --- | --- | --- |
| Ancient Coins | Five coins in the shape of a jump, sometimes over a barrel cactus | Jump along the path. Some paths need a cut jump |
| Dinosaur Fossils | Skull, tail and leg for each of two dinosaurs, after 120 points | See below |
| Golden Relics | Only at night, with a combo of 3 or more | Reach the top of a jump |

- **Cut jump coins:** after 80 points, some coin paths rise over a barrel cactus and then drop sharply. Jump, then press duck near the top to follow them down. A full jump misses the last coin.
- **Fossil behind a barrel cactus:** jump the cactus, then press duck in the air to drop onto the fossil. A very precisely timed early jump can also reach it.
- **Fossil under a pterodactyl:** duck under the pterodactyl. Jumping over it misses the fossil.
- **Fossil order:** you find the T. rex skull, tail and leg first, then the same parts of Triceratops. After all six, fossils stop appearing.
- **Golden Relics:** a relic disappears if your combo drops below 3 before you reach it.

Your collection is saved in the browser as soon as you pick up an item, and it stays between runs. The counter at the top left shows your totals. Collectibles do not add to your score. Skins are not available yet.

## Dino Stomp

After 50 points, some cacti are dry: brown and cracked. Jump, hold duck in the air and come down on top of one to break it. The whole group breaks, one cactus after another, you bounce a little and you get three coins. A group is either all dry or all green. Hitting a dry cactus from the side ends the run, and green cacti cannot be broken. A stomp does not count as a Perfect Dodge and does not reset your combo. No new dry cacti appear during a sandstorm.

## Ground effects

Small rocks crumble when the dinosaur runs over them, and dust flies when it lands. A fast landing, with duck held, throws more dust and shakes the screen lightly. These effects are only visual and never cause a collision. With reduced motion, there is no shake.

## Sandstorm

After 200 points, a sandstorm can arrive at random. A sound and a Sandstorm! warning come 3 seconds before it. The screen then turns yellow and sand hides the far distance for a few seconds. Obstacles close to the dinosaur stay visible.

During a storm the game does not speed up, obstacles are spaced further apart, cacti do not come in groups, and no new item paths appear. After you survive it, the storm uncovers a fossil or a few coins. Storms are at least 40 seconds apart. With reduced motion, there is no flying sand and the warning does not blink.

## Volcano

After 150 points, a dormant volcano can drift into the background. Sometimes it passes by quietly, so watch it: a faint puff of smoke does not always mean an eruption. There are never two quiet visits in a row. When it wakes up:

1. It starts to smoke.
2. After 2 seconds the ground shakes and lava glows. No new cacti or pterodactyls appear from here on.
3. A Volcano! warning shows, and from second 4 rocks fall ahead of the dinosaur. A growing shadow shows where each one will land.
4. Landed rocks stay on the road. Jump over them. Some land side by side, and some land stacked, which makes a taller obstacle. The closer the volcano has moved toward the dinosaur, the closer to it the rocks land.
5. Some rocks fly in low with a fire trail. Duck under them.

An eruption lasts 14 to 18 seconds, depending on its level. The game does not speed up during it, and it never overlaps a sandstorm. Eruptions are at least 30 seconds apart. With reduced motion, the ground does not shake, the smoke stays still and the warning does not blink.

## Event levels

Sandstorms and volcanoes each have three levels, counted separately. The first one in a run is level 1, the next is level 2, and every one after that is level 3. The level is never shown: each one looks and sounds worse, with a darker sky, more ash, smoke or sand, lower sounds and a stronger shake. Quiet visits do not count. A new run starts again at level 1.

| Level | Sandstorm | Volcano |
| --- | --- | --- |
| 1 | 7 seconds of thick sand | 14 seconds, rocks further apart |
| 2 | 9 seconds, denser sand, obstacles closer | 16 seconds, faster rocks, more pairs and flying rocks |
| 3 | 11 seconds, densest sand, shortest view | 18 seconds, fastest rocks, most pairs and flying rocks |

The values are in `js/config.js`.

## Mail ostrich

After 100 points, a mail ostrich visits from time to time. The road clears, it rushes in and tosses a fire chili ahead without stopping. Getting it takes one of five moves:

| Move | What to do |
| --- | --- |
| Top of a jump | Jump over a tall cactus |
| Cut jump | Jump over a barrel cactus, then press duck to drop |
| Short hop | Hold duck, then jump: under a pterodactyl, over a barrel cactus |
| Stomp and bounce | Break the dry cacti and grab the chili on the way up. It stays faded until they break |
| Two jumps | Cut jump onto the chili, then jump again right away |

If you miss, the ostrich shakes its head and leaves.

The chili lets the dinosaur breathe fire for 8 seconds. The fire burns cacti and pterodactyls, but not volcanic rocks. The dinosaur glows red and blinks when the time is almost over. The ostrich never arrives during a sandstorm or a volcano.

## Museum

The museum is a full page with one paper for Tyrannosaurus rex and one for Triceratops. A dinosaur you have not collected is black and its name is hidden. Each fossil you find appears in its place on the skeleton. When all three are found, the whole skeleton, the living dinosaur, its name and its facts appear. The page also shows your coins and Golden Relics.

Open it with M or the Museum button. Close it with Back to game, M, Space, P or Esc. Opening it during a run pauses the game.

## Score and difficulty

- Your score grows with distance, plus any Perfect Dodge bonus.
- The game gets faster over time, up to a limit. It holds its speed during a sandstorm or an eruption.
- A sound plays and the score flashes every 100 points.
- Your high score is saved in the browser.

## Day and night

- The sky changes color as your score grows.
- Night starts to appear at 450 points. The moon and night clouds replace the sun and day clouds.
- Day starts to return at 850 points.
- The cycle repeats every 1,000 points.
- Bonus points count toward the cycle, so Perfect Dodges bring night sooner.

## Dinosaur personality

- The legs move faster and the body leans forward as the game speeds up.
- The dinosaur stretches when it jumps and squashes when it lands or stomps.
- It hops with a ! at milestones, sweats after a near miss and wears sunglasses at a combo of 5 or more.
- When it crashes, it is knocked back and stars circle its head.
- Before the first run it breathes, then dozes off.

These change only how the dinosaur looks, never its hitboxes. With reduced motion, the squash is smaller and the lean, hop and knockback are off.

## Effects and comfort

- Running animation, dust, and moving clouds and mountains.
- The Sound button or S mutes all sounds. The choice is saved in the browser.
- Sounds for jumping, collecting items, Perfect Dodges, milestones, and crashing.
- The screen shakes when you crash.
- If your device asks for reduced motion, the shake and the rising movement are off.
- The game pauses when the window loses focus.
- Works on desktop and mobile.
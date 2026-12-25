# Desert Run: Game Features

Desert Run is a pixel art endless runner. Run as far as you can, avoid obstacles, and collect ancient relics.

## Controls

| Action | Keyboard | Screen |
| --- | --- | --- |
| Start or jump | Space or ↑ | Jump button or tap the game |
| Continue after a crash | Not available | Click or tap the CONTINUE button on the card |
| Restart after a crash | R | Click or tap the NO - RESTART button on the card |
| Duck | Hold ↓ | Hold Duck button |
| Pause or resume | P or Esc | Pause button |
| Open or close achievements | A | Awards button |
| Sound on or off | S | Sound button |
| Skip or replay the tutorial | T | Tutorial button |

Pressing duck in the air makes you fall faster.

### Cut jump

Jump, then press duck in the air at the right moment to shorten the jump and land sooner. It uses the same duck control, so there is no extra button. Some items are placed to reward this move.

## Tutorial

Your first run starts with five short lessons: jumping, ducking, the short hop (hold duck, then jump), stomping dry cacti and dropping fast to grab low coins. The game freezes at the right moment and waits until you do the action. If you miss, the lesson starts again. Practice coins do not count. Press T or the Tutorial button to skip it or play it again. Replaying it ends the current run.

## Obstacles

- **Barrel cactus:** short, can come in groups.
- **Cactus cluster:** medium height, can come in pairs.
- **Tall cactus:** comes alone.
- **Pterodactyls:** appear after 60 points at three heights. Jump over them, duck under some, or stomp them from above.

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
| Golden Relics | Only at night, with a combo of 3 or more | Reach the top of a jump |

- **Cut jump coins:** after 80 points, some coin paths rise over a barrel cactus and then drop sharply. Jump, then press duck near the top to follow them down. A full jump misses the last coin.
- **Golden Relics:** a relic disappears if your combo drops below 3 before you reach it.

Your collection is saved in the browser as soon as you pick up an item, and it stays between runs. The counter at the top left shows your totals. Collectibles do not add to your score. Skins are not available yet.

## Continue

When a run ends, you can spend your saved coins to keep going from the same score instead of starting over.

| Continue in one run | Cost |
| --- | --- |
| 1st | 20 coins |
| 2nd | 40 coins |
| 3rd | 80 coins |

There are at most three continues per run. The game-over card shows the price and your balance; if you cannot pay, the line tells you how many coins you still need. Click or tap the CONTINUE button to pay and resume, or click or tap the NO - RESTART button (or press R) to begin a fresh run. Space, ↑, Enter and the Jump button do not continue after a crash. Continuing keeps your score, speed, and all coins already collected, and lets sandstorms, eruptions, ostrich visits and stampede progress carry on where they left off; it breaks your Perfect Dodge combo, cancels any bonus in progress and marks the score with `+1 CONTINUE`. Active hazards and warnings are cleared, and the dinosaur is briefly invulnerable so the crash cannot repeat instantly. With reduced motion, it does not blink during that moment. The costs and timing are in `js/continue.js`.

## Dino Stomp

After 50 points, some cacti are dry: brown and cracked. Jump, hold duck in the air and come down on top of one to break it. The whole group breaks, one cactus after another, you bounce a little and you get three coins. A group is either all dry or all green. Hitting a dry cactus from the side ends the run, and green cacti cannot be broken. A stomp does not count as a Perfect Dodge and does not reset your combo. No new dry cacti appear during a sandstorm.

## Bird Stomp

Pterodactyls can be stomped at all three heights. Jump, hold duck in the air and come down on top of one. The bird loses a wing, which spins away, its feathers scatter and its body falls to the ground. An impact flash appears, the screen shakes, you bounce and you get three coins.

Hitting a pterodactyl from the side or from below still ends the run. A bird stomp does not count as a Perfect Dodge, does not reset your combo and does not count toward the Cactus Breaker achievement. With reduced motion, the screen does not shake.

It does count toward the Bird Hunter achievement.

## Ground effects

Small rocks crumble when the dinosaur runs over them, and dust flies when it lands. A fast landing, with duck held, throws more dust and shakes the screen lightly. These effects are only visual and never cause a collision. With reduced motion, there is no shake. For breaking pterodactyls, see Bird Stomp.

## Sandstorm

After 200 points, a sandstorm can arrive at random. A sound and a Sandstorm! warning come 3 seconds before it. The screen then turns yellow and sand hides the far distance for a few seconds. Obstacles close to the dinosaur stay visible.

During a storm the game does not speed up, obstacles are spaced further apart, cacti do not come in groups, and no new item paths appear. After you survive it, the storm uncovers a few coins. Storms are at least 40 seconds apart. With reduced motion, there is no flying sand and the warning does not blink.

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

## Desert stampede

After 75 points, a stampede can thunder through the desert every 10 to 16 seconds. The road clears first, then predators charge in from behind. While one approaches, a warning panel and filling bar appear at the top left with a colour-coded track telegraph: amber means danger near the ground, violet means danger in the air.

- **Dinosaur A — Low Lunge (amber):** a rust-orange predator charges in from behind with an amber dashed ground line and `! LOW LUNGE !`. Jump when the bar fills and `JUMP!` flashes: it lunges low under you and skids away to the right. Jumping too early or too late, ducking, or not jumping ends the run.
- **Dinosaur B — High Pounce (violet):** a sleek indigo-violet raptor bounds in behind with a violet overhead arc and `! HIGH POUNCE !`. Duck when the bar fills and `DUCK!` shows. If you are already airborne when the cue arrives, the callout becomes `CUT JUMP!`: press duck in the air to drop, then keep holding duck. Standing, not ducking, or any full jump ends the run.
- **Sand Worm — Ground Burst (amber):** a sand-gold worm bursts from the sand behind you with a rumble, an amber dashed ground line and `! SAND WORM !`. Jump when the bar fills and `JUMP!` flashes: its low lunge slides under you and dives back into the sand. It then leaves a cracking mound ahead on the road, shown by a closing amber ring and `! BURST AHEAD !`. Jump again when the ring closes and `JUMP!` flashes as a worm pillar erupts ahead. Missing either jump, jumping too early, or ducking ends the run.
- **Scorpion Tail Strike (amber = low, violet = high):** a giant scorpion enters from ahead, holds, then sweeps its tail across the road; a `! SCORPION TAIL STRIKE !` panel shows (amber for a low tail, violet for a high tail). The path is random (50/50): a low tail needs a `JUMP!` on the cue, a high tail needs `DUCK!` (or `CUT JUMP!` while airborne). Missing the right move ends the run.

The first stampede of a run is always a single Low Lunge. Later normal stampedes pick between `low_lunge`, `lunge_pair` (two Low Lunges), `high_pounce`, `one_two` (Low Lunge then High Pounce), `sandtrap` (one Sand Worm), `quicksand` (two Sand Worms back to back), `sting` (one Scorpion) and `twinsting` (two Scorpions back to back), never the same sequence twice in a row.

### Rare: Double Predator Chase

After 3 to 5 normal stampedes, the rare `double_chase` can arrive: Dinosaur A, then Dinosaur B right behind it, then Dinosaur A again. Jump on the first A cue, press duck on the B cue just after the first lunge clears (cut jump + hold duck), then release duck and jump on the last A cue. Surviving gives +150 points, an `APEX SURVIVOR!` banner and a short zoom/shake.

Stampedes never start during a sandstorm, volcano, mail ostrich visit or while the market gate is coming, and those events never start during a stampede. With reduced motion, the warning does not blink, the cue does not pulse, the banner does not pop, there is no zoom or shake, predators hold one animation frame and there is no dust burst. The sprites are `assets/desert/dino_a_run.png`, `dino_a_roar.png`, `dino_a_lunge.png`, `dino_b_run.png`, `dino_b_crouch.png`, `dino_b_pounce.png`, `worm_lunge.png`, `worm_burst.png`, `sand_mound.png`, `scorpion_scuttle.png`, `scorpion_low.png` and `scorpion_high.png`; the code is in `js/stampede.js`.

## Achievements

Press A or the Awards button to open the achievements page. Opening it during a run pauses the game. There are six achievements with three medal levels each.

| Achievement | Goal | Level 1 | Level 2 | Level 3 |
| --- | --- | --- | --- | --- |
| Dodge Master | Reach a Perfect Dodge combo | x3 | x5 | x10 |
| Cactus Breaker | Break dry cacti, counted across runs | 5 | 25 | 75 |
| Desert Runner | Score points in one run | 2,000 | 5,000 | 7,000 |
| Storm Conqueror | Survive a sandstorm | Level 1 | Level 2 | Level 3 |
| Volcano Tamer | Survive an eruption | Level 1 | Level 2 | Level 3 |
| Bird Hunter | Stomp pterodactyls, counted across runs | 3 | 15 | 50 |

Locked medals look different from unlocked ones. When you reach a new level, a notice with its medal appears for 2.5 seconds and a sound plays. Notices show one at a time. Your progress is saved in the browser.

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

## Worlds

The run starts in the desert. At the market score, the road clears, a gate arrives and the Old Market begins. No obstacles appear while the gate is coming, or for 2.5 seconds after you pass it.

| Event | Desert | Old Market |
| --- | --- | --- |
| Sandstorm | Yes | Yes |
| Volcano | Yes | No |

The market score and the calm time are `MARKET_SCORE` and `MARKET_CALM` in `js/world.js`.

## Market obstacles and sequences

In the Old Market, obstacles come in ready-made sequences with a short rest between them. Cacti from normal spawns do not appear there. The mail ostrich still brings its own cactus challenges.

| Obstacle | What to do |
| --- | --- |
| Clay jars (three sizes) | Jump |
| Cracked jars (three sizes) | Jump clean over, or hold duck while landing from above to smash one for coins |
| Bird cage | Jump |
| Hand cart | Jump |
| Washing line | Duck |
| Cloth awning | Jump onto it to bounce (optional) |
| Cracked jar stack (Crazy Escape) | Jump, hold duck and stomp them, or jump clean over |
| Rolling boulder | Jump. It rolls faster than the road |
| Ground cracks | Jump once the tile falls in and leaves a hole |

### Market cracked jars

Small, medium and large single cracked jars sometimes roll in with the market sequences. Like the stack in the Crazy Escape, they break only when you jump, hold duck and land on top: the jar bursts into clay shards, you get coins and bounce, and the bounce gets higher with the jar size. Small gives 1 coin, medium gives 2 and large gives 3. Hitting one from the side ends the run, and jumping clean over it is always safe. A smash does not count as a Perfect Dodge, keeps your combo and does not count toward the Cactus Breaker achievement. With reduced motion, there is no screen shake. The sprites are `assets/market/cracked_s.png`, `cracked_m.png` and `cracked_l.png`, cut from the Crazy Escape stack art; the shards come from `assets/market/jar_shards.png`.

### Awning bounce

Jump and fall onto the awning to bounce higher than a normal jump. Five high coins can only be reached this way. The awning is never deadly: if you miss it or run past it, you only lose the coins. Some awnings tear after you use them. Holding duck during the bounce makes it lower. With reduced motion, there are no speed lines and no shake.

| Sequence | Order |
| --- | --- |
| arcade | cage, washing line, awning and high coins, chickens, cart |
| trampoline | small jar, awning and high coins, washing line, medium jar |
| rush | cage, washing line, cart |
| potter | small jar, medium jar, washing line, tall jar |
| smash | small cracked jar, medium cracked jar, large cracked jar, washing line |
| kiln | small jar, medium cracked jar, washing line, large cracked jar with jump coins |
| breakage | cage, small cracked jar, large cracked jar, hand cart with jump coins |
| drop | small jar with cut jump coins, washing line, cage |
| flyer | cart, pterodactyl, tall jar |
| laundry | washing line, medium jar, washing line, cart |
| chase | small jar, vendor chase, washing line, medium jar |
| pursuit | cage, vendor chase, hand cart |
| gallop | small jar, horse cart chase, washing line, medium jar with jump coins |
| stampede | cage, horse cart chase, hand cart with jump coins |
| fissure | ground cracks, medium jar, washing line |
| sinkhole | small jar, ground cracks, hand cart with jump coins |
| meltdown | ground cracks, washing line, vendor chase, tall jar with jump coins |
| tremor | small jar, ground cracks, awning and high coins, horse cart chase |
| trample | cage, horse cart chase, ground cracks, medium jar with jump coins |
| overdrive | small jar, vendor chase, ground cracks, horse cart chase, washing line |

### Crazy sequences

Harder combinations that mix ground cracks, both chases, awnings and the normal obstacles. They are kept out of the regular random pool and appear every 4 to 6 normal sequences, never during a sandstorm, and never as the same sequence twice in a row. They have no reward of their own; surviving them is the prize. The code is in `js/market.js`.

### Vendor chase

The market vendor pushes his cart from behind the dino, faster than the road. A `! VENDOR BEHIND !` warning and a filling bar appear at the top left while he catches up. Jump when the bar fills and `JUMP!` flashes: the cart bursts in from the left and passes under you. Jumping too early or too late ends the run. With reduced motion, the warning does not blink and the cue does not pulse. The vendor and cart are drawn from `assets/market/vendor.png` and `assets/market/cart.png`; the code is in `js/vendor.js`.

### Horse cart chase

Further into the market, a horse-drawn cart gallops after the dino. It is bigger, wider and faster than the vendor's hand cart, so the `! HORSE CART BEHIND !` warning starts earlier and the filling bar runs down as it catches up. Jump when the bar fills and `JUMP!` flashes: the horse and cart burst in from the left and pass under you. Jumping too early or too late ends the run. With reduced motion, the warning does not blink, the cue does not pulse and the gallop frames stay on one pose. The four-frame strip is `assets/market/horse_cart.png`; it reuses the chaser system in `js/vendor.js`.

### Ground collapse

A road tile scrolled into view starts to crack, with a short sound and warning frames. After a few moments it breaks apart and drops into the ground, leaving a hole that scrolls toward the dino. Jump over the hole; running into it or jumping too late ends the run. Stone chunks and broken planks tumble into the pit with dust. With reduced motion there is no screen shake or spin, fewer pieces fly and the crack frame stays still. The sprites are `assets/market/ground_cracks.png`, `assets/market/ground_hole.png` and `assets/market/debris.png`; the code is in `js/collapse.js`.

### The Crazy Escape

A rare, harder sequence that only appears after 3 to 5 normal ones, never during a sandstorm.

| Step | What to do |
| --- | --- |
| 1. Small jar | Jump |
| 2. Low pterodactyl | Press duck in the air to drop, and keep holding to slide under. You can also stomp it |
| 3. Cracked jars | Jump, then hold duck to stomp. You get three coins and a high bounce |
| 4. Rolling boulder | Let the bounce carry you over it (release duck) |
| 5. Awning | Jump onto it and collect the five high coins |

**Reward:** survive all five steps with all 8 coins and you get +100 points and a CRAZY ESCAPE! banner that shows how many of the 8 coins you collected (3 from the jars, 5 above the awning). With fewer coins, an ALMOST! banner shows your count and there is no bonus. The view zooms and shakes briefly, with a smaller hit when you stomp the jars. With reduced motion, there is no zoom or shake. The code is in `js/reward.js`.

Breaking jars does not count toward the Cactus Breaker achievement. The new pieces are in `js/escape.js`, and the sequence is in `js/market.js`.

Sequences are data in `js/market.js`. Each step has a time in seconds, so the gaps stay fair as the speed rises.

## Market life

Life goes on back by the houses, not on the road. It is all scenery with no hitbox, and it moves at the same speed as the houses.

| Who | What happens |
| --- | --- |
| Chickens | Run along the houses when you get close, then fall behind |
| Vendor | Stands there. Sometimes fruit falls off the stall |
| Townspeople | Cheer silently after a Perfect Dodge or an awning bounce |
| Gathering | Sometimes 5 to 7 people stand together around a vendor |

People are silent. The chickens cluck: the game plays `assets/sounds/chicken.mp3` if the file is there, and a made-up cluck if it is not.

The code is in `js/crowd.js`. With reduced motion, people do not hop.

## Effects and comfort

- Running animation, dust, and moving clouds and mountains.
- The Sound button or S mutes all sounds. The choice is saved in the browser.
- Sounds for jumping, collecting items, Perfect Dodges, milestones, and crashing.
- The screen shakes when you crash.
- If your device asks for reduced motion, the shake and the rising movement are off.
- The game pauses when the window loses focus.
- Works on desktop and mobile.

## Analytics

Each crash (and a run left mid-game) sends one anonymous row to Supabase: score, cause, world, active play time, continues used, a random run id and a random device id kept in the browser. No personal data is sent. Tracking is off while the placeholders in `js/analytics.js` are unchanged, and nothing is sent from localhost. Setup, cause names and analysis queries are in `docs/analytics.md`; the table and view are in `supabase/schema.sql`.

## Install as an app

Desert Run is a Progressive Web App (PWA), so it can be installed from the browser and opened offline.

- **Chrome / Edge / Android:** click the **Install app** button on the page when it appears, or use the install icon in the address bar / browser menu ("Install app" or "Add to Home Screen").
- **iPhone / iPad (Safari):** tap **Install app** for instructions, or Share -> "Add to Home Screen".
- Once installed it opens in its own window without browser controls. The service worker caches the game shell on first visit and caches each image and script as the game loads it, so after the first visit it works without a connection.
- When deploying changes to existing files, bump `CACHE` in `sw.js` (`desert-run-v1` -> `desert-run-v2`) so installed copies refresh their cached files.

The manifest is `manifest.json`, the service worker is `sw.js`, install logic is in `js/pwa.js`, and the icons are in `icons/`. Icons are masked with a pixel T-Rex on the game's desert palette; the maskable icon keeps the dino inside the safe zone.
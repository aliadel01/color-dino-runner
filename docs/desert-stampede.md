# Desert Land — Dinosaur Stampede & Sand Worm (Stages 8–11)

Plan + art prompts. **Desert only** (before the Old Market). Nothing here runs in the market.
Registered in `STATUS.md` as Stages 8–11. Art is prepared by the user; code is a later task.

## 1. Fantasy & pillars

Four desert predators ambush the dino in short, readable set-pieces instead of random cacti:

| Enemy | Attack | Player answer | Tell colour |
| --- | --- | --- | --- |
| Dinosaur A (rust, heavy) | **Low Lunge** from behind | **JUMP** | amber ground line |
| Dinosaur B (violet, sleek, faster) | **High Pounce** from behind | **DUCK** / **CUT JUMP** | violet overhead arc |
| Sand Worm (sand-gold) | **Ground Burst**: rear lunge, then front eruption | **JUMP**, then a faster **JUMP** | amber ground line + amber ring |
| Scorpion (umber, giant) | **Tail Strike** from ahead | **JUMP** (low tail) / **DUCK · CUT JUMP** (high tail, random 50/50) | amber = low, violet = high |
| A + B together (rare) | **Double Predator Chase**: A → B → A | JUMP, CUT JUMP + DUCK, JUMP | both |

Pillars:

- **Colour language is the teacher:** amber = danger near the ground → jump. Violet = danger in the air → duck (cut jump if airborne). The same colours are used on the track telegraph, the HUD and the predator's own glow.
- **Fair at any speed:** all timings are in seconds (steps use `at` = seconds until the attack's hit instant, like market sequences). The player's jump physics never change. No attack can overlap a sandstorm, volcano, ostrich, world switch, another stampede or a classic spawn.
- **Every enemy is learnable:** distinct silhouette, palette, sound and telegraph, plus a first-time hint (Stage 11).
- **Rare reward:** surviving the Double Predator Chase gives `+150`, a banner and a zoom/shake, like the Crazy Escape.

## 2. Physics facts the tuning must respect

From `js/config.js` / `game.js` (do not change these):

- Jump: `v0 = -720`, `g = 2200` → apex `117.8 px` at `0.327 s`, lands at `0.654 s`.
- Air-duck gravity `5500` → fall from apex takes `0.207 s` (a cut jump saves up to ~0.1 s late in a jump).
- Standing hitboxes: top at `GROUND-56`; lowest box bottom is `6 - y` px above ground → max `123.8` at apex.
- Ducking boxes: top at `GROUND-36` (only when `y === 0` and `ducking`).
- Clearance rule: to be safe while an attack of height `H` passes, the dino needs `6 - y > H` (≥ 6 px margin).

Derived design limits:

- **Low attacks** (jump): top of hitbox ≤ `44 px` above ground. Jump clearance window is `0.07–0.58 s` after jumping — generous.
- **High attacks** (duck): hitbox must span from `≈ 42 px` to `≥ 140 px` above ground. That catches a standing dino (`top 56`), a ducking dino is safe (36, 6 px margin), and **every** jump is hit (lowest point max 123.8). Then JUMP is never a valid answer; the only answers are DUCK on the ground, or CUT JUMP + DUCK if airborne.
- **Pillar** (worm front burst, static in the world, scrolled by the road): 46 wide × 82 high. Clean clearance window `0.137–0.518 s` after jumping (`6 - y > 82`), footprint 46 + 34 = 80 px → ±40 px slack at speed 420. Do not make it taller or wider without re-testing; 82×46 is the agreed maximum.

## 3. Architecture (all new code in `js/stampede.js`)

- New file `js/stampede.js`, loaded after `js/crowd.js` and before `js/game.js` in `index.html`. New folder `assets/desert/`, keys prefixed `desert_` in `js/assets.js`.
- Do **not** reuse the market `SEQUENCES` array or `spawnSequence()`. Own list `STAMPEDE_SEQUENCES` (data `{ name, steps: [{ at, type }], rare? }`), own state `stampede`, own array `attackers = []`.
- Avoid global name clashes: market already has a sequence named `stampede` (a string, fine). Globals to add: `STAMPEDE_*`, `DINO_A_*`, `DINO_B_*`, `WORM_*`, `SC_*`, `APEX_*`, `attackers`, `stampede`, `resetStampede`, `stampedeBusy`, `spawnStampede`, `updateStampede`, `hitStampede`, `drawStampede`, `drawStampedeWarning`, `drawSweep`, `finishApex`, `drawApexBanner`.
- State: `stampede = { phase: '' | 'clear' | 'run', wait, sinceDouble, last, seq, rumble, apex (rare run) }`. An attacker: `{ kind, left, x, phase, cued, passed, … }` where `left` counts down to its hit instant.
- Lifecycle:
  - `reset()` → `resetMarket()` also calls `resetStampede()` (or call it in `reset()`), `cleanRun()` in `debug.js` calls it too.
  - `step(dt)` order: … `updateCollapse(dt, scroll)` → `updateChasers(dt)` → **`updateStampede(dt, scroll)`** → `updateOstrich(dt, scroll)` … collision becomes `if (hitSomething() || hitVendor() || hitStampede()) gameOver();`.
  - `spawn()`: add `if (stampedeBusy()) return;` at the top (blocks cacti, birds, treasure, storm reward).
  - `updateWorld()`: do not start `world.phase = 'clear'` while `stampedeBusy()`.
  - Do not start storm / volcano / ostrich while `stampedeBusy()`: add `&& !stampedeBusy()` to `updateStorm()` start condition, `moveVolcano()` appearance condition and `updateOstrich()` start condition.
  - `updateWorld`-style world gate: `stampedeBusy = () => stampede.phase !== ''` (both `clear` and `run` block spawns and events).
- Selection inside `updateStampede`:
  - When `phase === ''`: only count down `wait` if `world.phase === 'desert' && !storm.time && !volcano.shown && !ostrich.phase && !worldSwitching() && score() >= STAMPEDE_SCORE`. On `wait <= 0` → `phase = 'clear'`.
  - `phase === 'clear'`: wait until `!obstacles.length && !items.length` (road empty) → `phase = 'run'`, pick sequence, create all attackers, `stampede.rumble = 0`.
  - `phase === 'run'`: update attackers; when none are unfinished → `phase = ''`, `wait = STAMPEDE_EVERY[0] + Math.random() * (STAMPEDE_EVERY[1] - STAMPEDE_EVERY[0])`, `nextSpawn = speed * 0.9` (room after the show). If the run was the rare one and the dino is alive → `finishApex()`.
  - Picking: first stampede of a run is always `low_lunge`. If `sinceDouble >= DOUBLE_EVERY[0] && (sinceDouble >= DOUBLE_EVERY[1] || Math.random() < 0.35)` → rare `double_chase`. Else random normal sequence `!== last`. `sinceDouble` resets on the rare, increments on each normal.
- Attackers (all `x` are screen px, cell top-left; hit instants come from `left`):
  - `dino_a` / `dino_b`: `left = at`. `left <= WARN + LEAD` → warning starts (growl, HUD fill, lane telegraph). `left <= LEAD` → cued (panel + big callout + cue beeps, launch animation starts). Hitbox active from the launch until `left <= -PASS`. After that → runoff to the right at `REL` px/s until off-screen, then done. During the warning the sprite runs behind the player, anchored at `x = DINO_X - W + 20` easing forward a little; at the cue it launches forward through the player to `DINO_X + 190` (≈ 0.45 s ease-out), then runoff. The hitbox must travel with the sprite, so collision is automatic (`hitStampede()`).
  - `sandworm`: `left = at` (rear hit instant). Beat 1 like a low attacker but with worm lunge art and rumble; after the lunge it dives ahead (dust splash). Beat 2: `burstAt = at + WORM_SECOND`, a world-scrolled mound/pillar with `x0 = DINO_X + v * burstAt` at spawn. Mound visible from the right edge; at `left <= WORM_BURST_LEAD` (cue 2) the pillar erupts and its hitbox `46×82` is active until it has passed the dino and sunk. HUD switches to `! BURST AHEAD !` after beat 1 and shows `JUMP!` at cue 2.
  - `scorpion`: `left = at`. It enters from the right at road speed (`x = SC_HOLD_X + v * (left - WARN - LEAD)`), holds at `SC_HOLD_X = DINO_X + 200`, rolls `path = 'low' | 'high'` at spawn (50/50; debug override `stampede.forcePath`), warns `SC_WARN` with the matching tell pose, cued `SC_LEAD` before hit, sweeps its tail hitbox from `SC_HOLD_X + 10` to `DINO_X - 80` in `SC_SWEEP` seconds centred on the hit instant, then skitters off right at `v + 220` px/s. No body hitbox.
- HUD: same slot/geometry as the vendor panel (`x 8, y 44, 212×52`, brown frame `#3b2414`, cream `#fff6e3`, amber `#ffd23f` / orange `#ff7a1f`), drawn by `drawStampedeWarning()` after `drawVendorWarning()` in `draw()`. Label, filling bar, cue text (`JUMP!`, `DUCK!`, `CUT JUMP!`). Dynamic rule: when a high attack is cued and `y < 0` → show `CUT JUMP!`, once landed or if grounded → `DUCK!`. Big outlined callout at `(DINO_X + 150, 154)` like the vendor's, font 30px (27–30px, center). Reduced motion: no blink, no pulse.
- Track telegraphs (procedural, `drawStampedeTelegraphs()` before attackers in `draw()`):
  - Low (amber `#ffb028`, dashed ground line at `GROUND-3`, from left edge to `DINO_X+90`; solid/brighter at cue).
  - High (violet `#c77dff`, dashed overhead arc from behind to ahead, peak ≈ 120 px above ground; arrow ticks at cue).
  - Worm front ring: amber ellipse on the ground centred on the mound x, radius closes from 34 → 12 as cue 2 approaches, flash at cue 2.
  - Reduced motion: static dashes, no flashing, no bob, no screen shake; sprites freeze on a sensible frame.
- Sounds (all `beep()`, no files): stampede rumble (low sawtooth, long), Dino A growl (two low sawtooth notes) + triple rising cue; Dino B quick yips/chitter (short high triangle) + double cue; worm hiss/rumble + deep eruption square; scorpion skitter ticks (fast short clicks) + stinger whip; apex fanfare (4 square notes, like `finishEscape`).
- Debug keys (`js/debug.js`) — `cleanDesertRun()` = `cleanRun()` + force `world.phase='desert', mix=0` + `resetStampede()` + `stampede.wait = 1e9`:
  - `B` → `low_lunge` (Dino A), `N` → `high_pounce` (Dino B), `W` → `sandtrap` (Sand Worm), `U` → `sting` (Scorpion, add `Shift+U` forces high tail?), `R` → `double_chase` (rare), `Y` → cycle all `STAMPEDE_SEQUENCES`.
  - `stampede.forcePath` (`'low'`/`'high'`) so tests can force each scorpion tail path.
- HUD collision note: `drawStampedeWarning()` must not show in the market; market HUD code untouched.

## 4. Constants (initial values — tune with the hitbox overlay and autopilot tests)

```js
const STAMPEDE_SCORE = 75;          // first stampede can start at this score
const STAMPEDE_WAIT = [10, 16];     // seconds between stampedes (range)
const DOUBLE_EVERY = [3, 5];        // normal stampedes before the rare one: at least, at most
const APEX_BONUS = 150, APEX_BANNER = 2.2;

// Dino A — Low Lunge
const DINO_A_W = 180, DINO_A_H = 110;       // drawn cell (source 360×220)
const DINO_A_FRAMES = { run: 4, roar: 2, lunge: 3 };
const DINO_A_REL = 600;                      // px/s relative when passing / running off
const DINO_A_WARN = 1.15, DINO_A_LEAD = 0.30, DINO_A_PASS = 0.28; // seconds
const DINO_A_HIT = (h) => [/* low strip: heights 6..44 above ground */]; // tune to art

// Dino B — High Pounce
const DINO_B_W = 180, DINO_B_H = 110;
const DINO_B_FRAMES = { run: 4, crouch: 2, pounce: 3 };
const DINO_B_REL = 760;
const DINO_B_WARN = 1.05, DINO_B_LEAD = 0.42, DINO_B_PASS = 0.22;
// B's hitbox while pouncing MUST cover heights ~42..145 above ground (see §2)

// Sand Worm — Ground Burst
const WORM_LUNGE = { w: 160, h: 90, frames: 4 };     // source 320×180
const WORM_BURST = { w: 120, h: 130, frames: 4 };    // source 240×260
const WORM_MOUND = { w: 64, h: 36, frames: 3 };      // source 128×72
const WORM_REL = 600, WORM_WARN = 1.35, WORM_LEAD = 0.30, WORM_PASS = 0.28;
const WORM_SECOND = 1.75;            // seconds from rear hit to front burst hit
const WORM_BURST_LEAD = 0.30;        // cue 2 before the pillar reaches the dino
const WORM_BURST_HOLD = 0.42;        // pillar stays after hit before it is gone
const WORM_BURST_HIT = [14, 0, 46, 82]; // w=46, h=82 maximum (see §2)

// Scorpion — Tail Strike
const SC_W = 200, SC_H = 120;        // drawn cell (source 400×240)
const SC_FRAMES = { scuttle: 4, low: 3, high: 3 };
const SC_HOLD_X = DINO_X + 200;
const SC_WARN = 1.00, SC_LEAD = 0.32, SC_SWEEP = 0.22;
const SC_LOW_HIT = [/* heights 4..28 above ground */];
const SC_HIGH_HIT = [/* heights 42..145 above ground */];
```

## 5. Sequences (`STAMPEDE_SEQUENCES`)

`at` = seconds from sequence start until that attack's **hit instant** (the moment the danger is centred on the dino).
Minimum useful first `at` = `WARN + LEAD` of that enemy (so the fill starts empty): A ≥ 1.45, B ≥ 1.47, Worm ≥ 1.65, Scorpion ≥ 1.32 (use 2.3–2.5 so it skitters in from the right edge).

| Stage | Name | Rare | Steps (initial values) | Teaches |
| --- | --- | --- | --- | --- |
| 8 | `low_lunge` | – | `dino_a @ 1.70` | first stampede ever; JUMP on cue |
| 8 | `lunge_pair` | – | `dino_a @ 1.70`, `dino_a @ 4.40` | repeatable jump timing |
| 9 | `high_pounce` | – | `dino_b @ 1.60` | DUCK; CUT JUMP + DUCK if airborne |
| 9 | `one_two` | – | `dino_a @ 1.70`, `dino_b @ 4.50` | jump then duck |
| 9 | `double_chase` | **yes** | `dino_a @ 1.70`, `dino_b @ 2.26`, `dino_a @ 3.25` | jump A, **cut jump** under B while airborne, jump A again → APEX SURVIVOR reward |
| 10 | `sandtrap` | – | `sandworm @ 2.00` | rear lunge JUMP, then front burst JUMP |
| 10 | `quicksand` | – | `sandworm @ 2.00`, `sandworm @ 5.60` | two worms back to back |
| 11 | `sting` | – | `scorpion @ 2.50` | read the tail path: JUMP (low) / DUCK (high) |
| 11 | `twinsting` | – | `scorpion @ 2.50`, `scorpion @ 5.20` | path re-rolled; read each tell |

Double-chase choreography (player jumps exactly on the A cue at 1.70−0.30 = 1.40):
A passes under 1.57–1.83; B's cue at 2.26−0.42 = 1.84 → player is at the end of the jump/airborne → `CUT JUMP!` → hold duck → lands ≈ 1.95–2.05, ducks before B passes 2.16–2.36; A2 cue at 2.95 (0.6 s after B has gone) → jump → A2 passes 3.12–3.38. Tune the three `at` values with the autopilot; keep the rule "B cue appears just after A1 has cleared, A2 cue ≥ 0.5 s after B has cleared".

Reward (`finishApex`): called once when the rare sequence's last attacker has passed and the player is alive. `dodge.bonus += APEX_BONUS` (same place the Crazy Escape adds its bonus), `stampede.apex.banner = APEX_BANNER`, `impact(1)` (zoom/shake, reduced-motion safe), 4-note fanfare, `persona.hop = 0.6`. Banner (procedural, like `drawEscapeBanner`, drawn after `drawVendorWarning()`): brown frame, amber fill, `APEX SURVIVOR!` (28px) + `+150` (20px) + small `Outran both predators` (13px). Reduced motion: no pop scale.

## 6. Stages

### Stage 8 — Dinosaur A: Low Lunge
- **Goal:** desert stampede skeleton works end-to-end with the first predator.
- **Build:** `js/stampede.js` (state, selection, HUD, telegraphs, collision), `assets/desert/dino_a_run.png`, `dino_a_roar.png`, `dino_a_lunge.png`, `js/assets.js` keys, `index.html` script tag, `game.js` wiring (reset, step, collision, spawn block, `updateWorld` block), storm/volcano/ostrich/`updateWorld` `!stampedeBusy()` guards.
- **Sequences:** `low_lunge`, `lunge_pair`.
- **Behaviour:** rumble + growl while the dino thunders behind; HUD `! LOW LUNGE !` fill; amber ground lane; at cue `JUMP!` + 3 rising beeps; it launches low under the jumping dino, `ROAR → launch → full lunge → skid → run off`.
- **Debug:** `B`, `Y`.
- **Done when:** jump on cue survives; no jump / ducking / a jump ≥ 0.35 s before cue dies; sequence completable at widths 916 and 1200 and at speeds 420 and 760; both sequences appear in the desert pool; reduced-motion reload clean, no JS exceptions.

### Stage 9 — Dinosaur B: High Pounce + Double Predator Chase (rare)
- **Assets:** `dino_b_run.png`, `dino_b_crouch.png`, `dino_b_pounce.png`.
- **Build:** Dino B attacker (faster `REL`, lift during pounce), dynamic cue (`CUT JUMP!` when `y < 0` else `DUCK!`), violet arc telegraph, `one_two`, `high_pounce`; rare `double_chase` with `DOUBLE_EVERY` selection, `finishApex()` reward + banner, debug `N`, `R`.
- **Done when:** standing dies, ducking survives, any full jump dies, cut-jump + hold duck survives from a range of jump timings; `double_chase` autopilot survives with jump → cut-jump/duck → jump and earns exactly +150 once; no-input dies in every attack; `R` plays it, `Y` cycles all 8 sequences; reduced motion clean.

### Stage 10 — Sand Worm: Ground Burst
- **Assets:** `worm_lunge.png`, `worm_burst.png`, `sand_mound.png`.
- **Build:** worm attacker with two beats (rear lunge then world-scrolled mound → pillar), track rumble shake, HUD switch to `! BURST AHEAD !` + closing amber ring, pillar hitbox `46×82`, sand bursts on dive and eruption; sequences `sandtrap`, `quicksand`; debug `W`.
- **Done when:** beat 1 jump on cue survives, beat 2 jump on cue (ring/`JUMP!`) survives at speed 420 and 760 (clearance check in §2), no jump / early jump / duck dies in each beat, no-input dies, autopilot completes both sequences, reduced motion clean.

### Stage 11 — Scorpion: Tail Strike + polish
- **Assets:** `scorpion_scuttle.png`, `scorpion_low.png`, `scorpion_high.png`.
- **Build:** scorpion attacker (enter → hold → tell → sweep → skitter off), 50/50 path with `stampede.forcePath`, amber/violet telegraphs, low/high sweep hitboxes, dynamic cue, sequences `sting`, `twinsting`, debug `U` (and force-path key).
- **Polish:** hints for `lunge` and `pounce` (add to `js/hints.js` with custom finders on `attackers`, slow=true), README section, STATUS update, verify `drawHitboxes()` shows active stampede hitboxes (optional), remove nothing from debug before release (debug stays until release prep).
- **Done when:** low tail: jump survives, stand/duck dies; high tail: duck survives, cut-jump+duck survives, any jump/standing dies; both random paths appear in a 20-run sample; `twinsting` completable; all 9 sequences cycle with `Y`; full desert run reaches the market without deadlock (stampede finishes before `world.phase` switches); reduced motion clean; no JS exceptions.

## 7. Testing checklist (every stage)

- Hitboxes on (`H`): confirm low hit tops ≤ 44 px, high hit bottom ≥ 40 & top ≥ 140 px, worm pillar 46×82.
- Autopilot (CDP harness like previous stages): jump on cue / duck on cue / cut-jump; no-input dies in every attack; early jump dies.
- Sizes: logical widths 916 and 1200 (plus ~420–600 narrow check for HUD + worm pillar visibility: mound must be on screen ≥ ~0.45 s before cue 2).
- Speeds: test at start speed (420) and max (760) via a test hook.
- Conflicts: no stampede during storm/volcano/ostrich; storm/volcano/ostrich/world switch never start mid-stampede; road cleared before every sequence; classic spawn resumes after.
- Selection sim: 1st = `low_lunge`, rare within 3–5 normal stampedes, rare never repeats consecutively, no same normal twice in a row, no stampedes in market (`?world=2`).
- Reduced motion reload: no shake/blink/bob/pulse, cues still visible.
- Update `README.md` (player section), `STATUS.md` (constants, commits, quick facts) after each stage.

## 8. Art needed (12 strips, all in `assets/desert/`)

Everything is a horizontal strip at **2x game scale** (like the other sprites: the game draws at half width/height). All characters read as pixel art on a **flat light-gray background** so you can cut them out as before (`assets/New folder/…` workflow): generate → remove background → crop frames to exact equal cells → save PNG. If the generator ignores exact pixel sizes, keep the proportions and crop to the target cell size (scale slightly to fit).

| File | Frames × cell (source) | Drawn in game | Facing |
| --- | --- | --- | --- |
| `dino_a_run.png` | 4 × 360×220 → 1440×220 | 180×110 | right |
| `dino_a_roar.png` | 2 × 360×220 → 720×220 | 180×110 | right |
| `dino_a_lunge.png` | 3 × 360×220 → 1080×220 | 180×110 | right |
| `dino_b_run.png` | 4 × 360×220 → 1440×220 | 180×110 | right |
| `dino_b_crouch.png` | 2 × 360×220 → 720×220 | 180×110 | right |
| `dino_b_pounce.png` | 3 × 360×220 → 1080×220 | 180×110 | right |
| `worm_lunge.png` | 4 × 320×180 → 1280×180 | 160×90 | right |
| `worm_burst.png` | 4 × 240×260 → 960×260 | 120×130 | head faces up / slightly left |
| `sand_mound.png` | 3 × 128×72 → 384×72 | 64×36 | – |
| `scorpion_scuttle.png` | 4 × 400×240 → 1600×240 | 200×120 | **left** |
| `scorpion_low.png` | 3 × 400×240 → 1200×240 | 200×120 | **left** |
| `scorpion_high.png` | 3 × 400×240 → 1200×240 | 200×120 | **left** |

Rules for every strip: same cell size in every frame of that strip, character stays the same size and on the same feet baseline (≈ 8 px empty at the bottom), whole body inside its cell (no cropping at cell edges), nothing else in the frame (no ground, shadow, dust clouds outside the character — dust/sand spray is added in code). Optional helper: character sheets (section 8.3) are **references only**, not loaded by the game.

### 8.1 Boilerplate (prepend STYLE, append OUTPUT to every prompt)

**STYLE (paste first):**
`Pixel art game sprite for a side-scrolling desert endless runner. Detailed 16-bit hand-painted pixel art with crisp dark-brown outlines (#3b2414), warm desert palette, subtle dithering, strong readable silhouette, clean large shapes, orthographic side view, no perspective.`

**OUTPUT (paste last):**
`Output one horizontal animation sheet: exactly {N} equal frames in a single row, same character at the same scale in every frame, feet on the same bottom baseline with ~8px empty under them. Plain flat light-gray background (#c7c4be), no scenery, no ground, no cast shadow, no text, no labels, no numbers, no grid, no frame borders, no watermark. Target frame cell: {W}×{H} pixels (drawn at half size in game).`

(Replace `{N}`, `{W}`, `{H}` with the values from the table.)

### 8.2 Strip prompts

**1. `dino_a_run.png` — N=4, W=360, H=220**
`Dinosaur A, a huge heavy battle-scarred theropod predator, side view facing right, heavy chasing run cycle in 4 frames: frame 1 both feet pushing off and kicking up sand, frame 2 stride extended, frame 3 airborne with both legs tucked mid-stride, frame 4 front foot planting hard. Stocky muscular build with a low center of gravity, oversized deep head with heavy brow ridge, small horn on the snout, bone-white teeth showing in a slightly open mouth, small amber-yellow eye, short powerful arms, thick tail balancing behind. Hide: burnt sienna and rust orange with darker crimson stripes along the back and tail, pale sand-cream underbelly and lower jaw, dark umber claws, a few pale scars on the flank. Roughly 2.5 times the bulk of a small cartoon T-Rex. Change only legs, tail, and slight body bob between frames.`

**2. `dino_a_roar.png` — N=2, W=360, H=220**
`Dinosaur A, the same huge rust-orange battle-scarred theropod from the reference, side view facing right, standing still on the same spot, 2-frame warning roar: frame 1 head rearing up and back, jaws parting, chest swelling, nostril flaring; frame 2 head raised high, mouth wide open in a full ferocious roar showing rows of bone-white teeth, tongue and a few spit flecks, eye narrowed, front claws tense. Both frames identical except the head, neck, jaw and chest. Feet planted, tail low and stiff.`

**3. `dino_a_lunge.png` — N=3, W=360, H=220**
`Dinosaur A, the same huge rust-orange battle-scarred theropod, side view facing right, 3-frame Low Lunge attack: frame 1 launching forward with head plunging low and jaws starting to open, front claws reaching; frame 2 full low lunge — body stretched horizontally and very close to the ground, head and open jaws leading, teeth bared, front legs extended forward, hind legs kicking back, tail streaming straight behind, maximum speed; frame 3 skid and recover — body still low and long, hind claws dug into the ground, head lifting, tail raised, sand kicked forward. In all frames the body is stretched low and long (flat, low silhouette); keep the whole animal inside the frame.`

**4. `dino_b_run.png` — N=4, W=360, H=220**
`Dinosaur B, a sleek fast long-legged theropod raptor, side view facing right, fast bounding run cycle in 4 frames: bounds forward like a cheetah in frame 1, fully extended stride frame 2, legs gathering under the body frame 3, push-off frame 4. Slender athletic build, deep narrow chest, long agile legs, narrow snout with sharp teeth, bright yellow eye, long whip tail held straight out; a large magenta-violet feather-like neck frill folded flat against the neck while running. Hide: deep indigo-violet with golden ochre stripes along the back, tail and legs, warm sand underbelly, coral-magenta frill, pale claws. Lighter, sleeker and a little smaller than the bulky rust-orange predator. Change only legs, tail and slight body stretch between frames.`

**5. `dino_b_crouch.png` — N=2, W=360, H=220**
`Dinosaur B, the same sleek indigo-violet raptor with golden stripes and magenta neck frill, side view facing right, standing in place, 2-frame spring-loading warning: frame 1 braking and lowering — hind legs bent deep, front legs braced, claws gripping the ground, tail whipping low; frame 2 fully coiled to spring — haunches loaded like a compressed spring, chest low, head up and aimed forward, jaws slightly open, the magenta-violet neck frill snapped wide open, tail rigid as a counterweight. Same position and size in both frames.`

**6. `dino_b_pounce.png` — N=3, W=360, H=220**
`Dinosaur B, the same sleek indigo-violet raptor with golden stripes and flared magenta-violet neck frill, side view facing right, 3-frame High Pounce leap: frame 1 explosive launch off the hind legs, body angled up and forward; frame 2 airborne at the top of a high horizontal leap — body stretched straight and horizontal, all four legs extended forward with claws spread, jaws wide open, frill flared, tail streaming behind (the airborne body sits high in the frame); frame 3 landing skid on the front feet, hind legs swinging down, tail up for balance. Keep the whole animal inside the frame in every pose.`

**7. `worm_lunge.png` — N=4, W=320, H=180**
`A giant sand worm, side view facing right, 4-frame low rear lunge: frame 1 bursting up out of the sand at the bottom-left, front half of the body rising diagonally with jaws closed and sand clods around the base; frame 2 arcing forward and diving horizontally, jaws starting to open; frame 3 full low lunge sliding just above the ground — long thick body stretched horizontally at ankle height, segmented rings, bony plated head with a huge circular lamprey-like maw wide open in rings of pale teeth, sand spray trailing behind; frame 4 nose-diving down into the sand, rear end flicking up. Body: sand-gold hide with darker brown bands, pale sand-cream segmented belly plates, dark maroon inner mouth, pale bone teeth, no eyes, small pale bristles. Keep the body low, long and inside the frame.`

**8. `worm_burst.png` — N=4, W=240, H=260**
`The same giant sand worm (sand-gold body with darker brown rings, bony plated head, circular lamprey-like maw with rings of pale teeth, no eyes), vertical eruption from the sand, 4 frames: frame 1 the head tip and top of the maw just breaking out of the ground in the center of a small burst of sand; frame 2 rising tall with the mouth opening and sand cascading down the body; frame 3 full pillar — thick ringed body standing vertically from the bottom center of the frame, head at the top with the circular toothed maw wide open angled slightly to the left, sand streaming off the body; frame 4 sinking back down, head tilting and mouth closing, sand falling. The bottom of the worm is cut off by the ground line at the bottom of the cell (add sand splash at the base in all frames).`

**9. `sand_mound.png` — N=3, W=128, H=72**
`Small desert sand mound animation, 3 frames, same position: frame 1 a low smooth sand-gold mound with a few pebbles and a faint ripple line; frame 2 a bigger mound with dark cracks on top and thin sand trickles down its sides; frame 3 the mound splits open on top with a small spout of sand grains and a dark hollow inside. No creature visible. Warm sand-gold and pale cream highlights, dark-brown outlines (#3b2414), subtle pixel dithering, nothing else in the frame.`

**10. `scorpion_scuttle.png` — N=4, W=400, H=240**
`A giant desert scorpion, side view facing LEFT, 4-frame scuttling walk cycle: four pairs of segmented sand-gold legs alternating in a fast skitter, big segmented pincers held forward and low, flat armored body, thick segmented tail arching up over its back with a curved dark stinger, a cluster of tiny white eyes, short bristles. Carapace in dark umber and charcoal-brown with sand-gold underside and glowing ember-orange accents in the joints. In every frame the BODY sits in the RIGHT 60% of the frame (empty space to its left for its tail in other animations), feet on the same baseline, tail curled compactly above the back, nothing extends into the left 35% of the frame.`

**11. `scorpion_low.png` — N=3, W=400, H=240**
`The same giant desert scorpion facing LEFT, body anchored in the RIGHT half of the frame, feet on the same baseline, 3-frame low Tail Strike: frame 1 (telegraph) body braced and leaning back, tail fully uncurled and laid out low along the ground to the right/behind, stinger cocked and pointing left along the sand, amber-gold glow at the stinger; frame 2 (sweep) tail whips forward low — tail fully extended into the LEFT half of the frame, skimming just above the ground, stinger glowing bright amber-orange, body leaning forward with pincers braced; frame 3 (retract) tail pulling back halfway toward the right half, glow fading. The body and pincers always stay in the right half; only the tail enters the left half.`

**12. `scorpion_high.png` — N=3, W=400, H=240**
`The same giant desert scorpion facing LEFT, body anchored in the RIGHT half of the frame, feet on the same baseline, 3-frame high tail lash: frame 1 (telegraph) body braced, tail curled into a tall high arc above the back, stinger poised and pointing left, violet-magenta glow at the stinger; frame 2 (lash) tail arcs forward and down — the tail stretches into the LEFT half of the frame, held high at two-thirds of the frame height, stinger plunging down at the left with a bright violet-magenta glow; frame 3 (retract) tail pulling back to the high arc, glow fading. The body and pincers always stay in the right half; the tail occupies the upper area of the left half.`

### 8.3 Optional character sheets (reference only, not loaded in game)

Use these to lock a design, then pass the sheet as a reference image when generating the strips above.

- **Dino A:** `Character design sheet, pixel art, plain light-gray background: a huge battle-scarred rust-orange theropod predator (burnt sienna hide, crimson back stripes, sand-cream underbelly, heavy brow, small snout horn, bone-white teeth, amber eyes, short arms, thick tail). Three side views facing right: standing, roaring with mouth wide open, stretched in a low horizontal lunge. No text.`
- **Dino B:** `Character design sheet, pixel art, plain light-gray background: a sleek indigo-violet long-legged raptor (indigo hide, golden ochre stripes, sand underbelly, magenta-violet feather-like neck frill, yellow eyes, long whip tail). Three side views facing right: standing alert with frill folded, coiled crouch with frill flared wide, stretched horizontally in a high leap. No text.`
- **Sand Worm:** `Character design sheet, pixel art, plain light-gray background: a giant desert sand worm (sand-gold ringed body, darker brown bands, pale cream belly plates, bony plated head, circular lamprey maw with rings of pale teeth, dark maroon mouth, no eyes). Three views: horizontal low lunge facing right, vertical pillar rising with maw open, small cracked sand mound. No text.`
- **Scorpion:** `Character design sheet, pixel art, plain light-gray background, side view facing LEFT: a giant desert scorpion (dark umber and charcoal carapace, sand-gold legs and underside, ember-orange joint accents, big pincers, thick segmented tail with curved dark stinger, cluster of tiny white eyes). Three views: standing with tail arched over its back, tail uncurled low along the ground, tail curled high overhead with stinger poised. No text.`

### 8.4 Cropping checklist after generation

1. Remove the gray background (alpha), keep a transparent PNG.
2. Crop the strip into exactly N equal cells; check the character is fully inside each cell and on the same baseline (nudge cells if needed).
3. Resize to the exact source strip size in the table (e.g. `dino_a_run.png` = 1440×220).
4. Save into `assets/desert/` with the exact file name; add the `desert_*` key in `js/assets.js` (e.g. `desert_dino_a_run: 'assets/desert/dino_a_run.png'`).
5. Quick check in-game (widths 916 / 1200): every frame keeps the character the same size; scorpion body stays in the right half; worm lunge sits low; pounce frames look natural when lifted ~45 px above the ground.

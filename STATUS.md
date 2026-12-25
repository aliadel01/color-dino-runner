# Desert Run — Status & Roadmap (handoff)

_Last updated: 2026-12-24. Read this first; only open files relevant to the next task. Keep this file updated at the end of every stage (what was done, constants, commit hash, what's next)._

> Verification note: Stage 10 was checked on 2026-12-24 against commit `3ffbeb4` (Sand Worm: both beats survive on cue at widths 916/1200 and speeds 420/760, no-input / duck / jump-first-only / early-jump-on-either-beat die, sandtrap and quicksand autopilot complete at widths 916/1200/420 and speeds 420/760; hitboxes lunge 128×42 top 42 px and pillar 46×82; HUD `! SAND WORM !` → `! BURST AHEAD !` with `JUMP!` at both cues; debug W plays sandtrap and Y cycles all 7 sequences; 700-pick selection sim first = low_lunge, rare every 4–6 stampedes, no repeats; reduced motion clean with no shake; no JS exceptions).
>
> Stage 9 was checked on 2026-12-24 against commit `c482b2c` (High Pounce: duck survives, standing/no-input/full-jump die, cut-jump survives pre-jump timings; Double Chase autopilot survives at widths 916/1200 and speeds 420/760, earns exactly +150 once with banner; 600-pick selection sim first = low_lunge, rare every 4–6 stampedes, no repeats; debug N/R and Y cycles all 5; reduced motion clean; no JS exceptions).
>
> Stage 11 was checked on 2026-12-24 (uncommitted) (Scorpion: tail path 50/50 via stampede.forcePath, low tail hitbox top 44 px with JUMP on cue and stand/duck overlap during the sweep, high tail hitbox spans 42..145 px with DUCK/CUT JUMP and stand/low-jump overlap, sequences `sting`, `twinsting`, debug `U`, hints for lunge/pounce/scorpion, skitter off after the sweep, no JS exceptions).
>
## Where things are

- **Real project (edit here):** `C:\Users\mega store\Desktop\Projects\color-dino-runner`
- **Stale copy in workspace:** `G:\My Drive\Projects\color-dino-runner` has only a README pointing here. Do not develop there.
- **Git:** `main`, remote `origin` = `https://github.com/aliadel01/color-dino-runner.git`.
- **Run:** `python -m http.server 8765` in the repo root, open `http://127.0.0.1:8765/`. No build step, no Node.
- **Architecture:** plain classic `<script>` files sharing global scope (order in `index.html` matters; never duplicate a global function name).
- **User:** speaks Egyptian Arabic; all game UI/text/docs are English.

### Test hooks

- URL `?world=2` starts in the Old Market; `?gate=1` starts just before the market gate.
- `MARKET_SCORE` in `js/world.js` is `5` for testing → **set to `2000` before release**. `MARKET_CALM = 2.5`.
- Debug keys live in `js/debug.js` (separate script tag) → **remove its `<script>` before release**.
- Known harmless console error: `favicon.ico` 404.

## Current status: Stages 1–11 DONE (desert only)

> All stages 8-11 are done (desert stampede: Dino A, Dino B, Sand Worm, Scorpion).
>
> **Continue feature:** spend saved `loot.coins` (persistent `desertRunLoot`) to revive on game over: `CONTINUE_COSTS=[20,40,80]` in `js/continue.js`, max 3 per run, `CONTINUE_GRACE=0.9`, `CONTINUE_CLEAR=1.2`. Keeps score/dodge bonus, speed, storm/volcano/ostrich/stampede progress and sequence counters; breaks combo, cancels in-progress bonus, clears active hazards and warnings, `+N CONTINUE` tag. The game-over card now draws two explicit buttons (`OVER_CONTINUE_BTN`, `OVER_RESTART_BTN`): `CONTINUE - <cost>` (disabled/greyed when unaffordable or out of continues) and `NO - RESTART`. Click/tap those buttons to choose; `Space`/`↑`/`Enter`/Jump no longer continue or restart, `R` still restarts. Files: `js/continue.js` (loaded before `js/game.js`), `js/game.js`, `js/render.js`, `js/main.js`, `index.html`, `README.md`.

| Stage | Feature | Key files | Constants | Commit |
| --- | --- | --- | --- | --- |
| 1 | The Crazy Escape sequence (cracked jars to stomp + rolling boulder + existing jar/bird/awning) | `js/escape.js`, `js/market.js`, `js/assets.js` | `CRACKED_BOUNCE=-520`, `BOULDER_SIZE=44`, `BOULDER_ROLL=1.25`, `ESCAPE_EVERY=[3,5]` | `e057135` |
| 2 | Crazy Escape reward (8 coins → +100, banner, zoom/shake) | `js/reward.js` | `ESCAPE_BONUS=100`, `ESCAPE_COINS=8`, `BANNER_TIME=2.2`, `ZOOM_TIME=0.6` | `50a3a49` |
| 3 | Market vendor pushing cart from behind + warning system | `js/vendor.js`, `js/market.js`, `js/game.js`, `js/render.js`, `js/debug.js`, `index.html`, `README.md` | `VENDOR_*` in `js/vendor.js` | `9f9f791` |
| 4 | Horse cart chase from behind (bigger/faster second chaser kind + 2 sequences) | `assets/market/horse_cart.png`, `js/vendor.js`, `js/market.js`, `js/assets.js`, `js/render.js`, `js/debug.js`, `README.md` | `HORSE_*`, `CHASER_KINDS` in `js/vendor.js` | `7c66bcd` |
| 5 | Ground collapse (cracking road tiles → holes + falling debris + 2 sequences) | `assets/market/ground_cracks.png`, `ground_hole.png`, `debris.png`, `js/collapse.js`, `js/market.js`, `js/game.js`, `js/render.js`, `js/assets.js`, `js/debug.js`, `index.html`, `README.md` | `CRACK_*`, `HOLE_*`, `COLLAPSE_*`, `DEBRIS_*` in `js/collapse.js` | `46ada57` |
| 6 | Crazy mixed sequences (4 harder sequences mixing cracks, both chases, awning and obstacles) | `js/market.js`, `js/debug.js`, `README.md` | `CRAZY_EVERY=[4,6]` | `46a9b13` |
| 7 | Market cracked jars (3 smashable single-jar types + 3 normal sequences) | `assets/market/cracked_s.png`, `cracked_m.png`, `cracked_l.png`, `js/market.js`, `js/escape.js`, `js/stomp.js`, `js/hints.js`, `js/assets.js`, `README.md` | `smash: { coins, bounce, shards }` per kind in `MARKET_KINDS` | `fb8e1df` |
| 8 | Dinosaur A — Low Lunge (rear chase, `! LOW LUNGE !` + amber ground lane, `JUMP!` cue) + desert stampede framework | `assets/desert/dino_a_run.png`, `dino_a_roar.png`, `dino_a_lunge.png`, `js/stampede.js`, `js/game.js`, `js/world.js`, `js/storm.js`, `js/volcano.js`, `js/ostrich.js`, `js/render.js`, `js/assets.js`, `js/debug.js`, `index.html`, `README.md` | `STAMPEDE_SCORE=75`, `STAMPEDE_WAIT=[10,16]`, `DOUBLE_EVERY=[3,5]`, `DINO_A_*` in `js/stampede.js` | `782e3ab` |
| 9 | Dinosaur B — High Pounce (`DUCK!` / `CUT JUMP!` dynamic cue, violet arc, `high_pounce`, `one_two`) + rare **Double Predator Chase** (`double_chase`, `APEX SURVIVOR!` +150) | `assets/desert/dino_b_run.png`, `dino_b_crouch.png`, `dino_b_pounce.png`, `js/stampede.js`, `js/assets.js`, `js/debug.js`, `js/render.js`, `README.md` | `DINO_B_*`, `APEX_BONUS=150`, `APEX_BANNER=2.2` in `js/stampede.js`; `APEX_*` banner in `js/stampede.js` | `c482b2c` |
| 10 | Sand Worm — Ground Burst (rear lunge + world-scrolled mound → closing ring → pillar eruption, `JUMP!` twice) | `assets/desert/worm_lunge.png`, `worm_burst.png`, `sand_mound.png`, `js/stampede.js`, `js/assets.js`, `js/debug.js`, `README.md` | `WORM_*` in `js/stampede.js`; pillar hit max 46×82; `WORM_SECOND=1.75`, `WORM_BURST_LEAD=0.30` | `3ffbeb4` |
| 11 | Scorpion — Tail Strike (enters from ahead, holds, tail path 50/50: low = JUMP, high = DUCK / CUT JUMP) + hints — **DONE** | `assets/desert/scorpion_scuttle.png`, `scorpion_low.png`, `scorpion_high.png`, `js/stampede.js`, `js/assets.js`, `js/debug.js`, `js/hints.js`, `README.md` | `SC_*` in `js/stampede.js`; sequences `sting`, `twinsting`; debug `U` | pending |

### Stage 1–2 quick facts

- Escape is a rare sequence (`rare: true`, kept out of normal random pool): small jar → low bird → cracked jars → boulder → awning + high coins. Spawns after 3–5 normal sequences, never during a sandstorm.
- Reward requires all 8 coins (3 from cracked jars + 5 above awning). Fewer coins → `ALMOST!` banner, no bonus. Reduced motion: no zoom/shake.
- Assets: `market_cracked_jars`, `market_boulder`, `market_jar_shards`.

### Stage 3 quick facts (vendor chase)

- Separate **`chasers[]`** array, NOT in `obstacles`: vendor starts far left (`x < 0`) and moves right faster than the road. Each chaser: `{ x, warned, cued, passed }` where `x` = cart left edge.
- `sendVendor(centre)` converts a normal obstacle-centre position into the initial cart `x` using scroll speed `v = speed * max(.75, min(1, width/800))`.
- Constants in `js/vendor.js`: `VENDOR_H=52`, `VENDOR_W=86.5`, `VENDOR_REL=560`, `VENDOR_REF=60`, `VENDOR_HIT=[14,10,50,36]`, `VENDOR_WARN=1.4`, `VENDOR_CUE_X=-215`, `VENDOR_CUE_END=110`, `VENDOR_GAP=100`.
- Flow: warning panel `! VENDOR BEHIND !` + filling bar at top-left (x8,y44,212×52) → at `x >= VENDOR_CUE_X` cue beeps + panel `JUMP!` + big outlined `JUMP!` callout at `(DINO_X+150, 154)` → survives only if dino is airborne over cart. Jumping early/late or not jumping = game over (`hitVendor()`).
- Visuals: `vendor.png` (3 frames 82×112; frame 2 flipped to face right) drawn behind `cart.png` (173×104 → 86.5×52), bob, dust puffs, ground shadow. Reduced motion: no blink/pulse/bob.
- Global name gotcha: updater is `updateChasers(dt)` because `js/crowd.js` already defines `updateVendor` (background scenery vendor).
- Reset via `resetVendor()` called from `resetMarket()` (and `cleanRun()`).
- Two new normal sequences in `SEQUENCES` (`js/market.js`): `chase` = jar_s@0, vendor@1.7, clothesline@3.0, jar_m@3.95; `pursuit` = cage@0, vendor@1.8, cart@3.1. Total 10 sequences incl. `escape` after Stage 3 (12 after Stage 4).
- Wired in: `js/game.js` `step()` calls `updateChasers(dt)` after `updateEscape`, collision `hitSomething() || hitVendor()`; `js/render.js` draws `drawVendors()` after obstacles and `drawVendorWarning()` after loot HUD; hitbox view includes cart.

### Stage 4 quick facts (horse cart chase)

- Asset added: `assets/market/horse_cart.png` — 4-frame strip (1280×140, cells 320×140), cropped from `assets/New folder/input_file_5.png`; drawn at half size `160×70`. Key in `js/assets.js`: `market_horse_cart`.
- Chasers are now typed: `{ kind, x, warned, cued, passed }`, `kind` = `'vendor'` or `'horse_cart'`. Config table `CHASER_KINDS` in `js/vendor.js`; `sendChaser(kind, centre)` underlies `sendVendor(centre)` and `sendHorseCart(centre)`. `chaserBox(c)` returns the hitbox and is reused by `hitVendor()` and `render.js` `drawHitboxes()`.
- Horse constants in `js/vendor.js`: `HORSE_FRAMES=4`, `HORSE_FRAME_W=320`, `HORSE_FRAME_H=140`, `HORSE_W=160`, `HORSE_H=70`, `HORSE_REL=680`, `HORSE_REF=20`, `HORSE_HIT=[8,12,146,56]`, `HORSE_WARN=1.7`, `HORSE_CUE_X=-225`, `HORSE_CUE_END=160`, `HORSE_GAP=180`.
- Distinct feel: bigger/wider, 680 px/s relative speed (vendor 560), 1.7 s warning, `! HORSE CART BEHIND !` label (14px), 4 hoofbeat warning beeps, 3-beep cue, four-frame gallop animation, heavier dust and wider shadow. Reduced motion: single frozen gallop frame, no bob/blink/pulse.
- Two new normal sequences in `SEQUENCES` (`js/market.js`), total **12** incl. `escape`: `gallop` = jar_s@0, horse_cart@1.75, clothesline@3.35, jar_m+arc@4.3; `stampede` = cage@0, horse_cart@1.85, cart+arc@3.55.
- Debug key `C` plays `gallop` immediately. Tested at logical widths 916 and 1200: cue jump survives, no jump and early jump die at the cart, both sequences completable, reduced motion reload clean, key `9` cycles all 12 sequences, no JS exceptions.

### Stage 5 quick facts (ground collapse)

- Assets cropped into `assets/market/`: `ground_cracks.png` (3 frames, 432×300 cells, 1296×300 strip from `input_file_9.png`), `ground_hole.png` (470×405 from `input_file_10.png`), `debris.png` (6 cells 210×200: 4 stones + 2 planks, 1260×200 strip from `input_file_11.png`); keys `market_ground_cracks`, `market_ground_hole`, `market_debris` in `js/assets.js`.
- New module `js/collapse.js`: `collapseTile(centre)` pushes an obstacle `{ collapse: true, state: 'crack' | 'hole', t, fuse, hit: [] }`; crack fuse starts once the tile is in view (`x <= width - 20`), computed from available view time (`COLLAPSE_MIN=0.2`, `COLLAPSE_MAX=0.5`, `COLLAPSE_LEAD=0.55`). On collapse, hit becomes `[[20,0,60,18]]` at `GROUND-18` (jump over the hole), `fx.shake=0.16`, dust + 7 debris sprites fall; reduced motion: static crack frame, 3 debris, no spin, no shake.
- Drawing sizes: cracks 112×78 aligned near `GROUND-8`; hole 100×86 at `GROUND-2` (pit clipped by canvas bottom); hitbox covers hole opening.
- Two new normal sequences in `SEQUENCES` (`js/market.js`), total **14** incl. `escape`: `fissure` = cracks@0, jar_m@2.1, clothesline@3.05; `sinkhole` = jar_s@0, cracks@0.95, cart+arc@2.9.
- Wired: `js/game.js` `step()` calls `updateCollapse(dt, scroll)` after `updateEscape` (debris scrolls with road); `js/render.js` `drawObstacles` handles `o.collapse`, `draw()` calls `drawCollapseDebris()` after obstacles; `resetCollapse()` in `resetMarket()` and `cleanRun()`.
- Debug key `G` plays `fissure` immediately. Tested at logical width 916: jump over hole survives, no jump and late jump die, both new sequences completable end-to-end, key `9` cycles all 14 sequences, reduced-motion reload has no errors (shake stays <=0), no JS exceptions; screenshots verified crack warning, hole with debris, dino over hole, reduced hole.

### Stage 6 quick facts (crazy mixed sequences)

- Four new sequences flagged `crazy: true` (not `rare`) in `SEQUENCES` (`js/market.js`), total **18** incl. escape: `meltdown` (cracks@0, clothesline@1.2, vendor@2.2, jar_l+arc@3.65), `tremor` (jar_s@0, cracks@1.1, awning+high@2.85, horse_cart@4.75), `trample` (cage@0, horse_cart@1.8, cracks@3.5, jar_m+arc@5.15), `overdrive` (jar_s@0, vendor@1.7, cracks@3.3, horse_cart@5.05, clothesline@6.8).
- Selection: `sinceEscape` and `sinceCrazy` both count only normal sequences and each resets only on its own special (`CRAZY_EVERY=[4,6]`, 35% at 4, guaranteed by 6). Escape has priority if both due. Neither spawns during a storm. Normal pool excludes `rare` and `crazy`.
- `crazy` sequences do NOT call `startEscape()` or mark escape rewards; no new assets/constants beyond `CRAZY_EVERY`.
- Debug key `X` plays `meltdown` immediately. Tested at width 1300 (logical ~1200): autopilot survives all four, no-input dies in all four, key `9` cycles all 18, selection sim 600 picks (80 crazy, 110 escape, 0 specials in storm), reduced-motion reload survives `meltdown`/`overdrive`, no JS exceptions.

### Stage 7 quick facts (market cracked jars)

- Three new smashable market obstacle types in `MARKET_KINDS` (`js/market.js`): `cracked_s`, `cracked_m`, `cracked_l`, drawn from new assets `assets/market/cracked_s.png` (48×64), `cracked_m.png` (65×63), `cracked_l.png` (48×64), cut from the `cracked_jars.png` stack into single jars (small pot, medium jar, large handled jar); keys `market_cracked_s`, `market_cracked_m`, `market_cracked_l` in `js/assets.js`.
- `smash` config per kind: coins 1/2/3, bounce -440/-480/-520, shards 8/10/12; hitboxes use near-full sprite shares `[0.02, 0.04, 0.96, 0.92]`. `marketObstacle()` copies `breakable: true, coins, bounce, shards` onto the obstacle. `smashJars()` in `js/escape.js` now reads `jars.coins || 3`, `jars.shards || 10`, `jars.bounce || CRACKED_BOUNCE` so the escape stack is unchanged (3 coins, -520, 10 shards, `escapeRun.got += 3`).
- Stomp rule (`js/stomp.js` `hitSomething`): `o.breakable` behaves like dry/bird for duck+falling+fromAbove, and for breakable jars `fromAbove` accepts any falling contact (`top + h <= o.y + hy + hh`) so the small jars are easy to land on despite fast duck-fall; `smashJars` removes the jar, adds coins, spawns `jarShards` (frames from `jar_shards.png`), bounces and keeps the dodge combo. Side hits still kill. Hint `cracked` added to `js/hints.js`.
- Three new normal sequences in `SEQUENCES`, total **21** incl. escape (16 normal + 4 crazy + 1 rare): `smash` = cracked_s@0, cracked_m@1.3, cracked_l@2.6, clothesline@3.9; `kiln` = jar_s@0, cracked_m@1.0, clothesline@2.15, cracked_l+arc@3.2; `breakage` = cage@0, cracked_s@1.15, cracked_l@2.45, cart+arc@3.6. Spacing ≥1.15 s allows chaining stomps.
- Tested at width 1300: assets load, plain-jump autopilot clears all 3 sequences without smashing, no-input dies in each, stomp autopilot smashes every cracked jar in all 3 sequences with expected coins/shards, escape stack smash still gives 3 coins + `escapeRun.got=3`, key `9` cycles all 21, selection sim 800 picks shows all 3 new sequences >10 times, reduced-motion reload smashes all 3 cleanly, no JS exceptions.

### Stage 8 quick facts (desert stampede + Dino A Low Lunge)

- Assets cropped from the raw `assets/desert/dino_a_*.png` images into transparent exact strips: `dino_a_run.png` 1440×220 (4 frames), `dino_a_roar.png` 720×220 (2), `dino_a_lunge.png` 1080×220 (3); keys `desert_dino_a_run`, `desert_dino_a_roar`, `desert_dino_a_lunge` in `js/assets.js`; drawn at 180×110 from `GROUND - DINO_A_H + 4` (the source cell has 4 px empty under the feet).
- New module `js/stampede.js` loaded after `js/crowd.js` and before `js/game.js`: desert-only `STAMPEDE_SEQUENCES` (`low_lunge`: dino_a@1.70; `lunge_pair`: dino_a@1.70, dino_a@4.40), state `stampede` (`phase: ''|'clear'|'run'`, `wait`, `sinceDouble`, `last`, `seq`, `rumble`, `apex`, `forcePath`), `attackers[]`. Constants: `STAMPEDE_SCORE=75`, `STAMPEDE_WAIT=[10,16]`, `DOUBLE_EVERY=[3,5]`, `DINO_A_W=180`, `DINO_A_H=110`, `DINO_A_FRAMES={run:4,roar:2,lunge:3}`, `DINO_A_REL=600`, `DINO_A_WARN=1.15`, `DINO_A_LEAD=0.30`, `DINO_A_PASS=0.28`, `DINO_A_LAUNCH=0.45`, `DINO_A_START_X=DINO_X-DINO_A_W+20`, `DINO_A_END_X=DINO_X+190`, `DINO_A_HIT=[16,64,148,44]` (top 42 px above ground, bottom at the sand).
- Fairness: warning starts 1.45 s before the hit instant; jump on cue survives at widths 916/1200 and speeds 420/760; no jump, holding duck, late jump and jumps ≥0.35 s early die. The active hitbox overlaps the dino from about left 0.19 to left -0.06, so a jump 0.35 s before the cue lands inside it.
- Selection: first stampede of a run is always `low_lunge`; then a random normal sequence different from `last`; rare selection support (`DOUBLE_EVERY`) is ready but `double_chase` arrives in Stage 9. `stampedeBusy()` blocks `spawn()`, the `updateWorld()` market switch, and storm/volcano/ostrich starts; `step()` calls `updateStampede(dt, scroll)` after `updateChasers(dt)`; collision is `hitSomething() || hitVendor() || hitStampede()`.
- Visuals/HUD: `drawStampedeTelegraphs()` draws the amber ground line (dashed while warning, solid and bright on cue); `drawStampede()` draws run → roar → launch lunge → skid → run off with dust and ground shadow; `drawStampedeWarning()` draws the `! LOW LUNGE !` panel, fill bar and `JUMP!` cue/callout at `(DINO_X+150, 154)`; hidden in the market. `drawHitboxes()` shows active `stampedeBox()` hitboxes.
- Debug: `cleanRun()` calls `resetStampede()`; `cleanDesertRun()` = `cleanRun()` + force `world.phase='desert', mix=0` + `resetStampede()` + `stampede.wait=1e9`; `B` plays `low_lunge`, `Y` cycles all `STAMPEDE_SEQUENCES` (currently 2).
- Tested with release-like `MARKET_SCORE=2000`: natural start at score ≥75 after road clears, no stampede during storm/volcano/ostrich/market, guards hold, classic spawn and world switch resume after; reduced-motion reload survives cue and draws cleanly; no JS exceptions.

### Stage 9 quick facts (Dino B High Pounce + Double Predator Chase)

- Art prepared from the raw `assets/desert/dino_b_*.png` sheets into transparent exact strips (same 360×220 cells, feet baseline ~10 px empty at bottom, drawn at 180×110 from `GROUND - DINO_B_H + 4`): `dino_b_run.png` 1440×220 (4 frames), `dino_b_crouch.png` 720×220 (2), `dino_b_pounce.png` 1080×220 (3, frames bottom-aligned and lifted in code by `DINO_B_LIFT=45`); keys `desert_dino_b_run`, `desert_dino_b_crouch`, `desert_dino_b_pounce` in `js/assets.js`.
- `STAMPEDE_SEQUENCES` now 5 entries (4 normal + 1 rare): `high_pounce` (dino_b@1.60), `one_two` (dino_a@1.70, dino_b@4.50), `double_chase` rare (dino_a@1.70, dino_b@2.26, dino_a@3.25). Selection `DOUBLE_EVERY=[3,5]`: first stampede always `low_lunge`; rare appears after 3–5 normals (every 4th–6th stampede), resets on rare, normals never repeat back-to-back.
- Dino B constants: `DINO_B_W=180`, `DINO_B_H=110`, `DINO_B_FRAMES={run:4,crouch:2,pounce:3}`, `DINO_B_REL=760`, `DINO_B_WARN=1.05`, `DINO_B_LEAD=0.42`, `DINO_B_PASS=0.22`, `DINO_B_COIL=0.24`, `DINO_B_LAUNCH=0.62`, `DINO_B_LIFT=45`, `DINO_B_START_X=DINO_X-DINO_B_W+20`, `DINO_B_END_X=DINO_X+190`, `DINO_B_HIT=[16,-39,148,103]` → hitbox spans heights 42..145 above ground; `DINO_B_CLEAR=0.12`/`DINO_A_CLEAR=0.06` hand HUD ownership to the next attacker once a threat has fully passed (needed for the A→B→A overlaps).
- Flow: B runs/crouches behind with quick high yips, violet dashed overhead arc and `! HIGH POUNCE !` panel (violet fill); on cue it coils 0.24 s then leaps with lift 45 to `DINO_B_END_X` over 0.62 s, skids and runs off at 760. Cue panel/callout is `DUCK!` when grounded and `CUT JUMP!` while `y < 0`; cue is two triangle notes, landing kicks sand. Standing/not ducking or any full jump dies; ducking on the ground survives; jumping before/on cue then holding duck survives (tested jump offsets 0.05–0.6 s before cue, jump+immediate duck on cue, and A→B cut jump in Double Chase).
- Rare reward: when all `double_chase` attackers have passed alive, `finishApex()` runs once: `dodge.bonus += APEX_BONUS (150)`, `stampede.apex.banner = APEX_BANNER (2.2)`, `impact(1)` zoom/shake, 4 square notes, `persona.hop=0.6`. `drawApexBanner()` (called after `drawEscapeBanner()` in `render.js`) shows brown/amber banner `APEX SURVIVOR!` + `+150` + `Outran both predators`; reduced motion: no pop/zoom/shake. Bonus verified exactly +150 once at widths 916/1200 and speeds 420/760.
- Debug keys: `N` = `high_pounce`, `R` = `double_chase`; `Y` cycles all 5 stampede sequences; `B` = `low_lunge` unchanged. `cleanDesertRun()` resets stampede/apex as before.
- Tested 2026-12-24 at widths 916/1200 and speeds 420/760: all 5 sequences completable by autopilot, no-input dies in each attack, deterministic hitbox heights 42..145, HUD labels/cue text switch correctly, debug keys and Y cycle, reduced-motion reload survives high_pounce and double_chase with draw clean and no JS exceptions. Dino A regression (jump on cue survives, no-jump and 0.35 s early jump die) re-checked clean.

### Stage 10 quick facts (Sand Worm Ground Burst)

- Art cropped from the raw gray-background sheets into transparent exact strips: `worm_lunge.png` 1280×180 (4 frames, 320×180 cells), `worm_burst.png` 960×260 (4 frames, 240×260 cells), `sand_mound.png` 384×72 (3 frames, 128×72 cells); keys `desert_worm_lunge`, `desert_worm_burst`, `desert_sand_mound` in `js/assets.js`; all drawn at half size from `GROUND - H + 4` (4 px transparent bottom of source cell).
- `STAMPEDE_SEQUENCES` now 7 entries (6 normal + 1 rare): `sandtrap` (sandworm@2.00), `quicksand` (sandworm@2.00, sandworm@5.60); selection pool includes both, first stampede is still `low_lunge`, rare unchanged.
- Worm constants: `WORM_LUNGE={w:160,h:90,frames:4}`, `WORM_BURST={w:120,h:130,frames:4}`, `WORM_MOUND={w:64,h:36,frames:3}`, `WORM_REL=600`, `WORM_WARN=1.35`, `WORM_LEAD=0.30`, `WORM_PASS=0.28`, `WORM_SECOND=1.75`, `WORM_BURST_LEAD=0.30`, `WORM_BURST_HOLD=0.42`, `WORM_BURST_HIT=[14,0,46,82]`, `WORM_LAUNCH=0.45`, `WORM_LUNGE_HIT=[16,44,128,42]` (top 42 px above ground), `WORM_LUNGE_DIVE=0.42`, `WORM_BURST_WARN=1.17`.
- Attacker kind `sandworm`: beat 1 counts `left` from `at` to the rear hit (same low-lunge flow as Dino A, warning/hiss+rumble, amber ground line, `! SAND WORM !`, `JUMP!` cue, dive splash). Beat 2 stores world-scrolled `mx = DINO_X + speed*burstAt` at spawn and updates `tBurst=(mx-DINO_X)/scrollSpeed` each step, so acceleration/narrow screens keep the ring/cue aligned with the pillar; `stampedeBox()` gives lunge box `[x+16, drawY+44, 128, 42]` then pillar box `[mx+14, GROUND-82, 46, 82]` once cued until the hitbox clears the dino (`mx+60 < DINO_X+18`); pillar finishes at `tBurst <= -WORM_BURST_HOLD`.
- HUD/telegraphs: panel switches after beat 1 to `! BURST AHEAD !` with fill 0→1 over `WORM_BURST_WARN`, `JUMP!` at cue 2; amber ellipse centred on the mound (`mx+60`) closes radius 34→12 as cue 2 approaches and flashes solid at cue 2. Mound frames 0→1→2 before cue; burst frames 0→1→2→3 from cue through the 0.42 s hold; reduced motion uses static frames, static dashes, no bob/blink/pulse/shake/dust burst.
- Fairness tested at widths 916/1200 (+420 narrow autopilot) and speeds 420/760: jump on cue at beat 1 and beat 2 survives; no-input, holding duck, jumping only beat 1, late jump, and 0.35 s early jump on either beat die. Mound visible before cue 2: 1.59 s (916/420), 1.17 s (1200/760), 0.72 s (420/420). `sandtrap` and `quicksand` autopilot complete end-to-end; reduced-motion reload draws every frame with max shake 0 and no JS exceptions.
- Debug: `W` plays `sandtrap`; `Y` cycles all 7; `B`/`N`/`R` unchanged. Hitbox overlay picks up worm lunge/pillar automatically through `stampedeBox()`.

### Stage 11 quick facts (Scorpion Tail Strike)

- Art cropped into transparent exact strips: `scorpion_scuttle.png` 1600A-240 (4 frames, 400A-240 cells), `scorpion_low.png` 1200A-240 (3), `scorpion_high.png` 1200A-240 (3); keys `desert_scorpion_scuttle`, `desert_scorpion_low`, `desert_scorpion_high` in `js/assets.js`; all drawn at half size (200A-120) from `GROUND - SC_H + 4`.
- `STAMPEDE_SEQUENCES` now 9 entries (8 normal + 1 rare); `sting` (scorpion@2.50), `twinsting` (scorpion@2.50, scorpion@5.20).
- Scorpion constants: `SC_W=200`, `SC_H=120`, `SC_FRAMES={scuttle:4,low:3,high:3}`, `SC_HOLD_X=DINO_X+200`, `SC_WARN=1.00`, `SC_LEAD=0.32`, `SC_SWEEP=0.22`, `SC_CLEAR=0.11`; low hitbox top 44 px above ground (`SC_LOW_HIT`), high hitbox spans heights 42..145 above ground (`SC_HIGH_HIT`).
- Attacker kind `scorpion`: enters from the right at road speed, holds at `SC_HOLD_X`, rolls the tail path 50/50 (`stampede.forcePath` override), warns at `SC_WARN` with a skitter/stinger tell, cues at `SC_LEAD`, then sweeps its tail hitbox from `SC_HOLD_X+10` to `DINO_X-80` in `SC_SWEEP` seconds centred on the hit instant; afterwards it skitters off right at road speed + 220 px/s.
- HUD/telegraphs: both tails show the `! SCORPION TAIL STRIKE !` label (amber/violet panel by path); low tail cues `JUMP!`, high tail cues `DUCK!` / `CUT JUMP!` while airborne; low tail uses the amber ground line, high tail uses the violet overhead arc.
- Fairness (initial values, tune with the hitbox overlay and autopilot): low tail - jump survives, stand/duck die; high tail - duck survives, cut-jump + hold duck survives, any jump/standing dies.
- Hints for `lunge` and `pounce` (and the scorpion) added to `js/hints.js` with finders on `attackers`, slow=true.

| Key | Action |
| --- | --- |
| `0` | Play Crazy Escape immediately |
| `9` | Cycle all sequences one after another (21) |
| `X` | Play `meltdown` sequence immediately (crazy mix) |
| `V` | Play `chase` sequence immediately (vendor chase) |
| `C` | Play `gallop` sequence immediately (horse cart chase) |
| `G` | Play `fissure` sequence immediately (ground collapse) |
| `B` | Play `low_lunge` sequence immediately (Dino A Low Lunge) |
| `N` | Play `high_pounce` sequence immediately (Dino B High Pounce) |
| `W` | Play `sandtrap` sequence immediately (Sand Worm Ground Burst) |
| `R` | Play `double_chase` sequence immediately (rare Double Predator Chase) |
| `U` | Play `sting` sequence immediately (Scorpion Tail Strike) |
| `Y` | Cycle all desert stampede sequences (currently 9) |
| `8` | Jump to night |
| `1` | Sandstorm |
| `2` | Volcano (desert only) |
| `3`–`7` | Ostrich moves: tall, cut, hop, stomp, double |
| `H` | Show hitboxes |
| `P`/`Esc`, `A`, `S`, `T`, `Space`/`↑`, `↓` | Pause, achievements, sound, tutorial, jump, duck |

## File map (only what matters)

- `js/config.js` — tuning: `GRAVITY=2200`, `JUMP_VELOCITY=-720`, `GROUND=250`, `DINO_X=50`, `START_SPEED=420`, `MAX_SPEED=760`, `ACCELERATION=9`, `STEP=1/120`, hitboxes, sky, event levels.
- `js/game.js` — state, `reset()`, `jump()`, `spawn()`, `step(dt)`, collision order. **Step order:** storm/world/volcano → scroll → dust/dino/awnings/crowd/obstacles/market/escape/collapse/chasers/stampede/ostrich/stomp → `hitSomething() || hitVendor() || hitStampede()` → dodge/persona/loot/effects/reward.
- `js/world.js` — desert→market transition, `MARKET_SCORE`, `MARKET_CALM`, gate, test params.
- `js/market.js` — `MARKET_KINDS` hitboxes and `smash` configs (incl. cracked_s/m/l), `SEQUENCES` (data: `{ at, type }` seconds; types: market kinds, `bird`, `awning`, `arc`, `cut`, `high`, `vendor`, `horse_cart`, `chickens`, `cracks`, `cracked` stack; flags `rare`, `crazy`), `nextSequence()`, `spawnSequence()`, awnings, `resetMarket()`.
- `js/escape.js` — cracked jar stack + market cracked jars (`smashJars`), rolling boulder, shards. `js/reward.js` — `escapeRun`, `finishEscape`, `applyImpact`, banner.
- `js/collapse.js` — cracking road tiles (`collapseTile`), hole transition (`breakGround`), falling debris (`collapseDebris`), `resetCollapse`, `updateCollapse`, `drawCollapse`, `drawCollapseDebris`. Uses assets `ground_cracks.png` (3 frames), `ground_hole.png`, `debris.png` (6 frames).
- `js/vendor.js` — typed chasers (vendor + `horse_cart`), `CHASER_KINDS`, warning UI, `chaserBox`, `resetVendor`, `sendVendor`, `sendHorseCart`, `updateChasers`, `hitVendor`, `drawVendors`, `drawVendorWarning`.
- `js/stampede.js` — desert-only stampede framework + Dino A Low Lunge + Dino B High Pounce + Sand Worm Ground Burst + Scorpion Tail Strike: `STAMPEDE_SEQUENCES` (`low_lunge`, `lunge_pair`, `high_pounce`, `one_two`, rare `double_chase`, `sandtrap`, `quicksand`, `sting`, `twinsting`), `stampede` state (incl. `apex` banner/paid), `attackers`, selection (`DOUBLE_EVERY`), amber ground lane + violet overhead arc + worm closing ring telegraphs, Dino A run/roar/lunge, Dino B run/crouch/coil/pounce, Sand Worm lunge/mound/pillar, Scorpion tail sweep, `stampedeBox`, `hitStampede`, `finishApex`, `drawStampedeTelegraphs`, `drawStampede`, `drawStampedeWarning`, `drawApexBanner`.
- `js/crowd.js` — background market scenery only (chickens, vendor, townspeople); also defines `updateVendor`.
- `js/render.js` — drawing only; `drawHitboxes()`; respects `reducedMotion`.
- `js/assets.js` — `IMAGE_FILES` map (`market_*` → `assets/market/*`, `desert_*` → `assets/desert/*`). Add new images here + load before use.
- `js/audio.js` — `beep(f1,f2,dur,type,delay)`; `js/effects.js` — dust/shake; `js/collect.js` — coins/loot.
- `README.md` — player-facing feature docs (update each stage). `index.html` — script order.
- `docs/desert-stampede.md` — plan + art prompts for Stages 8–11 (desert stampede, sand worm, scorpion, rare Double Predator Chase).

## Desert Land — Stages 8-11 — DONE

Full design, constants, timing rules, tests and **all art prompts**: `docs/desert-stampede.md`. Everything here is **desert only** (`world.phase === 'desert'`, before the market) and never runs in the Old Market. Stage 8 done `782e3ab`, Stage 9 `c482b2c`, Stage 10 `3ffbeb4`, Stage 11 done (scorpion tail sweep).

| Stage | Feature | New assets (`assets/desert/`) | Key additions |
| --- | --- | --- | --- |
| 9 | Dinosaur B — High Pounce (`DUCK!` / `CUT JUMP!` in-air cue) + rare **Double Predator Chase** (A → B → A, cut jump, `APEX SURVIVOR!` +150) — **DONE** | `dino_b_run.png`, `dino_b_crouch.png`, `dino_b_pounce.png` | sequences `high_pounce`, `one_two`, rare `double_chase`; `DOUBLE_EVERY=[3,5]`; `APEX_BONUS=150`; debug `N`, `R` |
| 10 | Sand Worm — Ground Burst (rumble → rear lunge → dive → mound + closing ring ahead → pillar eruption) — **DONE** | `worm_lunge.png`, `worm_burst.png`, `sand_mound.png` | sequences `sandtrap`, `quicksand`; `WORM_*`; pillar hit max 46×82; debug `W` |
| 11 | Scorpion — Tail Strike (enters from ahead, holds, tail path 50/50: low = JUMP / high = DUCK · CUT JUMP) + hints, README, polish — **DONE** | `scorpion_scuttle.png`, `scorpion_low.png`, `scorpion_high.png` | sequences `sting`, `twinsting`; `SC_*`; debug `U` |

### Desert stampede quick facts (for whoever implements)

- **Desert only.** `STAMPEDE_SCORE=75`, `STAMPEDE_WAIT=[10,16]` s between shows, `DOUBLE_EVERY=[3,5]` normal stampedes before the rare one. First stampede of a run is `low_lunge`. Never during storm / volcano / ostrich / world switch / market; those events also do not start while `stampedeBusy()`.
- **Own system:** `STAMPEDE_SEQUENCES` + `attackers[]` + `stampede` state in `js/stampede.js` (not the market `SEQUENCES` / `obstacles`). A step's `at` = seconds until that attack's **hit instant** (time-based → fair at any speed). `step()` calls `updateStampede(dt, scroll)` after `updateChasers(dt)`; collision becomes `hitSomething() || hitVendor() || hitStampede()`.
- **Colour code:** amber = low danger → JUMP; violet = high danger → DUCK (CUT JUMP + DUCK if airborne). Every attack: rumble/growl → tell → HUD fill (`x8,y44,212×52`) → cue callout `(DINO_X+150,154)` → pass.
- **Hitbox rules:** low attacks top ≤ 44 px above ground; high attacks span ≈ 42..145 px above ground (duck top = 36, jump apex lowest point = 123.8 → jumping never dodges a high attack); worm pillar at most 46 wide × 82 high. Jump clearance window 0.07–0.58 s after jumping; cut jump from apex takes 0.207 s.
- **Rare (Stage 9):** `double_chase` steps `dino_a@1.70, dino_b@2.26, dino_a@3.25` (initial values). Survive → `finishApex()`: `dodge.bonus += APEX_BONUS (150)`, `APEX SURVIVOR!` banner (`APEX_BANNER=2.2`), `impact(1)` zoom/shake, 4-note fanfare.
- **Sequences:** 9 of 9 implemented (`low_lunge`, `lunge_pair`, `high_pounce`, `one_two`, rare `double_chase`, `sandtrap`, `quicksand`, `sting`, `twinsting`).
- Debug keys: `U` = `sting` (Shift+U forces the high tail via `stampede.forcePath`), `W` = `sandtrap`, `N` = `high_pounce`, `R` = `double_chase`; `Y` cycles all 9 `STAMPEDE_SEQUENCES`; `cleanRun()` calls `resetStampede()` and `cleanDesertRun()` forces desert.
- **Art status:** Stage 8/9/10 strips are cropped to the exact transparent strips (`dino_a_*`, `dino_b_*`, `worm_lunge.png`, `worm_burst.png`, `sand_mound.png`). Stage 11 scorpion strips are prepared (`scorpion_scuttle.png`, `scorpion_low.png`, `scorpion_high.png`); prompts, cell sizes and cropping checklist are in `docs/desert-stampede.md` §8. Code for Stage 11 is in `js/stampede.js`.

## Release prep (after Stages 8–11)

- **Before release:** `MARKET_SCORE = 2000`, remove the `js/debug.js` script tag, optional `favicon.ico`.

## Testing / conventions

- No Node. Python 3.14 with `requests` + `websocket-client` installed; headless Edge at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` driven via CDP. Temporary harness examples may exist at `%TEMP%\opencode\dino_test2.py`, `dino_test_large.py` (can be recreated; clean up `remote-debugging-port=933x` processes and stop the HTTP server after tests).
- Always verify: jump on cue survives, no jump / early jump dies, sequences completable end-to-end, key `9` cycles all sequences (currently 21), reduced-motion reload has no errors, no JS exceptions (ignore favicon 404).
- Logical widths: small ~1200, desktop ~916; scroll multiplier `max(.75, min(1, width/800))`; narrow screens have slower scroll.
- Commit style: `feat(Scope): ...` / `fix(Scope): ...`.
- When resuming: read this file, then only the files for the next stage. Do not rescan the whole repo.

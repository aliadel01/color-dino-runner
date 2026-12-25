# Analytics

Desert Run sends one anonymous row to Supabase for every crash (and for a run the
player leaves mid-game). It never sends personal data: no account, no email, no IP
stored by the game, just a random device id kept in this browser's `localStorage`
and a random run id.

## Setup (once)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](../supabase/schema.sql).
   It creates the `runs` table, an insert-only policy for `anon`, and the
   `run_summary` view (one row per run).
3. Open **Project Settings -> API** and copy:
   - **Project URL** into `SUPABASE_URL` in `js/analytics.js`
   - **publishable / anon key** into `SUPABASE_KEY` in `js/analytics.js`

   Never put the `service_role` / secret key in the game: it is public code.
4. Publish to GitHub Pages. Open the site, play one run, and check
   **Table Editor -> runs** in Supabase.

Until both values are filled in, tracking stays off and the game works normally.
`localhost`, `127.0.0.1` and `file://` never send anything, so local testing does
not pollute the data.

## What each row means

| Column | Meaning |
| --- | --- |
| `device_id` | Random UUID created once per browser profile and saved as `desertRunDeviceId` in `localStorage`. Clearing site data or using another browser/phone gives a new id. |
| `run_id` | Random UUID for one run. A new run gets a new id; **Continue keeps the same id**, so the run gets another row on the next crash. |
| `score` | Score at that crash. |
| `cause` | What ended the run (list below). `abandoned` = the tab was closed or left while the run was still alive. |
| `world` | `1` = Desert, `2` = Old Market (at the crash). |
| `duration_s` | Active play time of the run up to this crash in seconds. Pauses, tutorial time before the run, and time spent on the game-over card do not count. |
| `continues` | How many Continues had already been used in this run at this crash (0-3). |

Because Continue adds rows to the same `run_id`, a run's final score/duration/world
is the row with the highest score; `run_summary` already does that for you.

### Cause values

- `barrel`, `cluster`, `tall`, `dry_barrel`, `dry_cluster`, `dry_tall` - cacti
- `pterodactyl`
- `volcano_rock`, `volcano_rock_fly` - volcano rocks (ground and flying)
- `market_jar_s`, `market_jar_m`, `market_jar_l`, `market_cage`, `market_cart`,
  `market_clothesline`, `market_cracked_s`, `market_cracked_m`, `market_cracked_l`
- `cracked_jars` - Crazy Escape cracked jars
- `boulder` - Crazy Escape boulder
- `ground_hole` - collapsed road tile
- `vendor`, `horse_cart` - chases from behind
- `dino_a`, `dino_b` - raptor pounces in the stampede
- `sandworm`, `scorpion` - desert stampede attackers
- `abandoned` - player left the page mid-run
- `unknown` - fallback (should not normally happen)

## Useful queries

Run these in Supabase **SQL Editor**.

### Devices, runs, typical and best score

```sql
select count(*) as runs,
       count(distinct device_id) as devices,
       round(avg(final_score)) as avg_score,
       percentile_cont(0.5) within group (order by final_score) as median_score,
       max(final_score) as best_score,
       percentile_cont(0.5) within group (order by duration_s) as median_duration_s,
       count(*) filter (where max_world = 2) as runs_reached_market,
       count(*) filter (where continues > 0) as runs_used_continue,
       count(*) filter (where final_cause = 'abandoned') as runs_abandoned
from run_summary;
```

### What kills players

```sql
select cause,
       count(*) as crashes,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from runs
group by cause
order by crashes desc;
```

### Final death cause of each run, split by world

```sql
select max_world, final_cause, count(*) as runs
from run_summary
group by max_world, final_cause
order by max_world, runs desc;
```

### How far players get

```sql
select case
         when final_score < 100  then '0-99'
         when final_score < 250  then '100-249'
         when final_score < 500  then '250-499'
         when final_score < 1000 then '500-999'
         when final_score < 2000 then '1000-1999'
         else '2000+'
       end as score_band,
       count(*) as runs,
       count(distinct device_id) as devices
from run_summary
group by 1
order by min(final_score);
```

### Per device: how many runs, best score, days played (returning players)

```sql
select device_id,
       count(*) as runs,
       max(final_score) as best_score,
       max(max_world) as furthest_world,
       round(avg(final_score)) as avg_score,
       min(last_crash_at)::date as first_seen,
       max(last_crash_at)::date as last_seen,
       count(distinct last_crash_at::date) as days_played
from run_summary
group by device_id
order by runs desc;
```

### Daily activity

```sql
select created_at::date as day,
       count(distinct device_id) as devices,
       count(*) as crashes
from runs
group by 1
order by 1 desc;
```

### Continue behaviour

```sql
select continues, count(*) as crashes
from runs
group by continues
order by continues;
```

## Things to keep in mind

- "Device" means browser profile, not a person. Clearing site data, using
  incognito, or playing on another phone/browser counts as a new device.
- The key is public, so anyone can POST fake runs. Clean obvious outliers (for
  example `score > 10000` or impossible `duration_s`) before drawing conclusions.
- The game only sends data on a crash or when a run is left alive. Someone who
  opens the page and never starts a run is not counted.
- The site page includes a short note about the anonymous stats; keep it there
  if you change how tracking works.

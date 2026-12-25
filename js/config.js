// Tuning values. Change the feel of the game here.
const HEIGHT = 300, GROUND = 250, DINO_X = 50;
const GRAVITY = 2200, JUMP_VELOCITY = -720, DUCK_FALL_FACTOR = 2.5;
const START_SPEED = 420, MAX_SPEED = 760, ACCELERATION = 9;
const JUMP_BUFFER = 0.12;   // seconds a jump press is remembered before landing
const RETRY_DELAY = 0.5;    // seconds before a retry is accepted
const STEP = 1 / 120;       // fixed physics step
const MOON_WIDTH = 30;
const BEST_KEY = 'desertRunBest';

// Hitboxes are [x, y, width, height]
const CACTI = {
  barrel:  { h: 36, max: 3, hit: [[4, 6, 25, 30]] },
  cluster: { h: 48, max: 2, hit: [[12, 4, 14, 44], [3, 19, 29, 29]] },
  tall:    { h: 64, max: 1, hit: [[14, 3, 13, 61], [3, 13, 11, 20], [27, 23, 11, 20]] },
};
const BIRD = { w: 64, lifts: [52, 74, 84], hit: [[8, 19, 44, 16]] };

// One day/night cycle = 1000 points: [score, top color, bottom color]
const SKY = [
  [0, '#6a6fc4', '#ffc7a0'], [100, '#55b4ea', '#d5f0fb'], [350, '#55b4ea', '#d5f0fb'],
  [450, '#7a3f8f', '#ff9a52'], [550, '#1b0d3e', '#2e1d5c'], [850, '#1b0d3e', '#2e1d5c'],
  [1000, '#6a6fc4', '#ffc7a0'],
];

// Event levels: each event in a run uses the next row. The last row repeats.
const START_LEVEL = 0;   // event level offset (0 = every run starts at level 1)
// full: seconds of thick sand, gap: obstacle spacing, haze: sand opacity, react: seconds of clear view
const STORM_LEVELS = [
  { full: 7,  gap: 1.25, haze: 0.88, react: 0.68 },
  { full: 9,  gap: 1.15, haze: 0.93, react: 0.58 },
  { full: 11, gap: 1.05, haze: 0.97, react: 0.5 },
];
// end: event length, every: seconds between rocks, fly and pair: chances, space: smallest gap in seconds
const VOLCANO_LEVELS = [
  { end: 14, every: 1.05, fly: 0.25, pair: 0.2,  space: 0.85, stack: 0.2 },
  { end: 16, every: 0.92, fly: 0.32, pair: 0.35, space: 0.8,  stack: 0.3 },
  { end: 18, every: 0.82, fly: 0.4,  pair: 0.45, space: 0.75, stack: 0.4 },
];
const levelOf = (table, n) => table[Math.min(n, table.length - 1)];
const levelName = (table, n) => ' Lv ' + (Math.min(n, table.length - 1) + 1);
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

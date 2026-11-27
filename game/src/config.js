// Turkey Run: The Great Thanksgiving Escape — tuning and world constants.
// One clear job: every number the game balances on lives here, so tuning
// never means hunting through the physics, the spawner or the renderer.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 470;

export const TURKEY = {
  x: 180,
  width: 56,
  height: 64,
  slideHeight: 36,
  jumpVelocity: -950,
  gravity: 2100,
  doubleJump: true,
};

export const RUN = {
  startSpeed: 270,
  speedPerMetre: 0.09,
  maxSpeed: 540,
  dashMultiplier: 1.6,
  dashDrainPerSec: 55,
  dashRefillPerSec: 14,
  dashSmashMs: 500,
};

export const FARMER = {
  startGap: 120,
  maxGap: 140,
  hitClosesGap: 45,
  cleanStretchMetres: 150,
  cleanStretchOpensGap: 8,
  knifeThrowEverySec: 7,
  firstKnifeThrowAtSec: 9,
};

// The escape route: three places, each harder than the last. Reach the end
// of the kitchen and the forest gate opens: escaped.
export const ZONES = [
  { name: 'Farmyard', from: 0, to: 500, sky: ['#ffd9a0', '#ff9e5e'], ground: '#8a5a2b' },
  { name: 'The Barn', from: 500, to: 1000, sky: ['#f7b267', '#e07a4f'], ground: '#6e4520' },
  { name: 'The Kitchen', from: 1000, to: 1500, sky: ['#f2a65a', '#c96f3b'], ground: '#7c4a21' },
];
export const ESCAPE_DISTANCE = 1500;

export const SCORE = {
  perMetre: 1,
  corn: 50,
  pie: 100,
  feather: 250,
  smash: 25,
  hideBonus: 15,
};

export const SPAWN = {
  firstObstacleAt: 420,
  minGapPx: 340,
  maxGapPx: 520,
  cornChance: 0.55,
  pieChance: 0.12,
  featherChance: 0.05,
};

// How long a knife warns before it falls, and how fast it falls.
export const KNIFE = { warnSec: 0.65, fallSpeed: 1500, width: 14, height: 46 };

export const SHOTS = { startSeconds: 5, playSeconds: 26, endLimitSeconds: 600 };

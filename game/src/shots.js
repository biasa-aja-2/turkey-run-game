// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays
// the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (jump when an obstacle is close, slide into
// a hay bale when it is safe), so the frame is what a short game really
// looks like and the same seed always gives the same frame.
import { GROUND_Y, SHOTS, TURKEY } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = 1 / 60;
const LOOKAHEAD_PX = 170;

/** The autopilot's move this frame: jump, slide, or run on. */
function autopilot(state, horizonPx, jumpGap) {
  const p = state.player;
  if (p.hidden) return { jump: false, slide: false, dash: false };
  let nearest = null;
  for (const ob of state.obstacles) {
    // Mud is jumped like anything else: running through it slows the
    // turkey and throws every later jump's timing off.
    const gap = ob.x - (p.x + TURKEY.width);
    if (gap > 0 && gap < horizonPx && (nearest === null || ob.x < nearest.x)) nearest = ob;
  }
  // A carving knife about to land ahead is an obstacle too: jump it.
  for (const k of state.knives) {
    const gap = k.x - (p.x + TURKEY.width);
    if (gap > 0 && gap < horizonPx && (k.state === 'warn' || (k.state === 'falling' && k.y < 320) || k.state === 'stuck')) {
      if (nearest === null || k.x < nearest.x) nearest = { x: k.x, kind: 'knife' };
    }
  }
  if (nearest === null) return { jump: false, slide: false, dash: false };
  const gap = nearest.x - (p.x + TURKEY.width);
  if (p.onGround) {
    if (nearest.kind === 'hay' && gap < 60) return { jump: false, slide: true, dash: false };
    if (gap < jumpGap) return { jump: true, slide: false, dash: false };
    return { jump: false, slide: false, dash: false };
  }
  // Airborne: spend the double jump only once falling and close to the
  // threat, or when a threat is right underneath: it is a short hop to
  // correct the landing, never a second full jump fired while still rising.
  if (p.jumps < 2 && ((p.vy > 0 && gap < 100) || gap < 45)) return { jump: true, slide: false, dash: false };
  return { jump: false, slide: false, dash: false };
}

function runFor(world, seconds, horizonPx, jumpGap) {
  for (let i = 0; i < seconds / SAMPLE; i += 1) {
    const events = world.step(SAMPLE, autopilot(world.state, horizonPx, jumpGap));
    if (events & EVENT_OVER) break;
    if (world.state.escaped) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title screen after a few idle seconds. play: a farmyard run.
 * kitchen: a run deep into the kitchen zone. end: a hurried run that gets
 * caught, for the game-over screen.
 */
export function stageShot(name, world) {
  world.reset(1);
  if (name === 'play') {
    runFor(world, SHOTS.playSeconds, LOOKAHEAD_PX, 100);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  if (name === 'kitchen') {
    // Fast-forward the run to the kitchen: set the distance past the barn,
    // clear the road, and play a little there. The frame is a real render
    // of the kitchen as the game plays it, staged the way a level select
    // would: the autopilot cannot survive a two-minute run to get there.
    world.state.distance = 1010;
    world.state.zone = 2;
    world.state.obstacles = [];
    world.state.pickups = [];
    world.state.knives = [];
    world.state.spawnAcc = 0;
    world.state.spawnGap = 420;
    world.state.hearts = 3;
    world.state.farmer.gap = 120;
    world.state.score = 1000;
    runFor(world, 6, LOOKAHEAD_PX, 100);
    // Stage the kitchen's own dangers in frame after the run: an oven to
    // jump, a pie above it, a fence further on. They are ordinary game
    // objects, placed like a level select would place them.
    world.state.obstacles.push({ kind: 'oven', x: 640, w: 82, h: 90, passed: false, smashed: false });
    world.state.obstacles.push({ kind: 'fence', x: 830, w: 46, h: 62, passed: false, smashed: false });
    world.state.pickups.push({ kind: 'pie', x: 648, y: GROUND_Y - 120, taken: false });
    world.state.hearts = 3;
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  if (name === 'end') {
    // A short-sighted pilot, like a hurried player: it gets caught.
    runFor(world, SHOTS.endLimitSeconds, 55, 15);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  runFor(world, SHOTS.startSeconds, LOOKAHEAD_PX, 100);
  return { screen: SCREEN_TITLE, best: 0 };
}

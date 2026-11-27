// The game itself: state, physics, spawning, the farmer's chase, collisions
// and the three zones of the escape. Rendering lives in render.js, input in
// input.js; this file only decides what happens.
import { ESCAPE_DISTANCE, FARMER, GROUND_Y, KNIFE, RUN, SCORE, SPAWN, TURKEY, VIEW, ZONES } from './config.js';
import { makeRng, range } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_COIN = 2;
export const EVENT_FEATHER = 4;
export const EVENT_SMASH = 8;
export const EVENT_HIDE = 16;
export const EVENT_OVER = 32;
export const EVENT_ESCAPED = 64;
export const EVENT_KNIFE = 128;
export const EVENT_THROW = 256;

export function zoneAt(distance) {
  for (let i = ZONES.length - 1; i >= 0; i -= 1) {
    if (distance >= ZONES[i].from) return i;
  }
  return 0;
}

function obstacleKind(rng, zone) {
  const roll = rng();
  if (zone === 2) {
    if (roll < 0.3) return 'oven';
    if (roll < 0.5) return 'fence';
    if (roll < 0.68) return 'hay';
    if (roll < 0.84) return 'pumpkin';
    return 'mud';
  }
  if (zone === 1) {
    if (roll < 0.34) return 'fence';
    if (roll < 0.58) return 'hay';
    if (roll < 0.76) return 'pumpkin';
    if (roll < 0.9) return 'mud';
    return 'oven';
  }
  if (roll < 0.36) return 'fence';
  if (roll < 0.6) return 'hay';
  if (roll < 0.78) return 'mud';
  return 'pumpkin';
}

function obstacleSize(kind) {
  switch (kind) {
    case 'fence':
      return { w: 46, h: 62 };
    case 'hay':
      return { w: 66, h: 58 };
    case 'mud':
      return { w: 96, h: 14 };
    case 'oven':
      return { w: 82, h: 90 };
    case 'pumpkin':
      return { w: 54, h: 54 };
    default:
      return { w: 46, h: 60 };
  }
}

export function makeWorld(seed = 1) {
  const rng = makeRng(seed);
  const state = {
    seed,
    time: 0,
    distance: 0,
    score: 0,
    hearts: 3,
    speed: RUN.startSpeed,
    dash: 100,
    dashing: false,
    smashUntil: 0,
    slowUntil: 0,
    zone: 0,
    over: false,
    escaped: false,
    overReason: null,
    best: 0,
    player: {
      x: TURKEY.x,
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      jumps: 0,
      sliding: false,
      hidden: false,
      hideUntil: 0,
      hideCooldownUntil: 0,
      invincibleUntil: 0,
    },
    farmer: { gap: FARMER.startGap, throwingUntil: 0, searchingUntil: 0, throwIn: FARMER.firstKnifeThrowAtSec },
    obstacles: [],
    pickups: [],
    knives: [],
    floaters: [],
    spawnAcc: 0,
    spawnGap: SPAWN.firstObstacleAt,
    lastCleanMark: 0,
    mudHit: null,
  };

  function spawnObstacle(x) {
    const zone = zoneAt(state.distance);
    const kind = obstacleKind(rng, zone);
    const size = obstacleSize(kind);
    state.obstacles.push({ kind, x, w: size.w, h: size.h, passed: false, smashed: false });
    // A treat often rides the jump arc over an obstacle, or a line of corn
    // waits on the ground after it.
    const roll = rng();
    if (roll < SPAWN.cornChance) {
      const n = 2 + Math.floor(rng() * 2);
      for (let i = 0; i < n; i += 1) {
        state.pickups.push({ kind: 'corn', x: x + 10 + i * 34, y: GROUND_Y - 96 - (i === 1 ? 34 : 0), taken: false });
      }
    } else if (roll < SPAWN.cornChance + SPAWN.pieChance) {
      state.pickups.push({ kind: 'pie', x: x + 8, y: GROUND_Y - 110, taken: false });
    } else if (roll < SPAWN.cornChance + SPAWN.pieChance + SPAWN.featherChance) {
      state.pickups.push({ kind: 'feather', x: x + 8, y: GROUND_Y - 120, taken: false });
    }
  }

  function addFloater(x, y, text) {
    state.floaters.push({ x, y, text, ttl: 0.9 });
  }

  function hit(events, obstacle) {
    const p = state.player;
    if (state.time < p.invincibleUntil || state.time < state.smashUntil) {
      if (obstacle) {
        obstacle.smashed = true;
        state.score += SCORE.smash;
        addFloater(obstacle.x, GROUND_Y - 110, `+${SCORE.smash} SMASH!`);
        return events | EVENT_SMASH;
      }
      return events;
    }
    state.hearts -= 1;
    p.invincibleUntil = state.time + 1.2;
    state.farmer.gap = Math.max(0, state.farmer.gap - FARMER.hitClosesGap);
    addFloater(p.x, p.y - 90, 'OUCH!');
    let out = events | EVENT_HIT;
    if (state.hearts <= 0 || state.farmer.gap <= 0) {
      state.over = true;
      state.overReason = state.farmer.gap <= 0 && state.hearts > 0 ? 'caught' : 'caught';
      out |= EVENT_OVER;
    }
    return out;
  }

  function step(dt, input) {
    if (state.over || state.escaped) return 0;
    let events = 0;
    state.time += dt;
    const p = state.player;

    // Speed grows with distance; mud slows, dash multiplies.
    let speed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.distance * RUN.speedPerMetre);
    if (state.time < state.slowUntil) speed *= 0.7;
    const wantDash = input.dash && state.dash > 0;
    state.dashing = wantDash;
    if (wantDash) {
      speed *= RUN.dashMultiplier;
      state.dash = Math.max(0, state.dash - RUN.dashDrainPerSec * dt);
      state.smashUntil = state.time + RUN.dashSmashMs / 1000;
    } else {
      state.dash = Math.min(100, state.dash + RUN.dashRefillPerSec * dt);
    }
    state.speed = speed;

    // The farmer keeps pace off-screen left; a clean stretch wins a little room.
    if (state.distance - state.lastCleanMark >= FARMER.cleanStretchMetres) {
      state.lastCleanMark = state.distance;
      state.farmer.gap = Math.min(FARMER.maxGap, state.farmer.gap + FARMER.cleanStretchOpensGap);
    }

    // Hiding in a hay bale: the farmer stops, looks around, loses ground.
    if (p.hidden) {
      state.farmer.searchingUntil = state.time + 0.4;
      state.farmer.gap = Math.min(FARMER.maxGap, state.farmer.gap + 26 * dt);
      if (state.time >= p.hideUntil) p.hidden = false;
    }

    // Jump (with one double jump) and slide.
    if (input.jump) {
      if (p.onGround) {
        p.vy = TURKEY.jumpVelocity;
        p.onGround = false;
        p.jumps = 1;
        p.sliding = false;
      } else if (TURKEY.doubleJump && p.jumps < 2) {
        // The double jump is a short hop, a correction, not a second full
        // jump: it keeps the turkey's airtime short enough to react to the
        // next obstacle.
        p.vy = TURKEY.jumpVelocity * 0.78;
        p.jumps = 2;
      }
    }
    p.sliding = input.slide && p.onGround && !p.hidden;
    if (!p.onGround) {
      p.vy += TURKEY.gravity * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND_Y) {
        p.y = GROUND_Y;
        p.vy = 0;
        p.onGround = true;
        p.jumps = 0;
      }
    }

    const dx = speed * dt;
    state.distance += dx / 50;
    state.score += (dx / 50) * SCORE.perMetre;
    const zone = zoneAt(state.distance);
    if (zone !== state.zone) state.zone = zone;
    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      state.score += 500;
      return EVENT_ESCAPED;
    }

    // Spawn ahead so the road never runs dry: every few hundred pixels of
    // travel a new obstacle appears just off the right edge.
    state.spawnAcc += dx;
    if (state.spawnAcc >= state.spawnGap) {
      state.spawnAcc = 0;
      state.spawnGap = range(rng, SPAWN.minGapPx, SPAWN.maxGapPx) * (1 + (state.speed / RUN.maxSpeed) * 0.35);
      spawnObstacle(VIEW.width + 40);
    }

    // The farmer throws a carving knife from behind, on a timer.
    state.farmer.throwIn -= dt;
    if (state.farmer.throwIn <= 0) {
      state.farmer.throwIn = state.zone === 2 ? 5 : FARMER.knifeThrowEverySec;
      state.farmer.throwingUntil = state.time + 0.5;
      // Aim ahead of the turkey: the knife lands in front of it (it scrolls
      // left about a second's travel while it warns and falls), so the
      // player sees the warning, then jumps the knife once it sticks.
      const tx = p.x + 400 + rng() * 200;
      state.knives.push({ x: tx, y: -KNIFE.height, state: 'warn', timer: KNIFE.warnSec });
      events |= EVENT_THROW;
    }

    const px0 = p.x;
    const px1 = p.x + TURKEY.width;
    const pHeight = p.hidden ? 0 : p.sliding ? TURKEY.slideHeight : TURKEY.height;
    const py0 = p.y - pHeight;
    const py1 = p.y;

    // Obstacles scroll left, pumpkins roll faster.
    for (const ob of state.obstacles) {
      ob.x -= dx * (ob.kind === 'pumpkin' ? 1.2 : 1);
      if (ob.x + ob.w < -20 || ob.smashed) continue;
      if (ob.kind === 'mud') {
        if (!p.hidden && p.onGround && px1 > ob.x + 6 && px0 < ob.x + ob.w - 6 && state.mudHit !== ob) {
          state.mudHit = ob;
          state.slowUntil = state.time + 0.8;
          state.farmer.gap = Math.max(0, state.farmer.gap - 10);
          addFloater(p.x, p.y - 80, 'MUD!');
        }
        continue;
      }
      const oy0 = GROUND_Y - ob.h;
      const oy1 = GROUND_Y;
      const overlap = px1 > ob.x + 4 && px0 < ob.x + ob.w - 4 && py1 > oy0 + 4 && py0 < oy1;
      if (!overlap || p.hidden) continue;
      if (ob.kind === 'hay' && p.sliding && state.time >= p.hideCooldownUntil) {
        p.hidden = true;
        p.hideUntil = state.time + 1.2;
        p.hideCooldownUntil = state.time + 4;
        state.score += SCORE.hideBonus;
        addFloater(p.x, p.y - 100, `HIDDEN +${SCORE.hideBonus}`);
        events |= EVENT_HIDE;
        continue;
      }
      events = hit(events, ob);
      if (state.over) return events;
    }
    state.obstacles = state.obstacles.filter((ob) => ob.x + ob.w > -20 && !ob.smashed);

    // Knives: warn, fall, stick in the ground (jump over them), then fade.
    // They scroll left with the world, like everything else.
    for (const k of state.knives) {
      k.x -= dx;
      if (k.state === 'warn') {
        k.timer -= dt;
        if (k.timer <= 0) {
          k.state = 'falling';
          events |= EVENT_KNIFE;
        }
      } else if (k.state === 'falling') {
        k.y += KNIFE.fallSpeed * dt;
        if (k.y >= GROUND_Y - KNIFE.height) {
          k.y = GROUND_Y - KNIFE.height;
          k.state = 'stuck';
          k.timer = 1.4;
        }
        if (!p.hidden && px1 > k.x + 2 && px0 < k.x + KNIFE.width - 2 && py1 > k.y + 6 && py0 < k.y + KNIFE.height) {
          events = hit(events, null);
          k.state = 'stuck';
          k.timer = 1.4;
          if (state.over) return events;
        }
      } else {
        k.timer -= dt;
      }
    }
    state.knives = state.knives.filter((k) => k.state !== 'stuck' || k.timer > 0);

    // Pickups drift left with the world; the turkey gathers them.
    for (const pk of state.pickups) {
      pk.x -= dx;
      if (pk.taken || pk.x < -30) continue;
      const hitBox = 30;
      if (px1 > pk.x - hitBox && px0 < pk.x + hitBox && py1 > pk.y - hitBox && py0 < pk.y + hitBox) {
        pk.taken = true;
        if (pk.kind === 'corn') {
          state.score += SCORE.corn;
          addFloater(pk.x, pk.y - 20, `+${SCORE.corn}`);
          events |= EVENT_COIN;
        } else if (pk.kind === 'pie') {
          state.score += SCORE.pie;
          addFloater(pk.x, pk.y - 20, `+${SCORE.pie} PIE!`);
          events |= EVENT_COIN;
        } else {
          state.score += SCORE.feather;
          state.dash = 100;
          addFloater(pk.x, pk.y - 20, `+${SCORE.feather} GOLDEN FEATHER!`);
          events |= EVENT_FEATHER;
        }
      }
    }
    state.pickups = state.pickups.filter((pk) => !pk.taken && pk.x > -30);

    for (const f of state.floaters) {
      f.x -= dx;
      f.y -= 34 * dt;
      f.ttl -= dt;
    }
    state.floaters = state.floaters.filter((f) => f.ttl > 0);
    return events;
  }

  function reset(seed = 1) {
    const fresh = makeWorld(seed).state;
    Object.keys(state).forEach((k) => {
      state[k] = fresh[k];
    });
    state.best = fresh.best;
  }

  return { state, step, reset, zoneAt };
}

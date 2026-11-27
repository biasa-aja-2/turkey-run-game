// Turkey Run: The Great Thanksgiving Escape — entry point and game loop.
// One clear job: own the screens (title / play / pause / caught / escaped),
// feed input into the world, play the sounds its events ask for, and draw
// the frame. Rules live in world.js, pictures in render.js.
import { VIEW } from './config.js';
import { makeAudio } from './audio.js';
import { makeInput } from './input.js';
import { loadBest, saveBest } from './scores.js';
import { stageShot } from './shots.js';
import {
  SCREEN_ESCAPED,
  SCREEN_OVER,
  SCREEN_PAUSE,
  SCREEN_PLAY,
  SCREEN_TITLE,
  drawEscaped,
  drawOver,
  drawPause,
  drawTitle,
  drawWorld,
} from './render.js';
import {
  EVENT_COIN,
  EVENT_ESCAPED,
  EVENT_FEATHER,
  EVENT_HIDE,
  EVENT_HIT,
  EVENT_KNIFE,
  EVENT_OVER,
  EVENT_SMASH,
  EVENT_THROW,
  makeWorld,
} from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = makeAudio();
const input = makeInput(canvas);
const world = makeWorld(1);

let screen = SCREEN_TITLE;
let best = loadBest();
let lastTime = 0;
let shotBest = 0;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function startRun() {
  world.reset((Math.random() * 1e9) | 0);
  world.state.best = best;
  screen = SCREEN_PLAY;
  audio.unlock();
  audio.gobble();
  audio.startMusic();
}

function endRun(escaped) {
  best = saveBest(Math.floor(world.state.score));
  world.state.best = best;
  screen = escaped ? SCREEN_ESCAPED : SCREEN_OVER;
  audio.stopMusic();
  if (escaped) audio.escaped();
  else audio.caught();
}

function handleEvents(events) {
  if (events & EVENT_COIN) audio.coin();
  if (events & EVENT_FEATHER) audio.feather();
  if (events & EVENT_SMASH) audio.smash();
  if (events & EVENT_HIDE) audio.hide();
  if (events & EVENT_HIT) {
    audio.thud();
    audio.farmerYell();
  }
  if (events & EVENT_KNIFE) audio.knife();
  if (events & EVENT_THROW) audio.farmerYell();
  if (events & EVENT_ESCAPED) endRun(true);
  else if (events & EVENT_OVER) endRun(false);
}

function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0.016);
  lastTime = time;
  const pressed = input.consumePressed();
  const clicked = input.consumeClick();

  if (screen === SCREEN_TITLE) {
    if (input.jumpPressed(pressed) || clicked) startRun();
    drawTitle(ctx, best, audio.muted);
  } else if (screen === SCREEN_PLAY) {
    if (pressed.has('KeyP') || pressed.has('Escape')) {
      screen = SCREEN_PAUSE;
      audio.stopMusic();
    } else {
      const jump = input.jumpPressed(pressed) || clicked;
      const events = world.step(dt, {
        jump,
        slide: input.slideHeld(),
        dash: input.dashHeld(),
      });
      handleEvents(events);
    }
    drawWorld(ctx, world.state, audio.muted);
  } else if (screen === SCREEN_PAUSE) {
    if (pressed.has('KeyP') || pressed.has('Escape') || clicked) {
      screen = SCREEN_PLAY;
      audio.startMusic();
    }
    drawWorld(ctx, world.state, audio.muted);
    drawPause(ctx);
  } else if (screen === SCREEN_OVER) {
    if (pressed.has('KeyR') || clicked) startRun();
    drawWorld(ctx, world.state, audio.muted);
    drawOver(ctx, world.state, best);
  } else if (screen === SCREEN_ESCAPED) {
    if (pressed.has('KeyR') || clicked) startRun();
    drawWorld(ctx, world.state, audio.muted);
    drawEscaped(ctx, world.state, best);
  }

  if (pressed.has('KeyM')) {
    const muted = audio.toggleMute();
    if (!muted && screen === SCREEN_PLAY) audio.startMusic();
  }
  if (pressed.has('KeyR') && screen !== SCREEN_PLAY) startRun();
  window.requestAnimationFrame(frame);
}

// Screenshot scenes: ?shot=start|play|kitchen|end stages the real game and
// draws one frame, so a headless browser can capture the game as played.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  shotBest = staged.best;
  best = Math.max(best, shotBest);
  world.state.best = best;
  if (staged.screen === SCREEN_TITLE) drawTitle(ctx, best, audio.muted);
  else if (staged.screen === SCREEN_OVER) {
    drawWorld(ctx, world.state, audio.muted);
    drawOver(ctx, world.state, best);
  } else if (staged.screen === SCREEN_ESCAPED) {
    drawWorld(ctx, world.state, audio.muted);
    drawEscaped(ctx, world.state, best);
  } else {
    drawWorld(ctx, world.state, audio.muted);
  }
  document.title = `Turkey Run — ${shot}`;
} else {
  window.requestAnimationFrame(frame);
}

// A small handle for play-testing: the state the game is in right now.
window.__turkey = {
  get state() {
    return world.state;
  },
  get screen() {
    return screen;
  },
  start: startRun,
};

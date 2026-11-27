// Keyboard, mouse and touch input, in one place. The game polls this each
// frame; it never reads key events anywhere else. Click / tap jumps, and the
// on-screen buttons on the title and end screens are plain DOM buttons the
// game hands out through onButton callbacks.
export function makeInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let clickJump = false;

  function keyName(e) {
    return e.code || e.key;
  }

  window.addEventListener('keydown', (e) => {
    const name = keyName(e);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(name)) e.preventDefault();
    if (!e.repeat) pressed.add(name);
    keys.add(name);
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  window.addEventListener('blur', () => {
    keys.clear();
    pressed.clear();
  });

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    clickJump = true;
  });

  return {
    // Held keys, for steering that lasts while the key is down.
    down(name) {
      return keys.has(name);
    },
    // Keys pressed since the last frame was consumed.
    consumePressed() {
      const out = new Set(pressed);
      pressed.clear();
      return out;
    },
    consumeClick() {
      const out = clickJump;
      clickJump = false;
      return out;
    },
    jumpPressed(pressedSet) {
      return pressedSet.has('Space') || pressedSet.has('ArrowUp') || pressedSet.has('KeyW');
    },
    slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    dashHeld() {
      return keys.has('ShiftLeft') || keys.has('ShiftRight');
    },
  };
}

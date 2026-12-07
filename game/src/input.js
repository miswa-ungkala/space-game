// Lumen Drift — keyboard + mouse input. One object the loop reads each
// frame: { up, down, left, right, scan, chart, clicked: {x, y} | null }.
// No DOM at import time; attach() wires the listeners.
export function createInput() {
  const keys = new Set();
  const state = {
    up: false, down: false, left: false, right: false,
    scan: false, chart: false,
    clicked: null, // {x, y} in canvas pixels, consumed by main.js
    anyKey: false,
  };
  let attached = false;

  function update() {
    state.up = keys.has('ArrowUp') || keys.has('KeyW');
    state.down = keys.has('ArrowDown') || keys.has('KeyS');
    state.left = keys.has('ArrowLeft') || keys.has('KeyA');
    state.right = keys.has('ArrowRight') || keys.has('KeyD');
    state.scan = keys.has('Space');
    state.chart = keys.has('KeyE');
  }

  function attach(canvas) {
    if (attached) return;
    attached = true;
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keys.add(e.code);
      state.anyKey = true;
      update();
    });
    window.addEventListener('keyup', (e) => {
      keys.delete(e.code);
      update();
    });
    window.addEventListener('blur', () => {
      keys.clear();
      update();
    });
    canvas.addEventListener('mousedown', (e) => {
      const rect = canvas.getBoundingClientRect();
      state.clicked = {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      };
      state.anyKey = true;
    });
  }

  function consumeClick() {
    const c = state.clicked;
    state.clicked = null;
    return c;
  }

  return { state, attach, consumeClick, update };
}

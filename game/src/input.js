import { VIEW_W, VIEW_H } from './config.js';
import { createInputBuffer, pushBufferedAction } from './feel/input-buffer.js';

const GAME_KEYS = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Space', 'KeyF', 'KeyC', 'KeyQ', 'KeyE', 'KeyI', 'KeyR', 'KeyM', 'KeyV',
  'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6',
]);

export function createInput(canvas) {
  const keys = new Set();
  const buffer = createInputBuffer();
  let mouseX = VIEW_W * 0.62;
  let mouseY = VIEW_H * 0.45;
  let mouseLeft = false;
  let mouseRight = false;
  let clickEvents = [];
  let hotbarPress = -1;
  let toggleInventory = false;
  let restart = false;
  let toggleMute = false;
  let toggleCartography = false;

  window.addEventListener('keydown', (ev) => {
    if (GAME_KEYS.has(ev.code)) ev.preventDefault();
    if (ev.repeat) return;
    keys.add(ev.code);
    if (ev.code === 'Space') pushBufferedAction(buffer, 'melee');
    else if (ev.code === 'KeyF' || ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') pushBufferedAction(buffer, 'bolt');
    else if (ev.code === 'KeyC' || ev.code === 'KeyX') pushBufferedAction(buffer, 'dash');
    else if (ev.code === 'KeyQ') pushBufferedAction(buffer, 'flare');
    else if (ev.code === 'KeyE') pushBufferedAction(buffer, 'interact');
    else if (ev.code === 'KeyI' || ev.code === 'Tab') toggleInventory = true;
    else if (ev.code === 'KeyR') restart = true;
    else if (ev.code === 'KeyM') toggleMute = true;
    else if (ev.code === 'KeyV') toggleCartography = true;
    else if (ev.code.startsWith('Digit')) {
      const n = Number(ev.code.slice(5));
      if (n >= 1 && n <= 6) hotbarPress = n - 1;
    }
  });
  window.addEventListener('keyup', (ev) => keys.delete(ev.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((ev.clientX - rect.left) / rect.width) * VIEW_W;
    mouseY = ((ev.clientY - rect.top) / rect.height) * VIEW_H;
  });
  canvas.addEventListener('mousedown', (ev) => {
    ev.preventDefault();
    if (ev.button === 0) { mouseLeft = true; clickEvents.push('melee'); }
    if (ev.button === 2) { mouseRight = true; clickEvents.push('bolt'); }
  });
  window.addEventListener('mouseup', (ev) => {
    if (ev.button === 0) mouseLeft = false;
    if (ev.button === 2) mouseRight = false;
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  return {
    buffer,
    keys,
    get mouse() { return { x: mouseX, y: mouseY, left: mouseLeft, right: mouseRight }; },
    wish() {
      let x = 0;
      let y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      return { x, y };
    },
    takeClicks() {
      const out = clickEvents;
      clickEvents = [];
      return out;
    },
    takeHotbar() { const v = hotbarPress; hotbarPress = -1; return v; },
    takeInventory() { const v = toggleInventory; toggleInventory = false; return v; },
    takeRestart() { const v = restart; restart = false; return v; },
    takeMute() { const v = toggleMute; toggleMute = false; return v; },
    takeCartography() { const v = toggleCartography; toggleCartography = false; return v; },
    clearTransient() {
      clickEvents = [];
      hotbarPress = -1;
      toggleInventory = false;
      restart = false;
      toggleMute = false;
      toggleCartography = false;
    },
  };
}

import { PALETTE } from './config.js';
import { spawnPickupFeedback } from './feel/pickup-feedback.js';

export function createShrines(state) {
  const { map } = state;
  const shrines = [];
  for (let ty = 0; ty < map.h; ty += 1) {
    for (let tx = 0; tx < map.w; tx += 1) {
      const idx = ty * map.w + tx;
      if (map.tiles[idx] === 6) {
        shrines.push({ x: (tx + 0.5) * 32, y: (ty + 0.5) * 32, used: false, phase: (tx + ty) * 0.7 });
      }
    }
  }
  return shrines;
}

export function updateShrines(state, dt) {
  const p = state.player;
  for (const shrine of state.shrines) {
    shrine.phase += dt * 2;
    if (shrine.used) continue;
    if (Math.hypot(p.x - shrine.x, p.y - shrine.y) < 24) {
      shrine.used = true;
      p.hp = Math.min(p.maxHp, p.hp + 34);
      p.mana = p.maxMana;
      p.oil = Math.min(p.maxOil, p.oil + 50);
      spawnPickupFeedback(state, shrine.x, shrine.y - 14, 'SHRINE BLESSING', PALETTE.cyan);
      state.toasts.push({ text: 'Cold shrine: health, mana and lantern oil restored.', life: 2.6 });
    }
  }
}

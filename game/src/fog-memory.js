import { TILE } from './config.js';
import { hasLineOfSight } from './tiles.js';

export function createFog(map) {
  return {
    w: map.w,
    h: map.h,
    explored: new Uint8Array(map.w * map.h),
    visible: new Uint8Array(map.w * map.h),
  };
}

export function updateFog(state, radiusTiles = 8.2) {
  const { map, fog, player } = state;
  fog.visible.fill(0);
  const px = player.x;
  const py = player.y;
  const cx = Math.floor(px / TILE);
  const cy = Math.floor(py / TILE);
  const r = Math.ceil(radiusTiles);
  for (let ty = Math.max(0, cy - r); ty <= Math.min(map.h - 1, cy + r); ty += 1) {
    for (let tx = Math.max(0, cx - r); tx <= Math.min(map.w - 1, cx + r); tx += 1) {
      const wx = (tx + 0.5) * TILE;
      const wy = (ty + 0.5) * TILE;
      const dist = Math.hypot(wx - px, wy - py);
      if (dist > radiusTiles * TILE) continue;
      if (!hasLineOfSight(map, px, py, wx, wy, state.objective.vaultOpen)) continue;
      const idx = ty * map.w + tx;
      fog.visible[idx] = 1;
      fog.explored[idx] = 1;
    }
  }
}

export function revealRoom(fog, room) {
  for (let ty = room.y - 1; ty <= room.y + room.h; ty += 1) {
    for (let tx = room.x - 1; tx <= room.x + room.w; tx += 1) {
      if (tx < 0 || ty < 0 || tx >= fog.w || ty >= fog.h) continue;
      fog.explored[ty * fog.w + tx] = 1;
    }
  }
}

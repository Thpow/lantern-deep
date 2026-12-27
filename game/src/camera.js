import { VIEW_W, VIEW_H } from './config.js';

export function createCamera(frozen = false) {
  return { x: 0, y: 0, frozen, shakeX: 0, shakeY: 0 };
}

export function updateCamera(camera, targetX, targetY, shake, dt, worldBounds = null) {
  if (!camera.frozen) {
    const lerp = 1 - Math.exp(-9 * dt);
    camera.x += (targetX - VIEW_W / 2 - camera.x) * lerp;
    camera.y += (targetY - VIEW_H / 2 - camera.y) * lerp;
    if (worldBounds) {
      camera.x = Math.max(0, Math.min(worldBounds.w - VIEW_W, camera.x));
      camera.y = Math.max(0, Math.min(worldBounds.h - VIEW_H, camera.y));
    }
  }
  camera.shakeX = shake.x;
  camera.shakeY = shake.y;
}

export function centerCamera(camera, x, y) {
  camera.x = x - VIEW_W / 2;
  camera.y = y - VIEW_H / 2;
  camera.frozen = true;
}

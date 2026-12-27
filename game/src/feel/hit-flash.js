export function applyHitFlash(entity, duration = 0.14) {
  entity.hitFlash = Math.max(entity.hitFlash ?? 0, duration);
}

export function updateHitFlash(entity, dt) {
  if (entity.hitFlash > 0) entity.hitFlash = Math.max(0, entity.hitFlash - dt);
}

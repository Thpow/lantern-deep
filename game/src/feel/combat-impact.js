export function createCombatImpact() {
  return { hitstop: 0, shake: 0, flash: 0 };
}

export function registerCombatImpact(impact, { hitstop = 0, shake = 0, flash = 0 } = {}) {
  impact.hitstop = Math.max(impact.hitstop, hitstop);
  impact.shake = Math.max(impact.shake, shake);
  impact.flash = Math.max(impact.flash, flash);
}

export function applyKnockback(target, fromX, fromY, force) {
  const dx = target.x - fromX;
  const dy = target.y - fromY;
  const d = Math.hypot(dx, dy) || 1;
  target.vx = (target.vx ?? 0) + (dx / d) * force;
  target.vy = (target.vy ?? 0) + (dy / d) * force;
}

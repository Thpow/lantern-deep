export function createScreenShake() {
  return { magnitude: 0, x: 0, y: 0, phase: 0 };
}

export function addScreenShake(shake, amount) {
  shake.magnitude = Math.min(16, Math.max(shake.magnitude, amount));
}

export function updateScreenShake(shake, dt, rng) {
  if (shake.magnitude <= 0.05) {
    shake.magnitude = 0;
    shake.x = 0;
    shake.y = 0;
    return;
  }
  shake.phase += dt * 60;
  shake.x = (rng() * 2 - 1) * shake.magnitude;
  shake.y = (rng() * 2 - 1) * shake.magnitude;
  shake.magnitude *= Math.exp(-13 * dt);
}

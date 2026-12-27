export function createParticles() {
  return [];
}

export function spawnAmbientEmber(state, x, y, color) {
  state.particles.push({
    x, y,
    vx: (state.rng() - 0.5) * 18,
    vy: -14 - state.rng() * 22,
    life: 0.7 + state.rng() * 0.6,
    maxLife: 1.3,
    size: 1.5 + state.rng() * 2,
    color,
    kind: 'ember',
    gravity: -8,
  });
}

export function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.gravity ?? 0) * dt;
    p.vx *= Math.exp(-2.2 * dt);
  }
  if (state.particles.length > 260) state.particles = state.particles.filter((p) => p.life > 0);
}

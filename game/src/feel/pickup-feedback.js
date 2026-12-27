import { PALETTE } from '../config.js';

export function spawnPickupFeedback(state, x, y, label, color = PALETTE.gold) {
  state.particles.push({ x, y, vx: 0, vy: -24, life: 0.7, maxLife: 0.7, size: 3, color, kind: 'glint', gravity: 0 });
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2;
    state.particles.push({
      x, y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70,
      life: 0.38, maxLife: 0.38, size: 2.4, color, kind: 'spark', gravity: 30,
    });
  }
  state.damageNumbers.push({ x, y: y - 14, text: label, color, life: 1.0, maxLife: 1.0, size: 13, bold: true });
}

import { PALETTE } from './config.js';

export function applyLightReactions(state, monster, flareWasActive) {
  if (!state.flare.active || flareWasActive) return;
  const d = Math.hypot(monster.x - state.player.x, monster.y - state.player.y);
  if (d > state.flare.radius) return;
  const behavior = monster.def.behavior || monster.def.id;
  if (behavior === 'scuttle') {
    const a = Math.atan2(monster.y - state.player.y, monster.x - state.player.x);
    monster.vx += Math.cos(a) * 280;
    monster.vy += Math.sin(a) * 280;
    monster.flee = 1.1;
  } else if (behavior === 'phase') {
    monster.stagger = 1.5;
    monster.exposed = 2.4;
    const a = Math.atan2(monster.y - state.player.y, monster.x - state.player.x);
    monster.vx += Math.cos(a) * 220;
    monster.vy += Math.sin(a) * 220;
  } else if (behavior === 'lunge') {
    monster.enraged = 3.2;
    monster.stagger = 0.35;
  } else {
    monster.stagger = 0.85;
  }
  state.particles.push({
    x: monster.x, y: monster.y, vx: 0, vy: -20,
    life: 0.6, maxLife: 0.6, size: 4, color: PALETTE.cyan, kind: 'glint', gravity: 0,
  });
}

export function wraithVulnerable(state, monster) {
  if ((monster.def.behavior || monster.def.id) !== 'phase') return true;
  return state.flare.active > 0 || monster.exposed > 0;
}

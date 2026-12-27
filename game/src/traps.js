import { TILE, PALETTE } from './config.js';
import { tileAt } from './tiles.js';
import { spawnPickupFeedback } from './feel/pickup-feedback.js';
import { addScreenShake } from './feel/screen-shake.js';

export function createTraps(map, rng, floor) {
  const list = [];
  for (const c of map.trapCandidates) {
    if (rng() < 0.55 + floor * 0.08) {
      list.push({
        x: c.x, y: c.y,
        kind: rng() < 0.5 ? 'spike' : 'ember',
        revealed: false,
        armed: true,
        cooldown: 0,
        phase: rng() * 6,
      });
    }
  }
  return list;
}

export function updateTraps(state, dt) {
  const p = state.player;
  for (const trap of state.traps) {
    trap.phase += dt;
    if (trap.cooldown > 0) trap.cooldown -= dt;
    if (state.flare.active > 0) trap.revealed = true;
    if (trap.cooldown > 0 || !trap.armed) continue;
    const d = Math.hypot(trap.x - p.x, trap.y - p.y);
    if (d < 15) {
      trap.revealed = true;
      trap.cooldown = 2.4;
      const dmg = trap.kind === 'spike' ? 13 : 17;
      damagePlayer(state, dmg, trap.x, trap.y);
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        state.particles.push({
          x: trap.x, y: trap.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90,
          life: 0.35, maxLife: 0.35, size: 2.5,
          color: trap.kind === 'spike' ? PALETTE.bone : PALETTE.ember, kind: 'spark', gravity: 60,
        });
      }
    }
  }
}

export function damagePlayer(state, amount, fromX, fromY) {
  const p = state.player;
  if (p.invuln > 0 || state.screen !== 'play') return;
  const reduced = p.inventory.relics.includes('lanternWard') ? amount * 0.75 : amount;
  p.hp = Math.max(0, p.hp - reduced);
  p.invuln = 0.55;
  p.hitFlash = 0.18;
  state.stats.damageTaken += reduced;
  addScreenShake(state.shake, 5.5);
  state.damageNumbers.push({ x: p.x, y: p.y - 18, text: `-${Math.round(reduced)}`, color: PALETTE.crimson, life: 0.9, maxLife: 0.9, size: 18, bold: true });
  if (fromX !== undefined) {
    const a = Math.atan2(p.y - fromY, p.x - fromX);
    p.vx += Math.cos(a) * 170;
    p.vy += Math.sin(a) * 170;
  }
  if (p.hp <= 0) state.screen = 'dead';
}

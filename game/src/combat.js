import { WEAPONS, PALETTE } from './config.js';
import { hasRelic } from './inventory.js';
import { damageMonster } from './monsters.js';
import { hasLineOfSight } from './tiles.js';
import { addScreenShake } from './feel/screen-shake.js';
import { registerCombatImpact } from './feel/combat-impact.js';

export function startMeleeSwing(state) {
  const p = state.player;
  if (p.swing || p.dash || p.stamina < 6) return false;
  const w = WEAPONS[p.inventory.weapon];
  p.swing = { t: 0, dur: 0.26, angle: p.aim, arc: w.arc, range: w.range, damage: w.damage, hitIds: new Set() };
  p.stamina -= 6;
  state.stats.swings += 1;
  addScreenShake(state.shake, 1.6);
  return true;
}

export function updateMeleeSwing(state, dt) {
  const p = state.player;
  const swing = p.swing;
  if (!swing) return;
  swing.t += dt;
  if (swing.t > 0.04 && swing.t < 0.23) {
    for (const m of state.monsters) {
      if (m.dead || swing.hitIds.has(m.id)) continue;
      const dx = m.x - p.x;
      const dy = m.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > swing.range + m.radius) continue;
      let diff = Math.atan2(dy, dx) - swing.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > swing.arc / 2) continue;
      if (!hasLineOfSight(state.map, p.x, p.y, m.x, m.y, state.objective.vaultOpen)) continue;
      swing.hitIds.add(m.id);
      damageMonster(state, m, swing.damage, p.x, p.y, {
        knockback: 220,
        crit: swing.damage >= 42,
        burn: hasRelic(p, 'searingBrand'),
      });
      registerCombatImpact(state.impact, { hitstop: 0.045, shake: 5.5 });
      for (let i = 0; i < 9; i += 1) {
        const a = swing.angle + (state.rng() - 0.5) * swing.arc;
        const sp = 90 + state.rng() * 150;
        state.particles.push({
          x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 0.28 + state.rng() * 0.25, maxLife: 0.53, size: 2.5,
          color: i % 3 === 0 ? PALETTE.gold : PALETTE.ember, kind: 'spark', gravity: 40,
        });
      }
    }
    for (const proj of state.projectiles) {
      if (!proj.fromEnemy) continue;
      if (Math.hypot(proj.x - p.x, proj.y - p.y) < swing.range) {
        let diff = Math.atan2(proj.y - p.y, proj.x - p.x) - swing.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) < swing.arc / 2) proj.dead = true;
      }
    }
  }
  if (swing.t >= swing.dur) p.swing = null;
}

export function startDash(state, wishX, wishY) {
  const p = state.player;
  const cost = hasRelic(p, 'swiftBoots') ? 17 : 24;
  if (p.dash || p.dashCooldown > 0 || p.stamina < cost) return false;
  p.stamina -= cost;
  p.dashCooldown = 0.45;
  let dx = wishX;
  let dy = wishY;
  if (!dx && !dy) {
    dx = Math.cos(p.aim);
    dy = Math.sin(p.aim);
  }
  const len = Math.hypot(dx, dy) || 1;
  p.dash = { t: 0.18, dur: 0.18, dx: dx / len, dy: dy / len };
  p.invuln = Math.max(p.invuln, 0.22);
  for (let i = 0; i < 10; i += 1) {
    state.particles.push({
      x: p.x, y: p.y, vx: -dx / len * (30 + state.rng() * 60), vy: -dy / len * (30 + state.rng() * 60),
      life: 0.32, maxLife: 0.32, size: 2.5, color: PALETTE.cyan, kind: 'spark', gravity: 0,
    });
  }
  return true;
}

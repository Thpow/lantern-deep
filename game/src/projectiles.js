import { PALETTE, TILE } from './config.js';
import { WEAPONS } from './config.js';
import { hasRelic } from './inventory.js';
import { isSolidTile } from './tiles.js';
import { damageMonster } from './monsters.js';
import { damagePlayer } from './traps.js';
import { addScreenShake } from './feel/screen-shake.js';

export function fireEmberBolt(state) {
  const p = state.player;
  if (p.boltCooldown > 0 || p.mana < 8) return false;
  p.mana -= 8;
  p.boltCooldown = 0.28;
  state.stats.bolts += 1;
  const base = WEAPONS[p.inventory.weapon].damage * 0.55 + 8;
  const dmg = base + (hasRelic(p, 'pierceLance') ? 6 : 0);
  const spread = hasRelic(p, 'twinEmber') ? [-0.11, 0.11] : [0];
  for (const off of spread) {
    const a = p.aim + off;
    state.projectiles.push({
      x: p.x + Math.cos(a) * 15,
      y: p.y + Math.sin(a) * 15,
      vx: Math.cos(a) * 410,
      vy: Math.sin(a) * 410,
      radius: 5,
      damage: dmg,
      color: hasRelic(p, 'frostCharm') ? PALETTE.cyan : PALETTE.ember,
      fromEnemy: false,
      pierce: hasRelic(p, 'pierceLance') ? 2 : 0,
      slow: hasRelic(p, 'frostCharm'),
      burn: hasRelic(p, 'searingBrand'),
      hitIds: new Set(),
      life: 1.5,
    });
  }
  return true;
}

export function updateProjectiles(state, dt) {
  const p = state.player;
  for (const proj of state.projectiles) {
    if (proj.dead) continue;
    proj.life -= dt;
    if (proj.life <= 0) { proj.dead = true; continue; }
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    if (state.rng() < 0.45) {
      state.particles.push({
        x: proj.x, y: proj.y, vx: (state.rng() - 0.5) * 20, vy: (state.rng() - 0.5) * 20,
        life: 0.2, maxLife: 0.2, size: 2, color: proj.color, kind: 'ember', gravity: -10,
      });
    }
    const tx = Math.floor(proj.x / TILE);
    const ty = Math.floor(proj.y / TILE);
    if (isSolidTile(state.map, tx, ty, state.objective.vaultOpen)) {
      proj.dead = true;
      spawnBurst(state, proj.x, proj.y, proj.color, 6);
      continue;
    }
    if (proj.fromEnemy) {
      if (Math.hypot(proj.x - p.x, proj.y - p.y) < proj.radius + p.radius) {
        damagePlayer(state, proj.damage, proj.x, proj.y);
        proj.dead = true;
        spawnBurst(state, proj.x, proj.y, proj.color, 8);
      }
    } else {
      for (const m of state.monsters) {
        if (m.dead || proj.hitIds?.has(m.id)) continue;
        if (Math.hypot(proj.x - m.x, proj.y - m.y) < proj.radius + m.radius) {
          proj.hitIds?.add(m.id);
          damageMonster(state, m, proj.damage, proj.x, proj.y, {
            burn: proj.burn,
            slow: proj.slow,
            knockback: 70,
          });
          addScreenShake(state.shake, 2.2);
          spawnBurst(state, proj.x, proj.y, proj.color, 10);
          if (proj.pierce > 0) proj.pierce -= 1;
          else { proj.dead = true; break; }
        }
      }
    }
  }
  if (state.projectiles.length > 80) state.projectiles = state.projectiles.filter((pr) => !pr.dead);
}

function spawnBurst(state, x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    const a = state.rng() * Math.PI * 2;
    const sp = 40 + state.rng() * 110;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.3 + state.rng() * 0.2, maxLife: 0.5, size: 2.2,
      color, kind: 'spark', gravity: 30,
    });
  }
}

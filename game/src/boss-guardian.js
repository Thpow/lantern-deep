import { MONSTER_TYPES, PALETTE } from './config.js';
import { beginTelegraph, advanceTelegraph } from './feel/enemy-telegraphs.js';
import { updateHitFlash, applyHitFlash } from './feel/hit-flash.js';
import { damagePlayer } from './traps.js';
import { addScreenShake } from './feel/screen-shake.js';

export function createGuardian(state, x, y) {
  const def = MONSTER_TYPES.guardian;
  return {
    id: 900001,
    def,
    x, y, vx: 0, vy: 0,
    radius: def.radius,
    hp: def.hp, maxHp: def.hp,
    aim: 0, anim: 0,
    wanderAngle: 0, wanderTimer: 0,
    attackCooldown: 1.2,
    telegraph: null,
    stagger: 0, exposed: 0, enraged: 0, flee: 0, slow: 0, burn: 0, burnTick: 0,
    hitFlash: 0, dead: false, lunge: 0,
    phaseIndex: 0,
  };
}

export function updateGuardian(state, m, dt) {
  const p = state.player;
  m.anim += dt * 3;
  m.attackCooldown = Math.max(0, m.attackCooldown - dt);
  m.stagger = Math.max(0, m.stagger - dt);
  m.slow = Math.max(0, m.slow - dt);
  m.exposed = Math.max(0, m.exposed - dt);
  updateHitFlash(m, dt);

  const dx = p.x - m.x;
  const dy = p.y - m.y;
  const dist = Math.hypot(dx, dy) || 1;
  m.aim = Math.atan2(dy, dx);

  if (m.burn > 0) {
    m.burn -= dt;
    m.burnTick -= dt;
    if (m.burnTick <= 0) {
      m.burnTick = 0.5;
      m.hp -= 5;
    }
  }

  if (state.flare.active > 0 && m.stagger <= 0) m.stagger = 0.45;

  if (m.telegraph) {
    m.vx *= Math.exp(-8 * dt);
    m.vy *= Math.exp(-8 * dt);
    const kind = m.telegraph.kind;
    if (advanceTelegraph(m, dt)) resolveGuardianAttack(state, m, kind);
  } else if (m.stagger <= 0) {
    const speed = m.def.speed * (m.slow > 0 ? 0.5 : 1);
    if (dist > 95) {
      m.vx += (dx / dist) * 420 * dt;
      m.vy += (dy / dist) * 420 * dt;
    }
    const cur = Math.hypot(m.vx, m.vy);
    if (cur > speed) {
      m.vx = (m.vx / cur) * speed;
      m.vy = (m.vy / cur) * speed;
    }
    if (m.attackCooldown <= 0) {
      const slam = m.phaseIndex % 2 === 0;
      m.phaseIndex += 1;
      m.nextAttackKind = slam ? 'ring' : 'fan';
      beginTelegraph(m, slam ? 'ring' : 'fan', slam ? 0.95 : 0.8, {
        range: slam ? 118 : 230,
        angle: m.aim,
      });
    }
  } else {
    m.vx *= Math.exp(-4 * dt);
    m.vy *= Math.exp(-4 * dt);
  }

  m.x += m.vx * dt;
  m.y += m.vy * dt;
}

function resolveGuardianAttack(state, m, kind) {
  const p = state.player;
  const dist = Math.hypot(p.x - m.x, p.y - m.y);
  m.attackCooldown = 1.5;
  if (kind === 'ring') {
    addScreenShake(state.shake, 8);
    if (dist < 120) damagePlayer(state, m.def.damage, m.x, m.y);
    for (let i = 0; i < 22; i += 1) {
      const a = (i / 22) * Math.PI * 2;
      state.particles.push({
        x: m.x, y: m.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190,
        life: 0.5, maxLife: 0.5, size: 3.5, color: PALETTE.ember, kind: 'ember', gravity: 20,
      });
    }
  } else {
    for (let i = -2; i <= 2; i += 1) {
      const a = m.aim + i * 0.22;
      state.projectiles.push({
        x: m.x, y: m.y, vx: Math.cos(a) * 265, vy: Math.sin(a) * 265,
        radius: 7, damage: 14, color: PALETTE.ember, fromEnemy: true, life: 2.6,
      });
    }
  }
}

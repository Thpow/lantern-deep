import { TILE, MONSTER_TYPES, PALETTE } from './config.js';
import { randRange, pick } from './random.js';
import { moveCircleAgainstMap, hasLineOfSight } from './tiles.js';
import { beginTelegraph, advanceTelegraph } from './feel/enemy-telegraphs.js';
import { applyHitFlash, updateHitFlash } from './feel/hit-flash.js';
import { applyLightReactions } from './light-reactions.js';
import { damagePlayer } from './traps.js';
import { dropLootFromMonster } from './loot.js';
import { updateGuardian } from './boss-guardian.js';

let nextMonsterId = 1;

export function spawnMonster(state, typeId, x, y) {
  const def = MONSTER_TYPES[typeId];
  return {
    id: nextMonsterId++,
    def,
    x, y, vx: 0, vy: 0,
    radius: def.radius,
    hp: def.hp, maxHp: def.hp,
    aim: 0, anim: state.rng() * 6,
    wanderAngle: state.rng() * Math.PI * 2,
    wanderTimer: 0,
    attackCooldown: randRange(state.rng, 0.3, 1.1),
    telegraph: null,
    stagger: 0, exposed: 0, enraged: 0, flee: 0, slow: 0, burn: 0, burnTick: 0,
    hitFlash: 0, dead: false,
    lunge: 0,
  };
}

export function createMonsters(state, floor) {
  const list = [];
  const { map, rng } = state;
  const floorPools = [
    ['rat', 'rat', 'gloamBat', 'acolyte', 'imp', 'slime'],
    ['rat', 'cinderRat', 'gloamBat', 'acolyte', 'imp', 'slime', 'wraith'],
    ['cinderRat', 'gloamBat', 'acolyte', 'rustAcolyte', 'imp', 'ashImp', 'slime', 'wraith'],
    ['cinderRat', 'rustAcolyte', 'voidCaller', 'ashImp', 'slime', 'basaltBrute', 'wraith', 'gloomWraith'],
    ['gloamBat', 'rustAcolyte', 'voidCaller', 'ashImp', 'basaltBrute', 'basaltBrute', 'wraith', 'gloomWraith'],
    ['voidCaller', 'voidCaller', 'ashImp', 'basaltBrute', 'basaltBrute', 'gloomWraith', 'gloomWraith'],
  ];
  const pool = floorPools[Math.max(0, Math.min(floorPools.length - 1, floor - 1))];
  for (const room of map.rooms) {
    if (room === map.startRoom) continue;
    const count = randRange(rng, 1.2, 2.4) + floor * 0.35;
    for (let i = 0; i < Math.floor(count); i += 1) {
      const x = (room.x + 1 + rng() * (room.w - 2)) * TILE;
      const y = (room.y + 1 + rng() * (room.h - 2)) * TILE;
      const m = spawnMonster(state, pick(rng, pool), x, y);
      m.hp += (floor - 1) * 8;
      m.maxHp = m.hp;
      list.push(m);
    }
  }
  const start = map.startRoom;
  for (let i = 0; i < 2; i += 1) {
    const x = (start.x + (i === 0 ? 1.5 : start.w - 1.5)) * TILE;
    const y = (start.y + (i === 0 ? start.h - 1.5 : 1.5)) * TILE;
    list.push(spawnMonster(state, floor === 1 ? 'rat' : floor < 4 ? 'cinderRat' : 'gloamBat', x, y));
  }
  return list;
}

function steerToward(m, tx, ty, speed, dt, state) {
  const dx = tx - m.x;
  const dy = ty - m.y;
  const d = Math.hypot(dx, dy) || 1;
  const mult = (m.slow > 0 ? 0.5 : 1) * (m.enraged > 0 ? 1.35 : 1);
  const accel = 720 * mult;
  m.vx += (dx / d) * accel * dt;
  m.vy += (dy / d) * accel * dt;
  const sp = speed * mult;
  const cur = Math.hypot(m.vx, m.vy);
  if (cur > sp) {
    m.vx = (m.vx / cur) * sp;
    m.vy = (m.vy / cur) * sp;
  }
}

function damp(m, dt, rate = 6) {
  const k = Math.exp(-rate * dt);
  m.vx *= k;
  m.vy *= k;
}

export function updateMonsters(state, dt, flareWasActive) {
  const p = state.player;
  for (const m of state.monsters) {
    if (m.dead) continue;
    m.anim += dt * 6;
    m.stagger = Math.max(0, m.stagger - dt);
    m.exposed = Math.max(0, m.exposed - dt);
    m.enraged = Math.max(0, m.enraged - dt);
    m.flee = Math.max(0, m.flee - dt);
    m.slow = Math.max(0, m.slow - dt);
    m.attackCooldown = Math.max(0, m.attackCooldown - dt);
    if (m.burn > 0) {
      m.burn -= dt;
      m.burnTick -= dt;
      if (m.burnTick <= 0) {
        m.burnTick = 0.5;
        m.hp -= 5;
        state.damageNumbers.push({ x: m.x, y: m.y - m.radius - 4, text: '5', color: PALETTE.ember, life: 0.6, maxLife: 0.6, size: 12 });
      }
    }
    updateHitFlash(m, dt);
    applyLightReactions(state, m, flareWasActive);

    if (m.def.id === 'guardian') {
      updateGuardian(state, m, dt);
      if (m.hp <= 0) killMonster(state, m);
      continue;
    }

    const dx = p.x - m.x;
    const dy = p.y - m.y;
    const dist = Math.hypot(dx, dy) || 1;
    m.aim = Math.atan2(dy, dx);
    const sees = dist < 360 && hasLineOfSight(state.map, m.x, m.y, p.x, p.y, state.objective.vaultOpen);

    if (m.stagger > 0 || m.flee > 0) {
      damp(m, dt, 2.4);
    } else if (m.telegraph) {
      damp(m, dt, 8);
      if (advanceTelegraph(m, dt)) resolveMonsterAttack(state, m);
    } else {
      const behavior = m.def.behavior || m.def.id;
      if (m.flee > 0) {
        steerToward(m, m.x - dx, m.y - dy, m.def.speed * 1.4, dt, state);
      } else if (!sees) {
        m.wanderTimer -= dt;
        if (m.wanderTimer <= 0) {
          m.wanderAngle += randRange(state.rng, -1.6, 1.6);
          m.wanderTimer = randRange(state.rng, 0.6, 1.8);
        }
        steerToward(m, m.x + Math.cos(m.wanderAngle) * 40, m.y + Math.sin(m.wanderAngle) * 40, m.def.speed * 0.45, dt, state);
      } else if (behavior === 'caster') {
        if (dist < 130) steerToward(m, m.x - dx, m.y - dy, m.def.speed, dt, state);
        else if (dist > 220) steerToward(m, p.x, p.y, m.def.speed, dt, state);
        else {
          const strafe = Math.sin(m.anim * 0.4) > 0 ? 1 : -1;
          steerToward(m, m.x - dy / dist * 40 * strafe, m.y + dx / dist * 40 * strafe, m.def.speed * 0.6, dt, state);
        }
        if (m.attackCooldown <= 0 && dist < 250) beginTelegraph(m, 'line', m.def.telegraph, { angle: m.aim, range: 245 });
      } else if (behavior === 'lunge') {
        if (dist < 110 && m.attackCooldown <= 0) beginTelegraph(m, 'fan', m.def.telegraph, { angle: m.aim, range: 130 });
        else steerToward(m, p.x, p.y, m.def.speed, dt, state);
      } else {
        steerToward(m, p.x, p.y, m.def.speed, dt, state);
        if (dist < m.def.attackRange + 6 && m.attackCooldown <= 0) {
          beginTelegraph(m, 'ring', m.def.telegraph, { range: m.def.attackRange + 12 });
        }
      }
    }

    if (m.lunge > 0) {
      m.lunge -= dt;
      m.vx += Math.cos(m.aim) * 420 * dt;
      m.vy += Math.sin(m.aim) * 420 * dt;
      if (Math.hypot(m.x - p.x, m.y - p.y) < m.radius + p.radius + 4) {
        damagePlayer(state, m.def.damage, m.x, m.y);
      }
    }

    moveCircleAgainstMap(m, m.vx * dt, m.vy * dt, state.map, state.objective.vaultOpen);
    damp(m, dt, 2.6);

    if (dist < m.radius + p.radius - 2 && m.stagger <= 0 && m.telegraph === null) {
      damagePlayer(state, m.def.damage * 0.6, m.x, m.y);
    }
    if (m.hp <= 0) killMonster(state, m);
  }
  if (state.monsters.length > 90) state.monsters = state.monsters.filter((m) => !m.dead);
}

function resolveMonsterAttack(state, m) {
  const p = state.player;
  const dx = p.x - m.x;
  const dy = p.y - m.y;
  const d = Math.hypot(dx, dy);
  const behavior = m.def.behavior || m.def.id;
  m.attackCooldown = behavior === 'caster' ? 2.1 : 1.35;
  if (behavior === 'caster') {
    const a = Math.atan2(dy, dx);
    state.projectiles.push({
      x: m.x, y: m.y, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235,
      radius: 5, damage: m.def.damage, color: PALETTE.teal, fromEnemy: true, life: 2.4,
    });
  } else if (behavior === 'lunge') {
    m.lunge = 0.28;
    m.aim = Math.atan2(dy, dx);
  } else {
    if (d < m.def.attackRange + 14) damagePlayer(state, m.def.damage, m.x, m.y);
    if (behavior === 'ooze') {
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        state.particles.push({
          x: m.x, y: m.y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80,
          life: 0.45, maxLife: 0.45, size: 3, color: PALETTE.acid, kind: 'splash', gravity: 90,
        });
      }
    }
  }
}

export function damageMonster(state, monster, amount, fromX, fromY, opts = {}) {
  if (monster.dead) return;
  let dmg = amount;
  if ((monster.def.behavior || monster.def.id) === 'phase' && monster.exposed <= 0 && state.flare.active <= 0) dmg *= 0.3;
  monster.hp -= dmg;
  applyHitFlash(monster, 0.16);
  state.damageNumbers.push({
    x: monster.x + (state.rng() - 0.5) * 12,
    y: monster.y - monster.radius - 6,
    text: String(Math.round(dmg)),
    color: opts.crit ? PALETTE.gold : PALETTE.text,
    life: 0.85, maxLife: 0.85, size: opts.crit ? 19 : 15, bold: true,
  });
  if (opts.knockback) {
    const a = Math.atan2(monster.y - fromY, monster.x - fromX);
    monster.vx += Math.cos(a) * opts.knockback;
    monster.vy += Math.sin(a) * opts.knockback;
  }
  if (opts.burn) {
    monster.burn = 3;
    monster.burnTick = 0.4;
  }
  if (opts.slow) monster.slow = 2;
  state.stats.hits += 1;
  if (monster.hp <= 0) killMonster(state, monster);
}

export function killMonster(state, m) {
  if (m.dead) return;
  m.dead = true;
  state.stats.kills += 1;
  for (let i = 0; i < 16; i += 1) {
    const a = state.rng() * Math.PI * 2;
    const sp = 45 + state.rng() * 130;
    state.particles.push({
      x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.45 + state.rng() * 0.35, maxLife: 0.8, size: 2 + state.rng() * 3,
      color: i % 3 === 0 ? PALETTE.gold : m.def.accent, kind: 'ember', gravity: 40,
    });
  }
  dropLootFromMonster(state, m);
}

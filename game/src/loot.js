import { PALETTE, WEAPONS, RELICS } from './config.js';
import { spawnPickupFeedback } from './feel/pickup-feedback.js';
import { equipRelic, equipWeapon, hasRelic } from './inventory.js';

export function createPickup(kind, x, y, extra = {}) {
  const colors = {
    coin: PALETTE.gold,
    draught: '#ff405c',
    oil: PALETTE.amber,
    key: '#ffe27a',
    weapon: '#ff9b46',
    relic: PALETTE.teal,
    sigil: PALETTE.violet,
  };
  return { kind, x, y, color: colors[kind] ?? PALETTE.gold, phase: ((x * 0.13 + y * 0.07) % 6), taken: false, ...extra };
}

export function grantPickup(state, pickup) {
  const p = state.player;
  const inv = p.inventory;
  if (pickup.kind === 'coin') {
    const amount = pickup.amount ?? 5;
    inv.coins += amount;
    state.stats.coins += amount;
    spawnPickupFeedback(state, pickup.x, pickup.y, `+${amount}g`, PALETTE.gold);
  } else if (pickup.kind === 'draught') {
    inv.draught += 1;
    spawnPickupFeedback(state, pickup.x, pickup.y, '+1 DRAUGHT', '#ff6f88');
  } else if (pickup.kind === 'oil') {
    inv.oilFlask += 1;
    p.oil = Math.min(p.maxOil, p.oil + 22);
    spawnPickupFeedback(state, pickup.x, pickup.y, '+OIL', PALETTE.amber);
  } else if (pickup.kind === 'key') {
    inv.key += 1;
    spawnPickupFeedback(state, pickup.x, pickup.y, '+IRON KEY', '#ffe27a');
  } else if (pickup.kind === 'weapon') {
    const w = WEAPONS[pickup.id];
    equipWeapon(p, pickup.id);
    spawnPickupFeedback(state, pickup.x, pickup.y, w.name.toUpperCase(), w.color);
  } else if (pickup.kind === 'relic') {
    const r = RELICS[pickup.id];
    if (equipRelic(p, pickup.id)) spawnPickupFeedback(state, pickup.x, pickup.y, r.name.toUpperCase(), r.color);
    else {
      inv.coins += 25;
      spawnPickupFeedback(state, pickup.x, pickup.y, '+25g', PALETTE.gold);
    }
  } else if (pickup.kind === 'sigil') {
    inv.sigil = true;
    state.objective.sigilFound = true;
    spawnPickupFeedback(state, pickup.x, pickup.y, 'BEACON SIGIL!', PALETTE.violet);
  }
}

export function updatePickups(state, dt) {
  const p = state.player;
  const magnetRadius = hasRelic(p, 'gildedMoth') ? 74 : 46;
  const magnetPull = hasRelic(p, 'gildedMoth') ? 210 : 150;
  for (const item of state.pickups) {
    if (item.taken) continue;
    item.phase += dt * 3.4;
    const d = Math.hypot(item.x - p.x, item.y - p.y);
    if (d < magnetRadius) {
      const pull = (1 - d / magnetRadius) * magnetPull * dt;
      item.x += ((p.x - item.x) / (d || 1)) * pull;
      item.y += ((p.y - item.y) / (d || 1)) * pull;
    }
    if (d < 17) {
      item.taken = true;
      grantPickup(state, item);
    }
  }
  if (state.pickups.length > 180) state.pickups = state.pickups.filter((i) => !i.taken);
}

export function dropLootFromMonster(state, monster) {
  const def = monster.def;
  const rng = state.rng;
  const count = def.id === 'guardian' ? 8 : 1 + Math.floor(rng() * 2);
  for (let i = 0; i < count; i += 1) {
    const a = rng() * Math.PI * 2;
    state.pickups.push(createPickup('coin', monster.x + Math.cos(a) * 14, monster.y + Math.sin(a) * 14, { amount: Math.ceil(def.coins / count) }));
  }
  if (rng() < 0.14) state.pickups.push(createPickup('draught', monster.x + 8, monster.y - 8));
  if (rng() < 0.12) state.pickups.push(createPickup('oil', monster.x - 8, monster.y + 8));
}

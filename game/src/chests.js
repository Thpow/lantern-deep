import { PALETTE, RELICS } from './config.js';
import { createPickup, grantPickup } from './loot.js';
import { spawnPickupFeedback } from './feel/pickup-feedback.js';

export function createChests(state, rng) {
  const { map } = state;
  const chests = [];
  const vault = map.vaultRoom;
  chests.push({
    x: vault.center.x + 26,
    y: vault.center.y,
    opened: false,
    guaranteed: 'sigil',
    loot: ['relic', 'coin', 'draught'],
    phase: rng() * 5,
  });
  const others = map.rooms.filter((r) => r !== map.startRoom && r !== vault && r !== map.beaconRoom);
  for (let i = 0; i < Math.min(2, others.length); i += 1) {
    const r = others[i];
    const cx = (r.x + r.w / 2) * 32;
    const cy = (r.y + r.h / 2) * 32;
    chests.push({
      x: cx - 20,
      y: cy + 16,
      opened: false,
      guaranteed: i === 0 ? 'weapon' : 'relic',
      loot: ['coin', 'oil'],
      phase: rng() * 5,
    });
  }
  for (const c of chests) c.id = rng();
  return chests;
}

const RELIC_POOL = Object.keys(RELICS);
const WEAPON_POOL = ['cinderEdge', 'gloamcleaver', 'beaconEdge', 'sunforgeBrand'];

export function updateChests(state) {
  const p = state.player;
  for (const chest of state.chests) {
    if (chest.opened) continue;
    if (Math.hypot(p.x - chest.x, p.y - chest.y) > 28) continue;
    chest.opened = true;
    spawnPickupFeedback(state, chest.x, chest.y - 16, 'CHEST OPENED', PALETTE.gold);
    if (chest.guaranteed === 'sigil') {
      grantPickup(state, createPickup('sigil', chest.x, chest.y - 20));
      state.objective.sigilFound = true;
    } else if (chest.guaranteed === 'weapon') {
      const tier = Math.min(WEAPON_POOL.length - 1, state.floor - 1);
      grantPickup(state, createPickup('weapon', chest.x, chest.y - 20, { id: WEAPON_POOL[tier] }));
    } else if (chest.guaranteed === 'relic') {
      const id = RELIC_POOL[(Math.floor(chest.id * 97) + state.floor) % RELIC_POOL.length];
      grantPickup(state, createPickup('relic', chest.x, chest.y - 20, { id }));
    }
    for (const kind of chest.loot) {
      const a = (chest.id * 6 + state.pickups.length) % 6;
      const x = chest.x + Math.cos(a) * 18;
      const y = chest.y + Math.sin(a) * 18;
      if (kind === 'coin') state.pickups.push(createPickup('coin', x, y, { amount: 18 + state.floor * 8 }));
      else if (kind === 'draught') state.pickups.push(createPickup('draught', x, y));
      else state.pickups.push(createPickup('oil', x, y));
    }
  }
}

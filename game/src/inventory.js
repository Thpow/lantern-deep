import { WEAPONS, RELICS, PALETTE } from './config.js';
import { spawnPickupFeedback } from './feel/pickup-feedback.js';

export function createInventory() {
  return {
    weapon: 'rustyBlade',
    relics: [],
    draught: 2,
    oilFlask: 1,
    key: 0,
    coins: 0,
    sigil: false,
  };
}

export function hasRelic(player, id) {
  return player.inventory.relics.includes(id);
}

export function equipRelic(player, id) {
  if (!RELICS[id] || hasRelic(player, id)) return false;
  player.inventory.relics.push(id);
  return true;
}

export function equipWeapon(player, id) {
  if (!WEAPONS[id]) return false;
  player.inventory.weapon = id;
  return true;
}

export function hotbarSlots(player) {
  const inv = player.inventory;
  return [
    { key: '1', name: WEAPONS[inv.weapon].name, short: WEAPONS[inv.weapon].name.split(' ').pop(), icon: 'blade', color: WEAPONS[inv.weapon].color, count: '', desc: WEAPONS[inv.weapon].desc },
    { key: '2', name: 'Healing Draught', short: 'Draught', icon: 'draught', color: '#ff405c', count: String(inv.draught), desc: 'Restores 42 health.' },
    { key: '3', name: 'Ember Oil Flask', short: 'Oil Flask', icon: 'oil', color: PALETTE.amber, count: String(inv.oilFlask), desc: 'Refills 45 lantern oil.' },
    { key: '4', name: 'Iron Vault Key', short: 'Vault Key', icon: 'key', color: PALETTE.gold, count: String(inv.key), desc: 'Unlocks the sealed vault door.' },
    { key: '5', name: inv.relics[0] ? RELICS[inv.relics[0]].name : 'Relic Slot I', short: inv.relics[0] ? RELICS[inv.relics[0]].name.replace(' Charm', '').replace(' Lantern', '') : 'Relic I', icon: 'relic', color: inv.relics[0] ? RELICS[inv.relics[0]].color : '#4a5e72', count: '', desc: inv.relics[0] ? RELICS[inv.relics[0]].desc : 'Find a charm to alter blade or bolts.' },
    { key: '6', name: inv.relics[1] ? RELICS[inv.relics[1]].name : 'Relic Slot II', short: inv.relics[1] ? RELICS[inv.relics[1]].name.replace(' Charm', '').replace(' Lantern', '') : 'Relic II', icon: 'relic', color: inv.relics[1] ? RELICS[inv.relics[1]].color : '#4a5e72', count: '', desc: inv.relics[1] ? RELICS[inv.relics[1]].desc : 'Find a second charm to combine effects.' },
  ];
}

export function useHotbarSlot(state, index) {
  const p = state.player;
  const inv = p.inventory;
  if (index === 1) {
    if (inv.draught <= 0 || p.hp >= p.maxHp) return false;
    inv.draught -= 1;
    p.hp = Math.min(p.maxHp, p.hp + 42);
    spawnPickupFeedback(state, p.x, p.y - 12, '+42 HP', '#ff6f88');
    return true;
  }
  if (index === 2) {
    if (inv.oilFlask <= 0 || p.oil >= p.maxOil - 2) return false;
    inv.oilFlask -= 1;
    p.oil = Math.min(p.maxOil, p.oil + 45);
    spawnPickupFeedback(state, p.x, p.y - 12, '+45 OIL', PALETTE.gold);
    return true;
  }
  if (index === 3) {
    return tryUnlockVault(state);
  }
  return false;
}

export function tryUnlockVault(state) {
  const inv = state.player.inventory;
  if (state.objective.vaultOpen) return false;
  if (inv.key <= 0) {
    state.toasts.push({ text: 'No Iron Key — search the rooms for a key.', life: 2.2 });
    return false;
  }
  inv.key -= 1;
  state.objective.vaultOpen = true;
  spawnPickupFeedback(state, state.player.x, state.player.y - 16, 'VAULT UNLOCKED', PALETTE.gold);
  return true;
}

export function inventorySummary(player) {
  const inv = player.inventory;
  const items = [
    { name: WEAPONS[inv.weapon].name, desc: WEAPONS[inv.weapon].desc, color: WEAPONS[inv.weapon].color },
    ...inv.relics.map((id) => ({ name: RELICS[id].name, desc: RELICS[id].desc, color: RELICS[id].color })),
  ];
  return items;
}

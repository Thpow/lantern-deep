import { FLOOR_NAMES, TOTAL_FLOORS, PALETTE } from './config.js';

export function updateObjective(state) {
  const o = state.objective;
  const f = state.floor;
  const guardianAlive = state.monsters.some((m) => m.def.id === 'guardian');
  o.detail = 'Keys open vaults; relics change your blade and bolts.';
  o.zone = FLOOR_NAMES[Math.min(f - 1, TOTAL_FLOORS - 1)];
  if (f === TOTAL_FLOORS && o.beaconLit && guardianAlive) {
    o.title = 'Defeat the Gloamspire Guardian';
    o.hint = 'The final guardian wakes around the beacon.';
  } else if (o.beaconLit && f < TOTAL_FLOORS) {
    o.title = `Descend the Ember Stairs — floor ${f} of ${TOTAL_FLOORS}`;
    o.hint = 'The beacon burns. Step onto the glowing stairs.';
  } else if (o.beaconLit) {
    o.title = 'The Sunforge Beacon is relit';
    o.hint = 'The Gloamspire yields to your lantern.';
  } else if (!o.vaultOpen) {
    o.title = `Find the Iron Key — floor ${f} of ${TOTAL_FLOORS}`;
    o.hint = 'Search the rooms for a key, then unlock the sealed vault.';
  } else if (!o.sigilFound) {
    o.title = `Open the Vault Chest — floor ${f} of ${TOTAL_FLOORS}`;
    o.hint = 'The Beacon Sigil rests inside the vault chest.';
  } else {
    o.title = `Relight the Ember Beacon — floor ${f} of ${TOTAL_FLOORS}`;
    o.hint = 'Carry the sigil to the beacon in the farthest chamber.';
  }
  o.color = o.beaconLit ? PALETTE.acid : PALETTE.gold;
}

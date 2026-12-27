import {
  TILE, TILE_BEACON, TILE_STAIRS, TOTAL_FLOORS, PALETTE, WEAPONS, RELICS,
} from './config.js';
import { generateFloorMap, tileCenter } from './dungeon-gen.js';
import { createFog, revealRoom, updateFog } from './fog-memory.js';
import { createInventory } from './inventory.js';
import { createPickup } from './loot.js';
import { createShrines } from './shrines.js';
import { createChests } from './chests.js';
import { createTraps } from './traps.js';
import { createMonsters, spawnMonster } from './monsters.js';
import { createGuardian } from './boss-guardian.js';
import { updateObjective } from './objectives.js';
import { spawnPickupFeedback } from './feel/pickup-feedback.js';
import { addScreenShake } from './feel/screen-shake.js';

export function createPlayer(x, y, carry = null) {
  const inv = createInventory();
  if (carry) {
    if (carry.weapon) inv.weapon = carry.weapon;
    if (carry.relics) inv.relics = [...carry.relics];
    inv.draught = carry.draught ?? inv.draught;
    inv.oilFlask = carry.oilFlask ?? inv.oilFlask;
    inv.coins = carry.coins ?? inv.coins;
    inv.sigil = false;
    inv.key = 0;
  }
  return {
    x, y, vx: 0, vy: 0, radius: 10,
    hp: carry?.hp ?? 100, maxHp: 100,
    stamina: 100, maxStamina: 100,
    mana: 100, maxMana: 100,
    oil: 100, maxOil: 100,
    aim: 0, walk: 0, invuln: 0, hitFlash: 0,
    swing: null, boltCooldown: 0, dash: null, dashCooldown: 0,
    inventory: inv,
  };
}

export function populateFloor(state, floor, carry = null) {
  const rng = state.rng;
  const map = generateFloorMap(floor, rng);
  state.map = map;
  state.fog = createFog(map);
  state.player = createPlayer(map.start.x, map.start.y, carry);
  state.objective = {
    title: '', detail: '', hint: '', zone: '',
    beaconLit: false, sigilFound: false, vaultOpen: false,
  };
  state.pickups = [];
  state.telegraphs = [];
  state.projectiles = [];
  state.particles = [];
  state.damageNumbers = [];
  state.monsters = createMonsters(state, floor);
  state.chests = createChests(state, rng);
  state.traps = createTraps(map, rng, floor);
  state.shrines = createShrines(state);
  state.torches = map.torches;
  if (floor === TOTAL_FLOORS) {
    const c = tileCenter(Math.floor(map.beaconRoom.x + map.beaconRoom.w / 2) - 2, Math.floor(map.beaconRoom.y + map.beaconRoom.h / 2));
    state.monsters.push(createGuardian(state, c.x, c.y));
  }

  const roomCenter = (r) => ({ x: (r.x + r.w / 2) * TILE, y: (r.y + r.h / 2) * TILE });
  const keyRoom = map.rooms.find((r) => r !== map.startRoom && r !== map.vaultRoom && r !== map.beaconRoom)
    ?? map.rooms[1];
  const kc = roomCenter(keyRoom);
  state.pickups.push(createPickup('key', kc.x + 18, kc.y - 14));
  state.pickups.push(createPickup('draught', map.startRoom.center.x + 80, map.startRoom.center.y + 42));
  state.pickups.push(createPickup('oil', map.startRoom.center.x - 92, map.startRoom.center.y + 54));
  state.pickups.push(createPickup('coin', map.startRoom.center.x + 44, map.startRoom.center.y - 46, { amount: 9 }));
  state.pickups.push(createPickup('coin', map.startRoom.center.x - 52, map.startRoom.center.y - 40, { amount: 7 }));
  if (floor >= 2 && map.rooms[2]) {
    const rc = roomCenter(map.rooms[2]);
    state.pickups.push(createPickup('relic', rc.x - 24, rc.y + 12, { id: Object.keys(RELICS)[floor] }));
  }
  for (const room of map.rooms) {
    if (room === map.startRoom) continue;
    const n = 1 + Math.floor(rng() * 2);
    for (let i = 0; i < n; i += 1) {
      const x = (room.x + 1 + rng() * (room.w - 2)) * TILE;
      const y = (room.y + 1 + rng() * (room.h - 2)) * TILE;
      state.pickups.push(createPickup(rng() < 0.72 ? 'coin' : 'oil', x, y, { amount: 4 + floor * 2 }));
    }
  }
  updateFog(state, 7.5);
  updateObjective(state);
}

export function updateProgression(state) {
  const p = state.player;
  const { map } = state;
  const tx = Math.floor(p.x / TILE);
  const ty = Math.floor(p.y / TILE);

  if (!state.objective.vaultOpen && p.inventory.key > 0) {
    for (let y = ty - 2; y <= ty + 2; y += 1) {
      for (let x = tx - 2; x <= tx + 2; x += 1) {
        if (map.tiles[y * map.w + x] === 3) {
          p.inventory.key -= 1;
          state.objective.vaultOpen = true;
          spawnPickupFeedback(state, p.x, p.y - 14, 'VAULT UNLOCKED', PALETTE.gold);
          updateObjective(state);
          return;
        }
      }
    }
  }

  const onBeacon = Math.hypot(p.x - map.beacon.x, p.y - map.beacon.y) < 26;
  if (onBeacon && !state.objective.beaconLit && state.objective.sigilFound) {
    const bossAlive = state.monsters.some((m) => m.def.id === 'guardian');
    if (!bossAlive) {
      state.objective.beaconLit = true;
      revealRoom(state.fog, map.beaconRoom);
      spawnPickupFeedback(state, map.beacon.x, map.beacon.y - 22, 'BEACON RELIT!', PALETTE.gold);
      addScreenShake(state.shake, 7);
      for (let i = 0; i < 44; i += 1) {
        const a = (i / 44) * Math.PI * 2;
        state.particles.push({
          x: map.beacon.x, y: map.beacon.y,
          vx: Math.cos(a) * (80 + (i % 5) * 30), vy: Math.sin(a) * (80 + (i % 5) * 30) - 40,
          life: 1.1, maxLife: 1.1, size: 3, color: i % 2 ? PALETTE.gold : PALETTE.cyan, kind: 'ember', gravity: -15,
        });
      }
      updateObjective(state);
    }
  }

  const onStairs = Math.hypot(p.x - map.stairs.x, p.y - map.stairs.y) < 24;
  if (onStairs && state.objective.beaconLit) {
    if (state.floor < TOTAL_FLOORS) descendFloor(state);
    else state.screen = 'victory';
  }
  updateObjective(state);
}

export function descendFloor(state) {
  const p = state.player;
  const carry = {
    weapon: p.inventory.weapon,
    relics: [...p.inventory.relics],
    draught: p.inventory.draught,
    oilFlask: p.inventory.oilFlask,
    coins: p.inventory.coins,
    hp: Math.min(p.maxHp, p.hp + 30),
  };
  state.floor += 1;
  state.stats.floorsCleared += 1;
  state.entranceFlash = 1;
  populateFloor(state, state.floor, carry);
  state.toasts.push({ text: `Floor ${state.floor}: ${state.objective.zone}`, life: 3 });
}

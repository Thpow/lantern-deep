import { TILE, PALETTE, RELICS, TOTAL_FLOORS } from './config.js';
import { populateFloor } from './progression.js';
import { spawnMonster } from './monsters.js';
import { createPickup } from './loot.js';
import { unlockVaultTiles } from './tiles.js';
import { revealRoom, updateFog } from './fog-memory.js';
import { beginTelegraph } from './feel/enemy-telegraphs.js';
import { stepWorld } from './world.js';
import { centerCamera } from './camera.js';
import { updateObjective } from './objectives.js';
import { pushBufferedAction } from './feel/input-buffer.js';
import { lanternRadiusTiles } from './lantern-oil.js';

const SHOT_SEEDS = {
  cover: 20261226,
  inventory: 20261227,
  map: 20261228,
  combat: 20261229,
};

function setupBase(game, name, floor) {
  const state = game.state;
  state.rng = (awaitSeed(SHOT_SEEDS[name] ?? 20261226));
  state.floor = floor;
  state.shotMode = name;
  state.screen = 'play';
  state.paused = false;
  state.inventoryOpen = false;
  state.cartographyOpen = false;
  state.toasts = [];
  state.time = 2.4;
  state.entranceFlash = 0;
  state.tutorial = name === 'cover';
  populateFloor(state, floor);
  updateObjective(state);
  return state;
}

function awaitSeed(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function revealExplored(state, rooms) {
  for (const room of rooms) revealRoom(state.fog, room);
}

function placeMonstersInRoom(state, specs, centerX, centerY) {
  state.monsters = [];
  for (const s of specs) {
    const m = spawnMonster(state, s.type, centerX + s.dx, centerY + s.dy);
    m.aim = Math.atan2(centerY - m.y, centerX - m.x);
    m.anim = state.rng() * 6;
    m.wanderAngle = m.anim;
    if (s.telegraph) beginTelegraph(m, s.telegraph.kind, s.telegraph.dur, s.telegraph.extra ?? {});
    if (s.hpRatio) m.hp = Math.round(m.maxHp * s.hpRatio);
    state.monsters.push(m);
  }
}

function setGear(state, gear) {
  const inv = state.player.inventory;
  inv.weapon = gear.weapon;
  inv.relics = [...gear.relics];
  inv.draught = gear.draught;
  inv.oilFlask = gear.oilFlask;
  inv.key = gear.key;
  inv.coins = gear.coins;
  inv.sigil = true;
}

function placeLootCluster(state, cx, cy) {
  state.pickups = [
    createPickup('coin', cx - 96, cy + 46, { amount: 12 }),
    createPickup('coin', cx - 74, cy + 62, { amount: 9 }),
    createPickup('draught', cx - 52, cy + 74),
    createPickup('oil', cx + 66, cy + 70),
    createPickup('key', cx + 104, cy + 44),
    createPickup('relic', cx + 126, cy - 24, { id: 'frostCharm' }),
    createPickup('weapon', cx - 124, cy - 36, { id: 'gloamcleaver' }),
  ];
}

function runSteps(game, count, wish = { x: 0, y: 0 }) {
  for (let i = 0; i < count; i += 1) {
    stepWorld(game.state, wish, game.buffer, game.state.player.aim, 1 / 60, game.sound, game.shake, game.impact);
  }
}

function stageCover(game) {
  const state = setupBase(game, 'cover', 2);
  const c = state.map.start;
  state.player.x = c.x - 8;
  state.player.y = c.y + 6;
  state.player.aim = -0.45;
  setGear(state, { weapon: 'cinderEdge', relics: ['twinEmber', 'lanternWard'], draught: 3, oilFlask: 2, key: 1, coins: 47 });
  state.objective.vaultOpen = true;
  state.objective.sigilFound = true;
  state.objective.beaconLit = false;
  unlockVaultTiles(state.map);
  updateObjective(state);
  placeLootCluster(state, c.x, c.y);
  placeMonstersInRoom(state, [
    { type: 'imp', dx: 84, dy: -44, hpRatio: 0.76, telegraph: { kind: 'fan', dur: 0.9, extra: { range: 130, angle: 2.6 } } },
    { type: 'rat', dx: 52, dy: 18, hpRatio: 0.8 },
    { type: 'acolyte', dx: 172, dy: -70, hpRatio: 0.9, telegraph: { kind: 'line', dur: 1.0, extra: { range: 240, angle: 2.7 } } },
    { type: 'slime', dx: -108, dy: -60, hpRatio: 0.85 },
    { type: 'wraith', dx: 132, dy: 68, hpRatio: 0.7 },
    { type: 'imp', dx: -64, dy: 84, hpRatio: 0.66, telegraph: { kind: 'fan', dur: 1.1, extra: { range: 120, angle: 2.2 } } },
    { type: 'rat', dx: 24, dy: -92, hpRatio: 0.5 },
    { type: 'slime', dx: 196, dy: 8, hpRatio: 0.9 },
  ], c.x, c.y);
  const rooms = state.map.rooms;
  revealExplored(state, [
    ...rooms.slice(0, 8),
    state.map.beaconRoom,
    state.map.vaultRoom,
  ]);
  updateFog(state, lanternRadiusTiles(state));
  state.flare.active = 1.4;
  state.flare.cooldown = 1.8;
  state.flare.radius = 11 * 32;
  pushBufferedAction(game.buffer, 'melee');
  game.buffer.bolt = 0.05;
  runSteps(game, 4);
  state.toasts = [];
  state.camera.x = c.x - 480;
  state.camera.y = c.y - 270;
  centerCamera(state.camera, c.x, c.y);
  state.camera.shakeX = 0;
  state.camera.shakeY = 0;
  return state;
}

function stageInventory(game) {
  const state = setupBase(game, 'inventory', 2);
  const c = state.map.start;
  state.player.x = c.x;
  state.player.y = c.y;
  state.player.aim = -0.3;
  setGear(state, { weapon: 'sunforgeBrand', relics: Object.keys(RELICS), draught: 4, oilFlask: 2, key: 1, coins: 128 });
  state.objective.vaultOpen = true;
  state.objective.sigilFound = true;
  unlockVaultTiles(state.map);
  updateObjective(state);
  placeLootCluster(state, c.x, c.y);
  placeMonstersInRoom(state, [
    { type: 'imp', dx: 110, dy: -50 },
    { type: 'acolyte', dx: -130, dy: -60 },
    { type: 'wraith', dx: 140, dy: 66 },
    { type: 'rat', dx: -90, dy: 80 },
  ], c.x, c.y);
  revealExplored(state, [...state.map.rooms.slice(0, 10), state.map.beaconRoom, state.map.vaultRoom]);
  updateFog(state, 8.5);
  state.inventoryOpen = true;
  state.cartographyOpen = false;
  state.toasts = [];
  centerCamera(state.camera, c.x, c.y);
  return state;
}

function stageMap(game) {
  const state = setupBase(game, 'map', 2);
  const rooms = state.map.rooms;
  const junction = rooms[Math.min(4, rooms.length - 1)];
  const c = { x: (junction.x + junction.w / 2) * TILE, y: (junction.y + junction.h / 2) * TILE };
  state.player.x = c.x;
  state.player.y = c.y;
  state.player.aim = 0.6;
  setGear(state, { weapon: 'cinderEdge', relics: ['twinEmber', 'swiftBoots'], draught: 3, oilFlask: 2, key: 0, coins: 83 });
  state.objective.vaultOpen = true;
  state.objective.sigilFound = true;
  state.objective.beaconLit = true;
  unlockVaultTiles(state.map);
  updateObjective(state);
  state.pickups = [
    createPickup('coin', c.x + 42, c.y - 32, { amount: 14 }),
    createPickup('draught', c.x - 48, c.y + 34),
    createPickup('relic', c.x + 56, c.y + 42, { id: 'pierceLance' }),
    createPickup('key', c.x - 38, c.y - 46),
  ];
  placeMonstersInRoom(state, [
    { type: 'rat', dx: 96, dy: -28 },
    { type: 'slime', dx: -110, dy: 44 },
    { type: 'imp', dx: 60, dy: 64, hpRatio: 0.8 },
    { type: 'wraith', dx: -60, dy: -70, hpRatio: 0.75 },
  ], c.x, c.y);
  revealExplored(state, rooms);
  updateFog(state, 9);
  state.cartographyOpen = true;
  state.toasts = [];
  centerCamera(state.camera, c.x, c.y);
  return state;
}

function stageCombat(game) {
  const state = setupBase(game, 'combat', TOTAL_FLOORS);
  const c = state.map.start;
  state.player.x = c.x - 12;
  state.player.y = c.y + 8;
  state.player.aim = -0.18;
  setGear(state, { weapon: 'gloamcleaver', relics: ['twinEmber', 'searingBrand', 'frostCharm'], draught: 3, oilFlask: 2, key: 1, coins: 164 });
  state.objective.vaultOpen = true;
  state.objective.sigilFound = true;
  unlockVaultTiles(state.map);
  updateObjective(state);
  placeLootCluster(state, c.x, c.y);
  placeMonstersInRoom(state, [
    { type: 'imp', dx: 56, dy: -12, hpRatio: 0.58, telegraph: { kind: 'fan', dur: 1.1, extra: { range: 130, angle: 2.9 } } },
    { type: 'wraith', dx: 118, dy: 42, hpRatio: 0.64, telegraph: { kind: 'ring', dur: 1.2, extra: { range: 42 } } },
    { type: 'acolyte', dx: 178, dy: -78, hpRatio: 0.8, telegraph: { kind: 'line', dur: 1.1, extra: { range: 240, angle: 2.8 } } },
    { type: 'slime', dx: -96, dy: -68, hpRatio: 0.72 },
    { type: 'rat', dx: -78, dy: 72, hpRatio: 0.6 },
    { type: 'guardian', dx: 210, dy: 12, hpRatio: 0.55, telegraph: { kind: 'ring', dur: 1.3, extra: { range: 118 } } },
    { type: 'imp', dx: -132, dy: 30, hpRatio: 0.45, telegraph: { kind: 'fan', dur: 0.9, extra: { range: 110, angle: 2.4 } } },
    { type: 'acolyte', dx: -40, dy: -110, hpRatio: 0.85, telegraph: { kind: 'line', dur: 1.0, extra: { range: 220, angle: 2.5 } } },
    { type: 'slime', dx: 90, dy: 96, hpRatio: 0.7 },
    { type: 'rat', dx: 158, dy: -30, hpRatio: 0.55 },
  ], c.x, c.y);
  revealExplored(state, [...state.map.rooms.slice(0, 9), state.map.beaconRoom, state.map.vaultRoom]);
  updateFog(state, 10.5);
  state.flare.active = 1.2;
  state.flare.radius = 11 * 32;
  pushBufferedAction(game.buffer, 'melee');
  pushBufferedAction(game.buffer, 'bolt');
  runSteps(game, 5);
  state.toasts = [];
  centerCamera(state.camera, c.x, c.y);
  state.camera.shakeX = 0;
  state.camera.shakeY = 0;
  return state;
}

export function stageShot(name, game) {
  const key = name === 'finale' ? 'inventory' : name;
  if (key === 'inventory') return stageInventory(game);
  if (key === 'map') return stageMap(game);
  if (key === 'combat') return stageCombat(game);
  return stageCover(game);
}

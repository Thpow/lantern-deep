export const VIEW_W = 960;
export const VIEW_H = 540;
export const TILE = 32;
export const STEP = 1 / 60;
export const TOTAL_FLOORS = 6;

export const TILE_WALL = 0;
export const TILE_FLOOR = 1;
export const TILE_DOOR = 2;
export const TILE_LOCKED = 3;
export const TILE_STAIRS = 4;
export const TILE_BEACON = 5;
export const TILE_SHRINE = 6;
export const TILE_TRAP = 7;
export const TILE_PILLAR = 8;

export const BLOCKING = new Set([TILE_WALL, TILE_PILLAR, TILE_LOCKED]);

export const PALETTE = {
  void: '#070b14',
  wallDark: '#162130',
  wallFace: '#243447',
  wallTop: '#3c5066',
  wallEdge: '#5a7188',
  floorA: '#253344',
  floorB: '#2b3a4c',
  floorC: '#324354',
  grout: '#172230',
  amber: '#ffb44d',
  ember: '#ff7a2f',
  gold: '#ffd873',
  teal: '#49d9d0',
  cyan: '#7ef0ea',
  violet: '#b57bff',
  crimson: '#ff405c',
  bone: '#e9e2c9',
  acid: '#8ce34f',
  ink: '#0b111c',
  panel: 'rgba(10, 17, 29, 0.88)',
  panelEdge: '#5d7288',
  text: '#f3e6c8',
  dim: '#93a7b8',
};

export const PLAYER_BASE = {
  radius: 10,
  maxHp: 100,
  maxStamina: 100,
  maxMana: 100,
  maxOil: 100,
  speed: 168,
  meleeDamage: 20,
  meleeRange: 56,
  meleeArc: 1.9,
  boltDamage: 16,
  boltSpeed: 400,
};

export const WEAPONS = {
  rustyBlade: { id: 'rustyBlade', name: 'Rusty Lantern-Blade', damage: 20, range: 56, arc: 1.9, color: '#d8b183', desc: 'A scratched iron blade. Reliable, honest cuts.' },
  cinderEdge: { id: 'cinderEdge', name: 'Cinder Edge', damage: 30, range: 62, arc: 2.05, color: '#ff9b46', desc: 'Forged in the first beacon. +10 melee damage, wider sweep.' },
  gloamcleaver: { id: 'gloamcleaver', name: 'Gloamcleaver', damage: 42, range: 70, arc: 2.3, color: '#7ef0ea', desc: 'Heavy beacon-steel. +22 damage, broad sweeping arc.' },
  beaconEdge: { id: 'beaconEdge', name: 'Beacon Edge', damage: 54, range: 74, arc: 2.4, color: '#ffd873', desc: 'The last lantern-smith’s masterpiece. Devastating reach.' },
  sunforgeBrand: { id: 'sunforgeBrand', name: 'Sunforge Brand', damage: 66, range: 78, arc: 2.55, color: '#fff0b0', desc: 'A white-hot brand reforged from six beacon embers. Enormous sweeping cuts.' },
};

export const RELICS = {
  twinEmber: { id: 'twinEmber', name: 'Twin Ember Charm', color: '#ff9b46', desc: 'Ember bolts fire as a spread of two.' },
  pierceLance: { id: 'pierceLance', name: 'Pierce Lance', color: '#ffd873', desc: 'Bolts pierce through monsters and gain +6 damage.' },
  frostCharm: { id: 'frostCharm', name: 'Gloamfrost Charm', color: '#7ef0ea', desc: 'Bolts chill and slow monsters by half for 2 s.' },
  searingBrand: { id: 'searingBrand', name: 'Searing Brand', color: '#ff405c', desc: 'Hits ignite monsters for 3 s of burning damage.' },
  lanternWard: { id: 'lanternWard', name: 'Lantern Ward', color: '#b57bff', desc: 'Reduces incoming damage by 25% and slows oil drain.' },
  swiftBoots: { id: 'swiftBoots', name: 'Swiftstride Boots', color: '#8ce34f', desc: '+18% movement speed and cheaper dodge.' },
  gildedMoth: { id: 'gildedMoth', name: 'Gilded Moth Charm', color: '#ffe27a', desc: 'Floor loot flutters toward the bearer from farther away.' },
  flarePrism: { id: 'flarePrism', name: 'Flare Prism', color: '#7ef0ea', desc: 'Lantern flares refract farther through the dark.' },
};

export const MONSTER_TYPES = {
  rat: {
    id: 'rat', name: 'Gloam-Rat', hp: 34, speed: 128, radius: 10, damage: 9,
    color: '#9c6d8a', accent: '#ff405c', telegraph: 0.34, attackRange: 22,
    coins: 4, xp: 1, behavior: 'scuttle',
  },
  acolyte: {
    id: 'acolyte', name: 'Bone Acolyte', hp: 58, speed: 74, radius: 12, damage: 12,
    color: '#e9e2c9', accent: '#49d9d0', telegraph: 0.62, attackRange: 230,
    coins: 9, xp: 2, behavior: 'caster',
  },
  imp: {
    id: 'imp', name: 'Ember Imp', hp: 52, speed: 108, radius: 11, damage: 14,
    color: '#ff7a2f', accent: '#ffd873', telegraph: 0.48, attackRange: 90,
    coins: 8, xp: 2, behavior: 'lunge',
  },
  slime: {
    id: 'slime', name: 'Mire Slime', hp: 78, speed: 56, radius: 14, damage: 11,
    color: '#8ce34f', accent: '#d2ff8a', telegraph: 0.5, attackRange: 28,
    coins: 7, xp: 2, behavior: 'ooze',
  },
  wraith: {
    id: 'wraith', name: 'Lantern Wraith', hp: 66, speed: 96, radius: 12, damage: 16,
    color: '#b57bff', accent: '#7ef0ea', telegraph: 0.55, attackRange: 30,
    coins: 12, xp: 3, behavior: 'phase',
  },
  cinderRat: {
    id: 'cinderRat', name: 'Cinder Rat', hp: 44, speed: 142, radius: 10, damage: 10,
    color: '#c96f3d', accent: '#ffd873', telegraph: 0.3, attackRange: 22,
    coins: 5, xp: 1, behavior: 'scuttle',
  },
  gloamBat: {
    id: 'gloamBat', name: 'Gloam Bat', hp: 28, speed: 158, radius: 9, damage: 7,
    color: '#8b6fc9', accent: '#7ef0ea', telegraph: 0.28, attackRange: 20,
    coins: 5, xp: 1, behavior: 'scuttle',
  },
  rustAcolyte: {
    id: 'rustAcolyte', name: 'Rust Acolyte', hp: 70, speed: 68, radius: 12, damage: 14,
    color: '#c98d62', accent: '#ff7a2f', telegraph: 0.66, attackRange: 235,
    coins: 11, xp: 3, behavior: 'caster',
  },
  voidCaller: {
    id: 'voidCaller', name: 'Void Caller', hp: 62, speed: 78, radius: 12, damage: 16,
    color: '#6f5aa8', accent: '#b57bff', telegraph: 0.58, attackRange: 245,
    coins: 13, xp: 3, behavior: 'caster',
  },
  ashImp: {
    id: 'ashImp', name: 'Ash Imp', hp: 60, speed: 116, radius: 11, damage: 15,
    color: '#d94f3f', accent: '#ffd873', telegraph: 0.44, attackRange: 92,
    coins: 10, xp: 2, behavior: 'lunge',
  },
  basaltBrute: {
    id: 'basaltBrute', name: 'Basalt Brute', hp: 125, speed: 42, radius: 17, damage: 18,
    color: '#5f7488', accent: '#ff7a2f', telegraph: 0.72, attackRange: 34,
    coins: 16, xp: 4, behavior: 'ooze',
  },
  gloomWraith: {
    id: 'gloomWraith', name: 'Gloom Wraith', hp: 78, speed: 104, radius: 12, damage: 18,
    color: '#5b4b9c', accent: '#49d9d0', telegraph: 0.5, attackRange: 32,
    coins: 15, xp: 4, behavior: 'phase',
  },
  guardian: {
    id: 'guardian', name: 'Gloamspire Guardian', hp: 420, speed: 62, radius: 24, damage: 22,
    color: '#d97a3a', accent: '#ffd873', telegraph: 0.95, attackRange: 120,
    coins: 60, xp: 10, behavior: 'guardian',
  },
};

export const FLOOR_NAMES = [
  'The Cinder Threshold',
  'The Drowned Reliquary',
  'The Ember Heart',
  'The Basalt Choir',
  'The Void Scriptorium',
  'The Sunforge Descent',
];

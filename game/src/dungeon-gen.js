import {
  TILE, TILE_WALL, TILE_FLOOR, TILE_DOOR, TILE_LOCKED, TILE_STAIRS,
  TILE_BEACON, TILE_SHRINE, TILE_TRAP, TILE_PILLAR,
  MONSTER_TYPES, PALETTE,
} from './config.js';
import { pick, randInt, randRange, hash2 } from './random.js';

export const MAP_W = 62;
export const MAP_H = 42;

const DECOR_NONE = 0;
const DECOR_CRACK = 1;
const DECOR_MOSS = 2;
const DECOR_RUG = 3;
const DECOR_BONES = 4;
const DECOR_PUDDLE = 5;
const DECOR_RUBBLE = 6;
const DECOR_CANDLES = 7;

export function tileCenter(tx, ty) {
  return { x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE };
}

function tileOf(map, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return TILE_WALL;
  return map.tiles[ty * map.w + tx];
}

function setTile(map, tx, ty, value) {
  if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return;
  map.tiles[ty * map.w + tx] = value;
}

function carveRect(map, x, y, w, h, value = TILE_FLOOR) {
  for (let ty = y; ty < y + h; ty += 1) {
    for (let tx = x; tx < x + w; tx += 1) setTile(map, tx, ty, value);
  }
}

function overlaps(a, b, margin = 2) {
  return a.x - margin < b.x + b.w && a.x + a.w + margin > b.x &&
    a.y - margin < b.y + b.h && a.y + a.h + margin > b.y;
}

function carveCorridor(map, a, b, rng) {
  const ax = Math.floor(a.x + a.w / 2);
  const ay = Math.floor(a.y + a.h / 2);
  const bx = Math.floor(b.x + b.w / 2);
  const by = Math.floor(b.y + b.h / 2);
  const horizFirst = rng() < 0.5;
  const width = rng() < 0.62 ? 2 : 1;
  const hLine = (x0, x1, y) => {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x += 1) {
      for (let k = 0; k < width; k += 1) {
        if (tileOf(map, x, y + k) === TILE_WALL) setTile(map, x, y + k, TILE_FLOOR);
      }
    }
  };
  const vLine = (y0, y1, x) => {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y += 1) {
      for (let k = 0; k < width; k += 1) {
        if (tileOf(map, x + k, y) === TILE_WALL) setTile(map, x + k, y, TILE_FLOOR);
      }
    }
  };
  if (horizFirst) {
    hLine(ax, bx, ay);
    vLine(ay, by, bx);
  } else {
    vLine(ay, by, ax);
    hLine(ax, bx, by);
  }
}

function placeDoorways(map, rooms, rng) {
  for (const room of rooms) {
    for (let ty = room.y - 1; ty <= room.y + room.h; ty += 1) {
      for (let tx = room.x - 1; tx <= room.x + room.w; tx += 1) {
        const t = tileOf(map, tx, ty);
        if (t !== TILE_FLOOR) continue;
        const insideX = tx >= room.x && tx < room.x + room.w;
        const insideY = ty >= room.y && ty < room.y + room.h;
        if (insideX !== insideY) {
          const wallNeighbors = [
            tileOf(map, tx - 1, ty), tileOf(map, tx + 1, ty),
            tileOf(map, tx, ty - 1), tileOf(map, tx, ty + 1),
          ].filter((v) => v === TILE_WALL).length;
          if (wallNeighbors >= 2 && rng() < 0.65) setTile(map, tx, ty, TILE_DOOR);
        }
      }
    }
  }
}

function addDecorations(map, rooms, rng, floor) {
  map.decor = new Uint8Array(map.w * map.h);
  for (const room of rooms) {
    const rug = rng() < 0.48;
    if (rug && room.w >= 8 && room.h >= 6) {
      const rw = room.w - 4;
      const rh = room.h - 3;
      const rx = room.x + 2;
      const ry = room.y + 1;
      for (let ty = ry; ty < ry + rh; ty += 1) {
        for (let tx = rx; tx < rx + rw; tx += 1) {
          const border = tx === rx || tx === rx + rw - 1 || ty === ry || ty === ry + rh - 1;
          if (border || hash2(tx, ty, floor * 71) > 0.16) {
            map.decor[ty * map.w + tx] = DECOR_RUG;
          }
        }
      }
    }
    if (room.role === 'start') {
      for (const [dx, dy] of [[1, 1], [room.w - 2, 1], [1, room.h - 2], [room.w - 2, room.h - 2]]) {
        const px = room.x + dx;
        const py = room.y + dy;
        if (tileOf(map, px, py) === TILE_FLOOR) setTile(map, px, py, TILE_PILLAR);
      }
    } else if (room.w >= 9 && room.h >= 7) {
      const px = room.x + 2 + randInt(rng, 0, room.w - 5);
      const py = room.y + 2 + randInt(rng, 0, room.h - 5);
      setTile(map, px, py, TILE_PILLAR);
      if (room.w >= 11) setTile(map, px + 4, py, TILE_PILLAR);
    }
    for (let ty = room.y; ty < room.y + room.h; ty += 1) {
      for (let tx = room.x; tx < room.x + room.w; tx += 1) {
        const idx = ty * map.w + tx;
        if (map.tiles[idx] !== TILE_FLOOR) continue;
        if (map.decor[idx] !== DECOR_NONE) continue;
        const r = hash2(tx, ty, floor * 313 + rooms.indexOf(room));
        if (r < 0.16) map.decor[idx] = DECOR_CRACK;
        else if (r < 0.24) map.decor[idx] = DECOR_MOSS;
        else if (r < 0.29) map.decor[idx] = DECOR_BONES;
        else if (r < 0.33) map.decor[idx] = DECOR_PUDDLE;
        else if (r < 0.36) map.decor[idx] = DECOR_RUBBLE;
        else if (r < 0.38) map.decor[idx] = DECOR_CANDLES;
      }
    }
  }
}

function placeTorches(map, rooms, rng) {
  const torches = [];
  const taken = new Set();
  for (const room of rooms) {
    const count = randInt(rng, 2, 3);
    for (let n = 0; n < count; n += 1) {
      for (let tries = 0; tries < 24; tries += 1) {
        const tx = randInt(rng, room.x - 1, room.x + room.w);
        const ty = randInt(rng, room.y - 1, room.y + room.h);
        const key = `${tx},${ty}`;
        if (taken.has(key)) continue;
        if (tileOf(map, tx, ty) !== TILE_WALL) continue;
        const adjFloor = [[1, 0], [-1, 0], [0, 1], [0, -1]]
          .some(([dx, dy]) => tileOf(map, tx + dx, ty + dy) === TILE_FLOOR);
        if (!adjFloor) continue;
        taken.add(key);
        const c = tileCenter(tx, ty);
        torches.push({ x: c.x, y: c.y, tx, ty, phase: rng() * 10, color: n % 3 === 2 ? PALETTE.teal : PALETTE.amber });
        break;
      }
    }
  }
  return torches;
}

function roomDegree(map, room) {
  let borderExits = 0;
  for (let tx = room.x - 1; tx <= room.x + room.w; tx += 1) {
    for (const ty of [room.y - 1, room.y + room.h]) {
      if (tileOf(map, tx, ty) === TILE_FLOOR || tileOf(map, tx, ty) === TILE_DOOR) borderExits += 1;
    }
  }
  for (let ty = room.y - 1; ty <= room.y + room.h; ty += 1) {
    for (const tx of [room.x - 1, room.x + room.w]) {
      if (tileOf(map, tx, ty) === TILE_FLOOR || tileOf(map, tx, ty) === TILE_DOOR) borderExits += 1;
    }
  }
  return borderExits;
}

function lockVaultEntrance(map, vaultRoom) {
  let locked = 0;
  for (let ty = vaultRoom.y - 1; ty <= vaultRoom.y + vaultRoom.h; ty += 1) {
    for (let tx = vaultRoom.x - 1; tx <= vaultRoom.x + vaultRoom.w; tx += 1) {
      const t = tileOf(map, tx, ty);
      if (t === TILE_FLOOR || t === TILE_DOOR) {
        const insideX = tx >= vaultRoom.x && tx < vaultRoom.x + vaultRoom.w;
        const insideY = ty >= vaultRoom.y && ty < vaultRoom.y + vaultRoom.h;
        if (insideX !== insideY) {
          setTile(map, tx, ty, TILE_LOCKED);
          locked += 1;
        }
      }
    }
  }
  return locked;
}

export function generateFloorMap(floor, rng) {
  const map = {
    w: MAP_W,
    h: MAP_H,
    tiles: new Uint8Array(MAP_W * MAP_H).fill(TILE_WALL),
    decor: new Uint8Array(MAP_W * MAP_H),
    rooms: [],
    torches: [],
    floor,
  };

  const startRoom = { x: 21, y: 16, w: 13, h: 9, id: 0, role: 'start' };
  map.rooms.push(startRoom);
  carveRect(map, startRoom.x, startRoom.y, startRoom.w, startRoom.h);

  const targetRooms = 13 + floor * 2;
  for (let attempt = 0; attempt < 420 && map.rooms.length < targetRooms; attempt += 1) {
    const w = randInt(rng, 6, 12);
    const h = randInt(rng, 5, 9);
    const x = randInt(rng, 2, MAP_W - w - 3);
    const y = randInt(rng, 2, MAP_H - h - 3);
    const room = { x, y, w, h, id: map.rooms.length, role: 'room' };
    if (map.rooms.some((r) => overlaps(room, r, 2))) continue;
    map.rooms.push(room);
    carveRect(map, x, y, w, h);
  }

  for (let i = 1; i < map.rooms.length; i += 1) {
    let best = 0;
    let bestDist = Infinity;
    for (let j = 0; j < i; j += 1) {
      const a = map.rooms[i];
      const b = map.rooms[j];
      const d = Math.hypot((a.x + a.w / 2) - (b.x + b.w / 2), (a.y + a.h / 2) - (b.y + b.h / 2));
      if (d < bestDist) { bestDist = d; best = j; }
    }
    carveCorridor(map, map.rooms[i], map.rooms[best], rng);
  }
  for (let extra = 0; extra < 3 + floor; extra += 1) {
    const a = pick(rng, map.rooms);
    const b = pick(rng, map.rooms);
    if (a !== b) carveCorridor(map, a, b, rng);
  }

  placeDoorways(map, map.rooms, rng);
  addDecorations(map, map.rooms, rng, floor);

  const center = (room) => tileCenter(Math.floor(room.x + room.w / 2), Math.floor(room.y + room.h / 2));
  startRoom.center = center(startRoom);
  let beaconRoom = null;
  let far = -1;
  for (const room of map.rooms) {
    if (room === startRoom) continue;
    const c = center(room);
    const d = Math.hypot(c.x - startRoom.center.x, c.y - startRoom.center.y);
    if (d > far) { far = d; beaconRoom = room; }
  }
  beaconRoom.role = 'beacon';
  beaconRoom.center = center(beaconRoom);

  const candidates = map.rooms
    .filter((r) => r !== startRoom && r !== beaconRoom)
    .sort((a, b) => roomDegree(map, a) - roomDegree(map, b));
  const vaultRoom = candidates[0] ?? map.rooms[1];
  vaultRoom.role = 'vault';
  vaultRoom.center = center(vaultRoom);
  lockVaultEntrance(map, vaultRoom);

  const beaconTileX = Math.floor(beaconRoom.x + beaconRoom.w / 2);
  const beaconTileY = Math.floor(beaconRoom.y + beaconRoom.h / 2);
  setTile(map, beaconTileX, beaconTileY, TILE_BEACON);
  setTile(map, beaconTileX + 1, beaconTileY, TILE_STAIRS);

  const shrineRooms = map.rooms.filter((r) => r.role === 'room').slice(0, 2);
  for (const room of shrineRooms) {
    const sx = room.x + 1 + randInt(rng, 0, room.w - 3);
    const sy = room.y + 1 + randInt(rng, 0, room.h - 3);
    if (tileOf(map, sx, sy) === TILE_FLOOR) setTile(map, sx, sy, TILE_SHRINE);
  }

  map.startRoom = startRoom;
  map.beaconRoom = beaconRoom;
  map.vaultRoom = vaultRoom;
  map.start = startRoom.center;
  map.beacon = tileCenter(beaconTileX, beaconTileY);
  map.stairs = tileCenter(beaconTileX + 1, beaconTileY);
  map.torches = placeTorches(map, map.rooms, rng);
  map.trapCandidates = [];
  for (let ty = 1; ty < map.h - 1; ty += 1) {
    for (let tx = 1; tx < map.w - 1; tx += 1) {
      const t = tileOf(map, tx, ty);
      if (t === TILE_TRAP || t === TILE_STAIRS || t === TILE_BEACON || t === TILE_SHRINE) continue;
      if (t === TILE_FLOOR && map.decor[ty * map.w + tx] === DECOR_NONE && rng() < 0.012) {
        setTile(map, tx, ty, TILE_TRAP);
        map.trapCandidates.push({ tx, ty, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
      }
    }
  }
  return map;
}

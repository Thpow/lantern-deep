import { TILE, BLOCKING, TILE_LOCKED, TILE_DOOR, TILE_TRAP } from './config.js';

export function tileAt(map, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return 0;
  return map.tiles[ty * map.w + tx];
}

export function isSolidTile(map, tx, ty, vaultOpen = false) {
  const t = tileAt(map, tx, ty);
  if (t === TILE_LOCKED && vaultOpen) return false;
  return BLOCKING.has(t);
}

export function moveCircleAgainstMap(entity, dx, dy, map, vaultOpen = false) {
  const r = entity.radius;
  const tryAxis = (nx, ny, axis) => {
    const minTx = Math.floor((nx - r) / TILE);
    const maxTx = Math.floor((nx + r) / TILE);
    const minTy = Math.floor((ny - r) / TILE);
    const maxTy = Math.floor((ny + r) / TILE);
    for (let ty = minTy; ty <= maxTy; ty += 1) {
      for (let tx = minTx; tx <= maxTx; tx += 1) {
        if (!isSolidTile(map, tx, ty, vaultOpen)) continue;
        const left = tx * TILE;
        const top = ty * TILE;
        const closestX = Math.max(left, Math.min(nx, left + TILE));
        const closestY = Math.max(top, Math.min(ny, top + TILE));
        const ddx = nx - closestX;
        const ddy = ny - closestY;
        if (ddx * ddx + ddy * ddy < r * r) {
          if (axis === 'x') return false;
          return false;
        }
      }
    }
    if (axis === 'x') entity.x = nx;
    else entity.y = ny;
    return true;
  };
  tryAxis(entity.x + dx, entity.y, 'x');
  tryAxis(entity.x, entity.y + dy, 'y');
}

export function hasLineOfSight(map, x0, y0, x1, y1, vaultOpen = false) {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist / 12));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const tx = Math.floor((x0 + (x1 - x0) * t) / TILE);
    const ty = Math.floor((y0 + (y1 - y0) * t) / TILE);
    if (isSolidTile(map, tx, ty, vaultOpen)) return false;
  }
  return true;
}

export function isVisibleOrExplored(fog, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= fog.w || ty >= fog.h) return 0;
  const i = ty * fog.w + tx;
  return fog.visible[i] ? 2 : fog.explored[i] ? 1 : 0;
}

export function unlockVaultTiles(map) {
  for (let i = 0; i < map.tiles.length; i += 1) {
    if (map.tiles[i] === TILE_LOCKED) map.tiles[i] = TILE_DOOR;
  }
}

export function isTrapTile(map, tx, ty) {
  return tileAt(map, tx, ty) === TILE_TRAP;
}

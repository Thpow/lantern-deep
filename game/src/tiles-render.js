import {
  TILE, PALETTE, TILE_WALL, TILE_FLOOR, TILE_DOOR, TILE_LOCKED,
  TILE_STAIRS, TILE_BEACON, TILE_SHRINE, TILE_TRAP, TILE_PILLAR,
} from './config.js';
import { hash2 } from './random.js';

function drawFloorTile(ctx, tx, ty, sx, sy, decor, floor, map) {
  const h = hash2(tx, ty, floor * 17 + 3);
  const base = h < 0.33 ? PALETTE.floorA : h < 0.68 ? PALETTE.floorB : PALETTE.floorC;
  ctx.fillStyle = base;
  ctx.fillRect(sx, sy, TILE, TILE);
  ctx.strokeStyle = PALETTE.grout;
  ctx.lineWidth = 1;
  ctx.strokeRect(sx + 0.5, sy + 0.5, TILE - 1, TILE - 1);
  if (h > 0.72) {
    ctx.fillStyle = 'rgba(255, 220, 160, 0.035)';
    ctx.fillRect(sx + 2, sy + 2, TILE - 4, TILE - 4);
  }
  if (decor === 3) {
    const isRug = (x, y) => x >= 0 && y >= 0 && x < map.w && y < map.h && map.decor[y * map.w + x] === 3;
    ctx.fillStyle = (tx + ty) % 2 === 0 ? '#432336' : '#3c2031';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.strokeStyle = 'rgba(196, 128, 92, 0.55)';
    ctx.lineWidth = 1.5;
    if (!isRug(tx, ty - 1)) { ctx.beginPath(); ctx.moveTo(sx + 1, sy + 2); ctx.lineTo(sx + TILE - 1, sy + 2); ctx.stroke(); }
    if (!isRug(tx, ty + 1)) { ctx.beginPath(); ctx.moveTo(sx + 1, sy + TILE - 2); ctx.lineTo(sx + TILE - 1, sy + TILE - 2); ctx.stroke(); }
    if (!isRug(tx - 1, ty)) { ctx.beginPath(); ctx.moveTo(sx + 2, sy + 1); ctx.lineTo(sx + 2, sy + TILE - 1); ctx.stroke(); }
    if (!isRug(tx + 1, ty)) { ctx.beginPath(); ctx.moveTo(sx + TILE - 2, sy + 1); ctx.lineTo(sx + TILE - 2, sy + TILE - 1); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255, 190, 110, 0.13)';
    ctx.fillRect(sx + 14, sy + 14, 4, 4);
  } else if (decor === 1) {
    ctx.strokeStyle = 'rgba(10, 16, 26, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx + 4, sy + 6);
    ctx.lineTo(sx + 13, sy + 15);
    ctx.lineTo(sx + 19, sy + 13);
    ctx.lineTo(sx + 27, sy + 25);
    ctx.stroke();
  } else if (decor === 2) {
    ctx.fillStyle = 'rgba(80, 148, 110, 0.35)';
    for (let i = 0; i < 4; i += 1) {
      ctx.fillRect(sx + 4 + ((i * 7 + tx) % 20), sy + 5 + ((i * 11 + ty) % 20), 4, 3);
    }
  } else if (decor === 4) {
    ctx.strokeStyle = 'rgba(233, 226, 201, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx + 12, sy + 17, 5, 0.2, 2.6);
    ctx.stroke();
    ctx.fillStyle = 'rgba(233, 226, 201, 0.8)';
    ctx.fillRect(sx + 17, sy + 14, 8, 3);
    ctx.fillRect(sx + 19, sy + 10, 3, 8);
  } else if (decor === 5) {
    ctx.fillStyle = 'rgba(44, 130, 148, 0.28)';
    ctx.beginPath();
    ctx.ellipse(sx + 16, sy + 17, 10, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (decor === 6) {
    ctx.fillStyle = '#4d5c6b';
    ctx.fillRect(sx + 6, sy + 19, 8, 6);
    ctx.fillStyle = '#6d7e8c';
    ctx.fillRect(sx + 15, sy + 21, 6, 5);
  } else if (decor === 7) {
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = '#e9e2c9';
      ctx.fillRect(sx + 9 + i * 6, sy + 19, 3, 8);
      ctx.fillStyle = PALETTE.amber;
      ctx.beginPath();
      ctx.arc(sx + 10.5 + i * 6, sy + 17, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWallTile(ctx, tx, ty, sx, sy, map, floor) {
  const southFloor = ty + 1 < map.h && map.tiles[(ty + 1) * map.w + tx] !== TILE_WALL;
  const h = hash2(tx, ty, floor * 91 + 7);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(sx, sy, TILE, TILE);
  ctx.fillStyle = southFloor ? PALETTE.wallFace : '#1c2a3b';
  ctx.fillRect(sx + 1, sy + 1, TILE - 2, southFloor ? TILE - 12 : TILE - 2);
  ctx.fillStyle = southFloor ? PALETTE.wallTop : '#2c3d51';
  ctx.fillRect(sx + 1, sy + 1, TILE - 2, 5);
  ctx.strokeStyle = 'rgba(9, 15, 24, 0.75)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sx + (h > 0.5 ? 14 : 19), sy + 6);
  ctx.lineTo(sx + (h > 0.5 ? 14 : 19), sy + (southFloor ? 19 : 30));
  ctx.moveTo(sx + 1, sy + (southFloor ? 19 : 16));
  ctx.lineTo(sx + TILE - 1, sy + (southFloor ? 19 : 16));
  ctx.stroke();
  if (southFloor) {
    ctx.fillStyle = '#0d1520';
    ctx.fillRect(sx, sy + TILE - 11, TILE, 11);
    ctx.fillStyle = '#49617a';
    ctx.fillRect(sx, sy + TILE - 12, TILE, 2);
  }
}

function drawSpecialTile(ctx, state, tile, sx, sy, tx, ty) {
  const t = state.time;
  if (tile === TILE_DOOR) {
    ctx.fillStyle = '#3c2c24';
    ctx.fillRect(sx + 2, sy + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = '#8c6746';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 3, sy + 3, TILE - 6, TILE - 6);
    ctx.fillStyle = '#b78a58';
    ctx.fillRect(sx + 8, sy + 8, 4, 16);
  } else if (tile === TILE_LOCKED) {
    ctx.fillStyle = '#3b2a24';
    ctx.fillRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sx + 3, sy + 3, TILE - 6, TILE - 6);
    ctx.beginPath();
    ctx.moveTo(sx + 4, sy + 4);
    ctx.lineTo(sx + TILE - 4, sy + TILE - 4);
    ctx.moveTo(sx + TILE - 4, sy + 4);
    ctx.lineTo(sx + 4, sy + TILE - 4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(sx + 16, sy + 16, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (tile === TILE_PILLAR) {
    ctx.fillStyle = '#1a2534';
    ctx.beginPath();
    ctx.ellipse(sx + 16, sy + 25, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d5167';
    ctx.fillRect(sx + 6, sy + 5, 20, 19);
    ctx.fillStyle = '#5a7088';
    ctx.fillRect(sx + 4, sy + 3, 24, 5);
    ctx.fillStyle = '#28394c';
    ctx.fillRect(sx + 6, sy + 19, 20, 5);
    ctx.strokeStyle = 'rgba(10,16,26,0.6)';
    ctx.strokeRect(sx + 6.5, sy + 8.5, 19, 10);
  } else if (tile === TILE_STAIRS) {
    ctx.fillStyle = '#192333';
    ctx.fillRect(sx + 2, sy + 2, TILE - 4, TILE - 4);
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = state.objective.beaconLit ? '#ffb44d' : '#42556a';
      ctx.fillRect(sx + 4 + i * 2, sy + 5 + i * 6, TILE - 8 - i * 4, 4);
    }
  } else if (tile === TILE_BEACON) {
    ctx.fillStyle = '#27364a';
    ctx.beginPath();
    ctx.arc(sx + 16, sy + 16, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    const lit = state.objective.beaconLit;
    const pulse = 7 + Math.sin(t * 6) * 1.5 + (lit ? 4 : 0);
    ctx.fillStyle = lit ? PALETTE.gold : PALETTE.teal;
    ctx.beginPath();
    ctx.moveTo(sx + 16, sy + 16 - pulse - 5);
    ctx.quadraticCurveTo(sx + 22, sy + 16, sx + 16, sy + 22);
    ctx.quadraticCurveTo(sx + 10, sy + 16, sx + 16, sy + 16 - pulse - 5);
    ctx.fill();
  } else if (tile === TILE_SHRINE) {
    ctx.fillStyle = '#253445';
    ctx.fillRect(sx + 6, sy + 22, 20, 6);
    ctx.fillStyle = state.shrines.some((s) => Math.floor(s.x / TILE) === tx && Math.floor(s.y / TILE) === ty && s.used) ? '#5b6b78' : PALETTE.cyan;
    ctx.beginPath();
    ctx.moveTo(sx + 16, sy + 3);
    ctx.lineTo(sx + 23, sy + 13);
    ctx.lineTo(sx + 16, sy + 22);
    ctx.lineTo(sx + 9, sy + 13);
    ctx.closePath();
    ctx.fill();
  } else if (tile === TILE_TRAP) {
    const trap = state.traps.find((tr) => Math.floor(tr.x / TILE) === tx && Math.floor(tr.y / TILE) === ty);
    if (trap && trap.revealed) {
      ctx.strokeStyle = trap.kind === 'spike' ? PALETTE.bone : PALETTE.ember;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 4, sy + 4, TILE - 8, TILE - 8);
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(sx + 8 + i * 8, sy + 23);
        ctx.lineTo(sx + 12 + i * 8, sy + 9);
        ctx.lineTo(sx + 16 + i * 8, sy + 23);
        ctx.stroke();
      }
    }
  }
}

export function drawDungeonTiles(ctx, state, camX, camY) {
  const { map, fog } = state;
  const x0 = Math.max(0, Math.floor(camX / TILE));
  const y0 = Math.max(0, Math.floor(camY / TILE));
  const x1 = Math.min(map.w - 1, Math.ceil((camX + 960) / TILE));
  const y1 = Math.min(map.h - 1, Math.ceil((camY + 540) / TILE));
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      const idx = ty * map.w + tx;
      if (!fog.explored[idx]) continue;
      const sx = tx * TILE - camX;
      const sy = ty * TILE - camY;
      const tile = map.tiles[idx];
      if (tile === TILE_WALL) drawWallTile(ctx, tx, ty, sx, sy, map, state.floor);
      else {
        drawFloorTile(ctx, tx, ty, sx, sy, map.decor[idx], state.floor, map);
        if (tile !== TILE_FLOOR) drawSpecialTile(ctx, state, tile, sx, sy, tx, ty);
      }
    }
  }
}

export function drawTorchesAndChests(ctx, state, camX, camY) {
  const t = state.time;
  for (const torch of state.torches) {
    const sx = torch.x - camX;
    const sy = torch.y - camY;
    if (sx < -40 || sy < -40 || sx > 1000 || sy > 580) continue;
    ctx.fillStyle = '#5a4a3c';
    ctx.fillRect(sx - 2, sy - 2, 4, 10);
    const fl = 1 + Math.sin(t * 11 + torch.phase) * 0.16;
    ctx.fillStyle = torch.color === PALETTE.teal ? PALETTE.cyan : PALETTE.ember;
    ctx.beginPath();
    ctx.ellipse(sx, sy - 5, 4.5 * fl, 7 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.ellipse(sx, sy - 5, 2.2 * fl, 4 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const chest of state.chests) {
    const sx = chest.x - camX;
    const sy = chest.y - camY;
    if (sx < -40 || sy < -40 || sx > 1000 || sy > 580) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 10, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = chest.opened ? '#4b382a' : '#7a4b2a';
    ctx.fillRect(sx - 13, sy - 8, 26, 18);
    ctx.fillStyle = chest.opened ? '#33261d' : '#a06537';
    ctx.fillRect(sx - 13, sy - 8, 26, 6);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(sx - 13, sy - 8, 26, 18);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(sx - 3, sy - 1, 6, 6);
    if (!chest.opened) {
      const gl = 0.5 + Math.sin(chest.phase + t * 4) * 0.4;
      ctx.fillStyle = `rgba(255, 216, 115, ${gl})`;
      ctx.beginPath();
      ctx.arc(sx + 16, sy - 12, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

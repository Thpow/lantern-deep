import { PALETTE, TILE, TOTAL_FLOORS } from './config.js';

function tileColor(tile) {
  if (tile === 0) return '#101928';
  if (tile === 2) return '#9a7447';
  if (tile === 3) return PALETTE.gold;
  if (tile === 4) return PALETTE.acid;
  if (tile === 5) return PALETTE.gold;
  if (tile === 6) return PALETTE.cyan;
  if (tile === 7) return '#6d4c68';
  if (tile === 8) return '#080e18';
  return '#2c3d51';
}

export function drawCartographyOverlay(ctx, state) {
  if (!state.cartographyOpen) return;
  const { map, fog, player } = state;
  const x = 132;
  const y = 46;
  const w = 696;
  const h = 438;

  ctx.save();
  ctx.fillStyle = 'rgba(3, 7, 14, 0.66)';
  ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = 'rgba(13, 20, 31, 0.96)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = 'rgba(126, 240, 234, 0.42)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 7.5, y + 7.5, w - 15, h - 15);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EXPLORED FLOOR CARTOGRAPHY', x + w / 2, y + 31);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`FLOOR ${state.floor}/${TOTAL_FLOORS} — ${state.objective.zone}`, x + w / 2, y + 52);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '10px monospace';
  ctx.fillText('the lantern remembers every room you have seen', x + w / 2, y + 68);

  const mapX = x + 42;
  const mapY = y + 86;
  const mapW = w - 84;
  const mapH = h - 150;
  const scale = Math.min(mapW / map.w, mapH / map.h);
  const ox = mapX + (mapW - map.w * scale) / 2;
  const oy = mapY + (mapH - map.h * scale) / 2;

  ctx.fillStyle = '#050a13';
  ctx.fillRect(ox - 8, oy - 8, map.w * scale + 16, map.h * scale + 16);
  ctx.strokeStyle = '#40556d';
  ctx.strokeRect(ox - 8.5, oy - 8.5, map.w * scale + 17, map.h * scale + 17);

  for (let ty = 0; ty < map.h; ty += 1) {
    for (let tx = 0; tx < map.w; tx += 1) {
      const idx = ty * map.w + tx;
      if (!fog.explored[idx]) continue;
      ctx.fillStyle = tileColor(map.tiles[idx]);
      ctx.fillRect(ox + tx * scale, oy + ty * scale, Math.ceil(scale), Math.ceil(scale));
    }
  }

  const marker = (wx, wy, color, r, label) => {
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    if (!fog.explored[ty * map.w + tx]) return;
    const mx = ox + (wx / TILE) * scale;
    const my = oy + (wy / TILE) * scale;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#07101c';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (label) {
      ctx.fillStyle = '#07101c';
      ctx.font = `bold ${Math.max(7, r + 2)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(label, mx, my + r * 0.55);
    }
  };

  marker(map.beacon.x, map.beacon.y, state.objective.beaconLit ? PALETTE.acid : PALETTE.gold, 7, 'B');
  marker(map.stairs.x, map.stairs.y, PALETTE.acid, 5.5, 'S');
  for (const chest of state.chests) {
    if (!chest.opened) marker(chest.x, chest.y, '#d2a45c', 4, 'C');
  }
  for (const shrine of state.shrines) {
    if (!shrine.used) marker(shrine.x, shrine.y, PALETTE.cyan, 3.5, '+');
  }
  for (const monster of state.monsters) {
    if (!monster.dead) marker(monster.x, monster.y, PALETTE.crimson, 2.7);
  }
  for (const item of state.pickups) {
    if (!item.taken) marker(item.x, item.y, item.kind === 'relic' ? PALETTE.teal : PALETTE.gold, 1.8);
  }

  const px = ox + (player.x / TILE) * scale;
  const py = oy + (player.y / TILE) * scale;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(player.aim);
  ctx.fillStyle = '#fff0b0';
  ctx.strokeStyle = PALETTE.ember;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(-7, -7);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-7, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const legendY = y + h - 43;
  ctx.fillStyle = 'rgba(6, 12, 22, 0.82)';
  ctx.fillRect(x + 28, legendY - 16, w - 56, 48);
  ctx.strokeStyle = 'rgba(93, 114, 136, 0.7)';
  ctx.strokeRect(x + 28.5, legendY - 15.5, w - 57, 47);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('B beacon   S stairs   C chest   + shrine   red monsters   gold loot/relics   arrow YOU', x + 44, legendY + 3);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '10px monospace';
  ctx.fillText('Press V to close the cartography overlay — unexplored rooms remain hidden in shadow.', x + 44, legendY + 20);
  ctx.restore();
}

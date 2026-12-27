import { PALETTE, TILE, TOTAL_FLOORS } from './config.js';

export const MINIMAP_X = 760;
export const MINIMAP_Y = 10;
export const MINIMAP_W = 190;
export const MINIMAP_H = 174;

export function drawMinimap(ctx, state) {
  const { map, fog, player } = state;
  const x = MINIMAP_X;
  const y = MINIMAP_Y;
  const w = MINIMAP_W;
  const h = MINIMAP_H;

  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('MINIMAP', x + 9, y + 16);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '10px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`FLOOR ${state.floor}/${TOTAL_FLOORS}`, x + w - 9, y + 16);

  const pad = 8;
  const top = y + 24;
  const scale = Math.min((w - pad * 2) / map.w, (h - top + y - 24 - pad * 2 - 14) / map.h);
  const ox = x + (w - map.w * scale) / 2;
  const oy = top + 2;

  ctx.fillStyle = '#080d18';
  ctx.fillRect(ox, oy, map.w * scale, map.h * scale);

  for (let ty = 0; ty < map.h; ty += 1) {
    for (let tx = 0; tx < map.w; tx += 1) {
      const idx = ty * map.w + tx;
      if (!fog.explored[idx]) continue;
      const t = map.tiles[idx];
      let color = '#26384c';
      if (t === 0) color = '#142032';
      else if (t === 2) color = '#b8864a';
      else if (t === 3) color = PALETTE.gold;
      else if (t === 4) color = PALETTE.acid;
      else if (t === 5) color = PALETTE.gold;
      else if (t === 6) color = PALETTE.cyan;
      else if (t === 8) color = '#111a28';
      ctx.fillStyle = color;
      ctx.fillRect(ox + tx * scale, oy + ty * scale, Math.ceil(scale), Math.ceil(scale));
    }
  }

  const marker = (wx, wy, color, r = 3.2, symbol = null) => {
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    if (!fog.explored[ty * map.w + tx]) return;
    const mx = ox + (wx / TILE) * scale;
    const my = oy + (wy / TILE) * scale;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
    if (symbol) {
      ctx.fillStyle = '#0a0e18';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(symbol, mx, my + 2.5);
    }
  };
  marker(map.beacon.x, map.beacon.y, state.objective.beaconLit ? PALETTE.acid : PALETTE.gold, 4, 'B');
  marker(map.stairs.x, map.stairs.y, PALETTE.acid, 3, 'S');
  for (const chest of state.chests) {
    if (!chest.opened) marker(chest.x, chest.y, '#d2a45c', 2.4);
  }

  const px = ox + (player.x / TILE) * scale;
  const py = oy + (player.y / TILE) * scale;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(player.aim);
  ctx.fillStyle = '#fff0b0';
  ctx.strokeStyle = PALETTE.ember;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(-4, -4);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = PALETTE.dim;
  ctx.font = '9px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('B beacon  S stairs  + vault', x + 9, y + h - 7);
}

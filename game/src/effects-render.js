import { PALETTE } from './config.js';

export function drawParticles(ctx, state, camX, camY) {
  for (const p of state.particles) {
    if (p.life <= 0) continue;
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    const sx = p.x - camX;
    const sy = p.y - camY;
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    if (p.kind === 'spark') {
      ctx.fillRect(sx - p.size / 2, sy - p.size / 2, p.size, p.size);
    } else {
      ctx.beginPath();
      ctx.arc(sx, sy, p.size * (0.5 + a * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawDamageNumbers(ctx, state, camX, camY) {
  ctx.textAlign = 'center';
  for (const d of state.damageNumbers) {
    if (d.life <= 0) continue;
    const a = Math.min(1, d.life / 0.35);
    const sx = d.x - camX;
    const sy = d.y - camY;
    ctx.globalAlpha = a;
    ctx.font = `${d.bold ? 'bold ' : ''}${d.size || 15}px monospace`;
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0a0e18';
    ctx.strokeText(d.text, sx, sy);
    ctx.fillStyle = d.color;
    ctx.fillText(d.text, sx, sy);
  }
  ctx.globalAlpha = 1;
}

export function drawWorldSignposts(ctx, state, camX, camY) {
  if (!state.tutorial) return;
  const s = state.map.startRoom;
  const signs = [
    { x: s.x + 3.2, y: s.y + 1.45, text: 'TAKE THE LOOT', color: PALETTE.gold },
    { x: s.x + s.w - 4.6, y: s.y + 1.45, text: 'TORCHLIGHT', color: PALETTE.ember },
  ];
  ctx.textAlign = 'center';
  ctx.font = 'bold 11px monospace';
  for (const sign of signs) {
    const sx = sign.x * 32 - camX;
    const sy = sign.y * 32 - camY;
    ctx.fillStyle = 'rgba(8, 14, 24, 0.8)';
    const w = ctx.measureText(sign.text).width + 12;
    ctx.fillRect(sx - w / 2, sy - 11, w, 17);
    ctx.strokeStyle = sign.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(sx - w / 2, sy - 11, w, 17);
    ctx.fillStyle = sign.color;
    ctx.fillText(sign.text, sx, sy + 1);
  }
}

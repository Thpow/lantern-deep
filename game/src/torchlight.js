import { VIEW_W, VIEW_H, TILE, PALETTE } from './config.js';
import { lanternLightPx } from './lantern-oil.js';

let maskCanvas = null;
let maskCtx = null;

function ensureMask() {
  if (!maskCanvas) {
    maskCanvas = document.createElement('canvas');
    maskCanvas.width = VIEW_W;
    maskCanvas.height = VIEW_H;
    maskCtx = maskCanvas.getContext('2d');
  }
  return maskCtx;
}

function punchLight(ctx, x, y, radius, strength = 1) {
  if (x < -radius || y < -radius || x > VIEW_W + radius || y > VIEW_H + radius) return;
  const g = ctx.createRadialGradient(x, y, radius * 0.08, x, y, radius);
  g.addColorStop(0, `rgba(0,0,0,${strength})`);
  g.addColorStop(0.55, `rgba(0,0,0,${strength * 0.72})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function warmGlow(ctx, x, y, radius, inner, outer) {
  if (x < -radius || y < -radius || x > VIEW_W + radius || y > VIEW_H + radius) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, outer);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTorchlight(ctx, state, camX, camY) {
  const mctx = ensureMask();
  mctx.globalCompositeOperation = 'source-over';
  mctx.clearRect(0, 0, VIEW_W, VIEW_H);
  mctx.fillStyle = 'rgba(5, 10, 22, 0.93)';
  mctx.fillRect(0, 0, VIEW_W, VIEW_H);

  mctx.globalCompositeOperation = 'destination-out';
  const { fog, map } = state;
  const x0 = Math.max(0, Math.floor(camX / TILE));
  const y0 = Math.max(0, Math.floor(camY / TILE));
  const x1 = Math.min(map.w - 1, Math.ceil((camX + VIEW_W) / TILE));
  const y1 = Math.min(map.h - 1, Math.ceil((camY + VIEW_H) / TILE));
  mctx.fillStyle = 'rgba(0,0,0,0.36)';
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      if (fog.explored[ty * map.w + tx]) {
        mctx.fillRect(tx * TILE - camX, ty * TILE - camY, TILE + 1, TILE + 1);
      }
    }
  }

  const p = state.player;
  const flicker = 1 + Math.sin(state.time * 9.3) * 0.035 + Math.sin(state.time * 21.7) * 0.02;
  const pLight = lanternLightPx(state) * flicker;
  punchLight(mctx, p.x - camX, p.y - camY, pLight, 1);

  for (const torch of state.torches) {
    const fl = 0.9 + Math.sin(state.time * 7.1 + torch.phase) * 0.1;
    punchLight(mctx, torch.x - camX, torch.y - camY, 132 * fl, 0.92);
  }
  for (const shrine of state.shrines) {
    punchLight(mctx, shrine.x - camX, shrine.y - camY, shrine.used ? 55 : 100, 0.8);
  }
  punchLight(mctx, map.beacon.x - camX, map.beacon.y - camY, state.objective.beaconLit ? 210 : 115, 1);
  if (state.flare.active > 0) {
    punchLight(mctx, p.x - camX, p.y - camY, state.flare.radius, 1);
  }
  for (const proj of state.projectiles) {
    if (!proj.dead) punchLight(mctx, proj.x - camX, proj.y - camY, 44, 0.7);
  }

  ctx.drawImage(maskCanvas, 0, 0);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const torch of state.torches) {
    const fl = 0.85 + Math.sin(state.time * 8 + torch.phase) * 0.15;
    warmGlow(ctx, torch.x - camX, torch.y - camY, 88 * fl, 'rgba(255, 150, 55, 0.24)', 'rgba(255, 100, 30, 0.07)');
  }
  warmGlow(ctx, p.x - camX, p.y - camY, pLight * 0.62, 'rgba(255, 190, 90, 0.18)', 'rgba(255, 130, 40, 0.05)');
  for (const shrine of state.shrines) {
    if (!shrine.used) warmGlow(ctx, shrine.x - camX, shrine.y - camY, 75, 'rgba(73, 217, 208, 0.18)', 'rgba(60, 160, 220, 0.05)');
  }
  warmGlow(ctx, map.beacon.x - camX, map.beacon.y - camY, state.objective.beaconLit ? 185 : 90,
    state.objective.beaconLit ? 'rgba(255, 216, 115, 0.28)' : 'rgba(73, 217, 208, 0.16)',
    'rgba(255, 130, 40, 0.06)');
  ctx.restore();

  if (state.flare.active > 0) {
    const alpha = Math.min(1, state.flare.active / 0.5);
    const r = state.flare.radius * (1 - (1 - state.flare.active / 1.65) * 0.12);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 216, 115, ${0.5 * alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x - camX, p.y - camY, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(126, 240, 234, ${0.32 * alpha})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(p.x - camX, p.y - camY, r - 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

import { PALETTE } from '../config.js';

export function beginTelegraph(monster, kind, duration, extra = {}) {
  monster.telegraph = { kind, t: 0, dur: duration, ...extra };
}

export function advanceTelegraph(monster, dt) {
  if (!monster.telegraph) return false;
  monster.telegraph.t += dt;
  if (monster.telegraph.t >= monster.telegraph.dur) {
    monster.telegraph = null;
    return true;
  }
  return false;
}

export function drawTelegraphs(ctx, monsters, camX, camY) {
  for (const m of monsters) {
    const tg = m.telegraph;
    if (!tg) continue;
    const p = Math.min(1, tg.t / tg.dur);
    const x = m.x - camX;
    const y = m.y - camY;
    ctx.save();
    ctx.translate(x, y);
    if (tg.kind === 'ring') {
      const r = tg.range ?? 70;
      ctx.strokeStyle = `rgba(255, 64, 92, ${0.25 + p * 0.55})`;
      ctx.lineWidth = 2 + p * 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 64, 92, ${0.08 + p * 0.22})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * p, 0, Math.PI * 2);
      ctx.fill();
    } else if (tg.kind === 'line') {
      const a = tg.angle ?? m.aim ?? 0;
      const r = tg.range ?? 150;
      ctx.rotate(a);
      ctx.fillStyle = `rgba(255, 90, 60, ${0.12 + p * 0.28})`;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(r, -11);
      ctx.lineTo(r, 11);
      ctx.lineTo(0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 180, 77, ${0.4 + p * 0.5})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r * p, 0);
      ctx.stroke();
    } else if (tg.kind === 'fan') {
      const a = tg.angle ?? m.aim ?? 0;
      ctx.rotate(a);
      ctx.fillStyle = `rgba(255, 122, 47, ${0.1 + p * 0.25})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, tg.range ?? 170, -0.55, 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 216, 115, ${0.35 + p * 0.55})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.crimson;
    ctx.beginPath();
    ctx.arc(0, -m.radius - 10, 2.5 + p * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

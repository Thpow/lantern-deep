import { PALETTE, WEAPONS, RELICS } from './config.js';

function glowDot(ctx, x, y, r, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawPickups(ctx, state, camX, camY) {
  const t = state.time;
  for (const item of state.pickups) {
    if (item.taken) continue;
    const sx = item.x - camX;
    const sy = item.y - camY + Math.sin(item.phase + t * 2) * 2.5;
    if (sx < -30 || sy < -30 || sx > 990 || sy > 570) continue;
    glowDot(ctx, sx, sy, 17, item.color, 0.32);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 11, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (item.kind === 'coin') {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9e6520';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#fff2b0';
      ctx.fillRect(sx - 1, sy - 2, 2, 4);
    } else if (item.kind === 'draught') {
      ctx.fillStyle = '#e9e2c9';
      ctx.fillRect(sx - 2, sy - 8, 4, 4);
      ctx.fillStyle = PALETTE.crimson;
      ctx.beginPath();
      ctx.arc(sx, sy + 1, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd0d8';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (item.kind === 'oil') {
      ctx.fillStyle = '#d2b07a';
      ctx.fillRect(sx - 3, sy - 8, 6, 4);
      ctx.fillStyle = PALETTE.amber;
      ctx.beginPath();
      ctx.moveTo(sx - 5, sy - 4);
      ctx.lineTo(sx + 5, sy - 4);
      ctx.lineTo(sx + 6, sy + 7);
      ctx.lineTo(sx - 6, sy + 7);
      ctx.closePath();
      ctx.fill();
    } else if (item.kind === 'key') {
      ctx.strokeStyle = '#ffe27a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sx - 3, sy - 3, 4, 0, Math.PI * 2);
      ctx.moveTo(sx, sy - 3);
      ctx.lineTo(sx + 8, sy + 5);
      ctx.moveTo(sx + 5, sy + 2);
      ctx.lineTo(sx + 8, sy - 1);
      ctx.stroke();
    } else if (item.kind === 'weapon') {
      ctx.strokeStyle = WEAPONS[item.id]?.color ?? PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx - 5, sy + 7);
      ctx.lineTo(sx + 7, sy - 8);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.bone;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy + 2);
      ctx.lineTo(sx - 2, sy + 9);
      ctx.stroke();
    } else if (item.kind === 'sigil') {
      ctx.fillStyle = PALETTE.violet;
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + t;
        const r = i % 2 ? 4 : 9;
        if (i === 0) ctx.moveTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
        else ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PALETTE.cyan;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (item.kind === 'relic') {
      const c = RELICS[item.id]?.color ?? PALETTE.teal;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 8);
      ctx.lineTo(sx + 7, sy);
      ctx.lineTo(sx, sy + 8);
      ctx.lineTo(sx - 7, sy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const spark = 0.45 + Math.sin(t * 6 + item.phase * 3) * 0.45;
    ctx.strokeStyle = `rgba(255, 240, 190, ${spark})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx + 9, sy - 9);
    ctx.lineTo(sx + 9, sy - 14);
    ctx.moveTo(sx + 6.5, sy - 11.5);
    ctx.lineTo(sx + 11.5, sy - 11.5);
    ctx.stroke();
  }
}

function drawMonsterBody(ctx, m, t) {
  const behavior = m.def.behavior || m.def.id;
  const bob = Math.sin(m.anim * 1.6) * 1.6;
  ctx.save();
  ctx.translate(0, bob);
  if (behavior === 'scuttle') {
    ctx.fillStyle = '#1c1526';
    ctx.beginPath();
    ctx.ellipse(0, 3, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8f6680';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, 3);
    ctx.quadraticCurveTo(-19, 6, -15, -5);
    ctx.stroke();
    ctx.fillStyle = m.def.color;
    ctx.beginPath();
    ctx.moveTo(7, 2);
    ctx.lineTo(16, -1);
    ctx.lineTo(8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.crimson;
    ctx.beginPath();
    ctx.arc(7, -2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (behavior === 'caster') {
    ctx.fillStyle = '#2e2b5c';
    ctx.beginPath();
    ctx.moveTo(-11, 12);
    ctx.lineTo(-7, -6);
    ctx.lineTo(7, -6);
    ctx.lineTo(11, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.teal;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.bone;
    ctx.beginPath();
    ctx.arc(0, -11, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#101728';
    ctx.fillRect(-4, -13, 3, 3);
    ctx.fillRect(1, -13, 3, 3);
    ctx.strokeStyle = '#b8a783';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(13, -16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cyan;
    ctx.beginPath();
    ctx.arc(13, -17, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (behavior === 'lunge') {
    ctx.fillStyle = '#7a1f18';
    ctx.beginPath();
    ctx.moveTo(-11, 10);
    ctx.lineTo(-10, -6);
    ctx.lineTo(0, -13);
    ctx.lineTo(10, -6);
    ctx.lineTo(11, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.arc(0, 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(0, 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.crimson;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-9, -18);
    ctx.moveTo(6, -8);
    ctx.lineTo(9, -18);
    ctx.stroke();
    ctx.fillStyle = '#fff0a0';
    ctx.fillRect(-4, -7, 3, 3);
    ctx.fillRect(2, -7, 3, 3);
  } else if (behavior === 'ooze') {
    const wob = Math.sin(t * 6 + m.anim) * 1.8;
    ctx.fillStyle = '#2c6b38';
    ctx.beginPath();
    ctx.ellipse(0, 4, 14 + wob, 10 - wob * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.acid;
    ctx.beginPath();
    ctx.ellipse(0, 1, 11 + wob * 0.6, 8 - wob * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d2ff8a';
    ctx.beginPath();
    ctx.arc(-4, -2, 2.5, 0, Math.PI * 2);
    ctx.arc(4, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#132b1a';
    ctx.fillRect(-5, 2, 3, 3);
    ctx.fillRect(2, 2, 3, 3);
  } else if (behavior === 'phase') {
    const alpha = m.exposed > 0 || t % 1.4 < 0.9 ? 0.9 : 0.35;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#2b1c4d';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.quadraticCurveTo(12, -10, 10, 6);
    ctx.lineTo(7, 15);
    ctx.lineTo(2, 9);
    ctx.lineTo(-3, 15);
    ctx.lineTo(-8, 8);
    ctx.quadraticCurveTo(-12, -10, 0, -16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.violet;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.cyan;
    ctx.fillRect(-5, -7, 3, 3);
    ctx.fillRect(2, -7, 3, 3);
    ctx.globalAlpha = 1;
    if (m.exposed > 0) {
      ctx.strokeStyle = PALETTE.cyan;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (behavior === 'guardian') {
    ctx.fillStyle = '#381d18';
    ctx.beginPath();
    ctx.moveTo(-22, 18);
    ctx.lineTo(-25, -8);
    ctx.lineTo(-14, -20);
    ctx.lineTo(14, -20);
    ctx.lineTo(25, -8);
    ctx.lineTo(22, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d97a3a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#5e3224';
    ctx.fillRect(-28, -12, 10, 16);
    ctx.fillRect(18, -12, 10, 16);
    glowDot(ctx, 0, -2, 18, PALETTE.ember, 0.7);
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(0, -2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-13, -18);
    ctx.lineTo(-19, -32);
    ctx.moveTo(13, -18);
    ctx.lineTo(19, -32);
    ctx.stroke();
    ctx.fillStyle = '#fff0a0';
    ctx.fillRect(-9, -14, 5, 4);
    ctx.fillRect(4, -14, 5, 4);
  }
  ctx.restore();
}

export function drawMonsters(ctx, state, camX, camY) {
  const t = state.time;
  for (const m of state.monsters) {
    if (m.dead) continue;
    const sx = m.x - camX;
    const sy = m.y - camY;
    if (sx < -60 || sy < -60 || sx > 1020 || sy > 600) continue;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, m.radius - 1, m.radius * 0.95, m.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    if (m.enraged > 0) glowDot(ctx, 0, 0, m.radius + 12, PALETTE.crimson, 0.35);
    if (m.burn > 0) glowDot(ctx, 0, 0, m.radius + 10, PALETTE.ember, 0.32);
    if (m.slow > 0) glowDot(ctx, 0, 0, m.radius + 10, PALETTE.cyan, 0.28);
    drawMonsterBody(ctx, m, t);
    if (m.hitFlash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255, 240, 210, ${Math.min(0.75, m.hitFlash * 4)})`;
      ctx.beginPath();
      ctx.arc(0, 0, m.radius + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    if (m.hp < m.maxHp || m.def.id === 'guardian') {
      const w = m.def.id === 'guardian' ? 60 : 24;
      const y = -m.radius - (m.def.id === 'guardian' ? 34 : 12);
      ctx.fillStyle = 'rgba(8, 12, 22, 0.85)';
      ctx.fillRect(-w / 2 - 1, y - 1, w + 2, 6);
      ctx.fillStyle = m.def.id === 'guardian' ? PALETTE.ember : PALETTE.crimson;
      ctx.fillRect(-w / 2, y, w * Math.max(0, m.hp / m.maxHp), 4);
      if (m.def.id === 'guardian') {
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GLOAMSPIRE GUARDIAN', 0, y - 5);
      }
    }
    ctx.restore();
  }
}

export function drawPlayer(ctx, state, camX, camY) {
  const p = state.player;
  const sx = p.x - camX;
  const sy = p.y - camY;
  const t = state.time;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (p.swing) {
    const sw = p.swing;
    const prog = Math.min(1, sw.t / sw.dur);
    const start = sw.angle - sw.arc / 2 + prog * sw.arc * 0.65;
    const end = start + sw.arc * 0.72;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255, 190, 90, ${0.45 * (1 - prog * 0.6)})`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, sw.range, start, end);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 226, 140, ${0.95 * (1 - prog * 0.4)})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, sw.range - 3, start, end);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(126, 240, 234, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, sw.range - 12, start + 0.1, end - 0.1);
    ctx.stroke();
    ctx.restore();
  }

  ctx.rotate(p.aim);
  const step = Math.sin(p.walk) * 2;
  ctx.fillStyle = '#0b1520';
  ctx.fillRect(-14, -11 + step * 0.6, 9, 5);
  ctx.fillRect(-14, 6 - step * 0.6, 9, 5);
  ctx.fillStyle = '#31485e';
  ctx.fillRect(-8, -10 + step * 0.4, 7, 4);
  ctx.fillRect(-8, 6 - step * 0.4, 7, 4);
  ctx.fillStyle = '#c46a2e';
  ctx.beginPath();
  ctx.moveTo(11, -11);
  ctx.lineTo(-10, -9);
  ctx.lineTo(-13, 9);
  ctx.lineTo(11, 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.fillStyle = '#536b80';
  ctx.beginPath();
  ctx.ellipse(-1, -10, 7, 4.5, 0.15, 0, Math.PI * 2);
  ctx.ellipse(-1, 10, 7, 4.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9db4c6';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#536b80';
  ctx.beginPath();
  ctx.arc(2, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8c9d6';
  ctx.stroke();
  ctx.fillStyle = '#e89c4a';
  ctx.beginPath();
  ctx.arc(4, 0, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#182636';
  ctx.fillRect(2, -3, 6, 2);
  ctx.fillStyle = '#9db4c6';
  ctx.fillRect(-5, -7, 4, 14);

  const weapon = WEAPONS[p.inventory.weapon];
  ctx.strokeStyle = weapon.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(5, 8);
  ctx.lineTo(20, 12);
  ctx.stroke();

  ctx.fillStyle = '#b88645';
  ctx.fillRect(9, -12, 5, 6);
  glowDot(ctx, 13, -9, 22, PALETTE.gold, 0.75);
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(13, -9, 3.4 + Math.sin(t * 12) * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (state.shotMode === 'cover' || state.shotMode === 'combat') {
    const label = 'YOU — LANTERN BEARER';
    ctx.save();
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    const width = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(5, 10, 18, 0.76)';
    ctx.fillRect(sx - width / 2, sy - 42, width, 15);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(sx - width / 2 + 0.5, sy - 41.5, width - 1, 14);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(label, sx, sy - 31);
    ctx.restore();
  }

  if (p.hitFlash > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255, 90, 110, ${Math.min(0.6, p.hitFlash * 3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawProjectiles(ctx, state, camX, camY) {
  for (const pr of state.projectiles) {
    if (pr.dead) continue;
    const sx = pr.x - camX;
    const sy = pr.y - camY;
    glowDot(ctx, sx, sy, pr.radius * 4, pr.color, 0.65);
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(sx, sy, pr.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff4d0';
    ctx.beginPath();
    ctx.arc(sx, sy, pr.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
}

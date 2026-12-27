import { PALETTE, WEAPONS, RELICS, MONSTER_TYPES, TOTAL_FLOORS } from './config.js';
import { hotbarSlots, inventorySummary } from './inventory.js';

const MONSTER_SPECIES = Object.keys(MONSTER_TYPES).filter((id) => id !== 'guardian').length;
const RELIC_COUNT = Object.keys(RELICS).length;

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
}

function bar(ctx, x, y, w, h, value, max, color, label, segments = 0) {
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(x, y, w, h);
  const frac = Math.max(0, Math.min(1, value / max));
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, (w - 2) * frac, h - 2);
  if (segments > 0) {
    ctx.strokeStyle = '#0b1220';
    ctx.lineWidth = 1;
    for (let i = 1; i < segments; i += 1) {
      const sx = x + (w * i) / segments;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx, y + h);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = '#4a5d72';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 2, y - 3);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.ceil(value)}/${max}`, x + w, y - 3);
}

function drawHotbarIcon(ctx, slot, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = slot.color;
  ctx.fillStyle = slot.color;
  ctx.lineWidth = 2.5;
  if (slot.icon === 'blade') {
    ctx.beginPath();
    ctx.moveTo(-7, 8);
    ctx.lineTo(8, -9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-9, 1);
    ctx.lineTo(-1, 9);
    ctx.stroke();
  } else if (slot.icon === 'draught') {
    ctx.fillRect(-2, -9, 4, 5);
    ctx.beginPath();
    ctx.arc(0, 2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (slot.icon === 'oil') {
    ctx.fillStyle = '#c9a264';
    ctx.fillRect(-3, -9, 6, 4);
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(5, -5);
    ctx.lineTo(6, 8);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
  } else if (slot.icon === 'key') {
    ctx.beginPath();
    ctx.arc(-4, -3, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, -3);
    ctx.lineTo(8, 6);
    ctx.moveTo(4, 2);
    ctx.lineTo(7, -1);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 9);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHud(ctx, state) {
  const p = state.player;
  const o = state.objective;

  panel(ctx, 12, 10, 352, 96);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LANTERN DEEP', 22, 29);
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`FLOOR ${state.floor} / ${TOTAL_FLOORS}`, 354, 29);
  ctx.textAlign = 'left';
  ctx.fillStyle = o.color ?? PALETTE.gold;
  ctx.font = 'bold 11px monospace';
  ctx.fillText(o.title, 22, 48);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '10px monospace';
  ctx.fillText(o.detail, 22, 64);
  const chips = [
    { text: `KEYS ${p.inventory.key}`, on: p.inventory.key > 0, color: PALETTE.gold },
    { text: o.vaultOpen ? 'VAULT OPEN' : 'VAULT SEALED', on: o.vaultOpen, color: PALETTE.amber },
    { text: p.inventory.sigil ? 'SIGIL ✓' : 'NO SIGIL', on: p.inventory.sigil, color: PALETTE.violet },
    { text: o.beaconLit ? 'BEACON LIT' : 'BEACON DARK', on: o.beaconLit, color: PALETTE.acid },
  ];
  let cx = 22;
  for (const chip of chips) {
    ctx.fillStyle = chip.on ? 'rgba(255,180,77,0.16)' : 'rgba(30,44,62,0.75)';
    ctx.fillRect(cx, 72, 82, 14);
    ctx.strokeStyle = chip.on ? chip.color : '#3d5168';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 0.5, 72.5, 81, 13);
    ctx.fillStyle = chip.on ? chip.color : PALETTE.dim;
    ctx.font = 'bold 8px monospace';
    ctx.fillText(chip.text, cx + 5, 82);
    cx += 86;
  }
  ctx.fillStyle = '#7f9bb0';
  ctx.font = '9px monospace';
  ctx.fillText(`${TOTAL_FLOORS} FLOORS · ${MONSTER_SPECIES} MONSTERS · ${RELIC_COUNT} RELICS · KEYS / VAULTS / SHRINES / TRAPS`, 22, 100);

  panel(ctx, 12, 444, 936, 86);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`EMBER OIL ${Math.ceil(p.oil)}%`, 24, 459);
  ctx.fillStyle = state.flare.cooldown <= 0 ? PALETTE.gold : PALETTE.dim;
  ctx.textAlign = 'right';
  ctx.fillText(state.flare.cooldown <= 0 ? '[Q] FLARE READY' : 'FLARE RECHARGING', 220, 459);
  ctx.fillStyle = 'rgba(255,180,77,0.18)';
  ctx.fillRect(24, 463, 196, 4);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(24, 463, 196 * (p.oil / p.maxOil), 4);
  bar(ctx, 24, 486, 196, 11, p.hp, p.maxHp, PALETTE.crimson, 'HEALTH', 10);
  bar(ctx, 24, 508, 196, 8, p.stamina, p.maxStamina, '#8ce34f', 'STAMINA');
  bar(ctx, 24, 528, 196, 8, p.mana, p.maxMana, PALETTE.teal, 'MANA');

  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY — press I', 238, 459);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '9px monospace';
  ctx.fillText('1-6 USE / EQUIP · E INTERACT', 390, 459);

  const slots = hotbarSlots(p);
  for (let i = 0; i < slots.length; i += 1) {
    const s = slots[i];
    const sx = 238 + i * 72;
    const sy = 466;
    ctx.fillStyle = '#152233';
    ctx.fillRect(sx, sy, 66, 56);
    ctx.strokeStyle = i === 0 ? WEAPONS[p.inventory.weapon].color : '#4c637a';
    ctx.lineWidth = i === 0 ? 2 : 1;
    ctx.strokeRect(sx + 0.5, sy + 0.5, 65, 55);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(s.key, sx + 4, sy + 12);
    drawHotbarIcon(ctx, s, sx + 33, sy + 27);
    if (s.count) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`x${s.count}`, sx + 62, sy + 12);
    }
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '8px monospace';
    ctx.textAlign = 'center';
    const label = s.short;
    ctx.fillText(label, sx + 33, sy + 51);
  }

  const rx = 686;
  panel(ctx, rx, 452, 254, 72);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${p.inventory.coins} GOLD`, rx + 10, 469);
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillText(`${state.stats.kills} KILLS`, rx + 112, 469);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '9px monospace';
  const relicText = p.inventory.relics.length
    ? p.inventory.relics.map((id) => RELICS[id].name).join(', ')
    : 'No relics equipped yet';
  ctx.fillText(relicText.slice(0, 36), rx + 10, 486);
  ctx.fillStyle = '#8da3b5';
  ctx.fillText('WASD · LMB slash · RMB/F bolt', rx + 10, 500);
  ctx.fillText('C dash · Q flare · E interact · R restart', rx + 10, 514);

  for (let i = 0; i < Math.min(2, state.toasts.length); i += 1) {
    const toast = state.toasts[state.toasts.length - 1 - i];
    ctx.globalAlpha = Math.min(1, toast.life * 1.5);
    ctx.fillStyle = 'rgba(10, 18, 30, 0.9)';
    ctx.fillRect(300, 412 - i * 22, 360, 19);
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1;
    ctx.strokeRect(300.5, 412.5 - i * 22, 359, 18);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(toast.text, 480, 425 - i * 22);
    ctx.globalAlpha = 1;
  }
}

export function drawInventoryScreen(ctx, state) {
  const p = state.player;
  const inv = p.inventory;
  const x = 176;
  const y = 78;
  const w = 608;
  const h = 372;
  ctx.fillStyle = 'rgba(4, 8, 16, 0.62)';
  ctx.fillRect(0, 0, 960, 540);
  panel(ctx, x, y, w, h);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY & EQUIPMENT', x + 20, y + 30);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '10px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`FLOOR ${state.floor}/${TOTAL_FLOORS} · ${inv.coins} GOLD · ${state.stats.kills} KILLS`, x + w - 20, y + 30);

  ctx.fillStyle = PALETTE.cyan;
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('EQUIPPED WEAPON & RELICS', x + 20, y + 56);
  const items = inventorySummary(p);
  const weapon = items[0];
  const relics = items.slice(1, 9);
  const short = (text, max = 50) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

  ctx.fillStyle = 'rgba(24, 38, 56, 0.92)';
  ctx.fillRect(x + 20, y + 66, w - 40, 28);
  ctx.strokeStyle = weapon.color;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 20.5, y + 66.5, w - 41, 27);
  ctx.fillStyle = weapon.color;
  ctx.fillRect(x + 25, y + 72, 5, 16);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 11px monospace';
  ctx.fillText(weapon.name, x + 39, y + 78);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '9px monospace';
  ctx.fillText(short(weapon.desc, 78), x + 39, y + 89);

  const colW = (w - 52) / 2;
  for (let i = 0; i < relics.length; i += 1) {
    const it = relics[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ix = x + 20 + col * (colW + 12);
    const iy = y + 102 + row * 47;
    ctx.fillStyle = 'rgba(24, 38, 56, 0.9)';
    ctx.fillRect(ix, iy, colW, 40);
    ctx.strokeStyle = it.color;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(ix + 0.5, iy + 0.5, colW - 1, 39);
    ctx.fillStyle = it.color;
    ctx.fillRect(ix + 5, iy + 7, 5, 25);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 10px monospace';
    ctx.fillText(it.name, ix + 18, iy + 15);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '8px monospace';
    ctx.fillText(short(it.desc, 47), ix + 18, iy + 30);
  }

  const by = y + 302;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11px monospace';
  ctx.fillText('SATCHEL', x + 20, by);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '11px monospace';
  ctx.fillText(`[2] Healing Draught x${inv.draught} — +42 HP`, x + 20, by + 18);
  ctx.fillText(`[3] Ember Oil Flask x${inv.oilFlask} — +45 lantern oil`, x + 20, by + 34);
  ctx.fillText(`[4] Iron Vault Key x${inv.key} — opens the sealed vault`, x + 20, by + 50);
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillText(`BEACON SIGIL: ${inv.sigil ? 'CARRIED' : 'NOT FOUND'}`, x + 340, by + 18);
  ctx.fillText(`OIL: ${Math.ceil(p.oil)}%  ·  MANA: ${Math.ceil(p.mana)}%`, x + 340, by + 34);
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('Press I or Esc to close · 1-6 to use items', x + 340, by + 50);
}

export function drawEndScreen(ctx, state) {
  const victory = state.screen === 'victory';
  ctx.fillStyle = 'rgba(4, 8, 16, 0.75)';
  ctx.fillRect(0, 0, 960, 540);
  panel(ctx, 260, 130, 440, 280);
  ctx.strokeStyle = victory ? PALETTE.gold : PALETTE.crimson;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(261, 131, 438, 278);
  ctx.fillStyle = victory ? PALETTE.gold : PALETTE.crimson;
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(victory ? 'THE SUNFORGE BURNS' : 'THE LANTERN GOES OUT', 480, 182);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '14px monospace';
  ctx.fillText(victory ? `All ${TOTAL_FLOORS} beacons relit. Gloamspire is yours.` : `You fell on floor ${state.floor} of ${TOTAL_FLOORS}.`, 480, 218);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '12px monospace';
  ctx.fillText(`Monsters slain: ${state.stats.kills}   Gold: ${state.stats.coins}`, 480, 256);
  ctx.fillText(`Floors cleared: ${state.stats.floorsCleared}   Bolts: ${state.stats.bolts}`, 480, 278);
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = 'bold 14px monospace';
  ctx.fillText('PRESS R TO DESCEND AGAIN', 480, 336);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '11px monospace';
  ctx.fillText('WASD move · LMB slash · RMB bolt · C dash · Q flare', 480, 368);
}

export function drawPauseScreen(ctx) {
  ctx.fillStyle = 'rgba(4, 8, 16, 0.65)';
  ctx.fillRect(0, 0, 960, 540);
  panel(ctx, 310, 175, 340, 190);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 480, 225);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '12px monospace';
  ctx.fillText('Press Esc or P to resume', 480, 268);
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('Press R to restart from floor 1', 480, 296);
  ctx.fillText('Press M to toggle sound', 480, 322);
}

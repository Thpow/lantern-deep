import { PALETTE } from './config.js';
import { hasRelic } from './inventory.js';
import { addScreenShake } from './feel/screen-shake.js';

export const FLARE_COST_OIL = 16;
export const FLARE_COST_MANA = 10;
export const FLARE_DURATION = 1.65;

export function flareRadiusTiles(state) {
  return hasRelic(state.player, 'flarePrism') ? 13 : 11;
}

export function triggerLanternFlare(state) {
  const p = state.player;
  if (state.flare.cooldown > 0 || p.oil < FLARE_COST_OIL || p.mana < FLARE_COST_MANA) return false;
  p.oil -= FLARE_COST_OIL;
  p.mana -= FLARE_COST_MANA;
  state.flare.active = FLARE_DURATION;
  state.flare.cooldown = 3.2;
  state.flare.radius = flareRadiusTiles(state) * 32;
  addScreenShake(state.shake, 3.5);
  for (let i = 0; i < 34; i += 1) {
    const a = (i / 34) * Math.PI * 2;
    state.particles.push({
      x: p.x, y: p.y,
      vx: Math.cos(a) * (120 + (i % 4) * 42),
      vy: Math.sin(a) * (120 + (i % 4) * 42),
      life: 0.6 + (i % 3) * 0.15,
      maxLife: 0.9,
      size: 2.5 + (i % 3),
      color: i % 3 === 0 ? PALETTE.cyan : PALETTE.gold,
      kind: 'ember', gravity: -18,
    });
  }
  return true;
}

export function updateLanternFlare(state, dt) {
  state.flare.active = Math.max(0, state.flare.active - dt);
  state.flare.cooldown = Math.max(0, state.flare.cooldown - dt);
  const tiles = flareRadiusTiles(state);
  state.flare.radius = state.flare.active > 0 ? (tiles - (1 - state.flare.active / FLARE_DURATION) * 2) * 32 : 0;
}

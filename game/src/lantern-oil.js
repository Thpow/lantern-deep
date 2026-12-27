import { hasRelic } from './inventory.js';

export function updateLanternOil(state, dt) {
  const p = state.player;
  const drain = hasRelic(p, 'lanternWard') ? 0.9 : 1.45;
  p.oil = Math.max(6, p.oil - drain * dt);
}

export function lanternRadiusTiles(state) {
  const p = state.player;
  const base = 4.6 + (p.oil / p.maxOil) * 3.6;
  const flareBase = hasRelic(p, 'flarePrism') ? 12.4 : 10.5;
  return state.flare.active > 0 ? Math.max(base, flareBase) : base;
}

export function lanternLightPx(state) {
  return lanternRadiusTiles(state) * 32;
}

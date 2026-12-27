import { PLAYER_BASE, PALETTE } from './config.js';
import { accelerateMovement } from './feel/movement-acceleration.js';
import { consumeBufferedAction, decayInputBuffer } from './feel/input-buffer.js';
import { updateScreenShake, addScreenShake } from './feel/screen-shake.js';
import { updateHitFlash } from './feel/hit-flash.js';
import { updateMonsters } from './monsters.js';
import { startMeleeSwing, updateMeleeSwing, startDash } from './combat.js';
import { fireEmberBolt, updateProjectiles } from './projectiles.js';
import { updatePickups } from './loot.js';
import { updateTraps } from './traps.js';
import { updateShrines } from './shrines.js';
import { updateChests } from './chests.js';
import { updateProgression } from './progression.js';
import { updateLanternOil, lanternRadiusTiles } from './lantern-oil.js';
import { triggerLanternFlare, updateLanternFlare } from './lantern-flare.js';
import { updateParticles, spawnAmbientEmber } from './particles.js';
import { updateDamageNumbers } from './damage-numbers.js';
import { updateFog } from './fog-memory.js';
import { moveCircleAgainstMap } from './tiles.js';
import { hasRelic } from './inventory.js';

export function stepWorld(state, wish, buffer, aimAngle, dt, sound, shake, impact) {
  state.shake = shake;
  state.impact = impact;
  if (state.screen !== 'play' || state.inventoryOpen || state.cartographyOpen) {
    decayInputBuffer(buffer, dt);
    return;
  }
  state.time += dt;
  state.entranceFlash = Math.max(0, state.entranceFlash - dt * 1.8);
  decayInputBuffer(buffer, dt);
  updateScreenShake(shake, dt, state.rng);

  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    impact.hitstop = state.hitstop;
    return;
  }
  state.hitstop = impact.hitstop;

  const p = state.player;
  p.invuln = Math.max(0, p.invuln - dt);
  p.boltCooldown = Math.max(0, p.boltCooldown - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.stamina = Math.min(p.maxStamina, p.stamina + 23 * dt);
  p.mana = Math.min(p.maxMana, p.mana + 7.5 * dt);
  updateHitFlash(p, dt);
  if (aimAngle !== null) p.aim = aimAngle;

  const flareWasActive = state.flare.active > 0;
  if (consumeBufferedAction(buffer, 'flare')) {
    if (triggerLanternFlare(state)) sound.flare();
  }
  updateLanternFlare(state, dt);
  updateLanternOil(state, dt);

  if (consumeBufferedAction(buffer, 'dash')) startDash(state, wish.x, wish.y);
  if (consumeBufferedAction(buffer, 'melee')) {
    if (startMeleeSwing(state)) sound.slash();
  }
  if (consumeBufferedAction(buffer, 'bolt')) {
    if (fireEmberBolt(state)) sound.bolt();
  }

  const speed = PLAYER_BASE.speed * (hasRelic(p, 'swiftBoots') ? 1.18 : 1);
  if (p.dash) {
    p.dash.t -= dt;
    p.vx = p.dash.dx * 520;
    p.vy = p.dash.dy * 520;
    if (p.dash.t <= 0) p.dash = null;
  } else {
    accelerateMovement(p, wish.x, wish.y, speed, dt);
  }
  p.walk += Math.hypot(p.vx, p.vy) * dt * 0.09;
  moveCircleAgainstMap(p, p.vx * dt, p.vy * dt, state.map, state.objective.vaultOpen);

  updateMeleeSwing(state, dt);
  updateProjectiles(state, dt);
  updateMonsters(state, dt, flareWasActive);
  updatePickups(state, dt);
  updateTraps(state, dt);
  updateShrines(state, dt);
  updateChests(state);
  updateProgression(state);
  updateParticles(state, dt);
  updateDamageNumbers(state, dt);
  updateFog(state, lanternRadiusTiles(state));

  for (const t of state.toasts) t.life -= dt;
  state.toasts = state.toasts.filter((t) => t.life > 0);

  if (state.rng() < 0.22) {
    const torch = state.torches[Math.floor(state.rng() * state.torches.length)];
    if (torch && Math.hypot(torch.x - p.x, torch.y - p.y) < 420) {
      spawnAmbientEmber(state, torch.x, torch.y, torch.color);
    }
  }
  if (state.flare.active > 0 && state.rng() < 0.65) {
    const a = state.rng() * Math.PI * 2;
    const r = 20 + state.rng() * 120;
    spawnAmbientEmber(state, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, PALETTE.gold);
  }
  addScreenShake(shake, impact.shake > 0 ? impact.shake : 0);
  impact.shake = 0;
  impact.hitstop = 0;
}

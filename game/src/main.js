import { STEP, VIEW_W, VIEW_H } from './config.js';
import { createEmptyState } from './state.js';
import { createRandom } from './random.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createSound } from './audio.js';
import { createFixedTimestep, advanceFixedTimestep } from './feel/fixed-timestep.js';
import { createScreenShake } from './feel/screen-shake.js';
import { createCombatImpact } from './feel/combat-impact.js';
import { instantRestart } from './feel/instant-restart.js';
import { populateFloor } from './progression.js';
import { stepWorld } from './world.js';
import { updateCamera } from './camera.js';
import { useHotbarSlot, tryUnlockVault } from './inventory.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261226;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const sound = createSound();

function makeGame() {
  return {
    seed,
    state: createEmptyState(seed, shotName),
    buffer: createInputBufferFresh(),
    clock: createFixedTimestep(),
    shake: createScreenShake(),
    impact: createCombatImpact(),
    sound,
  };
}

function createInputBufferFresh() {
  return { melee: 0, bolt: 0, dash: 0, flare: 0, interact: 0 };
}

const game = makeGame();

function announce(message) {
  if (status) status.textContent = message;
}

function startFresh() {
  instantRestart(game);
  populateFloor(game.state, 1);
  announce('Lantern Deep: find the Iron Key, open the vault, relight the beacon.');
}

if (shotName) {
  sound.setMuted(true);
  stageShot(shotName, game);
  renderer.draw(game.state);
  let painted = 1;
  function paintShot() {
    renderer.draw(game.state);
    painted += 1;
    if (painted >= 2) {
      window.__shotReady = true;
      window.__LANTERN_READY__ = true;
      announce('Lantern Deep screenshot state ready.');
      return;
    }
    requestAnimationFrame(paintShot);
  }
  requestAnimationFrame(paintShot);
} else {
  const input = createInput(canvas);
  game.buffer = input.buffer;
  startFresh();
  let last = performance.now();
  let prevKills = 0;
  let prevCoins = 0;
  let prevHurt = 0;
  let prevBeacon = false;

  function handleUI() {
    const state = game.state;
    if (input.takeMute()) {
      state.muted = !state.muted;
      sound.setMuted(state.muted);
      announce(state.muted ? 'Sound muted.' : 'Sound on.');
    }
    if (input.takeRestart()) {
      startFresh();
      return;
    }
    if (input.takeInventory()) {
      if (state.screen === 'play') {
        state.inventoryOpen = !state.inventoryOpen;
        if (state.inventoryOpen) state.cartographyOpen = false;
        announce(state.inventoryOpen ? 'Inventory open.' : 'Inventory closed.');
      }
    }
    if (input.takeCartography()) {
      if (state.screen === 'play') {
        state.cartographyOpen = !state.cartographyOpen;
        if (state.cartographyOpen) state.inventoryOpen = false;
        announce(state.cartographyOpen ? 'Floor cartography open.' : 'Floor cartography closed.');
      }
    }
    const slot = input.takeHotbar();
    if (slot >= 0 && state.screen === 'play' && !state.inventoryOpen) {
      if (useHotbarSlot(state, slot)) sound.pickup();
    }
    for (const click of input.takeClicks()) {
      if (click === 'melee' || click === 'bolt') {
        if (state.screen === 'dead' || state.screen === 'victory') startFresh();
      }
    }
    if (input.keys.has('Escape') || input.keys.has('KeyP')) {
      if (state.cartographyOpen) state.cartographyOpen = false;
      else if (state.inventoryOpen) state.inventoryOpen = false;
      else if (state.screen === 'play') state.paused = !state.paused;
      input.keys.delete('Escape');
      input.keys.delete('KeyP');
    }
    if (state.screen === 'play' && !state.inventoryOpen && !state.cartographyOpen && !state.paused) {
      const interactBuffer = game.buffer.interact;
      if (interactBuffer > 0) {
        game.buffer.interact = 0;
        if (tryUnlockVault(state)) sound.beacon();
      }
    }
  }

  function update(dt) {
    const state = game.state;
    const mouse = input.mouse;
    const aim = Math.atan2(
      mouse.y - (state.player.y - state.camera.y),
      mouse.x - (state.player.x - state.camera.x),
    );
    stepWorld(state, input.wish(), game.buffer, aim, dt, sound, game.shake, game.impact);
    if (state.stats.kills > prevKills) { sound.hit(); prevKills = state.stats.kills; }
    if (state.stats.coins > prevCoins) { sound.pickup(); prevCoins = state.stats.coins; }
    if (state.stats.damageTaken > prevHurt) { sound.hurt(); prevHurt = state.stats.damageTaken; }
    if (state.objective.beaconLit && !prevBeacon) { sound.beacon(); prevBeacon = true; }
    updateCamera(state.camera, state.player.x, state.player.y, game.shake, dt, {
      w: state.map.w * 32,
      h: state.map.h * 32,
    });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    handleUI();
    advanceFixedTimestep(game.clock, (now - last) / 1000, update);
    last = now;
    renderer.draw(game.state);
    if (!window.__LANTERN_READY__) {
      window.__paintedFrames = (window.__paintedFrames ?? 0) + 1;
      if (window.__paintedFrames >= 2) window.__LANTERN_READY__ = true;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state.screen === 'play') game.state.paused = true;
  });

  announce('Lantern Deep. WASD to move, left click to slash, Q to flare, V for cartography.');
  requestAnimationFrame(frame);
}

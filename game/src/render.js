import { PALETTE, VIEW_W, VIEW_H } from './config.js';
import { drawDungeonTiles, drawTorchesAndChests } from './tiles-render.js';
import { drawPickups, drawMonsters, drawPlayer, drawProjectiles } from './entity-sprites.js';
import { drawParticles, drawDamageNumbers, drawWorldSignposts } from './effects-render.js';
import { drawTelegraphs } from './feel/enemy-telegraphs.js';
import { drawTorchlight } from './torchlight.js';
import { drawMinimap } from './minimap.js';
import { drawCartographyOverlay } from './cartography.js';
import { drawHud, drawInventoryScreen, drawEndScreen, drawPauseScreen } from './hud.js';

export function createRenderer(canvas) {
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  return {
    draw(state) {
      const camX = Math.round(state.camera.x + state.camera.shakeX);
      const camY = Math.round(state.camera.y + state.camera.shakeY);
      ctx.fillStyle = PALETTE.void;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.save();
      drawDungeonTiles(ctx, state, camX, camY);
      drawWorldSignposts(ctx, state, camX, camY);
      drawTorchesAndChests(ctx, state, camX, camY);
      drawPickups(ctx, state, camX, camY);
      drawTelegraphs(ctx, state.monsters, camX, camY);
      drawMonsters(ctx, state, camX, camY);
      drawPlayer(ctx, state, camX, camY);
      drawProjectiles(ctx, state, camX, camY);
      drawParticles(ctx, state, camX, camY);
      drawDamageNumbers(ctx, state, camX, camY);
      ctx.restore();

      drawTorchlight(ctx, state, camX, camY);

      if (state.entranceFlash > 0) {
        ctx.fillStyle = `rgba(5, 9, 18, ${Math.min(0.6, state.entranceFlash * 0.6)})`;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }

      drawMinimap(ctx, state);
      drawHud(ctx, state);

      if (state.cartographyOpen) drawCartographyOverlay(ctx, state);
      if (state.inventoryOpen) drawInventoryScreen(ctx, state);
      else if (state.screen === 'dead' || state.screen === 'victory') drawEndScreen(ctx, state);
      else if (state.paused) drawPauseScreen(ctx);
    },
  };
}

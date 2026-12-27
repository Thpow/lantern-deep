import { createEmptyState } from '../state.js';

export function instantRestart(game) {
  const shotMode = game.state.shotMode;
  game.state = createEmptyState(game.seed, shotMode);
  for (const key of Object.keys(game.buffer)) game.buffer[key] = 0;
  game.clock.accumulator = 0;
  if (game.sound && game.sound.reset) game.sound.reset();
  return game.state;
}

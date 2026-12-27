import { STEP } from '../config.js';

export function createFixedTimestep() {
  return { accumulator: 0, maxFrame: 0.2 };
}

export function advanceFixedTimestep(clock, frameSeconds, update) {
  clock.accumulator += Math.min(frameSeconds, clock.maxFrame);
  let steps = 0;
  while (clock.accumulator >= STEP && steps < 12) {
    update(STEP);
    clock.accumulator -= STEP;
    steps += 1;
  }
  return steps;
}

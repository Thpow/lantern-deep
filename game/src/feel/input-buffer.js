export const BUFFER_WINDOW = 0.16;

export function createInputBuffer() {
  return { melee: 0, bolt: 0, dash: 0, flare: 0, interact: 0 };
}

export function pushBufferedAction(buffer, action) {
  if (action in buffer) buffer[action] = BUFFER_WINDOW;
}

export function consumeBufferedAction(buffer, action) {
  if (buffer[action] <= 0) return false;
  buffer[action] = 0;
  return true;
}

export function decayInputBuffer(buffer, dt) {
  for (const key of Object.keys(buffer)) buffer[key] = Math.max(0, buffer[key] - dt);
}

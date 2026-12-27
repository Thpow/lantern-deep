export function addDamageNumber(state, x, y, text, color, size = 15) {
  state.damageNumbers.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9, bold: true });
}

export function updateDamageNumbers(state, dt) {
  for (const d of state.damageNumbers) {
    d.life -= dt;
    d.y -= 30 * dt;
  }
  if (state.damageNumbers.length > 80) state.damageNumbers = state.damageNumbers.filter((d) => d.life > 0);
}

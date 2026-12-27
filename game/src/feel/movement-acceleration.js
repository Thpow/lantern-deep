export function accelerateMovement(entity, wishX, wishY, maxSpeed, dt, accel = 1450, friction = 11) {
  const len = Math.hypot(wishX, wishY);
  const nx = len > 0 ? wishX / len : 0;
  const ny = len > 0 ? wishY / len : 0;
  if (len > 0) {
    entity.vx += nx * accel * dt;
    entity.vy += ny * accel * dt;
    const speed = Math.hypot(entity.vx, entity.vy);
    if (speed > maxSpeed) {
      entity.vx = (entity.vx / speed) * maxSpeed;
      entity.vy = (entity.vy / speed) * maxSpeed;
    }
  } else {
    const damp = Math.exp(-friction * dt);
    entity.vx *= damp;
    entity.vy *= damp;
    if (Math.abs(entity.vx) < 1) entity.vx = 0;
    if (Math.abs(entity.vy) < 1) entity.vy = 0;
  }
}

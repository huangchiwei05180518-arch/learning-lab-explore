export function normalizedAngle(angle){return ((angle%360)+360)%360}
export function illumination(angle){return (1-Math.cos(normalizedAngle(angle)*Math.PI/180))/2}
export function phaseName(angle){const a=normalizedAngle(angle);return a<.5||a>359.5?'新月':Math.abs(a-90)<.5?'上弦月':Math.abs(a-180)<.5?'滿月':Math.abs(a-270)<.5?'下弦月':a<90?'眉月':a<180?'盈凸月':a<270?'虧凸月':'殘月'}
export function lockedRotation(angle){return normalizedAngle(angle)*Math.PI/180+Math.PI}

export function drawPhaseDisk(ctx, radians) {
  const image = ctx.createImageData(180, 180);
  const lightX = Math.sin(radians), lightZ = -Math.cos(radians);
  for (let y = 0; y < 180; y++) {
    for (let x = 0; x < 180; x++) {
      const dx = (x - 90) / 78, dy = (y - 90) / 78;
      const radiusSquared = dx * dx + dy * dy;
      if (radiusSquared > 1) continue;
      const light = Math.max(0, dx * lightX + Math.sqrt(1 - radiusSquared) * lightZ);
      const brightness = light > 0 ? 75 + 160 * Math.sqrt(light) : 22;
      const pixel = (y * 180 + x) * 4;
      image.data[pixel] = brightness;
      image.data[pixel + 1] = brightness * .97;
      image.data[pixel + 2] = brightness * .90;
      image.data[pixel + 3] = 255;
    }
  }
  ctx.clearRect(0, 0, 180, 180);
  ctx.putImageData(image, 0, 0);
}

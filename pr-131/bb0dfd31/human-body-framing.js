import { MathUtils, Vector3 } from './vendor/three.module.js';

export function forEachBoundCorner(bounds, visit) {
  const corner = new Vector3();
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) visit(corner.set(x, y, z));
    }
  }
}

export function frameOrgan(bounds, camera, target, viewportHeight, maxDistance) {
  const center = bounds.getCenter(new Vector3());
  const direction = camera.position.clone().sub(target).normalize();
  const right = new Vector3().crossVectors(camera.up, direction).normalize();
  const up = new Vector3().crossVectors(direction, right);
  const halfFov = Math.tan(MathUtils.degToRad(camera.getEffectiveFOV()) / 2);
  const horizontal = halfFov * camera.aspect * .76;
  // Leave room above the model for the camera controls, including on short viewports.
  const vertical = halfFov * MathUtils.clamp(1 - 136 / viewportHeight, .48, .74);
  let distance = .4;
  forEachBoundCorner(bounds, corner => {
    corner.sub(center);
    const depth = corner.dot(direction);
    const edgeDistance = Math.max(
      Math.abs(corner.dot(right)) / horizontal,
      Math.abs(corner.dot(up)) / vertical,
      camera.near + .02
    );
    distance = Math.max(distance, depth + edgeDistance);
  });
  return [...direction.multiplyScalar(Math.min(distance, maxDistance)).add(center).toArray(), ...center.toArray()];
}

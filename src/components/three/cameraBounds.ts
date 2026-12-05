import * as THREE from 'three';
import { sampleBayClearanceRadius, sampleMountainHeightAtWorld } from './TaipeiBasinBackdrop';

/** Inset from the actual terrain's innermost ring, including near-plane clearance. */
export function constrainBayCamera(position: THREE.Vector3, target: THREE.Vector3) {
  target.x = THREE.MathUtils.clamp(target.x, -22, 22);
  target.z = THREE.MathUtils.clamp(target.z, -14, 16);
  target.y = THREE.MathUtils.clamp(target.y, .2, 4.5);
  const theta = Math.atan2(position.z, position.x);
  const norm = Math.hypot(position.x, position.z) / sampleBayClearanceRadius(theta);
  if (norm > 1) {
    // Preserve orbit distance by moving upwards when the horizontal orbit reaches the bay wall.
    const distanceSq = position.distanceToSquared(target);
    position.x /= norm; position.z /= norm;
    const horizontalSq = (position.x - target.x) ** 2 + (position.z - target.z) ** 2;
    position.y = target.y + Math.sqrt(Math.max(0, distanceSq - horizontalSq));
  }
  // A hard floor: interpolation would leave several rendered frames below safe clearance.
  position.y = Math.max(position.y, 7.5, sampleMountainHeightAtWorld(position.x, position.z) + 7);
}

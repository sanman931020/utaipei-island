import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { LandmarkConfig } from '@/types/campus';

/** Each neighboring height transition is built once, at the midpoint of its shared edge. */
export function TerraceConnections({ landmarks }: { landmarks: LandmarkConfig[] }) {
  const geometries = useMemo(() => {
    const stone: THREE.BufferGeometry[] = [], rails: THREE.BufferGeometry[] = [];
    for (let i = 0; i < landmarks.length; i++) for (let j = i + 1; j < landmarks.length; j++) {
      const a = new THREE.Vector3(...landmarks[i].position), b = new THREE.Vector3(...landmarks[j].position);
      const distance = Math.hypot(a.x - b.x, a.z - b.z), rise = Math.abs(a.y - b.y);
      if (distance < 9.5 || distance > 10.2 || rise < .12) continue;
      const low = a.y < b.y ? a : b, high = a.y < b.y ? b : a;
      const angle = Math.atan2(high.x - low.x, high.z - low.z);
      const center = low.clone().add(high).multiplyScalar(.5); center.y = low.y + .31;
      const transform = new THREE.Matrix4().makeRotationY(angle); transform.setPosition(center);
      const run = 2.7;
      const put = (g: THREE.BufferGeometry, x: number, y: number, z: number, list: THREE.BufferGeometry[]) => {
        // The last tread meets the seam at the upper floor, with a small overlap at the joint.
        g.translate(x, y, z - run / 2 + .06).applyMatrix4(transform);
        list.push(g);
      };
      const n = Math.ceil(rise / .14);
      for (let s = 0; s < n; s++) put(new THREE.BoxGeometry(.85, rise * (s + 1) / n, run / n + .012), -.55, rise * (s + 1) / n / 2, -run / 2 + (s + .5) * run / n, stone);
      // Parallel ramp meets both landings; narrow parapets follow the slope.
      const slope = -Math.atan2(rise, run), length = Math.hypot(run, rise);
      put(new THREE.BoxGeometry(.65, .1, length).rotateX(slope), .45, rise / 2, 0, stone);
      for (const x of [-1.04, -.09, .84]) {
        put(new THREE.BoxGeometry(.035, .035, length).rotateX(slope), x, rise / 2 + .4, 0, rails);
        for (let k = 0; k <= 4; k++) put(new THREE.CylinderGeometry(.025, .025, .42, 5), x, rise * k / 4 + .2, -run / 2 + run * k / 4, rails);
      }
    }
    const merged = [stone, rails].map(gs => { const g = mergeGeometries(gs); gs.forEach(p => p.dispose()); return g; });
    return merged;
  }, [landmarks]);
  useEffect(() => () => geometries.forEach(g => g.dispose()), [geometries]);
  return <group name="terrace-walking-obstacles">{geometries.map((g, i) => <mesh key={i} geometry={g} castShadow receiveShadow>
    <meshStandardMaterial color={i ? '#647377' : '#d6c9b2'} roughness={.9} />
  </mesh>)}</group>;
}

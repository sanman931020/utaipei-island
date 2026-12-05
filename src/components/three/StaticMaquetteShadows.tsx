import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useIslandStore } from '@/store/useIslandStore';

/** Cache architectural shadows until the lighting or scene changes. Moving props never leave baked ghosts. */
export function StaticMaquetteShadows() {
  const { gl, scene } = useThree();
  const time = useIslandStore(s => s.timeOfDay);
  const closeup = useIslandStore(s => Boolean(s.selectedLandmarkId));
  const lastSun = useRef({ time: 0, position: new THREE.Vector3() });
  useFrame(({ clock }) => {
    if (clock.elapsedTime - lastSun.current.time < .5) return;
    lastSun.current.time = clock.elapsedTime;
    const sun = scene.getObjectByName('maquette-sun');
    if (!(sun instanceof THREE.DirectionalLight) || sun.position.distanceToSquared(lastSun.current.position) < .05) return;
    lastSun.current.position.copy(sun.position);
    gl.shadowMap.needsUpdate = true; sun.shadow.needsUpdate = true;
  });
  useEffect(() => {
    const sun = scene.getObjectByName('maquette-sun');
    if (!(sun instanceof THREE.DirectionalLight)) return;
    const movingMeshes: THREE.Mesh[] = [];
    scene.traverse(o => {
      if (!(o instanceof THREE.Mesh) || !o.castShadow) return;
      let moving = false;
      for (let parent: THREE.Object3D | null = o; parent; parent = parent.parent) {
        if (parent.userData.moving) { moving = true; break; }
      }
      if (moving) { o.castShadow = false; movingMeshes.push(o); }
    });
    const autoUpdate = gl.shadowMap.autoUpdate, shadowAutoUpdate = sun.shadow.autoUpdate;
    gl.shadowMap.autoUpdate = false; sun.shadow.autoUpdate = false;
    gl.shadowMap.needsUpdate = true; sun.shadow.needsUpdate = true;
    return () => {
      gl.shadowMap.autoUpdate = autoUpdate; sun.shadow.autoUpdate = shadowAutoUpdate;
      movingMeshes.forEach(o => { o.castShadow = true; });
    };
  }, [gl, scene, time, closeup]);
  return null;
}

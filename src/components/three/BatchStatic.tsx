import { useLayoutEffect, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Batch existing hand-authored JSX without changing its shapes, material finish or animated props. */
export function BatchStatic({ children, revision }: { children: ReactNode; revision: string }) {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.updateWorldMatrix(true, true);
    const inverse = root.matrixWorld.clone().invert();
    const batches = new Map<string, { geometries: THREE.BufferGeometry[]; material: THREE.Material; cast: boolean; receive: boolean }>();
    const originals: THREE.Mesh[] = [], merged: THREE.Mesh[] = [];
    root.traverse(o => {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || !o.visible || Array.isArray(o.material)) return;
      for (let p: THREE.Object3D | null = o; p && p !== root; p = p.parent) if (p.userData.moving) return;
      const m = o.material;
      if (!(m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshBasicMaterial) || m.map) return;
      const standard = m instanceof THREE.MeshStandardMaterial ? m : null;
      const key = JSON.stringify([m.type, m.color.getHex(), standard?.emissive.getHex(), standard?.emissiveIntensity,
        standard?.roughness, standard?.metalness, m.opacity, m.transparent, m.depthWrite, m.side, m.vertexColors,
        standard?.flatShading, m.toneMapped, o.castShadow, o.receiveShadow]);
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.deleteAttribute('uv');
      g.applyMatrix4(inverse.clone().multiply(o.matrixWorld));
      const batch = batches.get(key) ?? { geometries: [], material: m, cast: o.castShadow, receive: o.receiveShadow };
      batch.geometries.push(g); batches.set(key, batch);
      originals.push(o); o.visible = false;
    });
    for (const b of batches.values()) {
      const geometry = mergeGeometries(b.geometries); b.geometries.forEach(g => g.dispose());
      const mesh = new THREE.Mesh(geometry, b.material);
      mesh.userData.renderBatch = true;
      mesh.castShadow = b.cast; mesh.receiveShadow = b.receive;
      merged.push(mesh); root.add(mesh);
    }
    return () => {
      originals.forEach(o => { o.visible = true; });
      merged.forEach(o => { root.remove(o); o.geometry.dispose(); });
    };
  }, [revision]);
  return <group ref={ref}>{children}</group>;
}

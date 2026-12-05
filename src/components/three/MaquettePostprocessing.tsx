import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { EffectComposer, SelectiveBloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { useIslandStore } from '@/store/useIslandStore';

/** Only emissive meshes join the effect; matte roofs, white clouds and the sea stay crisp. */
export function MaquettePostprocessing() {
  const scene = useThree(s => s.scene);
  const time = useIslandStore(s => s.timeOfDay);
  const collaboration = useIslandStore(s => s.showCollabLines);
  const active = useIslandStore(s => s.activeCollabId);
  const [selection, setSelection] = useState<THREE.Object3D[]>([]);
  const [lights, setLights] = useState<THREE.Object3D[]>([]);
  useEffect(() => {
    const meshes: THREE.Object3D[] = [], illumination: THREE.Object3D[] = [];
    scene.traverse(o => {
      if (o instanceof THREE.Light) illumination.push(o);
      if (o instanceof THREE.Mesh) {
        const materials = Array.isArray(o.material) ? o.material : [o.material];
        if (materials.some(m => m instanceof THREE.MeshStandardMaterial && m.emissiveIntensity > 0 && m.emissive.getHex() !== 0)) meshes.push(o);
      }
    });
    setSelection(meshes); setLights(illumination);
  }, [scene, time, collaboration, active]);
  if (!lights.length) return null;
  return <EffectComposer multisampling={0} enableNormalPass={false}>
    <SelectiveBloom selection={selection} lights={lights} selectionLayer={11} ignoreBackground
      intensity={time === 'night' ? .65 : time === 'sunset' ? .42 : .08}
      luminanceThreshold={.45} luminanceSmoothing={.35} mipmapBlur levels={4} radius={.55} resolutionScale={.5} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  </EffectComposer>;
}

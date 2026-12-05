import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, SelectiveBloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode, type SelectiveBloomEffect } from 'postprocessing';
import * as THREE from 'three';
import { useIslandStore } from '@/store/useIslandStore';

/** Only emissive meshes join the effect; matte roofs, white clouds and the sea stay crisp. */
export function MaquettePostprocessing() {
  const scene = useThree(s => s.scene);
  const time = useIslandStore(s => s.timeOfDay);
  const collaboration = useIslandStore(s => s.showCollabLines);
  const active = useIslandStore(s => s.activeCollabId);
  const paused = useIslandStore(s => s.isPaused);
  const bloom = useRef<SelectiveBloomEffect>(null);
  const intensity = useRef(.08);
  useFrame((_, dt) => {
    if (paused) return;
    const target = time === 'night' ? .65 : time === 'sunset' ? .42 : .08;
    intensity.current = THREE.MathUtils.damp(intensity.current, target, .5, Math.min(dt, .25));
    if (bloom.current) bloom.current.intensity = intensity.current;
  });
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
    <SelectiveBloom ref={bloom} selection={selection} lights={lights} selectionLayer={11} ignoreBackground
      intensity={intensity.current}
      luminanceThreshold={.45} luminanceSmoothing={.35} mipmapBlur levels={4} radius={.55} resolutionScale={.5} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  </EffectComposer>;
}

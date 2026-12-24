import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LandmarkConfig } from '@/types/campus';
import { useIslandStore } from '@/store/useIslandStore';
import { LIGHTING_TRANSITION_SECONDS, transitionProgress } from '@/services/dayCycle';

export function DioramaWater({ color, level, landmarks }: { color: string; level: number; landmarks: LandmarkConfig[] }) {
  const paused = useIslandStore(s => s.isPaused);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uColor: { value: new THREE.Color('#68b7c4') },
      uTiles: { value: landmarks.map(l => new THREE.Vector2(l.position[0], l.position[2])) },
    },
    vertexShader: `varying vec2 vWorld;
      void main() { vec4 world = modelMatrix * vec4(position, 1.0); vWorld = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform vec2 uTiles[10]; varying vec2 vWorld;
      void main() {
        float coast = 1000.0;
        for (int i=0; i<10; i++) {
          vec2 p = abs(vWorld-uTiles[i]);
          float hex = max(p.x*.8660254+p.y*.5, p.x) - 4.97;
          coast = min(coast, hex);
        }
        float shallows = 1.0 - smoothstep(0.0, 4.5, coast);
        float crossWave = vWorld.x * .56 - vWorld.y * 1.35 - uTime * .7;
        float windWave = vWorld.x * .89 + vWorld.y * .78 - uTime * 1.24;
        float swell = sin(windWave + sin(crossWave) * .55);
        float chop = sin(crossWave + sin(windWave * .69) * .72);
        float crest = smoothstep(.67, .99, swell) * smoothstep(-.5, .73, chop);
        float detail = sin(vWorld.x * 3.4 - vWorld.y * 2.3 + uTime * 1.28);
        float fineCrest = smoothstep(.73, 1.0, detail) * smoothstep(.18, .89, swell + chop * .22);
        float shoreWave = .5 + .5 * sin(coast * 5.6 + .37 * sin(crossWave) + uTime * 1.6);
        float foam = (1.0 - smoothstep(.1, 2.1, coast)) * smoothstep(.78, 1.0, shoreWave);
        vec3 c = mix(uColor * .76, uColor * 1.17 + vec3(.012, .072, .047), shallows);
        c *= 1.0 + swell * .13 + chop * .07;
        c += (uColor * .48 + vec3(.018, .034, .045)) * (crest + fineCrest * .25 + foam * .8);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  // Tile layout is immutable; lighting color is updated without recompiling the shader.
  }), [landmarks]);
  const targetColor = useMemo(() => new THREE.Color(color), [color]);
  const fade = useRef({ elapsed: LIGHTING_TRANSITION_SECONDS, from: new THREE.Color(color) });
  useEffect(() => {
    fade.current = { elapsed: 0, from: material.uniforms.uColor.value.clone() };
  }, [material, targetColor]);
  useEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    if (paused) return;
    material.uniforms.uTime.value += Math.min(dt, .05);
    if (fade.current.elapsed < LIGHTING_TRANSITION_SECONDS) {
      fade.current.elapsed += Math.min(dt, .25);
      material.uniforms.uColor.value.lerpColors(fade.current.from, targetColor, transitionProgress(fade.current.elapsed));
    }
  });
  return <mesh position={[0, level, 0]} rotation={[-Math.PI / 2, 0, 0]} material={material}>
    <planeGeometry args={[340, 340]} />
  </mesh>;
}

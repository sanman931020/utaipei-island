import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useIslandStore } from '@/store/useIslandStore';

type Fixture = [x: number, z: number];

export function GroundAccentLighting({ name, fixtures, footprint, spread }: {
  name: string;
  fixtures: Fixture[];
  footprint: number | [width: number, length: number];
  spread: number;
}) {
  const period = useIslandStore(s => s.timeOfDay);
  const level = useRef(0);
  const target = period === 'night' ? 1 : period === 'sunset' ? .58 : 0;
  const bulb = useMemo(() => new THREE.MeshBasicMaterial({ color: '#81776a', toneMapped: false }), []);
  const wash = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uFixtures: { value: fixtures.map(([x, z]) => new THREE.Vector2(x, z)) },
      uColor: { value: new THREE.Color('#ffdaa0') },
      uLevel: { value: 0 },
      uSpread: { value: spread },
    },
    vertexShader: `varying vec2 vGround;
      void main() {
        vGround = vec2(position.x, -position.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform vec2 uFixtures[${fixtures.length}];
      uniform vec3 uColor;
      uniform float uLevel;
      uniform float uSpread;
      varying vec2 vGround;
      void main() {
        float pool = 0.0;
        for (int i = 0; i < ${fixtures.length}; i++) {
          pool += 1.0 - smoothstep(0.0, uSpread, distance(vGround, uFixtures[i]));
        }
        gl_FragColor = vec4(uColor, uLevel * min(pool * .34, .48));
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  }), [fixtures, spread]);
  useEffect(() => () => bulb.dispose(), [bulb]);
  useEffect(() => () => wash.dispose(), [wash]);
  useFrame((_, dt) => {
    level.current = THREE.MathUtils.damp(level.current, target, .85, Math.min(dt, .1));
    wash.uniforms.uLevel.value = level.current;
    bulb.color.setRGB(.24 + 2.2 * level.current, .19 + 1.45 * level.current, .14 + .64 * level.current);
  });

  return (
    <group name={name}>
      <mesh name={`${name}-wash`} position={[0, .003, 0]} rotation={[-Math.PI / 2, 0, 0]} material={wash}>
        {typeof footprint === 'number' ? <circleGeometry args={[footprint, 48]} /> : <planeGeometry args={footprint} />}
      </mesh>
      {fixtures.map(([x, z]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, .075, 0]}>
            <cylinderGeometry args={[.085, .11, .15, 8]} />
            <meshStandardMaterial color="#3e3f43" roughness={.72} />
          </mesh>
          <mesh position={[0, .154, 0]} material={bulb} userData={{ moving: true }}>
            <cylinderGeometry args={[.079, .079, .034, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useIslandStore } from '@/store/useIslandStore';
import { LIGHTING_TRANSITION_SECONDS, transitionProgress } from '@/services/dayCycle';
import type { LightingPreset } from './lightingPresets';

function lightingValues(preset: LightingPreset) {
  return {
    background: new THREE.Color(preset.bg), fog: new THREE.Color(preset.fog),
    ambientColor: new THREE.Color(preset.ambientColor), ambient: preset.ambient,
    sky: new THREE.Color(preset.hemiSky), ground: new THREE.Color(preset.hemiGround),
    sunColor: new THREE.Color(preset.sunColor), sunIntensity: preset.sunIntensity,
    sunPosition: new THREE.Vector3(...preset.sunPos),
  };
}

/** Frame-local interpolation keeps the scene gradual without rerendering the model every frame. */
export function DioramaAtmosphere({ preset }: { preset: LightingPreset }) {
  const initial = useRef(preset).current;
  const paused = useIslandStore(s => s.isPaused);
  const background = useRef<THREE.Color>(null), fog = useRef<THREE.Fog>(null);
  const ambient = useRef<THREE.AmbientLight>(null), hemisphere = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => lightingValues(preset), [preset]);
  const transition = useRef({ elapsed: LIGHTING_TRANSITION_SECONDS, from: lightingValues(initial) });
  useEffect(() => {
    if (!background.current || !fog.current || !ambient.current || !hemisphere.current || !sun.current) return;
    transition.current = {
      elapsed: 0,
      from: {
        background: background.current.clone(), fog: fog.current.color.clone(),
        ambientColor: ambient.current.color.clone(), ambient: ambient.current.intensity,
        sky: hemisphere.current.color.clone(), ground: hemisphere.current.groundColor.clone(),
        sunColor: sun.current.color.clone(), sunIntensity: sun.current.intensity,
        sunPosition: sun.current.position.clone(),
      },
    };
  }, [target]);
  useFrame((_, dt) => {
    if (paused || transition.current.elapsed >= LIGHTING_TRANSITION_SECONDS) return;
    if (!background.current || !fog.current || !ambient.current || !hemisphere.current || !sun.current) return;
    const state = transition.current; state.elapsed += Math.min(dt, .25);
    const t = transitionProgress(state.elapsed), from = state.from;
    background.current.lerpColors(from.background, target.background, t);
    fog.current.color.lerpColors(from.fog, target.fog, t);
    ambient.current.color.lerpColors(from.ambientColor, target.ambientColor, t);
    ambient.current.intensity = THREE.MathUtils.lerp(from.ambient, target.ambient, t);
    hemisphere.current.color.lerpColors(from.sky, target.sky, t);
    hemisphere.current.groundColor.lerpColors(from.ground, target.ground, t);
    sun.current.color.lerpColors(from.sunColor, target.sunColor, t);
    sun.current.intensity = THREE.MathUtils.lerp(from.sunIntensity, target.sunIntensity, t);
    sun.current.position.lerpVectors(from.sunPosition, target.sunPosition, t);
  });
  return <>
    <color ref={background} attach="background" args={[initial.bg]} />
    <fog ref={fog} attach="fog" args={[initial.fog, 115, 270]} />
    <ambientLight ref={ambient} name="maquette-ambient" color={initial.ambientColor} intensity={initial.ambient} />
    <hemisphereLight ref={hemisphere} args={[initial.hemiSky, initial.hemiGround, .65]} />
    <directionalLight ref={sun} name="maquette-sun" position={initial.sunPos} color={initial.sunColor}
      intensity={initial.sunIntensity} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-near={5} shadow-camera-far={175} shadow-camera-left={-65} shadow-camera-right={65}
      shadow-camera-top={55} shadow-camera-bottom={-55} shadow-bias={-.0002} shadow-normalBias={.035} shadow-radius={3} />
    <CampusLightingRig lampIntensity={preset.lampIntensity} />
  </>;
}

function CampusLightingRig({ lampIntensity }: { lampIntensity: number }) {
  const ref = useRef<THREE.Group>(null);
  const paused = useIslandStore(s => s.isPaused);
  const [enabled, setEnabled] = useState(lampIntensity >= 1);
  const fade = useRef({ elapsed: LIGHTING_TRANSITION_SECONDS, from: lampIntensity >= 1 ? lampIntensity * 6.5 : 0 });
  useEffect(() => {
    const first = ref.current?.children[0] as THREE.PointLight | undefined;
    fade.current = { elapsed: 0, from: first?.intensity ?? 0 };
  }, [lampIntensity]);
  useEffect(() => {
    if (lampIntensity >= 1) { setEnabled(true); return; }
    if (paused) return;
    const timer = setTimeout(() => setEnabled(false), LIGHTING_TRANSITION_SECONDS * 1000 + 1000);
    return () => clearTimeout(timer);
  }, [lampIntensity, paused]);
  useFrame((_, dt) => {
    if (paused || !ref.current || fade.current.elapsed >= LIGHTING_TRANSITION_SECONDS) return;
    fade.current.elapsed += Math.min(dt, .25);
    const value = THREE.MathUtils.lerp(fade.current.from, lampIntensity >= 1 ? lampIntensity * 6.5 : 0, transitionProgress(fade.current.elapsed));
    for (const child of ref.current.children) (child as THREE.PointLight).intensity = value;
  });
  return <group ref={ref} visible={enabled}>
    {([
      [-4.95, 3.6, 4.35, '#ffca7a'], [-9.9, 3.2, -4.2, '#ffe0a3'],
      [-9.9, 3, 12.9, '#ffba66'], [14.85, 3.8, 4.35, '#99e6ff'],
    ] as [number, number, number, string][]).map(([x, y, z, color], i) => <pointLight key={i}
      position={[x, y, z]} color={color} intensity={0} distance={16} decay={2} />)}
  </group>;
}

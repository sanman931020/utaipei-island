import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';
import type { KnowledgeBase, SpatialLayout } from '@/types/campus';
import { useIslandStore, type TimeOfDay } from '@/store/useIslandStore';
import { TaipeiBasinBackdrop } from './TaipeiBasinBackdrop';
import { constrainBayCamera } from './cameraBounds';
import { DioramaWater } from './DioramaWater';
import { MaquettePostprocessing } from './MaquettePostprocessing';
import { TerraceConnections } from './TerraceConnections';
import { SceneInspection } from './SceneInspection';
import { StaticMaquetteShadows } from './StaticMaquetteShadows';
import { BatchStatic } from './BatchStatic';
import { OVERVIEW_CAMERA } from '@/store/useIslandStore';
import { ArchipelagoConnections } from './HexArchipelagoWorld';
import { HexDioramaTile } from './HexDioramaTile';
import { CampusCitizens } from './CampusCitizens';

// Soft architectural-maquette / HEART Island daylight, golden-hour & warm-lit twilight presets
const LIGHTING_PRESETS: Record<
  TimeOfDay,
  {
    bg: string;
    fog: string;
    water: string;
    ambient: number;
    ambientColor: string;
    sunPos: [number, number, number];
    sunIntensity: number;
    sunColor: string;
    hemiSky: string;
    hemiGround: string;
    lampIntensity: number;
  }
> = {
  morning: {
    bg: '#e2f0f3',
    fog: '#e2f0f3',
    water: '#72c4ce',
    ambient: 0.85,
    ambientColor: '#fff6ea',
    sunPos: [-32, 38, 28],
    sunIntensity: 1.2,
    sunColor: '#ffecd1',
    hemiSky: '#f0f9ff',
    hemiGround: '#b2c4a2',
    lampIntensity: 0.45,
  },
  day: {
    bg: '#daeef2',
    fog: '#daeef2',
    water: '#68b7c4',
    ambient: 0.88,
    ambientColor: '#fffdf8',
    sunPos: [30, 50, 32],
    sunIntensity: 1.32,
    sunColor: '#fffbf2',
    hemiSky: '#f4fbff',
    hemiGround: '#b5c7a4',
    lampIntensity: 0.35,
  },
  sunset: {
    bg: '#f0ccb3',
    fog: '#ecc5ab',
    water: '#538fa1',
    ambient: 0.62,
    ambientColor: '#ffd6b5',
    sunPos: [-44, 18, 22],
    sunIntensity: 1.38,
    sunColor: '#ffa16b',
    hemiSky: '#ffd2b3',
    hemiGround: '#72757e',
    lampIntensity: 2.4,
  },
  night: {
    bg: '#18293d',
    fog: '#18293d',
    water: '#1a435c',
    ambient: 0.42,
    ambientColor: '#8fb0d4',
    sunPos: [20, 38, -24],
    sunIntensity: 0.58,
    sunColor: '#b5d3f2',
    hemiSky: '#365678',
    hemiGround: '#1a2836',
    lampIntensity: 4.2,
  },
};

/** Warm campus illumination pools & glowing decorative lantern strings across the unified island */
function CampusLightingRig({ lampIntensity }: { lampIntensity: number }) {
  if (lampIntensity < 1) return null;
  const lightPositions: [number, number, number, string][] = [
    [-4.95, 3.6, 4.35, '#ffca7a'], // Bo-Ai Academic Core
    [-14.85, 3.8, 4.35, '#ffd480'], // Safety Harbor Beacon
    [-9.9, 3.2, -4.2, '#ffe0a3'], // Library Courtyard
    [0.0, 4.2, -4.2, '#ffd68a'], // General Ed Urban Hill
    [-9.9, 3.0, 12.9, '#ffba66'], // Counseling Starlight Cinema
    [9.9, 3.8, -4.2, '#ff9ecb'], // Clubs & UTSA Festival Stage
    [14.85, 3.8, 4.35, '#99e6ff'], // Tian-Mu Track & Shin-Hsin Bay
    [19.8, 4.8, -4.2, '#80d4ff'], // IT Cloud Tower & Hilltop Golf
  ];

  return (
    <group>
      {lightPositions.filter((_, i) => i % 2 === 0).map(([x, y, z, color], idx) => (
        <pointLight
          key={idx}
          position={[x, y, z]}
          color={color}
          intensity={lampIntensity * 6.5}
          distance={16}
          decay={2}
        />
      ))}
    </group>
  );
}

function SkyDecor() {
  const isPaused = useIslandStore((s) => s.isPaused);
  const balloonRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const tRef = useRef(0);

  useFrame((_, delta) => {
    if (!isPaused) tRef.current += delta;
    const t = tRef.current;
    if (balloonRef.current) {
      balloonRef.current.position.y = 14.2 + Math.sin(t * 0.7) * 0.8;
      balloonRef.current.rotation.y = t * 0.2;
    }
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(t * 0.07) * 5;
    }
  });

  return (
    <group>
      <group userData={{ moving: true }} ref={balloonRef} position={[-6, 14.2, -16]}>
        <mesh position={[0, 1.6, 0]} castShadow>
          <sphereGeometry args={[1.65, 16, 14]} />
          <meshStandardMaterial color="#df6b4c" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.6, 0]} scale={[1.03, 0.38, 1.03]}>
          <sphereGeometry args={[1.65, 16, 10]} />
          <meshStandardMaterial color="#faf8f4" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.55, 0]} castShadow>
          <boxGeometry args={[0.65, 0.55, 0.65]} />
          <meshStandardMaterial color="#a66843" roughness={0.85} />
        </mesh>
      </group>

      {/* Fluffy Multi-Sphere Cloud Banks floating around the Mountain Peaks */}
      <group ref={cloudsRef}>
        {[
          [-32, 24, -44, 1.45],
          [-6, 27, -48, 1.7],
          [24, 25, -46, 1.9],
          [46, 23, -32, 1.35],
          [-48, 22, -18, 1.25],
        ].map(([cx, cy, cz, sc], idx) => (
          <group key={idx} position={[cx, cy, cz]} scale={sc}>
            <mesh>
              <sphereGeometry args={[2.1, 12, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} transparent opacity={0.92} />
            </mesh>
            <mesh position={[1.8, -0.25, 0.3]}>
              <sphereGeometry args={[1.6, 12, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} transparent opacity={0.92} />
            </mesh>
            <mesh position={[-1.7, -0.3, -0.2]}>
              <sphereGeometry args={[1.5, 12, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} transparent opacity={0.92} />
            </mesh>
            <mesh position={[0.4, 0.65, -0.3]}>
              <sphereGeometry args={[1.35, 10, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} transparent opacity={0.92} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * HEART-Island-style Clamped Camera Rig:
 * - Smooth damping, horizontal ground-plane panning (`screenSpacePanning={false}`)
 * - Hard boundary clamping on BOTH `controls.target` and `camera.position` every frame
 *   so rotating 360°, panning, or zooming out NEVER sends the viewer behind or inside the surrounding mountains!
 */
function CameraRig() {
  const { camera, size, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const zoomDistance = useRef<number | null>(null);
  const zoomOffset = useRef(new THREE.Vector3());
  const cameraTarget = useIslandStore((s) => s.cameraTarget);
  const sidebar = useIslandStore(s => s.showIndexSidebar && !s.stageMode);

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    // Keep the miniature centered in the available viewport beside the fixed index.
    camera.setViewOffset(size.width, size.height, sidebar && size.width >= 640 ? 180 : 0, 0, size.width, size.height);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, sidebar]);

  useEffect(() => {
    if (!cameraTarget || !controlsRef.current) return;
    const ctrl = controlsRef.current;
    zoomDistance.current = null;

    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(ctrl.target);

    gsap.to(camera.position, {
      x: cameraTarget.position[0],
      y: cameraTarget.position[1],
      z: cameraTarget.position[2],
      duration: 0.95,
      ease: 'power3.out',
    });

    gsap.to(ctrl.target, {
      x: cameraTarget.target[0],
      y: cameraTarget.target[1],
      z: cameraTarget.target[2],
      duration: 0.95,
      ease: 'power3.out',
      onUpdate: () => { constrainBayCamera(camera.position, ctrl.target); ctrl.update(); },
    });
    return () => { gsap.killTweensOf(camera.position); gsap.killTweensOf(ctrl.target); };
  }, [camera, cameraTarget]);

  useEffect(() => {
    const canvas = gl.domElement;
    const wheel = (event: WheelEvent) => {
      const ctrl = controlsRef.current;
      if (!ctrl) return;
      event.preventDefault(); event.stopImmediatePropagation();
      gsap.killTweensOf(camera.position); gsap.killTweensOf(ctrl.target);
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1);
      const current = zoomDistance.current ?? camera.position.distanceTo(ctrl.target);
      zoomDistance.current = THREE.MathUtils.clamp(current * Math.exp(THREE.MathUtils.clamp(pixels, -2000, 2000) * .0012), 12, 56);
    };
    canvas.addEventListener('wheel', wheel, { capture: true, passive: false });
    return () => canvas.removeEventListener('wheel', wheel, true);
  }, [camera, gl, size.height]);

  // Every frame: enforce strict anti-mountain-clipping boundaries!
  useFrame((_, dt) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;

    if (zoomDistance.current !== null) {
      const offset = zoomOffset.current.copy(camera.position).sub(ctrl.target);
      const distance = THREE.MathUtils.lerp(offset.length(), zoomDistance.current, 1 - Math.exp(-14 * dt));
      camera.position.copy(ctrl.target).add(offset.setLength(distance));
      if (Math.abs(distance - zoomDistance.current) < .015) zoomDistance.current = null;
    }

    constrainBayCamera(camera.position, ctrl.target);
    camera.lookAt(ctrl.target);
    camera.updateMatrixWorld();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      onStart={() => {
        zoomDistance.current = null;
        gsap.killTweensOf(camera.position);
        if (controlsRef.current) gsap.killTweensOf(controlsRef.current.target);
      }}
      mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      screenSpacePanning={false}
      panSpeed={0.85}
      rotateSpeed={0.75}
      zoomSpeed={0.9}
      minDistance={12}
      maxDistance={56}
      maxPolarAngle={Math.PI / 2 - 0.26}
      minPolarAngle={0.18}
    />
  );
}

export function IslandWorldCanvas({
  kb,
  spatial,
}: {
  kb: KnowledgeBase;
  spatial: SpatialLayout;
}) {
  const timeOfDay = useIslandStore((s) => s.timeOfDay);
  const preset = LIGHTING_PRESETS[timeOfDay];

  const topicByLandmark = new Map(kb.topics.map((t) => [t.landmarkId, t]));

  return (
    <div className="relative z-0 isolate h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: OVERVIEW_CAMERA.position, fov: 52, near: 0.5, far: 360 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: timeOfDay === 'night' ? 1.12 : 1.04,
        }}
      >
        <color attach="background" args={[preset.bg]} />
        <fog attach="fog" args={[preset.fog, 115, 270]} />

        <ambientLight intensity={preset.ambient} color={preset.ambientColor} />
        <hemisphereLight args={[preset.hemiSky, preset.hemiGround, 0.65]} />
        <directionalLight
          name="maquette-sun"
          position={preset.sunPos}
          intensity={preset.sunIntensity}
          color={preset.sunColor}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={5}
          shadow-camera-far={175}
          shadow-camera-left={-65}
          shadow-camera-right={65}
          shadow-camera-top={55}
          shadow-camera-bottom={-55}
          shadow-bias={-0.0002}
          shadow-normalBias={0.035}
          shadow-radius={3}
        />

        {/* Warm Campus PointLight Illumination Pools */}
        <CampusLightingRig lampIntensity={preset.lampIntensity} />

        <DioramaWater color={preset.water} level={spatial.world.waterLevel} landmarks={spatial.landmarks} />
        <TerraceConnections landmarks={spatial.landmarks} />

        {/* Sculpted Multi-Peak Low-Poly Taipei Basin Mountains + 480+ Forest Trees + 7 Satellite Islets */}
        <BatchStatic revision={timeOfDay}><TaipeiBasinBackdrop /></BatchStatic>

        {/* Sweeping Viaduct + Coastal Piers + Interactive Collaboration Arcs */}
        <ArchipelagoConnections
          landmarks={spatial.landmarks}
          collaborations={kb.collaborations}
        />

        {/* Seamlessly Interlocked Multi-Elevation Unified 10-Zone Island Landmass */}
        {spatial.landmarks.map((landmark) => (
          <HexDioramaTile
            key={landmark.id}
            landmark={landmark}
            allLandmarks={spatial.landmarks}
            topic={topicByLandmark.get(landmark.id)}
          />
        ))}

        {/* 34 Diverse Animated Chibi Citizens (Varied Height, Build, Gender, Hairstyles & Carry Mode!) */}
        <CampusCitizens landmarks={spatial.landmarks} />

        {/* Clouds & Hot Air Balloon */}
        <SkyDecor />

        <StaticMaquetteShadows />
        <CameraRig />
        <MaquettePostprocessing />
        {new URLSearchParams(window.location.search).has('scene-inspect') && <SceneInspection />}
      </Canvas>
    </div>
  );
}

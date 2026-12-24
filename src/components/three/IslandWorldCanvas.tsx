import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';
import type { KnowledgeBase, SpatialLayout } from '@/types/campus';
import { useIslandStore } from '@/store/useIslandStore';
import { TaipeiBasinBackdrop } from './TaipeiBasinBackdrop';
import { constrainBayCamera } from './cameraBounds';
import { LIGHTING_PRESETS } from './lightingPresets';
import { DioramaAtmosphere } from './DioramaAtmosphere';
import { AutoDayCycle } from './AutoDayCycle';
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
    // Frame the islands in the space left by the fixed index, including narrow screens.
    const sidebarWidth = sidebar && size.width >= 640 ? 360 : 0;
    const availableAspect = (size.width - sidebarWidth) / Math.max(size.height, 1);
    const normalHalfFov = THREE.MathUtils.degToRad(26);
    const horizontalFit = Math.max(1, .96 / Math.max(availableAspect, .25));
    camera.fov = Math.min(100, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(normalHalfFov) * horizontalFit)));
    camera.setViewOffset(size.width, size.height, sidebarWidth / 2, 0, size.width, size.height);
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
      target={OVERVIEW_CAMERA.target}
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
      <AutoDayCycle />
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
        <DioramaAtmosphere preset={preset} />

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

import { Suspense, useEffect, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

const MARK_URL = import.meta.env.BASE_URL + 'branding/utaipei-campus-mark.png';
const GOLD = '#ce9f43';

function ForegroundEmblemFace() {
  const map = useTexture(import.meta.env.BASE_URL + 'branding/utaipei-foreground-emblem.png');
  map.colorSpace = THREE.SRGBColorSpace;
  return <mesh name="foreground-campus-emblem-face" position={[0, 0, .146]}>
    <planeGeometry args={[3.75, 3.87]} />
    <meshBasicMaterial map={map} toneMapped={false} />
  </mesh>;
}

export function ForegroundCampusEmblem() {
  return <group position={[0, .21, .75]} rotation={[0, -.11, 0]}>
    <mesh position={[0, .085, 0]} castShadow receiveShadow>
      <boxGeometry args={[4.18, .17, 1.55]} />
      <meshStandardMaterial color="#e3dbc7" roughness={.84} />
    </mesh>
    <mesh position={[0, .25, .21]} castShadow>
      <boxGeometry args={[3.64, .18, 1.03]} />
      <meshStandardMaterial color="#003B8E" roughness={.6} />
    </mesh>
    <group position={[0, 2.18, -.34]} rotation={[-.30, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[4, 4.12, .29]} />
        <meshStandardMaterial color="#003B8E" roughness={.48} />
      </mesh>
      <Suspense fallback={null}><ForegroundEmblemFace /></Suspense>
    </group>
  </group>;
}

function CampusMarkFace() {
  const map = useTexture(MARK_URL);
  map.colorSpace = THREE.SRGBColorSpace;
  return <mesh position={[0, .84, .098]}>
    <planeGeometry args={[.95, 1.09]} />
    <meshBasicMaterial map={map} toneMapped={false} />
  </mesh>;
}

function CampusMark() {
  return <group name="campus-logo-installation" position={[0, .32, 4.35]} rotation={[0, .16, 0]}>
    <mesh position={[0, .07, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.34, .14, .69]} />
      <meshStandardMaterial color="#bfae93" roughness={.88} />
    </mesh>
    <mesh position={[0, .84, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.01, 1.16, .19]} />
      <meshStandardMaterial color="#f6f2e9" roughness={.7} />
    </mesh>
    <mesh position={[0, .20, 0]} castShadow>
      <boxGeometry args={[1.15, .13, .4]} />
      <meshStandardMaterial color="#003b8e" roughness={.65} />
    </mesh>
    <Suspense fallback={null}><CampusMarkFace /></Suspense>
  </group>;
}

function GoldenMailbox() {
  const profile = useMemo(() => [
    [0, 0], [.43, 0], [.46, .05], [.46, .17], [.41, .22], [.32, .24],
    [.31, 1.37], [.39, 1.44], [.49, 1.55], [.49, 1.61], [.45, 1.66],
    [.31, 1.73], [.16, 1.76], [0, 1.78],
  ].map(([radius, height]) => new THREE.Vector2(radius, height)), []);

  const badge = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const context = canvas.getContext('2d')!;
    context.beginPath();
    context.arc(64, 64, 59, 0, Math.PI * 2);
    context.fillStyle = '#fff9e9'; context.fill();
    context.lineWidth = 7; context.strokeStyle = '#003b8e'; context.stroke();
    context.fillStyle = '#ad1834';
    context.font = 'bold 78px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    context.textAlign = 'center'; context.textBaseline = 'middle';
    context.fillText('郵', 64, 68);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => badge.dispose(), [badge]);

  return <group name="golden-mailbox-installation" position={[2.42, .32, 3.25]} rotation={[0, .12, 0]}>
    <mesh position={[0, .055, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[.58, .64, .11, 24]} />
      <meshStandardMaterial color="#c6beb0" roughness={.84} />
    </mesh>
    <mesh position={[0, .11, 0]} castShadow receiveShadow>
      <latheGeometry args={[profile, 32]} />
      <meshStandardMaterial color={GOLD} metalness={.38} roughness={.31} />
    </mesh>
    <mesh position={[0, 1.33, .307]} castShadow>
      <boxGeometry args={[.43, .124, .064]} />
      <meshStandardMaterial color="#f0cf78" metalness={.32} roughness={.32} />
    </mesh>
    <mesh position={[0, 1.33, .342]}>
      <boxGeometry args={[.33, .048, .006]} />
      <meshStandardMaterial color="#57411e" roughness={.88} />
    </mesh>
    <mesh position={[0, 1.06, .315]}>
      <planeGeometry args={[.27, .27]} />
      <meshBasicMaterial map={badge} alphaTest={.5} toneMapped={false} />
    </mesh>
  </group>;
}

export function CampusInstallations({ style }: { style: string }) {
  if (style === 'hex-academic-gate') return <CampusMark />;
  if (style === 'hex-transit-hub') return <GoldenMailbox />;
  return null;
}

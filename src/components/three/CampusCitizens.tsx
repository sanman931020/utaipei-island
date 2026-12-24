import { useLayoutEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { LandmarkConfig } from '@/types/campus';
import { useIslandStore } from '@/store/useIslandStore';
import { HEX_RADIUS } from './HexArchipelagoWorld';
import { buildWalkingArea } from './walkingArea';

type HairStyle = 'short' | 'bob' | 'ponytail' | 'pigtails' | 'bun' | 'afro' | 'cap';

interface CitizenSpec {
  id: number;
  landmarkId?: string;
  origin: [number, number, number];
  route?: THREE.CurvePath<THREE.Vector3>;
  closed?: boolean;
  speed: number;
  phase: number;
  heightScale: number; // tall vs short
  widthScale: number; // slender vs chubby
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  hairStyle: HairStyle;
  isSkirt: boolean;
  hasBackpack: boolean;
  carryLabel?: string;
  carryColor?: string;
}

const SHIRT_COLORS = [
  '#df6b4c',
  '#4f8baa',
  '#6ea874',
  '#f2c14e',
  '#ec4899',
  '#6366f1',
  '#f97316',
  '#14b8a6',
  '#faf8f4',
  '#8b5cf6',
];
const PANTS_COLORS = ['#334155', '#1e3a5f', '#64748b', '#785a46', '#2c3e50', '#475569'];
const SKIN_COLORS = ['#f8d9be', '#f1c7a3', '#e6b48a', '#fae2cb'];
const HAIR_COLORS = ['#222222', '#3d2817', '#6b4226', '#1f2937', '#8c4a2f', '#cbd5e1'];
const HAIR_STYLES: HairStyle[] = ['short', 'bob', 'ponytail', 'pigtails', 'bun', 'afro', 'cap'];

function CitizenHair({ style, color }: { style: HairStyle; color: string }) {
  switch (style) {
    case 'bob':
      return (
        <group>
          <mesh position={[0, 0.04, -0.02]}>
            <sphereGeometry args={[0.165, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          <mesh position={[-0.12, -0.04, -0.03]}>
            <boxGeometry args={[0.07, 0.14, 0.14]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0.12, -0.04, -0.03]}>
            <boxGeometry args={[0.07, 0.14, 0.14]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      );
    case 'ponytail':
      return (
        <group>
          <mesh position={[0, 0.05, -0.02]}>
            <sphereGeometry args={[0.16, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.02, -0.18]} rotation={[0.4, 0, 0]}>
            <capsuleGeometry args={[0.055, 0.14, 6, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      );
    case 'pigtails':
      return (
        <group>
          <mesh position={[0, 0.05, -0.01]}>
            <sphereGeometry args={[0.16, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[-0.16, 0.02, -0.04]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0.16, 0.02, -0.04]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      );
    case 'bun':
      return (
        <group>
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.16, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0, 0.21, -0.03]}>
            <sphereGeometry args={[0.075, 8, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      );
    case 'afro':
      return (
        <mesh position={[0, 0.07, -0.01]}>
          <dodecahedronGeometry args={[0.195, 1]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      );
    case 'cap':
      return (
        <group>
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.165, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color="#df6b4c" />
          </mesh>
          <mesh position={[0, 0.07, 0.13]}>
            <boxGeometry args={[0.2, 0.03, 0.14]} />
            <meshStandardMaterial color="#df6b4c" />
          </mesh>
        </group>
      );
    default:
      return (
        <mesh position={[0, 0.05, -0.01]}>
          <sphereGeometry args={[0.158, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      );
  }
}

function ChibiPerson({ spec, showCarry }: { spec: CitizenSpec; showCarry: boolean }) {
  const isPaused = useIslandStore((s) => s.isPaused);
  const stageMode = useIslandStore((s) => s.stageMode);
  const selectedLandmarkId = useIslandStore(s => s.selectedLandmarkId);
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const elapsed = useRef(0);
  const point = useRef(new THREE.Vector3());
  const ahead = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const person = groupRef.current;
    if (!person || !spec.route) return;
    if (!isPaused) elapsed.current += Math.min(delta, .1);
    const distance = spec.phase + elapsed.current * spec.speed;
    const length = spec.route.getLength();
    const progress = (distance / length) % (spec.closed ? 1 : 2);
    const forward = progress < 1;
    const along = forward ? progress : 2 - progress;
    spec.route.getPoint(along, point.current);
    const next = along + (forward ? .14 : -.14) / length;
    spec.route.getPoint(spec.closed ? (next + 1) % 1 : THREE.MathUtils.clamp(next, 0, 1), ahead.current);
    const stride = Math.sin(distance * 12);
    person.position.set(spec.origin[0] + point.current.x,
      spec.origin[1] + .32 + Math.abs(stride) * .025, spec.origin[2] + point.current.z);
    if (ahead.current.distanceToSquared(point.current) > .0001) {
      const direction = Math.atan2(ahead.current.x - point.current.x, ahead.current.z - point.current.z);
      const difference = direction - person.rotation.y;
      person.rotation.y += Math.atan2(Math.sin(difference), Math.cos(difference)) * Math.min(1, delta * 12);
    }
    if (leftLegRef.current) leftLegRef.current.rotation.x = stride * .4;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride * .4;

  });

  return (
    <group ref={groupRef} name="campus-citizen" userData={{ landmarkId: spec.landmarkId, walks: Boolean(spec.route) }}
      position={[spec.origin[0], spec.origin[1] + .32, spec.origin[2]]} scale={[spec.widthScale, spec.heightScale, spec.widthScale]}>
      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.06, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.042, 0.038, 0.26, 6]} />
        <meshStandardMaterial color={spec.pantsColor} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.06, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.042, 0.038, 0.26, 6]} />
        <meshStandardMaterial color={spec.pantsColor} />
      </mesh>

      {/* Torso / Skirt or Shirt */}
      {spec.isSkirt ? (
        <group>
          <mesh position={[0, 0.3, 0]} castShadow>
            <coneGeometry args={[0.16, 0.22, 8]} />
            <meshStandardMaterial color={spec.pantsColor} />
          </mesh>
          <mesh position={[0, 0.46, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 0.24, 8]} />
            <meshStandardMaterial color={spec.shirtColor} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 0.41, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.22, 6, 8]} />
          <meshStandardMaterial color={spec.shirtColor} />
        </mesh>
      )}

      {/* Optional Backpack */}
      {spec.hasBackpack && (
        <mesh position={[0, 0.42, -0.14]} castShadow>
          <boxGeometry args={[0.18, 0.22, 0.1]} />
          <meshStandardMaterial color="#d6b478" />
        </mesh>
      )}

      {/* Head & Varied Hairstyle */}
      <group position={[0, 0.68, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.15, 10, 10]} />
          <meshStandardMaterial color={spec.skinColor} roughness={0.6} />
        </mesh>
        <CitizenHair style={spec.hairStyle} color={spec.hairColor} />
      </group>

      {/* Carried Item + Floating HEART-style Carry Badge when `搬運` mode is active */}
      {showCarry && spec.carryLabel && (
        <group position={[0, 1.0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.2, 0.2]} />
            <meshStandardMaterial
              color={spec.carryColor ?? '#f59e0b'}
              emissive={spec.carryColor ?? '#f59e0b'}
              emissiveIntensity={0.35}
            />
          </mesh>
          {!stageMode && (!selectedLandmarkId || selectedLandmarkId === spec.landmarkId) && (
            <Html position={[0, 0.48, 0]} center distanceFactor={28} zIndexRange={[4, 0]}>
              <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#173F59]/88 px-2 py-0.5 text-[9px] font-bold text-[#faf8f4] shadow">
                {spec.carryLabel}
              </div>
            </Html>
          )}
        </group>
      )}
    </group>
  );
}

export function CampusCitizens({ landmarks }: { landmarks: LandmarkConfig[] }) {
  const showCarry = useIslandStore((s) => s.showCarry);

  const scene = useThree(s => s.scene);
  const [citizens, setCitizens] = useState<CitizenSpec[]>([]);

  useLayoutEffect(() => {
    const list: CitizenSpec[] = [];
    const boundary = ['terrace-walking-obstacles', 'viaduct-walking-obstacles']
      .map(name => scene.getObjectByName(name))
      .filter((object): object is THREE.Object3D => object !== undefined);

    landmarks.forEach((landmark, zoneIndex) => {
      const props = scene.getObjectByName(landmark.id + '-walking-obstacles');
      if (!props) return;
      const area = buildWalkingArea(props, boundary, HEX_RADIUS);
      const route = new THREE.CurvePath<THREE.Vector3>();
      area.route.slice(1).forEach(([x, z], index) => {
        const [fromX, fromZ] = area.route[index];
        route.add(new THREE.LineCurve3(new THREE.Vector3(fromX, 0, fromZ), new THREE.Vector3(x, 0, z)));
      });
      const count = landmark.style === 'hex-transit-hub' ? 7 : 3;
      const walkers = area.closed ? Math.min(count, 3, Math.floor(route.getLength() / 1.5)) : Number(route.curves.length > 0);
      for (let i = 0; i < count; i++) {
        const walking = i < walkers;
        const point = walking ? [0, 0] : area.standing[i - walkers];
        if (!point) continue;
        const seed = zoneIndex * 7 + i * 13 + 3;
        list.push({
          id: zoneIndex * 8 + i,
          landmarkId: landmark.id,
          origin: [landmark.position[0] + point[0], landmark.position[1], landmark.position[2] + point[1]],
          route: walking ? route : undefined,
          closed: area.closed,
          speed: .54 + (zoneIndex % 4) * .04,
          phase: walking ? route.getLength() * i / walkers : 0,
          heightScale: .78 + ((seed * 19) % 5) * .11,
          widthScale: .82 + ((seed * 23) % 5) * .11,
          shirtColor: SHIRT_COLORS[seed % SHIRT_COLORS.length],
          pantsColor: PANTS_COLORS[(seed + 2) % PANTS_COLORS.length],
          skinColor: SKIN_COLORS[seed % SKIN_COLORS.length],
          hairColor: HAIR_COLORS[(seed + 1) % HAIR_COLORS.length],
          hairStyle: HAIR_STYLES[seed % HAIR_STYLES.length],
          isSkirt: seed % 3 === 0,
          hasBackpack: seed % 2 === 0,
          carryLabel: i === 0 ? landmark.npc.carryLabel : undefined,
          carryColor: landmark.campus === 'boai' ? '#df6b4c' : '#38bdf8',
        });
      }
    });
    setCitizens(list);
  }, [landmarks, scene]);

  return (
    <group userData={{ moving: true }}>
      {citizens.map((c) => (
        <ChibiPerson key={c.id} spec={c} showCarry={showCarry} />
      ))}
    </group>
  );
}

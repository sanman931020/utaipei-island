import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { LandmarkConfig } from '@/types/campus';
import { useIslandStore } from '@/store/useIslandStore';

type HairStyle = 'short' | 'bob' | 'ponytail' | 'pigtails' | 'bun' | 'afro' | 'cap';

interface CitizenSpec {
  id: number;
  landmarkId?: string;
  origin: [number, number, number];
  radiusX: number;
  radiusZ: number;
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
  const angleRef = useRef(spec.phase);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!isPaused) angleRef.current += delta * spec.speed;
    const a = angleRef.current;

    const nx = spec.origin[0] + Math.cos(a) * spec.radiusX;
    const nz = spec.origin[2] + Math.sin(a) * spec.radiusZ;
    const dx = -Math.sin(a) * spec.radiusX * spec.speed;
    const dz = Math.cos(a) * spec.radiusZ * spec.speed;

    groupRef.current.position.set(nx, spec.origin[1] + 0.34 + Math.abs(Math.sin(a * 9)) * 0.06, nz);
    groupRef.current.rotation.y = Math.atan2(dx, dz);

    const stride = Math.sin(a * 9) * 0.45;
    if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
  });

  return (
    <group ref={groupRef} scale={[spec.widthScale, spec.heightScale, spec.widthScale]}>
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

  const citizens = useMemo<CitizenSpec[]>(() => {
    const list: CitizenSpec[] = [];
    let id = 0;

    // 3 uniquely styled diverse citizens strolling around every single one of the 10 zones (= 30 citizens!)
    landmarks.forEach((lm, zIdx) => {
      for (let k = 0; k < 3; k++) {
        const seed = zIdx * 7 + k * 13 + 3;
        const heightScale = 0.78 + ((seed * 19) % 5) * 0.11; // 0.78 (petite) to 1.22 (tall!)
        const widthScale = 0.82 + ((seed * 23) % 5) * 0.11; // 0.82 (slender) to 1.26 (plump!)
        list.push({
          id: id++,
          landmarkId: lm.id,
          origin: [lm.position[0], lm.position[1], lm.position[2]],
          radiusX: 2.1 + k * 0.75,
          radiusZ: 1.9 + ((k + 1) % 3) * 0.65,
          speed: (k % 2 === 0 ? 1 : -1) * (0.34 + (seed % 4) * 0.11),
          phase: seed * 0.9,
          heightScale,
          widthScale,
          shirtColor: SHIRT_COLORS[seed % SHIRT_COLORS.length],
          pantsColor: PANTS_COLORS[(seed + 2) % PANTS_COLORS.length],
          skinColor: SKIN_COLORS[seed % SKIN_COLORS.length],
          hairColor: HAIR_COLORS[(seed + 1) % HAIR_COLORS.length],
          hairStyle: HAIR_STYLES[seed % HAIR_STYLES.length],
          isSkirt: seed % 3 === 0,
          hasBackpack: seed % 2 === 0,
          // 1 citizen per zone carries the zone's themed item with floating badge!
          carryLabel: k === 0 ? lm.npc.carryLabel : undefined,
          carryColor: lm.campus === 'boai' ? '#df6b4c' : '#38bdf8',
        });
      }
    });

    // Plus 4 cross-island strollers wandering around the central plaza
    for (let m = 0; m < 4; m++) {
      list.push({
        id: id++,
        origin: [4.95, 0.15, 4.35],
        radiusX: 3.4 - m * 0.4,
        radiusZ: 2.6 + m * 0.3,
        speed: (m % 2 === 0 ? 1 : -1) * 0.18,
        phase: m * 1.6,
        heightScale: 0.85 + m * 0.1,
        widthScale: 0.9 + (m % 3) * 0.12,
        shirtColor: SHIRT_COLORS[(m + 4) % SHIRT_COLORS.length],
        pantsColor: PANTS_COLORS[m % PANTS_COLORS.length],
        skinColor: SKIN_COLORS[m % SKIN_COLORS.length],
        hairColor: HAIR_COLORS[m % HAIR_COLORS.length],
        hairStyle: HAIR_STYLES[(m + 2) % HAIR_STYLES.length],
        isSkirt: m % 2 === 1,
        hasBackpack: true,
      });
    }

    return list;
  }, [landmarks]);

  return (
    <group userData={{ moving: true }}>
      {citizens.map((c) => (
        <ChibiPerson key={c.id} spec={c} showCarry={showCarry} />
      ))}
    </group>
  );
}

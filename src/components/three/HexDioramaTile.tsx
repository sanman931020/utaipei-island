import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { LandmarkConfig, TopicItem } from '@/types/campus';
import { useIslandStore } from '@/store/useIslandStore';
import { HEX_RADIUS, HexTilePlinth } from './HexArchipelagoWorld';
import { MaquetteDetails } from './MaquetteDetails';
import { BatchStatic } from './BatchStatic';
import { CampusInstallations } from './CampusInstallations';

function MiniTree({ position, scale = 0.85 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[0.62, 0.16, 0.62]} />
        <meshStandardMaterial color="#d8ceb9" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 0.7, 6]} />
        <meshStandardMaterial color="#875d42" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <icosahedronGeometry args={[0.54, 0]} />
        <meshStandardMaterial color="#68915a" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0.2, 1.24, 0.12]} castShadow>
        <icosahedronGeometry args={[0.33, 0]} />
        <meshStandardMaterial color="#8cb375" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

function MiniLamp({ position, lit }: { position: [number, number, number]; lit: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, 1.16, 6]} />
        <meshStandardMaterial color="#3b4c5c" />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial
          color={lit ? '#fff3b0' : '#fffbeb'}
          emissive={lit ? '#ffae33' : '#fde68a'}
          emissiveIntensity={lit ? 2.4 : 0.45}
        />
      </mesh>
      {lit && (
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.32, 10, 10]} />
          <meshBasicMaterial color="#ffd580" transparent opacity={0.28} />
        </mesh>
      )}
    </group>
  );
}

function FlowerBed({ position, color = '#f472b6' }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.07, 0]} receiveShadow>
        <boxGeometry args={[1.15, 0.14, 0.55]} />
        <meshStandardMaterial color="#ded3bc" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.98, 0.08, 0.4]} />
        <meshStandardMaterial color="#5d8c52" />
      </mesh>
      {[-0.32, 0, 0.32].map((fx, i) => (
        <mesh key={i} position={[fx, 0.24, (i % 2 === 0 ? 1 : -1) * 0.06]}>
          <dodecahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color={i === 1 ? '#facc15' : color} />
        </mesh>
      ))}
    </group>
  );
}

function WinStrip({
  cols,
  width,
  y,
  z,
  lit,
  glass = '#4d84a1',
}: {
  cols: number;
  width: number;
  y: number;
  z: number;
  lit: boolean;
  glass?: string;
}) {
  const step = width / (cols + 1);
  return (
    <group>
      {Array.from({ length: cols }).map((_, i) => (
        <mesh key={i} position={[-width / 2 + step * (i + 1), y, z]}>
          <boxGeometry args={[Math.min(0.45, step * 0.58), 0.42, 0.06]} />
          <meshStandardMaterial
            color={lit ? '#fde68a' : glass}
            emissive={lit ? '#f59e0b' : '#000000'}
            emissiveIntensity={lit ? 0.55 : 0}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

function SpinningProp({ children, speed = 1.1, position }: { children: React.ReactNode; speed?: number; position?: [number, number, number] }) {
  const isPaused = useIslandStore((s) => s.isPaused);
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!isPaused && ref.current) ref.current.rotation.y += delta * speed;
  });
  return <group userData={{ moving: true }} position={position} ref={ref}>{children}</group>;
}

function BespokeTileDiorama({ style, lit }: { style: string; lit: boolean }) {
  switch (style) {
    case 'hex-academic-gate':
      return (
        <group position={[0, 0.32, 0]}>
          {/* Bo-Ai Admin Building + Clock Tower */}
          <mesh position={[0, 1.15, -1.2]} castShadow receiveShadow>
            <boxGeometry args={[5.4, 2.3, 2.2]} />
            <meshStandardMaterial color="#f8f5ee" roughness={0.65} />
          </mesh>
          <WinStrip cols={6} width={4.8} y={0.85} z={-0.08} lit={lit} />
          <WinStrip cols={6} width={4.8} y={1.65} z={-0.08} lit={lit} />
          <mesh position={[0, 2.38, -1.2]} castShadow>
            <boxGeometry args={[5.6, 0.18, 2.4]} />
            <meshStandardMaterial color="#4f8baa" />
          </mesh>
          {/* Coral Clock Tower (HEART motif!) */}
          <mesh position={[2.2, 2.1, -1.9]} castShadow>
            <boxGeometry args={[0.95, 3.6, 0.95]} />
            <meshStandardMaterial color="#003B8E" />
          </mesh>
          <mesh position={[2.2, 3.2, -1.4]}>
            <cylinderGeometry args={[0.3, 0.3, 0.08, 12]} />
            <meshStandardMaterial color="#faf8f4" />
          </mesh>
          {/* Red-brick Bo-Ai Gate */}
          <group position={[0, 0, 2.2]}>
            <mesh position={[-1.4, 0.85, 0]} castShadow>
              <boxGeometry args={[0.55, 1.7, 0.55]} />
              <meshStandardMaterial color="#b44f3e" />
            </mesh>
            <mesh position={[1.4, 0.85, 0]} castShadow>
              <boxGeometry args={[0.55, 1.7, 0.55]} />
              <meshStandardMaterial color="#b44f3e" />
            </mesh>
            <mesh position={[0, 1.65, 0]} castShadow>
              <boxGeometry args={[3.5, 0.36, 0.65]} />
              <meshStandardMaterial color="#173f59" />
            </mesh>
            <mesh position={[0, 1.88, 0]}>
              <boxGeometry args={[3.6, 0.1, 0.7]} />
              <meshStandardMaterial color="#d6b478" />
            </mesh>
          </group>
          {/* Fountain + Campus Bus */}
          <mesh position={[-2.3, 0.12, 1.1]}>
            <cylinderGeometry args={[0.72, 0.8, 0.24, 14]} />
            <meshStandardMaterial color="#dfd5c3" />
          </mesh>
          <mesh position={[-2.3, 0.24, 1.1]}>
            <cylinderGeometry args={[0.58, 0.58, 0.06, 14]} />
            <meshStandardMaterial color="#62c4d6" />
          </mesh>
          <MiniTree position={[2.7, 0, 1.6]} />
          <MiniTree position={[-2.8, 0, -2.1]} scale={0.78} />
          <MiniLamp position={[1.8, 0, 1.1]} lit={lit} />
        </group>
      );

    case 'hex-safety-harbor':
      return (
        <group position={[0, 0.32, 0]}>
          {/* 24H Safety Watchtower */}
          <mesh position={[-1.2, 1.4, -0.8]} castShadow>
            <cylinderGeometry args={[0.85, 1.1, 2.8, 8]} />
            <meshStandardMaterial color="#f8f5ee" roughness={0.65} />
          </mesh>
          <mesh position={[-1.2, 2.55, -0.8]} castShadow>
            <cylinderGeometry args={[1.05, 0.95, 0.5, 8]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          <mesh position={[-1.2, 3.15, -0.8]}>
            <cylinderGeometry args={[0.72, 0.72, 0.65, 8]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[-1.2, 3.72, -0.8]} castShadow>
            <coneGeometry args={[0.98, 0.65, 8]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          {/* Scholarship & Loan Service Pavilion */}
          <mesh position={[1.7, 0.85, 0.4]} castShadow>
            <boxGeometry args={[2.6, 1.7, 2.2]} />
            <meshStandardMaterial color="#f5f0e5" />
          </mesh>
          <mesh position={[1.7, 1.82, 0.4]} castShadow>
            <boxGeometry args={[2.9, 0.24, 2.5]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
          <WinStrip cols={3} width={2.1} y={0.85} z={1.52} lit={lit} />
          {/* Patrol Mini-Car + Aid Kiosk */}
          <mesh position={[0.0, 0.32, 2.2]} castShadow>
            <boxGeometry args={[1.3, 0.45, 0.72]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.0, 0.6, 2.2]}>
            <boxGeometry args={[0.35, 0.14, 0.25]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
          </mesh>
          <MiniTree position={[2.2, 0, -2.1]} />
          <MiniTree position={[-2.6, 0, 1.4]} scale={0.82} />
          <MiniLamp position={[0.6, 0, 1.6]} lit={lit} />
        </group>
      );

    case 'hex-library':
      return (
        <group position={[0, 0.32, 0]}>
          {/* Sandstone Bo-Ai Library */}
          <mesh position={[-1.1, 1.45, -0.8]} castShadow receiveShadow>
            <boxGeometry args={[3.8, 2.9, 3.0]} />
            <meshStandardMaterial color="#efe6d3" roughness={0.7} />
          </mesh>
          <WinStrip cols={4} width={3.2} y={0.9} z={0.72} lit={lit} />
          <WinStrip cols={4} width={3.2} y={1.9} z={0.72} lit={lit} />
          <mesh position={[-1.1, 3.2, -0.8]} castShadow>
            <boxGeometry args={[2.2, 0.6, 1.7]} />
            <meshStandardMaterial color="#4f8baa" roughness={0.25} />
          </mesh>
          {/* Digital Learning Lab Wing (教發中心 tms+ & 第一哩路) */}
          <mesh position={[2.1, 1.05, -1.2]} castShadow>
            <boxGeometry args={[2.1, 2.1, 2.0]} />
            <meshStandardMaterial color="#eef6fa" />
          </mesh>
          <mesh position={[2.1, 2.17, -1.2]} castShadow>
            <cylinderGeometry args={[.24, .34, .14, 12]} />
            <meshStandardMaterial color="#486477" />
          </mesh>
          <SpinningProp speed={.55} position={[2.1, 2.48, -1.2]}>
            <mesh castShadow>
              <boxGeometry args={[0.65, 0.65, 0.65]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.55} />
            </mesh>
          </SpinningProp>
          {/* Giant Open Book Sculpture + Reading Umbrella + 24H Book Return */}
          <group position={[1.8, 0.45, 1.5]} rotation={[0, -0.45, 0]}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <boxGeometry args={[1.2, 0.45, 0.85]} />
              <meshStandardMaterial color="#173f59" />
            </mesh>
            <mesh position={[-0.35, 0.2, 0]} rotation={[0, 0, 0.38]} castShadow>
              <boxGeometry args={[0.78, 0.12, 1.0]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.35, 0.2, 0]} rotation={[0, 0, -0.38]} castShadow>
              <boxGeometry args={[0.78, 0.12, 1.0]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
          <mesh position={[-2.3, 0.55, 1.6]} castShadow>
            <boxGeometry args={[0.9, 1.1, 0.8]} />
            <meshStandardMaterial color="#38bdf8" />
          </mesh>
          <group position={[-0.6, 0, 2.3]}>
            <mesh position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 1.0, 6]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[0, 1.0, 0]} castShadow>
              <coneGeometry args={[0.68, 0.34, 8]} />
              <meshStandardMaterial color="#003B8E" />
            </mesh>
          </group>
          <MiniTree position={[2.8, 0, 0.4]} scale={0.8} />
          <MiniLamp position={[0.6, 0, 2.1]} lit={lit} />
        </group>
      );

    case 'hex-gen-ed':
      return (
        <group position={[0, 0.32, 0]}>
          {/* Stepped Lecture Amphitheater */}
          <mesh position={[0, 0.2, -0.4]} receiveShadow castShadow>
            <cylinderGeometry args={[2.6, 2.8, 0.4, 12]} />
            <meshStandardMaterial color="#e8e2d5" />
          </mesh>
          <mesh position={[0, 0.5, -0.4]} receiveShadow castShadow>
            <cylinderGeometry args={[1.65, 1.85, 0.35, 12]} />
            <meshStandardMaterial color="#f5f0e5" />
          </mesh>
          {/* Urban Research Institute Glass Skyline Model */}
          <group position={[0, 0.72, -0.4]}>
            <mesh position={[-0.5, 0.58, 0]} castShadow>
              <boxGeometry args={[0.48, 1.15, 0.48]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.3} />
            </mesh>
            <mesh position={[0.1, 0.92, -0.2]} castShadow>
              <boxGeometry args={[0.45, 1.85, 0.45]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0.68, 0.48, 0.2]} castShadow>
              <boxGeometry args={[0.48, 0.95, 0.48]} />
              <meshStandardMaterial color="#77a78b" />
            </mesh>
          </group>
          {/* Micro-Forest Grove */}
          <MiniTree position={[-2.7, 0, 1.5]} scale={1.0} />
          <MiniTree position={[-1.4, 0, 2.6]} scale={0.82} />
          <MiniTree position={[2.6, 0, 1.5]} scale={0.95} />
          <MiniTree position={[2.3, 0, -2.2]} scale={0.88} />
          <MiniTree position={[-2.3, 0, -2.3]} scale={0.85} />
        </group>
      );

    case 'hex-teacher-ed':
      return (
        <group position={[0, 0.32, 0]}>
          {/* Red-Brick Qin-Pu Pavilion */}
          <mesh position={[0, 1.25, -0.8]} castShadow receiveShadow>
            <boxGeometry args={[5.0, 2.5, 2.4]} />
            <meshStandardMaterial color="#b44f3e" roughness={0.75} />
          </mesh>
          <mesh position={[0, 2.85, -0.8]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.45, 0.95, 4]} />
            <meshStandardMaterial color="#873225" roughness={0.72} />
          </mesh>
          <WinStrip cols={5} width={4.4} y={0.9} z={0.42} lit={lit} glass="#f6e7d4" />
          <WinStrip cols={5} width={4.4} y={1.8} z={0.42} lit={lit} glass="#f6e7d4" />
          {/* Golden Career Compass Monument */}
          <group position={[1.9, .55, 1.9]}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <cylinderGeometry args={[0.55, 0.65, 0.55, 10]} />
              <meshStandardMaterial color="#dfd6c5" />
            </mesh>
            <mesh position={[0, .04, 0]} castShadow>
              <cylinderGeometry args={[.13, .21, .18, 10]} />
              <meshStandardMaterial color="#74634d" roughness={.55} />
            </mesh>
            <SpinningProp speed={.56}>
              <mesh position={[0, 0.55, 0]} castShadow>
                <octahedronGeometry args={[0.48, 0]} />
                <meshStandardMaterial color="#d6b478" metalness={0.45} roughness={0.3} />
              </mesh>
            </SpinningProp>
          </group>
          <mesh position={[-1.7, 0.85, 1.9]} castShadow>
            <boxGeometry args={[1.6, 1.0, 0.14]} />
            <meshStandardMaterial color="#2f5e43" />
          </mesh>
          <MiniTree position={[-2.9, 0, -1.6]} />
          <MiniTree position={[2.8, 0, -1.4]} scale={0.85} />
        </group>
      );

    case 'hex-counseling':
      return (
        <group position={[0, 0.32, 0]}>
          {/* Warm Timber Counseling Cottage */}
          <mesh position={[-1.8, 0.95, -0.8]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 1.9, 2.2]} />
            <meshStandardMaterial color="#f5e6d0" roughness={0.75} />
          </mesh>
          <mesh position={[-1.8, 2.28, -0.8]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.0, 0.9, 4]} />
            <meshStandardMaterial color="#c97d4b" roughness={0.75} />
          </mesh>
          <WinStrip cols={2} width={2.0} y={0.95} z={0.32} lit={true} />
          {/* Outdoor "微光電影院" Cinema Screen */}
          <group position={[1.8, 0, -0.8]} rotation={[0, -0.32, 0]}>
            <mesh position={[0, 1.35, 0]} castShadow>
              <boxGeometry args={[2.5, 1.6, 0.2]} />
              <meshStandardMaterial color="#003B8E" />
            </mesh>
            <mesh position={[0, 1.35, 0.12]}>
              <boxGeometry args={[2.15, 1.25, 0.04]} />
              <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={0.45} />
            </mesh>
            {[-.94, .94].map(x => <mesh key={x} position={[x, .37, -.03]} castShadow>
              <boxGeometry args={[.1, .74, .15]} />
              <meshStandardMaterial color="#314955" roughness={.64} />
            </mesh>)}
          </group>
          {/* Zhong-Zheng Arts Circular Stage + Golden Sculpture */}
          <mesh position={[-.65, .19, 2.22]} receiveShadow castShadow>
            <cylinderGeometry args={[1.15, 1.24, .38, 24]} />
            <meshStandardMaterial color="#a66843" />
          </mesh>
          <mesh position={[-.65, .48, 2.22]} castShadow receiveShadow>
            <cylinderGeometry args={[.48, .58, .2, 20]} />
            <meshStandardMaterial color="#d9c4a1" roughness={.78} />
          </mesh>
          <mesh position={[-.65, .69, 2.22]} castShadow>
            <cylinderGeometry args={[.12, .22, .23, 12]} />
            <meshStandardMaterial color="#7c6343" roughness={.48} />
          </mesh>
          <SpinningProp speed={.42} position={[-.65, 1.13, 2.22]}>
            <mesh name="zone-06-stage-sculpture" castShadow>
              <torusKnotGeometry args={[0.34, 0.1, 28, 8]} />
              <meshStandardMaterial color="#d6b478" metalness={0.5} roughness={0.3} />
            </mesh>
          </SpinningProp>
          {/* Sunflowers */}
          {[
            [-2.2, 1.7],
            [-2.2, 2.3],
            [2.82, 2.1],
          ].map(([fx, fz], i) => (
            <group key={i} position={[fx, 0, fz]}>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
                <meshStandardMaterial color="#5c9655" />
              </mesh>
              <mesh position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshStandardMaterial color="#facc15" />
              </mesh>
            </group>
          ))}
          <MiniTree position={[0.2, 0, -2.6]} />
        </group>
      );

    case 'hex-transit-hub':
      return (
        <group position={[0, 0.32, 0]}>
          <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
            <boxGeometry args={[5.4, 0.4, 3.0]} />
            <meshStandardMaterial color="#e5eaef" />
          </mesh>
          <mesh position={[0, 1.85, 0]} castShadow>
            <boxGeometry args={[5.0, 0.22, 2.6]} />
            <meshStandardMaterial color="#173f59" />
          </mesh>
          {[-2.0, 0, 2.0].map((px) => (
            <mesh key={px} position={[px, 1.0, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.14, 1.6, 8]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
          ))}
          <mesh position={[-1.4, 0.65, 2.2]} castShadow>
            <boxGeometry args={[1.9, 0.72, 0.92]} />
            <meshStandardMaterial color="#003B8E" />
          </mesh>
          {[0.6, 1.0, 1.4, 1.8].map((bx, i) => (
            <mesh key={i} position={[bx, 0.32, 2.2]} castShadow>
              <boxGeometry args={[0.14, 0.36, 0.52]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
          ))}
          <MiniTree position={[-2.6, 0, -2.2]} />
          <MiniTree position={[2.6, 0, -2.2]} />
          <MiniLamp position={[0, 0, 2.4]} lit={lit} />
        </group>
      );

    case 'hex-clubs-fair':
      return (
        <group position={[0, 0.32, 0]}>
          {/* Sky-Blue Domed Tian-Mu Gymnasium */}
          <mesh position={[-0.7, 1.0, -1.1]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 2.0, 2.8]} />
            <meshStandardMaterial color="#f6f8fa" />
          </mesh>
          <mesh position={[-0.7, 2.0, -1.1]} scale={[1, 0.45, 0.62]} castShadow>
            <sphereGeometry args={[2.25, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#7dd3fc" roughness={0.35} />
          </mesh>
          <WinStrip cols={4} width={3.6} y={0.95} z={0.32} lit={lit} />
          {/* UTSA Music Festival Stage + Giant Red Apple Monument! */}
          <mesh position={[2.0, 0.35, 1.4]} castShadow>
            <boxGeometry args={[2.2, 0.65, 1.6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <group position={[2.3, 0.9, -0.5]}>
            <mesh castShadow>
              <sphereGeometry args={[0.85, 16, 14]} />
              <meshStandardMaterial color="#e11d48" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <cylinderGeometry args={[0.05, 0.07, 0.36, 6]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0.22, 0.95, 0]} rotation={[0, 0, -0.5]}>
              <boxGeometry args={[0.42, 0.12, 0.22]} />
              <meshStandardMaterial color="#22c55e" />
            </mesh>
          </group>
          {/* 4 Vibrant Club Fair Canopy Tents */}
          {[
            [-2.4, 1.4, '#003B8E'],
            [-1.3, 2.0, '#f2c14e'],
            [-0.2, 2.3, '#4f8baa'],
            [0.9, 2.0, '#ec4899'],
          ].map(([tx, tz, col], i) => (
            <group key={i} position={[tx as number, 0, tz as number]}>
              <mesh position={[0, 0.3, 0]} castShadow>
                <boxGeometry args={[0.82, 0.45, 0.65]} />
                <meshStandardMaterial color="#faf8f4" />
              </mesh>
              <mesh position={[0, 0.82, 0]} castShadow>
                <coneGeometry args={[0.68, 0.42, 4]} />
                <meshStandardMaterial color={col as string} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'hex-sports-park':
      return (
        <group position={[0, 0.32, 0]}>
          {/* Iconic Shin-Hsin Hall (Aqua Arched Roof over Coral Base) on East side */}
          <group position={[1.4, 0, -1.2]}>
            <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.4, 1.7, 2.5]} />
              <meshStandardMaterial color="#e89a95" roughness={0.62} />
            </mesh>
            <mesh
              position={[0, 1.7, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[1, 1, 0.42]}
              castShadow
            >
              <cylinderGeometry args={[1.82, 1.82, 2.7, 20, 1, false, Math.PI / 2, Math.PI]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.3} side={THREE.DoubleSide} />
            </mesh>
          </group>
          {/* Health Promotion Clinic Kiosk with Emerald Cross */}
          <group position={[2.2, 0, 1.6]}>
            <mesh position={[0, 0.58, 0]} castShadow>
              <boxGeometry args={[1.4, 1.16, 1.25]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 1.26, 0]} castShadow>
              <boxGeometry args={[1.6, 0.2, 1.45]} />
              <meshStandardMaterial color="#10b981" />
            </mesh>
            <mesh position={[0, 0.64, 0.64]}>
              <boxGeometry args={[0.48, 0.14, 0.04]} />
              <meshStandardMaterial color="#10b981" />
            </mesh>
            <mesh position={[0, 0.64, 0.64]}>
              <boxGeometry args={[0.14, 0.48, 0.04]} />
              <meshStandardMaterial color="#10b981" />
            </mesh>
          </group>
          {/* Flat Oval Red Running Track on West side */}
          <group position={[-1.6, 0.06, 0.8]}>
            <mesh receiveShadow>
              <boxGeometry args={[2.8, 0.06, 2.2]} />
              <meshStandardMaterial color="#d96240" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, -1.1]} receiveShadow>
              <cylinderGeometry args={[1.4, 1.4, 0.06, 20]} />
              <meshStandardMaterial color="#d96240" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 1.1]} receiveShadow>
              <cylinderGeometry args={[1.4, 1.4, 0.06, 20]} />
              <meshStandardMaterial color="#d96240" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.03, 0]} receiveShadow>
              <boxGeometry args={[1.7, 0.05, 2.0]} />
              <meshStandardMaterial color="#67a670" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.03, -1.0]} receiveShadow>
              <cylinderGeometry args={[0.85, 0.85, 0.05, 18]} />
              <meshStandardMaterial color="#67a670" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.03, 1.0]} receiveShadow>
              <cylinderGeometry args={[0.85, 0.85, 0.05, 18]} />
              <meshStandardMaterial color="#67a670" roughness={0.85} />
            </mesh>
          </group>
          <MiniTree position={[-2.6, 0, -2.0]} />
          <MiniTree position={[0.2, 0, 2.7]} scale={0.8} />
        </group>
      );

    default:
      return (
        <group position={[0, 0.32, 0]}>
          <mesh position={[-0.7, 1.45, -0.7]} castShadow receiveShadow>
            <boxGeometry args={[4.2, 2.9, 2.8]} />
            <meshStandardMaterial color="#eef2f6" roughness={0.55} />
          </mesh>
          <mesh position={[-0.7, 2.98, -0.7]} castShadow>
            <boxGeometry args={[4.45, 0.22, 3.05]} />
            <meshStandardMaterial color="#2563eb" />
          </mesh>
          <WinStrip cols={5} width={3.6} y={0.95} z={0.72} lit={lit} glass="#38bdf8" />
          <WinStrip cols={5} width={3.6} y={1.95} z={0.72} lit={lit} glass="#60a5fa" />
          {/* Tall Wi-Fi Signal Tower */}
          <group position={[2.2, 0, -0.4]}>
            <mesh position={[0, 2.1, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.32, 4.2, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.4} />
            </mesh>
            <SpinningProp speed={1.8}>
              <mesh position={[0, 3.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.68, 0.07, 8, 20]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.8} />
              </mesh>
              <mesh position={[0, 4.25, 0]}>
                <sphereGeometry args={[0.25, 10, 10]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.0} />
              </mesh>
            </SpinningProp>
          </group>
          {/* Scenic Hilltop Golf Putting Green, Sand Bunker & Red Flagstick on Upper Ridge! */}
          <group position={[-0.2, 0.04, 2.2]}>
            <mesh receiveShadow>
              <cylinderGeometry args={[1.65, 1.75, 0.08, 18]} />
              <meshStandardMaterial color="#68b05d" roughness={0.85} />
            </mesh>
            {/* Sand Bunker */}
            <mesh position={[-0.95, 0.05, 0.45]} receiveShadow>
              <cylinderGeometry args={[0.52, 0.56, 0.04, 12]} />
              <meshStandardMaterial color="#efe0ba" roughness={0.95} />
            </mesh>
            {/* Putting Hole & Flagstick */}
            <mesh position={[0.45, 0.05, -0.2]}>
              <cylinderGeometry args={[0.1, 0.1, 0.03, 10]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0.45, 0.65, -0.2]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 1.25, 6]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.68, 1.12, -0.2]} castShadow>
              <boxGeometry args={[0.46, 0.28, 0.04]} />
              <meshStandardMaterial color="#003B8E" />
            </mesh>
          </group>
          <MiniTree position={[-2.6, 0, 1.8]} />
          <MiniTree position={[2.3, 0, 1.9]} scale={0.82} />
        </group>
      );
  }
}

export function HexDioramaTile({
  landmark,
  allLandmarks,
  topic,
}: {
  landmark: LandmarkConfig;
  allLandmarks: LandmarkConfig[];
  topic?: TopicItem;
}) {
  const selectLandmark = useIslandStore((s) => s.selectLandmark);
  const selectedLandmarkId = useIslandStore((s) => s.selectedLandmarkId);
  const selectedSubItemId = useIslandStore((s) => s.selectedSubItemId);
  const selectSubItem = useIslandStore((s) => s.selectSubItem);
  const hoveredLandmarkId = useIslandStore((s) => s.hoveredLandmarkId);
  const setHoveredLandmark = useIslandStore((s) => s.setHoveredLandmark);
  const collectedStamps = useIslandStore((s) => s.collectedStamps);
  const flyTo = useIslandStore((s) => s.flyTo);
  const stageMode = useIslandStore((s) => s.stageMode);
  const showLabels = useIslandStore((s) => s.showLabels);
  const timeOfDay = useIslandStore((s) => s.timeOfDay);

  const isSelected = selectedLandmarkId === landmark.id;
  const isHovered = hoveredLandmarkId === landmark.id;
  const isCollected = collectedStamps.includes(landmark.id);
  const lit = timeOfDay === 'sunset' || timeOfDay === 'night';
  const [x, y, z] = landmark.position;

  const handleClick = (e: { stopPropagation: () => void; delta?: number }) => {
    if ((e.delta ?? 0) > 4) return;
    e.stopPropagation();
    selectLandmark(landmark.id);
    flyTo([x + 2.5, y + 9.5, z + 12.5], [x, y + 1.0, z]);
  };

  return (
    <group
      position={[x, y, z]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredLandmark(landmark.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHoveredLandmark(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Seamlessly Interlocked Hexagonal Plinth */}
      <BatchStatic revision={`${landmark.style}-${lit}`}>
      <HexTilePlinth landmark={landmark} allLandmarks={allLandmarks} />

      <group name={landmark.id + "-walking-obstacles"}>
      {/* Rich Multi-Building Micro-World */}
      <BespokeTileDiorama style={landmark.style} lit={lit} />
      <MaquetteDetails style={landmark.style} lit={lit} />
      <CampusInstallations style={landmark.style} />

      {/* Universal Perimeter Warm Streetlamps & Flower Beds on Every Zone for Rich Life & Evening Glow */}
      <group position={[0, 0.32, 0]}>
        <MiniLamp position={[-3.2, 0, 2.5]} lit={lit} />
        <MiniLamp position={[3.2, 0, 2.5]} lit={lit} />
        <MiniLamp position={[0, 0, -3.5]} lit={lit} />
        <FlowerBed position={[-2.9, 0, 0.2]} color={landmark.campus === 'boai' ? '#f472b6' : '#38bdf8'} />
        <FlowerBed position={[2.9, 0, 0.2]} color={landmark.campus === 'boai' ? '#fb923c' : '#a78bfa'} />
      </group>

      </group>
      </BatchStatic>
      {/* Selection / Hover Hex Glow Ring */}
      {(isSelected || isHovered) && (
        <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 6]}>
          <ringGeometry args={[HEX_RADIUS - 0.35, HEX_RADIUS + 0.02, 6]} />
          <meshBasicMaterial color={isSelected ? '#003B8E' : '#38bdf8'} transparent opacity={0.9} />
        </mesh>
      )}

      {/* Clickable 3D Sub-Item Micro-Buttons when this zone is selected! */}
      {isSelected && !stageMode && topic && (
        <Html position={[0, 5.1, 0]} center distanceFactor={20} zIndexRange={[8, 4]}>
          <div data-testid="zone-subitems" className="grid w-[330px] grid-cols-2 gap-1.5 rounded-xl border border-white/70 bg-[#faf8f4]/90 p-2 shadow-lg backdrop-blur-sm">
            {topic.subItems.map(sub => (
              <button key={sub.id} type="button"
                onClick={ev => { ev.stopPropagation(); selectSubItem(sub.id); }}
                className={`rounded-lg border px-2 py-1.5 text-left text-[10px] font-bold leading-snug transition-colors ${selectedSubItemId === sub.id
                  ? 'border-white bg-[#003B8E] text-white'
                  : 'border-[#003B8E]/15 bg-white text-[#173F59] hover:bg-[#003B8E] hover:text-white'}`}>
                {sub.title}
              </button>
            ))}
          </div>
        </Html>
      )}

      {/* HEART-Style Crisp Warm-White Zone Pill Label (shows sub-item count too!) */}
      {showLabels && !stageMode && !selectedLandmarkId && (
        <Html position={[0, 4.2, 0]} center distanceFactor={32} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={(ev) => {
              ev.stopPropagation();
              selectLandmark(landmark.id);
              flyTo([x + 2.5, y + 9.5, z + 12.5], [x, y + 1.0, z]);
            }}
            className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md transition-all border ${
              isCollected
                ? 'bg-[#faf8f4]/96 text-[#173F59] border-emerald-500/75 hover:scale-105'
                : 'bg-[#faf8f4]/96 text-[#173F59] border-[#173F59]/15 hover:bg-white hover:scale-105'
            }`}
          >
            <span
              className={`text-[10px] font-black ${
                landmark.campus === 'boai' ? 'text-[#003B8E]' : 'text-[#2e7ba8]'
              }`}
            >
              {landmark.mapIndex}
            </span>
            <span>{landmark.nameZh}</span>
            {topic && (
              <span className="rounded-full bg-[#173F59]/10 px-1.5 py-0.2 text-[9px] text-[#526576]">
                {topic.subItems.length}
              </span>
            )}
            {isCollected && <span className="text-emerald-600 font-black">✓</span>}
          </button>
        </Html>
      )}
    </group>
  );
}

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CollaborationLink, LandmarkConfig } from '@/types/campus';
import { useIslandStore } from '@/store/useIslandStore';

// Exact pointy-top hex radius so center-to-center 9.90 horizontal & 8.55 vertical LOCK EDGE-TO-EDGE with ZERO water cracks!
export const HEX_RADIUS = 5.74;

function createHexShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i + Math.PI / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

const TILE_THEME: Record<
  string,
  { surface: string; trimA: string; trimB: string; plaza: string }
> = {
  'hex-academic-gate': { surface: '#f4eee1', trimA: '#df6b4c', trimB: '#faf8f4', plaza: '#e8dec9' },
  'hex-safety-harbor': { surface: '#f0eadc', trimA: '#eab308', trimB: '#1f2937', plaza: '#e3d9c5' },
  'hex-library': { surface: '#f4efe5', trimA: '#4f8baa', trimB: '#faf8f4', plaza: '#e8e0ce' },
  'hex-gen-ed': { surface: '#edf3e6', trimA: '#72a36c', trimB: '#faf8f4', plaza: '#dfebd6' },
  'hex-teacher-ed': { surface: '#f3ebe1', trimA: '#b44f3e', trimB: '#f6e7d4', plaza: '#e6d8c7' },
  'hex-counseling': { surface: '#f6f0e3', trimA: '#f2c14e', trimB: '#85b378', plaza: '#ebe1cb' },
  'hex-transit-hub': { surface: '#eff3f6', trimA: '#173f59', trimB: '#df6b4c', plaza: '#e0e7ed' },
  'hex-clubs-fair': { surface: '#f0f5eb', trimA: '#ec4899', trimB: '#38bdf8', plaza: '#e2ecd9' },
  'hex-sports-park': { surface: '#ecf4e7', trimA: '#df6b4c', trimB: '#ffffff', plaza: '#deebd7' },
  'hex-it-security': { surface: '#ebf1f7', trimA: '#2563eb', trimB: '#38bdf8', plaza: '#dbe6f2' },
};

export function HexTilePlinth({
  landmark,
  allLandmarks,
}: {
  landmark: LandmarkConfig;
  allLandmarks: LandmarkConfig[];
}) {
  const theme = TILE_THEME[landmark.style] ?? {
    surface: '#f3ede0',
    trimA: '#4f8baa',
    trimB: '#faf8f4',
    plaza: '#e6ddc9',
  };

  const elev = landmark.position[1];

  const { foamGeo, baseGeo, topGeo } = useMemo(() => {
    const fShape = createHexShape(HEX_RADIUS + 0.72);
    const bShape = createHexShape(HEX_RADIUS + 0.16);
    const tShape = createHexShape(HEX_RADIUS + 0.02); // slight overlap eliminates seam lines!

    const fGeo = new THREE.ShapeGeometry(fShape);
    fGeo.rotateX(-Math.PI / 2);

    const bGeo = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.72 + elev,
      bevelEnabled: false,
    });
    bGeo.rotateX(-Math.PI / 2);

    const tGeo = new THREE.ExtrudeGeometry(tShape, {
      depth: 0.28,
      bevelEnabled: false,
    });
    tGeo.rotateX(-Math.PI / 2);

    return { foamGeo: fGeo, baseGeo: bGeo, topGeo: tGeo };
  }, [elev]);

  // Only place seawall striped blocks on EXTERIOR coastline edges (where no neighbor hex exists!)
  const exteriorEdges = useMemo(() => {
    const [lx, , lz] = landmark.position;
    const result: { mid: [number, number]; angle: number; len: number; idx: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const a1 = (Math.PI / 3) * i + Math.PI / 6;
      const a2 = (Math.PI / 3) * ((i + 1) % 6) + Math.PI / 6;
      const r = HEX_RADIUS + 0.06;
      const x1 = Math.cos(a1) * r;
      const z1 = -Math.sin(a1) * r;
      const x2 = Math.cos(a2) * r;
      const z2 = -Math.sin(a2) * r;
      const mx = (x1 + x2) / 2;
      const mz = (z1 + z2) / 2;

      // Test outward normal direction to see if a neighbor hex occupies that slot
      const outX = lx + mx * 2;
      const outZ = lz + mz * 2;
      const hasNeighbor = allLandmarks.some(
        (other) =>
          other.id !== landmark.id &&
          Math.hypot(other.position[0] - outX, other.position[2] - outZ) < 4.5
      );

      if (!hasNeighbor) {
        result.push({
          mid: [mx, mz],
          angle: Math.atan2(x2 - x1, z2 - z1),
          len: Math.hypot(x2 - x1, z2 - z1),
          idx: i,
        });
      }
    }
    return result;
  }, [landmark, allLandmarks]);

  return (
    <group>
      {/* Unified White Shoreline Foam Outline pinned at water level regardless of hex elevation */}
      <mesh position={[0, -0.54 - elev, 0]} geometry={foamGeo}>
        <meshBasicMaterial color="#effafd" transparent opacity={0.72} />
      </mesh>
      {/* Multi-Elevation Sandy Cliff / Retaining Wall extending down to sea floor */}
      <mesh position={[0, -0.68 - elev, 0]} geometry={baseGeo} receiveShadow castShadow>
        <meshStandardMaterial color={elev > 1.0 ? '#d8c9aa' : '#e4d6b8'} roughness={0.9} />
      </mesh>
      {/* Seamless Interlocked Top Landmass Surface */}
      <mesh position={[0, 0.02, 0]} geometry={topGeo} receiveShadow>
        <meshStandardMaterial color={theme.surface} roughness={0.87} />
      </mesh>
      {/* Subtle Courtyard Paving Pad */}
      <mesh position={[0, 0.312, 0]} receiveShadow>
        <cylinderGeometry args={[HEX_RADIUS * 0.66, HEX_RADIUS * 0.68, 0.025, 6]} />
        <meshStandardMaterial color={theme.plaza} roughness={0.86} />
      </mesh>

      {/* Striped Themed Seawall Trim ONLY on Exterior Coastline Edges! */}
      {exteriorEdges.map((e) => (
        <group key={e.idx} position={[e.mid[0], -0.02, e.mid[1]]} rotation={[0, e.angle, 0]}>
          <mesh position={[0, 0, -e.len * 0.24]} castShadow>
            <boxGeometry args={[0.26, 0.36, e.len * 0.45]} />
            <meshStandardMaterial color={theme.trimA} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, e.len * 0.24]} castShadow>
            <boxGeometry args={[0.26, 0.36, e.len * 0.45]} />
            <meshStandardMaterial color={theme.trimB} roughness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Sweeping Elevated Cross-Island Viaduct + Coastal Boardwalk Piers + Interactive Collaboration Arcs */
export function ArchipelagoConnections({
  landmarks,
  collaborations,
}: {
  landmarks: LandmarkConfig[];
  collaborations: CollaborationLink[];
}) {
  const showCollabLines = useIslandStore((s) => s.showCollabLines);
  const closeup = useIslandStore(s => Boolean(s.selectedLandmarkId));
  const activeCollabId = useIslandStore((s) => s.activeCollabId);
  const isPaused = useIslandStore((s) => s.isPaused);
  const timeOfDay = useIslandStore((s) => s.timeOfDay);
  const lit = timeOfDay === 'sunset' || timeOfDay === 'night';
  const trainRef = useRef<THREE.Group>(null);
  const train2Ref = useRef<THREE.Group>(null);

  // Sweeping Elevated Cross-Island Viaduct soaring cleanly above multi-elevation terraces
  const viaductCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-23.5, 4.1, 0.2),
      new THREE.Vector3(-12.5, 4.35, -0.6),
      new THREE.Vector3(-2.0, 4.45, 0.6),
      new THREE.Vector3(7.5, 4.35, 0.2),
      new THREE.Vector3(21.5, 4.1, -1.2),
    ]);
  }, []);

  const viaductDeckGeo = useMemo(() => {
    return new THREE.TubeGeometry(viaductCurve, 56, 0.48, 8, false);
  }, [viaductCurve]);

  const viaductPiers = useMemo(() => {
    return [0.06, 0.22, 0.38, 0.54, 0.72, 0.88].map((u) => viaductCurve.getPointAt(u));
  }, [viaductCurve]);

  // Collaboration Arcs from knowledge-base.json
  const collabArcs = useMemo(() => {
    const byId = new Map(landmarks.map((l) => [l.id, l.position]));
    return collaborations
      .map((col) => {
        const a = byId.get(col.fromLandmarkId);
        const b = byId.get(col.toLandmarkId);
        if (!a || !b) return null;
        const dist = Math.hypot(b[0] - a[0], b[2] - a[2]);
        const mid = new THREE.Vector3(
          (a[0] + b[0]) / 2,
          4.8 + Math.min(4.2, dist * 0.16),
          (a[2] + b[2]) / 2
        );
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(a[0], 2.8, a[2]),
          mid,
          new THREE.Vector3(b[0], 2.8, b[2])
        );
        return {
          id: col.id,
          geo: new THREE.TubeGeometry(curve, 26, 0.085, 6, false),
          color: col.color,
        };
      })
      .filter((x): x is { id: string; geo: THREE.TubeGeometry; color: string } => x !== null);
  }, [landmarks, collaborations]);

  const progressRef = useRef(0);
  useFrame((_, delta) => {
    if (isPaused) return;
    progressRef.current = (progressRef.current + delta * 0.065) % 1;
    const t1 = progressRef.current;
    const t2 = (progressRef.current + 0.5) % 1;

    if (trainRef.current) {
      const pt = viaductCurve.getPointAt(t1);
      const tan = viaductCurve.getTangentAt(t1);
      trainRef.current.position.set(pt.x, pt.y + 0.58, pt.z);
      trainRef.current.lookAt(pt.x + tan.x, pt.y + 0.58 + tan.y, pt.z + tan.z);
    }
    if (train2Ref.current) {
      const pt = viaductCurve.getPointAt(1 - t2);
      const tan = viaductCurve.getTangentAt(1 - t2);
      train2Ref.current.position.set(pt.x, pt.y + 0.58, pt.z);
      train2Ref.current.lookAt(pt.x - tan.x, pt.y + 0.58 - tan.y, pt.z - tan.z);
    }
  });

  return (
    <group>
      {/* The overview viaduct yields to the selected miniature for an unobstructed close-up. */}
      <group visible={!closeup}>
        <mesh geometry={viaductDeckGeo} castShadow receiveShadow>
          <meshStandardMaterial transparent={closeup} opacity={closeup ? .16 : 1} depthWrite={!closeup} color="#f2eee5" roughness={0.65} />
        </mesh>
        {viaductPiers.map((p, idx) => (
          <group key={idx} position={[p.x, (p.y - 0.35) * 0.5, p.z]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.24, 0.32, p.y - 0.12, 8]} />
              <meshStandardMaterial transparent={closeup} opacity={closeup ? .16 : 1} depthWrite={!closeup} color="#d7d0c3" roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* Warm Glowing Deck Lanterns along the Elevated Viaduct */}
        {viaductPiers.map((p, idx) => (
          <group key={`vl-${idx}`} position={[p.x, p.y + 0.45, p.z + 0.52]}>
            <mesh position={[0, 0.32, 0]}>
              <cylinderGeometry args={[0.03, 0.04, 0.65, 6]} />
              <meshStandardMaterial transparent={closeup} opacity={closeup ? .16 : 1} depthWrite={!closeup} color="#3b4c5c" />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <sphereGeometry args={[0.13, 8, 8]} />
              <meshStandardMaterial
                color={lit ? '#fff3b0' : '#ffffff'}
                emissive={lit ? '#ffae33' : '#fde68a'}
                emissiveIntensity={lit ? 2.5 : 0.4}
              />
            </mesh>
          </group>
        ))}

        {/* Express Campus Train 1 */}
        <group userData={{ moving: true }} ref={trainRef}>
          <mesh castShadow>
            <boxGeometry args={[0.76, 0.58, 2.5]} />
            <meshStandardMaterial transparent={closeup} opacity={closeup ? .16 : 1} depthWrite={!closeup} color="#df6b4c" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <boxGeometry args={[0.72, 0.12, 2.4]} />
            <meshStandardMaterial transparent={closeup} opacity={closeup ? .16 : 1} depthWrite={!closeup} color="#faf8f4" />
          </mesh>
        </group>

        {/* Express Campus Train 2 */}
        <group userData={{ moving: true }} ref={train2Ref}>
          <mesh castShadow>
            <boxGeometry args={[0.76, 0.58, 2.5]} />
            <meshStandardMaterial transparent={closeup} opacity={closeup ? .16 : 1} depthWrite={!closeup} color="#3b8bb4" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <boxGeometry args={[0.72, 0.12, 2.4]} />
            <meshStandardMaterial transparent={closeup} opacity={closeup ? .16 : 1} depthWrite={!closeup} color="#faf8f4" />
          </mesh>
        </group>
      </group>

      {/* Luminous Collaboration Arcs (`協作線`) */}
      {showCollabLines &&
        collabArcs.map((arc) => {
          const isHighlighted = !activeCollabId || activeCollabId === arc.id;
          return (
            <mesh key={arc.id} geometry={arc.geo}>
              <meshStandardMaterial
                color={arc.color}
                emissive={arc.color}
                emissiveIntensity={activeCollabId === arc.id ? 1.1 : 0.45}
                transparent
                opacity={closeup ? .12 : isHighlighted ? 0.85 : 0.16}
              />
            </mesh>
          );
        })}

      {/* Coastal Wooden Boardwalk Piers extending into the turquoise bay */}
      {[
        { pos: [-2.0, 0.22, 13.8] as [number, number, number], rot: 0.2, len: 5.5 },
        { pos: [19.8, 0.22, 11.2] as [number, number, number], rot: -0.45, len: 4.8 },
        { pos: [-17.5, 0.22, 11.8] as [number, number, number], rot: 0.45, len: 4.6 },
      ].map((pier, idx) => (
        <group key={idx} position={pier.pos} rotation={[0, pier.rot, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.3, 0.16, pier.len]} />
            <meshStandardMaterial color="#c79568" roughness={0.85} />
          </mesh>
          {[-0.95, 0.95].map((px) =>
            [-pier.len * 0.35, 0, pier.len * 0.35].map((pz) => (
              <mesh key={`${px}-${pz}`} position={[px, -0.42, pz]} castShadow>
                <cylinderGeometry args={[0.1, 0.12, 1.0, 6]} />
                <meshStandardMaterial color="#8c5f3a" />
              </mesh>
            ))
          )}
        </group>
      ))}
    </group>
  );
}

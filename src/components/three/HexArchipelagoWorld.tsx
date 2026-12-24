import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CollaborationLink, LandmarkConfig } from '@/types/campus';
import { useIslandStore } from '@/store/useIslandStore';
import { coastalPiers, COASTAL_PIER_WIDTH } from '../coastalPiers';
import { GroundAccentLighting } from './GroundAccentLighting';

function CoastalPier({ pier }: { pier: (typeof coastalPiers)[number] }) {
  const landingRise = pier.landingRise ?? 0;
  const fixtures = useMemo<[number, number][]>(() => [[-1.04, pier.length * .12], [1.04, pier.length * .12]], [pier.length]);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const context = canvas.getContext('2d')!;
    const plankCount = Math.round(pier.length / .48);
    const plankHeight = canvas.height / plankCount;
    const colors = ['#cc9a68', '#cf9e70', '#c49262', '#d3a476'];
    for (let row = 0; row < plankCount; row++) {
      const y = row * plankHeight;
      context.fillStyle = colors[row % colors.length];
      context.fillRect(0, y, canvas.width, plankHeight + 1);
      context.fillStyle = '#926440';
      context.fillRect(0, y, canvas.width, 2);
      context.fillRect(13, y + 8, 4, 4);
      context.fillRect(canvas.width - 17, y + 8, 4, 4);
    }
    context.font = '900 114px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (const [index, character] of Array.from(pier.label).entries()) {
      const x = canvas.width / 2, y = canvas.height * (.48 + index * .25);
      context.strokeStyle = '#ebc396';
      context.lineWidth = 3;
      context.strokeText(character, x, y + 2.5);
      context.strokeStyle = '#68412a';
      context.lineWidth = 2;
      context.strokeText(character, x, y - 1.5);
      context.fillStyle = '#462b1c';
      context.fillText(character, x, y);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [pier.label, pier.length]);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <group position={pier.position} rotation={[0, pier.rotation, 0]} userData={{ coastalPierLabel: pier.label }}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[COASTAL_PIER_WIDTH, .16, pier.length]} />
        <meshStandardMaterial color="#a6744d" roughness={.85} />
      </mesh>
      <mesh position={[0, .084, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[COASTAL_PIER_WIDTH, pier.length]} />
        <meshStandardMaterial map={texture} roughness={.9} />
      </mesh>
      <group position={[0, .084, 0]}>
        <GroundAccentLighting name={`coastal-pier-lighting-${pier.label}`} fixtures={fixtures} footprint={[COASTAL_PIER_WIDTH, pier.length]} spread={1.85} />
      </group>
      {landingRise > 0 && [.25, .5, .75, 1].map((fraction, index) => {
        const height = landingRise * fraction;
        // The final tread overlaps the coast so the raised ground meets the deck.
        const z = -pier.length / 2 + 1.18 - index * .42;
        return (
          <mesh key={fraction} position={[0, .08 + height / 2, z]} castShadow receiveShadow>
            <boxGeometry args={[COASTAL_PIER_WIDTH, height, .42]} />
            <meshStandardMaterial color={index % 2 ? '#ab7951' : '#b3845b'} roughness={.9} />
          </mesh>
        );
      })}
      {[-.95, .95].map(x => [-pier.length * .35, 0, pier.length * .35].map(z => (
        <mesh key={`${x}-${z}`} position={[x, -.42, z]} castShadow>
          <cylinderGeometry args={[.1, .12, 1, 6]} />
          <meshStandardMaterial color="#8c5f3a" />
        </mesh>
      )))}
    </group>
  );
}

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

  const { deckGeometry, rails, tracks, piers } = useMemo(() => {
    const center = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-24.2, 5.45, .75),
      new THREE.Vector3(-12.5, 5.45, -.6),
      new THREE.Vector3(-2, 5.45, .6),
      new THREE.Vector3(7.5, 5.45, .2),
      new THREE.Vector3(22.6, 5.45, -1.2),
    ]);
    const tangent = new THREE.Vector3();
    const offsetPoint = (t: number, offset: number, height = 0) => {
      const point = center.getPointAt(t);
      center.getTangentAt(t, tangent);
      return point.add(new THREE.Vector3(-tangent.z * offset, height, tangent.x * offset));
    };
    const curve = (offset: number, height = 0) => new THREE.CatmullRomCurve3(
      Array.from({ length: 49 }, (_, i) => offsetPoint(i / 48, offset, height)),
    );

    const outline = new THREE.Shape();
    const left = Array.from({ length: 49 }, (_, i) => offsetPoint(i / 48, 1.20));
    const right = Array.from({ length: 49 }, (_, i) => offsetPoint(1 - i / 48, -1.20));
    [...left, ...right].forEach((p, i) => i === 0 ? outline.moveTo(p.x, -p.z) : outline.lineTo(p.x, -p.z));
    outline.closePath();
    const geometry = new THREE.ExtrudeGeometry(outline, { depth: .28, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2).translate(0, 5.17, 0);
    return {
      deckGeometry: geometry,
      tracks: [-.55, .55].map(offset => curve(offset)),
      rails: [-.79, -.31, .31, .79].map(offset => new THREE.TubeGeometry(curve(offset, .027), 64, .025, 5, false)),
      piers: [0.04, .22, .38, .54, .72, .88, .96].map(t => ({
        center: offsetPoint(t, 0),
        lamp: offsetPoint(t, 1.05),
      })),
    };
  }, []);
  useEffect(() => () => {
    deckGeometry.dispose();
    rails.forEach(rail => rail.dispose());
  }, [deckGeometry, rails]);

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
          Math.max(a[1], b[1]) + 5.5 + Math.min(3.0, dist * .1),
          (a[2] + b[2]) / 2
        );
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(a[0], a[1] + 4.7, a[2]),
          mid,
          new THREE.Vector3(b[0], b[1] + 4.7, b[2])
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
  const trainPosition = useRef(new THREE.Vector3());
  const trainTangent = useRef(new THREE.Vector3());
  useFrame((_, delta) => {
    if (!isPaused) progressRef.current += Math.min(delta, .1) * .032;
    const phase = (1 - Math.cos(progressRef.current * Math.PI * 2)) / 2;
    [trainRef.current, train2Ref.current].forEach((train, index) => {
      if (!train) return;
      const along = .04 + .92 * (index === 0 ? phase : 1 - phase);
      tracks[index].getPointAt(along, trainPosition.current);
      tracks[index].getTangentAt(along, trainTangent.current);
      train.position.copy(trainPosition.current);
      train.position.y += .33;
      train.rotation.y = Math.atan2(trainTangent.current.x, trainTangent.current.z);
    });
  });

  return (
    <group>
      {/* The overview viaduct yields to the selected miniature for an unobstructed close-up. */}
      <group visible={!closeup}>
        <mesh geometry={deckGeometry} castShadow receiveShadow>
          <meshStandardMaterial color="#f2eee5" roughness={.65} />
        </mesh>
        {rails.map((geometry, index) => <mesh key={index} geometry={geometry}>
          <meshStandardMaterial color="#7b858b" roughness={.45} metalness={.35} />
        </mesh>)}
        <group name="viaduct-walking-obstacles">
          {piers.map(({ center: p }, index) => <group key={index} position={[p.x, 0, p.z]}>
            <mesh position={[0, 2.36, 0]} castShadow>
              <cylinderGeometry args={[.26, .33, 5.64, 8]} />
              <meshStandardMaterial color="#d7d0c3" roughness={.82} />
            </mesh>
            <mesh position={[0, 5.04, 0]} castShadow>
              <boxGeometry args={[.53, .26, 2.10]} />
              <meshStandardMaterial color="#d7d0c3" roughness={.82} />
            </mesh>
          </group>)}
        </group>

        {piers.map(({ lamp }, index) => <group key={index} position={lamp}>
          <mesh position={[0, .32, 0]}>
            <cylinderGeometry args={[.03, .04, .65, 6]} />
            <meshStandardMaterial color="#3b4c5c" />
          </mesh>
          <mesh position={[0, .68, 0]}>
            <sphereGeometry args={[.13, 8, 8]} />
            <meshStandardMaterial color={lit ? '#fff3b0' : '#ffffff'} emissive="#ffae33"
              emissiveIntensity={lit ? 2.5 : .4} />
          </mesh>
        </group>)}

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
      {coastalPiers.map(pier => <CoastalPier key={pier.label} pier={pier} />)}
    </group>
  );
}

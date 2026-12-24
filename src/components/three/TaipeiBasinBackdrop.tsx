import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useIslandStore } from '@/store/useIslandStore';
import { ForegroundCampusEmblem } from './CampusInstallations';
import { GroundAccentLighting } from './GroundAccentLighting';

function hash2(x: number, z: number): number {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// 18 sculpted prominent peaks encircling the wide turquoise bay
const MOUNTAIN_PEAKS: { x: number; z: number; h: number; r: number }[] = [
  // Grand Northern / Back Mountain Range (dramatic peaks + deep valleys!)
  { x: -72, z: -54, h: 42, r: 23 },
  { x: -42, z: -56, h: 34, r: 19 },
  { x: -14, z: -58, h: 48, r: 21 },
  { x: 14, z: -56, h: 33, r: 19 },
  { x: 38, z: -58, h: 46, r: 22 },
  { x: 68, z: -52, h: 40, r: 21 },
  // Western Ridge
  { x: -76, z: -22, h: 38, r: 21 },
  { x: -72, z: 8, h: 34, r: 20 },
  { x: -62, z: 36, h: 28, r: 19 },
  // Eastern Ridge
  { x: 76, z: -18, h: 38, r: 21 },
  { x: 72, z: 14, h: 34, r: 20 },
  { x: 62, z: 38, h: 27, r: 19 },
  // Gentle Southern Foothills (low enough never to occlude camera!)
  { x: -46, z: 50, h: 16, r: 17 },
  { x: 46, z: 50, h: 16, r: 17 },
  // Secondary foothills
  { x: -54, z: -38, h: 19, r: 14 },
  { x: 54, z: -36, h: 20, r: 15 },
];

export function sampleBayRadius(theta: number): { rx: number; rz: number } {
  const wobble =
    Math.sin(theta * 3 + 0.5) * 3.2 +
    Math.cos(theta * 5 - 0.7) * 1.9 +
    Math.sin(theta * 8 + 1.1) * 1.0;
  return {
    rx: 46.5 + wobble,
    rz: 36.5 + wobble * 0.85 + Math.pow(Math.max(0, Math.sin(theta)), 8) * 23,
  };
}

// Exact polygon used by the terrain's inner ring (ellipse parameter angles differ from world azimuths).
const BAY_SHORE = Array.from({ length: 104 }, (_, i) => {
  const a = i / 104 * Math.PI * 2, { rx, rz } = sampleBayRadius(a);
  return new THREE.Vector2(Math.cos(a) * rx, Math.sin(a) * rz);
});
export function sampleBayClearanceRadius(theta: number): number {
  const dx = Math.cos(theta), dz = Math.sin(theta);
  let radius = Infinity;
  for (let i = 0; i < BAY_SHORE.length; i++) {
    const a = BAY_SHORE[i], b = BAY_SHORE[(i + 1) % BAY_SHORE.length];
    const ex = b.x - a.x, ez = b.y - a.y, denominator = dx * ez - dz * ex;
    if (Math.abs(denominator) < 1e-9) continue;
    const r = (a.x * ez - a.y * ex) / denominator;
    const u = (a.x * dz - a.y * dx) / denominator;
    if (r > 0 && u >= 0 && u <= 1) radius = Math.min(radius, r);
  }
  return radius - 3.5;
}

export function sampleMountainHeightAtWorld(x: number, z: number): number {
  const theta = Math.atan2(z, x);
  const { rx: innerRx, rz: innerRz } = sampleBayRadius(theta);
  const outerRx = 122;
  const outerRz = 108;
  const distNorm = Math.hypot(x / innerRx, z / innerRz);
  if (distNorm <= 1.0) return -0.6;
  const outerNorm = Math.hypot(x / outerRx, z / outerRz);
  const t = Math.min(1, Math.max(0, (distNorm - 1) / (outerNorm > 0 ? distNorm / outerNorm - 1 : 1)));
  return sampleMountainHeight(x, z, t);
}

function sampleMountainHeight(x: number, z: number, t: number): number {
  if (t <= 0.001) return -1.1;

  const baseRise = Math.pow(t, 1.12) * 10.0;
  let peakSum = 0;
  for (let i = 0; i < MOUNTAIN_PEAKS.length; i++) {
    const p = MOUNTAIN_PEAKS[i];
    const dx = x - p.x;
    const dz = z - p.z;
    peakSum += p.h * Math.exp(-(dx * dx + dz * dz) / (2 * p.r * p.r));
  }

  const ripple =
    Math.sin(x * 0.09 + z * 0.07) * 2.2 +
    Math.cos(x * 0.16 - z * 0.13) * 1.4 +
    Math.sin(x * 0.27 + z * 0.22) * 0.7;

  const southFactor =
    z > 24 ? Math.max(0.22, 1 - ((z - 24) / 38) * Math.max(0, 1 - Math.abs(x) / 50)) : 1;

  const shoreMask = THREE.MathUtils.smoothstep(t, 0, .3);
  return -0.42 + (baseRise * .65 + peakSum * .38 + Math.max(0, ripple) * .65) * shoreMask * southFactor;
}

function RollingBasinHills() {
  const timeOfDay = useIslandStore((s) => s.timeOfDay);
  const lit = timeOfDay === 'sunset' || timeOfDay === 'night';

  const { terrainGeo, distantRimGeo, foamGeo } = useMemo(() => {
    const radialSegs = 26;
    const angularSegs = 104;
    const outerRx = 122;
    const outerRz = 108;

    const positions: number[] = [];
    const indices: number[] = [];
    const foamPts: THREE.Vector2[] = [];

    for (let rIdx = 0; rIdx <= radialSegs; rIdx++) {
      const t = rIdx / radialSegs;
      for (let aIdx = 0; aIdx <= angularSegs; aIdx++) {
        const theta = (aIdx / angularSegs) * Math.PI * 2;
        const { rx: innerRx, rz: innerRz } = sampleBayRadius(theta);
        const rx = innerRx + t * (outerRx - innerRx);
        const rz = innerRz + t * (outerRz - innerRz);
        const x = Math.cos(theta) * rx;
        const z = Math.sin(theta) * rz;
        const y = sampleMountainHeight(x, z, t);

        positions.push(x, y, z);
        if (rIdx === 0 && aIdx < angularSegs) {
          foamPts.push(new THREE.Vector2(x, -z));
        }
      }
    }

    const stride = angularSegs + 1;
    for (let rIdx = 0; rIdx < radialSegs; rIdx++) {
      for (let aIdx = 0; aIdx < angularSegs; aIdx++) {
        const a = rIdx * stride + aIdx;
        const b = a + 1;
        const c = (rIdx + 1) * stride + aIdx;
        const d = c + 1;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    const indexedGeo = new THREE.BufferGeometry();
    indexedGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    indexedGeo.setIndex(indices);

    const geo = indexedGeo.toNonIndexed();
    indexedGeo.dispose();
    geo.computeVertexNormals();

    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const colors = new Float32Array(posAttr.count * 3);

    const cSand = new THREE.Color('#e6dec6');
    const cMeadow = new THREE.Color('#d2dbb8');
    const cSage = new THREE.Color('#b0c596');
    const cForest = new THREE.Color('#86a26f');
    const cRidgeRock = new THREE.Color('#c8c6af');
    const tmp = new THREE.Color();

    for (let i = 0; i < posAttr.count; i += 3) {
      const avgY = (posAttr.getY(i) + posAttr.getY(i + 1) + posAttr.getY(i + 2)) / 3;
      const ny = normAttr.getY(i);
      const jitter = (hash2(posAttr.getX(i), posAttr.getZ(i)) - 0.5) * 0.07;

      if (avgY < 0.7) {
        tmp.copy(cSand);
      } else if (avgY < 7.0) {
        tmp.copy(cMeadow).lerp(cSage, (avgY - 0.7) / 6.3);
      } else if (avgY < 20.0) {
        tmp.copy(cSage).lerp(cForest, (avgY - 7.0) / 13.0);
      } else {
        tmp.copy(cForest).lerp(cRidgeRock, Math.min(1, (avgY - 20.0) / 15.0));
      }

      if (ny < 0.78 && avgY > 2.0) {
        tmp.lerp(cForest, 0.34);
      }
      tmp.offsetHSL(0, 0, jitter);

      for (let k = 0; k < 3; k++) {
        colors[(i + k) * 3] = tmp.r;
        colors[(i + k) * 3 + 1] = tmp.g;
        colors[(i + k) * 3 + 2] = tmp.b;
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Distant jagged misty mountain silhouette ring behind the main peaks
    const rimPos: number[] = [];
    const rimIdx: number[] = [];
    const rimSegs = 68;
    for (let i = 0; i <= rimSegs; i++) {
      const a = (i / rimSegs) * Math.PI * 2;
      const rx = 128;
      const rz = 114;
      const x = Math.cos(a) * rx;
      const z = Math.sin(a) * rz;
      const southDip = z > 30 ? 0.2 : 1.0;
      const peakH =
        (38 +
          Math.abs(Math.sin(a * 7 + 0.3)) * 28 +
          Math.abs(Math.cos(a * 11 - 0.5)) * 16) *
        southDip;
      rimPos.push(x, -2, z);
      rimPos.push(x * 1.06, peakH, z * 1.06);
    }
    for (let i = 0; i < rimSegs; i++) {
      const p0 = i * 2;
      const p1 = p0 + 1;
      const p2 = p0 + 2;
      const p3 = p0 + 3;
      rimIdx.push(p0, p2, p1);
      rimIdx.push(p1, p2, p3);
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.Float32BufferAttribute(rimPos, 3));
    dGeo.setIndex(rimIdx);
    dGeo.computeVertexNormals();

    const outerFoamShape = new THREE.Shape(foamPts);
    const holePts = foamPts.map((p) => p.clone().multiplyScalar(0.964));
    outerFoamShape.holes.push(new THREE.Path(holePts));
    const fGeo = new THREE.ShapeGeometry(outerFoamShape);
    fGeo.rotateX(-Math.PI / 2);

    return { terrainGeo: geo, distantRimGeo: dGeo, foamGeo: fGeo };
  }, []);

  useEffect(() => () => { terrainGeo.dispose(); distantRimGeo.dispose(); foamGeo.dispose(); }, [terrainGeo, distantRimGeo, foamGeo]);

  // Sample the rendered triangles, rather than the analytic surface: coarse facets can differ by meters.
  const surfaceHeight = useMemo(() => {
    const mesh = new THREE.Mesh(terrainGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    mesh.updateMatrixWorld();
    const ray = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    return (x: number, z: number) => {
      ray.set(new THREE.Vector3(x, 200, z), down);
      return ray.intersectObject(mesh, false)[0]?.point.y ?? sampleMountainHeightAtWorld(x, z);
    };
  }, [terrainGeo]);

  const hillsidePaths = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 48; k++) {
        const theta = i / 12 * Math.PI * 2 + k / 48 * .15;
        const t = .055 + k / 48 * .17;
        const { rx, rz } = sampleBayRadius(theta);
        const x = Math.cos(theta) * (rx + t * (122 - rx));
        const z = Math.sin(theta) * (rz + t * (108 - rz));
        pts.push(new THREE.Vector3(x, surfaceHeight(x, z) + .08, z));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, .12, 4, false);
    });
  }, [surfaceHeight]);
  useEffect(() => () => hillsidePaths.forEach(g => g.dispose()), [hillsidePaths]);

  // 480+ generously scaled, naturally clustered hillside pine & olive groves + 42 cottages + coastal pavilions!
  const { pineInstances, roundInstances, cottages, boulders, shorePiers } = useMemo(() => {
    const pines: { pos: [number, number, number]; scale: number }[] = [];
    const rounds: { pos: [number, number, number]; scale: number }[] = [];
    const houses: { pos: [number, number, number]; roof: string; rot: number }[] = [];
    const rocks: { pos: [number, number, number]; scale: number }[] = [];
    const piers: { pos: [number, number, number]; rot: number }[] = [];

    const roofColors = ['#df6b4c', '#5390b5', '#e5a94c', '#74a684', '#e07b67', '#3b82f6'];
    const outerRx = 122;
    const outerRz = 108;

    // 64 dense organic forest groves ringing the entire mountain amphitheater
    for (let g = 0; g < 64; g++) {
      const baseTheta = (g / 64) * Math.PI * 2 + (hash2(g, 1.3) - 0.5) * 0.08;
      const baseT = 0.05 + hash2(g, 2.7) * 0.44;
      const treesInGrove = 7 + Math.floor(hash2(g, 4.1) * 5);

      for (let k = 0; k < treesInGrove; k++) {
        const theta = baseTheta + (hash2(g * 13 + k, 5.2) - 0.5) * 0.14;
        const t = Math.max(0.03, Math.min(0.65, baseT + (hash2(g * 17 + k, 8.1) - 0.5) * 0.12));
        const { rx: innerRx, rz: innerRz } = sampleBayRadius(theta);
        const x = Math.cos(theta) * (innerRx + t * (outerRx - innerRx));
        const z = Math.sin(theta) * (innerRz + t * (outerRz - innerRz));
        const y = surfaceHeight(x, z);
        if (y < 0.25) continue;

        // Generous diorama tree scale (1.25 - 2.35) so mountain forests read richly from overview!
        const scale = 1.25 + hash2(g * 7 + k, 9.4) * 1.15;
        if ((g + k) % 3 !== 0) {
          pines.push({ pos: [x, y, z], scale });
        } else {
          rounds.push({ pos: [x, y, z], scale });
        }
      }
    }

    // 42 charming pastel hillside cottages nestled in foothills & valleys
    for (let c = 0; c < 42; c++) {
      const theta = (c / 42) * Math.PI * 2 + hash2(c, 3.3) * 0.1;
      const t = 0.04 + hash2(c, 6.7) * 0.26;
      const { rx: innerRx, rz: innerRz } = sampleBayRadius(theta);
      const x = Math.cos(theta) * (innerRx + t * (outerRx - innerRx));
      const z = Math.sin(theta) * (innerRz + t * (outerRz - innerRz));
      const y = surfaceHeight(x, z);
      if (y > 0.4 && y < 18) {
        houses.push({
          pos: [x, y, z],
          roof: roofColors[c % roofColors.length],
          rot: -theta + Math.PI / 2,
        });
      }
    }

    // 48 rocky outcrops
    for (let r = 0; r < 48; r++) {
      const theta = (r / 48) * Math.PI * 2 + hash2(r, 11.2) * 0.14;
      const t = 0.05 + hash2(r, 14.5) * 0.45;
      const { rx: innerRx, rz: innerRz } = sampleBayRadius(theta);
      const x = Math.cos(theta) * (innerRx + t * (outerRx - innerRx));
      const z = Math.sin(theta) * (innerRz + t * (outerRz - innerRz));
      const y = surfaceHeight(x, z);
      if (y > 0.35) {
        rocks.push({ pos: [x, y + 0.25, z], scale: 0.8 + hash2(r, 19.1) * 1.1 });
      }
    }

    // 5 shoreline wooden piers & red coastal gazebos
    [2.58, 0.38, -2.42, -0.52, -1.55].forEach((theta) => {
      const { rx, rz } = sampleBayRadius(theta);
      piers.push({
        pos: [Math.cos(theta) * (rx - 0.6), 0.15, Math.sin(theta) * (rz - 0.6)],
        rot: -theta + Math.PI / 2,
      });
    });

    return {
      pineInstances: pines,
      roundInstances: rounds,
      cottages: houses,
      boulders: rocks,
      shorePiers: piers,
    };
  }, [surfaceHeight]);

  const pineTrunkRef = useRef<THREE.InstancedMesh>(null);
  const pineLowerRef = useRef<THREE.InstancedMesh>(null);
  const pineUpperRef = useRef<THREE.InstancedMesh>(null);
  const roundTrunkRef = useRef<THREE.InstancedMesh>(null);
  const roundCrownRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    pineInstances.forEach((p, i) => {
      const [x, y, z] = p.pos;
      const s = p.scale;

      dummy.position.set(x, y + 0.35 * s, z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      pineTrunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 1.15 * s, z);
      dummy.updateMatrix();
      pineLowerRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 1.85 * s, z);
      dummy.updateMatrix();
      pineUpperRef.current?.setMatrixAt(i, dummy.matrix);
      const tint = new THREE.Color().setHSL(.26 + hash2(x, z) * .035, .27, .24 + hash2(z, x) * .13);
      pineLowerRef.current?.setColorAt(i, tint);
      pineUpperRef.current?.setColorAt(i, tint.clone().offsetHSL(0, -.02, .09));
    });
    if (pineTrunkRef.current) pineTrunkRef.current.instanceMatrix.needsUpdate = true;
    if (pineLowerRef.current) pineLowerRef.current.instanceMatrix.needsUpdate = true;
    if (pineUpperRef.current) pineUpperRef.current.instanceMatrix.needsUpdate = true;

    roundInstances.forEach((r, i) => {
      const [x, y, z] = r.pos;
      const s = r.scale;

      dummy.position.set(x, y + 0.42 * s, z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      roundTrunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 1.18 * s, z);
      dummy.updateMatrix();
      roundCrownRef.current?.setMatrixAt(i, dummy.matrix);
      roundCrownRef.current?.setColorAt(i, new THREE.Color().setHSL(.24 + hash2(x, z) * .04, .28, .33 + hash2(z, x) * .13));
    });
    if (roundTrunkRef.current) roundTrunkRef.current.instanceMatrix.needsUpdate = true;
    if (roundCrownRef.current) roundCrownRef.current.instanceMatrix.needsUpdate = true;
    for (const ref of [pineLowerRef, pineUpperRef, roundCrownRef]) {
      if (ref.current?.instanceColor) ref.current.instanceColor.needsUpdate = true;
    }
  }, [pineInstances, roundInstances]);

  return (
    <group>
      <mesh geometry={terrainGeo} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.93} flatShading side={THREE.DoubleSide} />
      </mesh>

      <mesh geometry={distantRimGeo}>
        <meshStandardMaterial color="#a4b5a0" roughness={1} flatShading side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, -0.54, 0]} geometry={foamGeo}>
        <meshBasicMaterial color="#effafd" transparent opacity={0.58} />
      </mesh>

      {hillsidePaths.map((g, i) => <mesh key={`path-${i}`} geometry={g}><meshStandardMaterial color="#d8c7a0" roughness={1} /></mesh>)}
      {/* Clouds follow the actual summit-side surface all around the basin. */}
      {Array.from({ length: 12 }, (_, i) => {
        const theta = i / 12 * Math.PI * 2;
        const x = Math.cos(theta) * 83, z = Math.sin(theta) * 72;
        const y = surfaceHeight(x, z) + 5;
        return <group key={`cloud-${i}`} position={[x, y, z]}>
          {[-1, 0, 1].map((n) => <mesh key={n} position={[n * 2.3, n === 0 ? 1 : 0, 0]} scale={[1.5, .65, 1]}>
            <sphereGeometry args={[2.2, 10, 8]} /><meshStandardMaterial color="#fffaf1" roughness={1} />
          </mesh>)}
        </group>;
      })}
      {/* Instanced Dense Pine Forests */}
      <instancedMesh ref={pineTrunkRef} args={[undefined, undefined, pineInstances.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.1, 0.16, 0.72, 5]} />
        <meshStandardMaterial color="#876146" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={pineLowerRef} args={[undefined, undefined, pineInstances.length]} castShadow frustumCulled={false}>
        <coneGeometry args={[0.74, 1.6, 6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} flatShading />
      </instancedMesh>
      <instancedMesh name="forest-crowns" ref={pineUpperRef} args={[undefined, undefined, pineInstances.length]} castShadow frustumCulled={false}>
        <coneGeometry args={[0.52, 1.15, 6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} flatShading />
      </instancedMesh>

      {/* Instanced Dense Rounded Olive Trees */}
      <instancedMesh ref={roundTrunkRef} args={[undefined, undefined, roundInstances.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.1, 0.14, 0.85, 5]} />
        <meshStandardMaterial color="#876146" roughness={0.92} />
      </instancedMesh>
      <instancedMesh name="forest-crowns" ref={roundCrownRef} args={[undefined, undefined, roundInstances.length]} castShadow frustumCulled={false}>
        <icosahedronGeometry args={[0.74, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} flatShading />
      </instancedMesh>

      {/* Colorful Miniature Hillside Cottages (windows glow warmly at sunset/night!) */}
      {cottages.map((c, idx) => (
        <group key={idx} position={c.pos} rotation={[0, c.rot, 0]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[1.45, 1.1, 1.15]} />
            <meshStandardMaterial color="#faf6ee" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.55, 0.59]}>
            <boxGeometry args={[0.45, 0.35, 0.04]} />
            <meshStandardMaterial
              color={lit ? '#fde68a' : '#538aa8'}
              emissive={lit ? '#f59e0b' : '#000000'}
              emissiveIntensity={lit ? 1.1 : 0}
            />
          </mesh>
          <mesh position={[0, 1.48, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.22, 0.85, 4]} />
            <meshStandardMaterial color={c.roof} roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Hillside Boulders */}
      {boulders.map((b, idx) => (
        <mesh key={idx} position={b.pos} scale={b.scale}>
          <dodecahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial color="#b5ad9e" roughness={0.94} flatShading />
        </mesh>
      ))}

      {/* Shoreline Wooden Piers & Tiny Red Gazebos */}
      {shorePiers.map((p, idx) => (
        <group key={idx} position={p.pos} rotation={[0, p.rot, 0]}>
          <mesh position={[0, 0, 1.4]} castShadow>
            <boxGeometry args={[0.95, 0.14, 3.2]} />
            <meshStandardMaterial color="#c48d5e" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.75, -0.5]} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.1, 8]} />
            <meshStandardMaterial color="#c48d5e" />
          </mesh>
          <mesh position={[0, 1.45, -0.5]} castShadow>
            <coneGeometry args={[0.88, 0.65, 8]} />
            <meshStandardMaterial color="#df6b4c" roughness={0.72} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function WindTurbine({ position }: { position: [number, number, number] }) {
  const isPaused = useIslandStore((s) => s.isPaused);
  const rotorRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!isPaused && rotorRef.current) rotorRef.current.rotation.z -= delta * 1.45;
  });
  return (
    <group position={position}>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.16, 4.4, 8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <group userData={{ moving: true }} ref={rotorRef} position={[0, 4.35, 0.14]}>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((rot, idx) => (
          <group key={idx} rotation={[0, 0, rot]}>
            <mesh position={[0, 0.98, 0]} castShadow>
              <boxGeometry args={[0.14, 1.9, 0.05]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Sailboat({
  basePos,
  phase,
  hullColor = '#df6b4c',
}: {
  basePos: [number, number, number];
  phase: number;
  hullColor?: string;
}) {
  const isPaused = useIslandStore((s) => s.isPaused);
  const ref = useRef<THREE.Group>(null);
  const tRef = useRef(phase);

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (!isPaused) tRef.current += delta;
    const t = tRef.current;
    ref.current.position.x = basePos[0] + Math.sin(t * 0.28) * 1.6;
    ref.current.position.z = basePos[2] + Math.cos(t * 0.22) * 0.9;
    ref.current.position.y = basePos[1] + Math.sin(t * 2.1) * 0.04;
    ref.current.rotation.z = Math.sin(t * 1.6) * 0.06;
  });

  return (
    <group userData={{ moving: true }} ref={ref} position={basePos}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.62, 0.92, 16]} />
        <meshBasicMaterial color="#effafd" transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.7, 0.26, 1.45]} />
        <meshStandardMaterial color={hullColor} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.9, 0.08]} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 1.45, 6]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[0.04, 1.0, -0.15]} castShadow>
        <boxGeometry args={[0.06, 1.08, 0.72]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
    </group>
  );
}

const SATELLITE_SURFACE_Y = .21;
const SATELLITE_CAP_DEPTH = .14;
const SATELLITE_CAP_RADIUS_RATIO = .92;
const SATELLITE_SIDES = 12;
const EMBLEM_ISLET_RADIUS = 3.3;
const EMBLEM_PROJECTION_RADIUS = EMBLEM_ISLET_RADIUS * SATELLITE_CAP_RADIUS_RATIO * Math.cos(Math.PI / SATELLITE_SIDES) - .015;
const EMBLEM_LIGHTS: [number, number][] = [[0, 2.8], [-2.42, -1.39], [2.42, -1.39]];

function SatelliteIslet({
  position,
  radius,
  topColor = '#f2ece0',
  children,
}: {
  position: [number, number, number];
  radius: number;
  topColor?: string;
  children?: React.ReactNode;
}) {
  return (
    <group position={position}>
      <mesh position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius + 0.15, radius + 0.65, 22]} />
        <meshBasicMaterial color="#effafd" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, -0.25, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[radius, radius + 0.45, 0.72, SATELLITE_SIDES]} />
        <meshStandardMaterial color="#e6dac0" roughness={0.9} />
      </mesh>
      <mesh position={[0, SATELLITE_SURFACE_Y - SATELLITE_CAP_DEPTH / 2, 0]} receiveShadow>
        <cylinderGeometry args={[radius * SATELLITE_CAP_RADIUS_RATIO, radius * 0.97, SATELLITE_CAP_DEPTH, SATELLITE_SIDES]} />
        <meshStandardMaterial color={topColor} roughness={0.86} />
      </mesh>
      {children}
    </group>
  );
}

export function TaipeiBasinBackdrop() {
  return (
    <group>
      <RollingBasinHills />

      {/* Satellite Islet 1: Drive-In Starlight Cinema Truck Islet */}
      <SatelliteIslet position={[-28.5, 0, -7.5]} radius={3.2} topColor="#eae4d3">
        <group position={[0.35, 0.2, -0.65]} rotation={[0, 0.35, 0]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <boxGeometry args={[2.7, 1.65, 0.22]} />
            <meshStandardMaterial color="#df6b4c" />
          </mesh>
          <mesh position={[0, 1.15, 0.13]}>
            <boxGeometry args={[2.35, 1.3, 0.04]} />
            <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={0.55} />
          </mesh>
        </group>
        <group position={[-0.5, 0.22, 1.0]} rotation={[0, 0.4, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[1.5, 0.72, 0.88]} />
            <meshStandardMaterial color="#e07a3f" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.82, 0]}>
            <boxGeometry args={[1.4, 0.14, 0.82]} />
            <meshStandardMaterial color="#faf8f4" />
          </mesh>
        </group>
      </SatelliteIslet>

      {/* Satellite Islet 2: 5-Tier Terraced Green Contour Hill Islet */}
      <SatelliteIslet position={[-27.5, 0, 5.5]} radius={3.4} topColor="#dce6cc">
        {[
          [2.7, 0.4, '#8fb678'],
          [2.1, 0.74, '#9dc286'],
          [1.55, 1.06, '#acd095'],
          [0.95, 1.36, '#bcdba7'],
        ].map(([rad, y, col], i) => (
          <mesh key={i} position={[0, y as number, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[(rad as number) * 0.88, rad as number, 0.34, 12]} />
            <meshStandardMaterial color={col as string} roughness={0.88} />
          </mesh>
        ))}
      </SatelliteIslet>

      {/* Satellite Islet 3: Sandy Boulders & Pebbles Cove Islet */}
      <SatelliteIslet position={[-22, 0, 15.5]} radius={3.3} topColor="#e9dec6">
        <mesh position={[-0.7, 0.5, 0.35]} castShadow>
          <dodecahedronGeometry args={[0.82, 0]} />
          <meshStandardMaterial color="#b4a895" roughness={0.9} />
        </mesh>
        <mesh position={[0.8, 0.42, -0.45]} castShadow>
          <dodecahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial color="#a69a88" roughness={0.9} />
        </mesh>
      </SatelliteIslet>

      {/* Satellite Islet 4: Foreground campus emblem with turbines along the back edge */}
      <SatelliteIslet position={[8, 0, 16.5]} radius={EMBLEM_ISLET_RADIUS} topColor="#e6eedc">
        <WindTurbine position={[-1.43, 0.21, -1.8]} />
        <WindTurbine position={[1.48, 0.21, -1.22]} />
        <ForegroundCampusEmblem
          surfaceY={SATELLITE_SURFACE_Y}
          radius={EMBLEM_PROJECTION_RADIUS}
        />
        <group position={[0, SATELLITE_SURFACE_Y, 0]}>
          <GroundAccentLighting name="campus-emblem-lighting" fixtures={EMBLEM_LIGHTS} footprint={EMBLEM_PROJECTION_RADIUS} spread={3.75} />
        </group>
      </SatelliteIslet>

      {/* Satellite Islet 5: Beach Umbrellas & Pastel Towels Islet */}
      <SatelliteIslet position={[23.5, 0, 11.5]} radius={3.1} topColor="#efe6d2">
        {[
          [-0.8, 0.2, -0.35, '#df6b4c'],
          [0.8, 0.2, 0.25, '#f2c14e'],
        ].map(([ux, uy, uz, col], i) => (
          <group key={i} position={[ux as number, uy as number, uz as number]}>
            <mesh position={[0, 0.62, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 1.25, 6]} />
              <meshStandardMaterial color="#f1f5f9" />
            </mesh>
            <mesh position={[0, 1.28, 0]} castShadow>
              <coneGeometry args={[0.78, 0.4, 8]} />
              <meshStandardMaterial color={col as string} roughness={0.65} />
            </mesh>
          </group>
        ))}
        <mesh position={[-0.6, 0.24, 0.65]}>
          <boxGeometry args={[0.6, 0.05, 0.98]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0.4, 0.24, 0.8]}>
          <boxGeometry args={[0.6, 0.05, 0.98]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>
      </SatelliteIslet>

      {/* Satellite Islet 6: Red-and-White Striped Lighthouse Islet with Glowing Beacon */}
      <SatelliteIslet position={[-21.5, 0, -15.5]} radius={2.8} topColor="#eae4d3">
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.74, 1.6, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.95, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.48, 0.8, 12]} />
          <meshStandardMaterial color="#dc4c46" roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.5, 12]} />
          <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[0, 3.1, 0]} castShadow>
          <coneGeometry args={[0.48, 0.54, 12]} />
          <meshStandardMaterial color="#dc4c46" roughness={0.6} />
        </mesh>
      </SatelliteIslet>

      {/* Satellite Islet 7: Back-Center Sunset Pavilion Islet */}
      <SatelliteIslet position={[6, 0, -16.5]} radius={2.8} topColor="#efe8d8">
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[1.3, 0.8, 1.1]} />
          <meshStandardMaterial color="#faf6ee" />
        </mesh>
        <mesh position={[0, 1.18, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.08, 0.62, 4]} />
          <meshStandardMaterial color="#df6b4c" />
        </mesh>
      </SatelliteIslet>

      {/* 5 Bobbing Sailboats inside the Mountain-Ringed Bay */}
      <Sailboat basePos={[-15, -0.52, 18.5]} phase={0} hullColor="#df6b4c" />
      <Sailboat basePos={[17, -0.52, 16.5]} phase={2.1} hullColor="#3b8bb4" />
      <Sailboat basePos={[-27, -0.52, -1]} phase={4.3} hullColor="#e5a94c" />
      <Sailboat basePos={[26.5, -0.52, 3]} phase={1.2} hullColor="#df6b4c" />
      <Sailboat basePos={[-5, -0.52, -16]} phase={3.0} hullColor="#77a78b" />
    </group>
  );
}

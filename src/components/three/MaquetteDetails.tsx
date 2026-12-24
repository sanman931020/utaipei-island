import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useIslandStore } from '@/store/useIslandStore';

type V3 = [number, number, number];
const cream = '#f4ead7', steel = '#536778', blue = '#003B8E', wood = '#aa7552';

/** Static props are merged by material: hundreds of details cost only a few draw calls per tile. */
export function MaquetteDetails({ style, lit }: { style: string; lit: boolean }) {
  const batches = useMemo(() => {
    const parts = new Map<string, THREE.BufferGeometry[]>();
    const add = (g: THREE.BufferGeometry, p: V3, c: string, glow = false, rot: V3 = [0, 0, 0]) => {
      g.deleteAttribute('uv');
      g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]); g.translate(...p);
      const key = `${c}|${glow ? 1 : 0}`;
      const list = parts.get(key) ?? []; list.push(g.index ? g.toNonIndexed() : g.clone()); g.dispose(); parts.set(key, list);
    };
    const box = (p: V3, s: V3, c = cream, glow = false, rot?: V3) => add(new THREE.BoxGeometry(...s), p, c, glow, rot);
    const ball = (p: V3, r: number, c: string, glow = false) => add(new THREE.SphereGeometry(r, 8, 6), p, c, glow);
    const pole = (p: V3, h: number, r = .025, c = steel) => add(new THREE.CylinderGeometry(r, r, h, 6), p, c);
    const line = (pts: V3[], c: string, radius = .025, glow = false) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), Math.max(8, pts.length * 2), radius, 4, false), [0, 0, 0], c, glow);
    const person = (x: number, y: number, z: number, c: string, seated = false) => {
      ball([x, y + .51, z], .13, '#e5b38f'); ball([x, y + .58, z + (seated ? .035 : -.02)], .125, '#463b38');
      box([x, y + .28, z], [.22, .3, .16], c);
      for (const dx of [-.065, .065]) box([x + dx, y + .09, z - (seated ? .13 : 0)], [.07, seated ? .1 : .2, seated ? .3 : .09], steel);
    };
    const bench = (x: number, z: number) => {
      box([x, .29, z], [.95, .09, .32], wood);
      for (const y of [.49, .60]) box([x, y, z + .14], [.95, .085, .065], wood);
      for (const dx of [-.35, .35]) box([x + dx, .14, z], [.06, .28, .26], steel);
    };

    // Main roof anchors follow the existing bespoke volumes, keeping the ten silhouettes distinct.
    const anchors: Record<string, [number, number, number, number, number]> = {
      'hex-academic-gate': [0, 2.48, -1.2, 5.2, 2.2],
      'hex-safety-harbor': [1.7, 1.95, .4, 2.6, 2.2],
      'hex-library': [-1.1, 2.95, -.8, 3.8, 3],
      'hex-gen-ed': [-2, 1.65, -1.2, 1.3, 1.4],
      'hex-teacher-ed': [0, 2.51, -.8, 4.7, 2.3],
      'hex-counseling': [-1.8, 1.92, -.8, 2.5, 2.1],
      'hex-transit-hub': [0, 2, 0, 4.8, 2.4],
      'hex-clubs-fair': [-.7, 2.04, -1.1, 4.2, 2.6],
      'hex-sports-park': [1.4, 1.74, -1.2, 3.2, 2.3],
      'hex-it-security': [-.7, 3.1, -.7, 4.2, 2.8],
    };
    const [cx, roof, cz, w, d] = anchors[style] ?? anchors['hex-it-security'];
    const flat = !['hex-teacher-ed', 'hex-counseling', 'hex-clubs-fair', 'hex-sports-park'].includes(style);
    // Flat roofs: inset penthouse, raised parapet, tanks, AC fan grilles and tilted solar modules.
    if (flat) {
      if (style === 'hex-gen-ed') box([cx, roof / 2, cz], [w, roof, d], '#d7ddcb');
      box([cx - w * .18, roof + .24, cz - .15], [w * .43, .45, d * .5], cream);
      for (const side of [-1, 1]) {
        box([cx, roof + .13, cz + side * d / 2], [w, .23, .075]);
        box([cx + side * w / 2, roof + .13, cz], [.075, .23, d]);
      }
      add(new THREE.CylinderGeometry(.25, .25, .4, 10), [cx + w * .31, roof + .32, cz - d * .25], '#adb9be');
      for (const dx of [-.17, .17]) pole([cx + w * .31 + dx, roof + .07, cz - d * .25], .2);
      for (let i = 0; i < 3; i++) {
        box([cx - w * .32 + i * .34, roof + .14, cz + d * .27], [.29, .1, .46], blue, false, [-.26, 0, 0]);
        box([cx + w * .3, roof + .18, cz + .2 + i * .18], [.38, .27, .14], '#b9c5c6');
        ball([cx + w * .3, roof + .32, cz + .2 + i * .18], .07, steel);
      }
      if (w > 3) {
        pole([cx, roof + .16, cz + d * .28], .25);
        box([cx, roof + .3, cz + d * .28], [.38, .05, .32], wood);
        for (const dx of [-.35, .35]) box([cx + dx, roof + .14, cz + d * .28], [.18, .23, .2], cream);
      }
    } else {
      // Heritage pitched roofs and gym arches keep their silhouette; services sit on a stepped rear annex.
      const ax = cx + w * .3, az = cz - d * .6 - .35, ay = Math.min(roof, 1.65);
      box([ax, ay / 2, az], [1.25, ay, 1.05], cream);
      box([ax, ay + .05, az], [1.35, .1, 1.15], '#bbc5c4');
      for (const side of [-1, 1]) box([ax + side * .64, ay + .16, az], [.06, .22, 1.1], cream);
      add(new THREE.CylinderGeometry(.18, .18, .3, 10), [ax + .3, ay + .3, az - .2], '#adb9be');
      box([ax - .3, ay + .13, az - .15], [.35, .08, .42], blue, false, [-.25, 0, 0]);
      box([ax + .2, ay + .18, az + .3], [.35, .28, .2], '#b9c5c6');
      ball([ax + .2, ay + .33, az + .3], .07, steel);
    }
    const front = cz + d / 2 + .06;
    // Setback floor bands and framed, shaded windows across the front and side facades.
    for (let row = 0; row < Math.max(1, Math.floor(roof / .85)); row++) {
      const y = .64 + row * .78;
      box([cx, y + .33, front], [w + .1, .08, .23]);
      for (let i = 0; i < Math.floor(w / .6); i++) {
        const x = cx - w / 2 + .33 + i * .6;
        box([x, y, front], [.44, .46, .08], cream);
        box([x, y, front + .05], [.32, .33, .035], lit ? '#ffda91' : '#517d96', lit);
        box([x, y + .27, front + .08], [.49, .055, .28], '#bcc8c7');
        box([x, y, front + .075], [.025, .34, .035], cream);
      }
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        box([cx + side * (w / 2 + .045), y, cz - d * .3 + i * d * .3], [.06, .4, .32], lit ? '#ffda91' : '#517d96', lit);
      }
    }
    // Entrance portico and sheltered colonnade with steps and twin handrails.
    box([cx, .95, front + .4], [Math.min(w, 2.6), .12, .7], cream);
    for (const dx of [-.9, -.3, .3, .9]) if (Math.abs(dx) < w / 2) pole([cx + dx, .48, front + .63], .9, .045, cream);
    for (let i = 0; i < 4; i++) box([cx, .04 + i * .055, front + 1.12 - i * .12], [1.1, .08 + i * .11, .26], '#d8cbb6');
    for (const side of [-1, 1]) {
      line([[cx + side * .64, .39, front + 1.25], [cx + side * .64, .58, front + .7]], steel);
      pole([cx + side * .64, .22, front + 1.25], .4);
    }
    box([cx, 1.12, front + .46], [1.2, .23, .08], blue);
    box([cx, 1.12, front + .51], [.97, .08, .015], '#ffe9b3', lit);

    if (style === 'hex-academic-gate') {
      // Welcome balloon arch, campus name stone, queue board and bus stop (no invented route).
      for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI; ball([Math.cos(a) * 1.7, 1.05 + Math.sin(a) * 1.65, 2.25], .17, i % 2 ? cream : blue); }
      box([-1.4, .34, 3.25], [1.65, .65, .35], '#adac9d');
      box([-1.4, .4, 3.44], [1.3, .12, .025], blue);
      pole([2.15, .62, 2.8], 1.25); box([2.15, 1.23, 2.8], [.43, .45, .08], blue);
      box([2.15, 1.23, 2.85], [.26, .12, .02], cream);
      box([.25, .48, 3.35], [.7, .85, .09], steel); box([.25, .5, 3.41], [.55, .65, .025], cream);
      for (let i = 0; i < 3; i++) person(.75 + i * .38, 0, 3.2, i % 2 ? blue : '#df8366');
    }
    if (style === 'hex-library') {
      for (const x of [-2.5, -1.35]) {
        box([x, .5, 2.65], [.95, .12, .5], wood);
        for (const dx of [-.35, .35]) pole([x + dx, .25, 2.65], .5);
        for (let i = 0; i < 5; i++) box([x - .35 + i * .16, .62, 2.65], [.12, .12 + i % 2 * .06, .32], [blue, '#c87455', '#73a28b'][i % 3]);
      }
      // First-mile mini track and start arch on the rear courtyard edge.
      line([[-2.8, .045, -3.35], [-1.3, .045, -3.75], [1.3, .045, -3.75], [2.8, .045, -3.35]], '#c97c60', .19);
      for (const x of [-.5, .5]) pole([x, .7, -3.75], 1.4, .065, blue);
      box([0, 1.35, -3.75], [1.2, .25, .18], blue);
      pole([3.25, .75, .7], 1.5, .07, wood);
      for (let i = 0; i < 7; i++) ball([3.25 + Math.cos(i * 2.4) * .4, 1.3 + i * .1, .7 + Math.sin(i * 2.4) * .35], .12, '#71ddd3', lit);
      box([-.7, roof + .52, -.8], [1.6, .08, 1.2], '#abc8cf');
      for (const x of [-1.4, 0]) pole([x, roof + .25, -.3], .5, .03, steel);
    }
    if (style === 'hex-counseling') {
      for (let row = 0; row < 3; row++) {
        const z = .36 + row * .72; bench(2.22, z);
        person(1.99, .20, z - .035, blue, true);
        person(2.45, .20, z - .035, '#ca7657', true);
      }
      const pts: V3[] = [];
      for (let i = 0; i <= 20; i++) { const t = i / 20; const p: V3 = [-3.2 + t * 6.4, 2.8 - Math.sin(t * Math.PI) * .75, 2.8]; pts.push(p); if (i % 2 === 0) ball(p, .065, '#ffe2a1', lit); }
      line(pts, steel, .014);
      for (const x of [-3.2, 3.2]) pole([x, 1.4, 2.8], 2.8);
      // Stage access, paved cinema aisle and a compact projector on a fixed stand.
      for (let step = 0; step < 3; step++) {
        const height = (step + 1) * .125;
        box([-.65, height / 2, 3.61 - step * .16], [.68, height, .18], '#c5a785');
      }
      for (let i = 0; i < 7; i++) {
        box([1.46, .005, .30 + i * .39], [.37, .025, .36], i % 2 ? '#dbccb8' : '#e3d6c2');
      }
      pole([2.13, .35, 2.17], .7, .045);
      box([2.13, .73, 2.17], [.32, .13, .21], steel);
      ball([2.13, .73, 2.04], .051, '#ffdf9e', lit);
    }
    if (style === 'hex-clubs-fair') {
      const pts: V3[] = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, x = -3 + t * 5.8, y = 1.65 - Math.sin(t * Math.PI) * .35;
        pts.push([x, y, 2.5]);
        if (i % 2 === 0) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.12, 0, 0, .12, 0, 0, 0, -.25, 0], 3)); g.computeVertexNormals(); add(g, [x, y, 2.5], [blue, '#dc795c', '#ecc76a'][i % 3]); }
      }
      line(pts, steel, .012);
      for (const x of [1.1, 2.9]) { box([x, .95, 1.5], [.28, 1.1, .3], '#293646'); for (const y of [.7, 1.15]) ball([x, y, 1.67], .09, '#6d7982'); }
      box([-2.4, .45, -3.1], [1.8, .7, .85], '#e7b967'); box([-1.95, .95, -3.1], [.7, .5, .8], cream);
      for (const x of [-3, -1.8]) for (const z of [-3.55, -2.65]) add(new THREE.CylinderGeometry(.18, .18, .12, 10), [x, .2, z], steel, false, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 4; i++) { person(-.9 + i * .45, 0, 3.2, [blue, '#af7466', '#7c9c7b'][i % 3]); ball([-.8 + i * .45, .35, 3.35], .07, '#cb4944'); }
    }
    if (style === 'hex-sports-park') {
      for (let lane = 0; lane < 4; lane++) {
        const r = .9 + lane * .14, pts: V3[] = [];
        for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; pts.push([-1.6 + Math.cos(a) * r, .125, .8 + Math.sin(a) * r + (Math.sin(a) >= 0 ? 1.05 : -1.05)]); }
        line(pts, '#ffffff', .012);
      }
      box([-.5, .13, .8], [.55, .015, .055], '#ffffff');
      for (const z of [-.05, 1.65]) {
        pole([-1.6, .6, z], 1.2, .035, cream); box([-1.6, 1.16, z], [.5, .33, .045], cream);
        add(new THREE.TorusGeometry(.12, .018, 5, 12), [-1.6, 1, z + .13], '#e28a53', false, [Math.PI / 2, 0, 0]);
      }
      box([1, .12, 2.8], [1.2, .2, .65], cream); box([1, .23, 2.8], [1, .04, .47], '#63cbdc');
      box([1.4, .51, 2.8], [.2, .55, .3], blue); box([1.2, .8, 2.8], [.6, .08, .3], cream);
      pole([3.25, .55, 1.9], 1.1); add(new THREE.TorusGeometry(.19, .025, 5, 14), [3.25, 1.1, 1.9], '#c85a4a');
      box([3.25, 1.1, 1.91], [.42, .035, .035], '#c85a4a', false, [0, 0, -.7]);
      for (const x of [-2.7, .1]) { pole([x, 1.9, -2.9], 3.8, .05); box([x, 3.8, -2.9], [.6, .16, .2], '#ffe2a1', lit); }
    }
    if (style === 'hex-it-security') {
      add(new THREE.CylinderGeometry(.92, 1.12, .3, 18), [.55, .22, 2.3], '#76b46a');
      add(new THREE.CylinderGeometry(.77, .9, .12, 18), [.55, .43, 2.3], '#91c57b');
      box([-1.5, .35, 2.6], [.7, .28, .44], cream); box([-1.5, .8, 2.6], [.8, .07, .5], blue);
      for (const x of [-1.77, -1.23]) { pole([x, .6, 2.6], .4); ball([x, .15, 2.6], .13, steel); }
      person(-.3, .07, 3.1, cream);
      line([[-.4, .48, 3.1], [-.72, .68, 3.06], [-.88, .98, 3]], steel, .025);
      ball([-.8, .08, 3.05], .045, '#ffffff');
      for (let i = 0; i < 3; i++) {
        const pts: V3[] = []; for (let j = 0; j <= 16; j++) { const a = j / 16 * Math.PI; pts.push([2.2 + Math.cos(a) * (.45 + i * .24), 4.6 + Math.sin(a) * (.45 + i * .24), -.4]); }
        line(pts, '#7bd8ec', .02, lit);
      }
    }
    return [...parts].map(([key, gs]) => {
      const [color, glow] = key.split('|'); const geometry = mergeGeometries(gs); gs.forEach(g => g.dispose());
      return { color, glow: glow === '1', geometry };
    });
  }, [style, lit]);
  useEffect(() => () => { batches.forEach(b => b.geometry.dispose()); }, [batches]);
  return <group position={[0, .32, 0]}>{batches.map(b => <mesh key={`${b.color}-${b.glow}`} geometry={b.geometry} castShadow={!b.glow} receiveShadow>
    <meshStandardMaterial color={b.color} roughness={.82} side={THREE.DoubleSide} emissive={b.glow ? b.color : '#000000'} emissiveIntensity={b.glow ? 1.6 : 0} />
  </mesh>)}<BeaconSweep style={style} lit={lit} /></group>;
}

function BeaconSweep({ style, lit }: { style: string; lit: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const paused = useIslandStore(s => s.isPaused);
  useFrame((_, dt) => { if (ref.current && !paused) ref.current.rotation.y += dt * .35; });
  if (style !== 'hex-safety-harbor' || !lit) return null;
  return <group userData={{ moving: true }} position={[-1.2, 3.15, -.8]} ref={ref}><mesh position={[2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
    <coneGeometry args={[.5, 4, 16, 1, true]} />
    <meshBasicMaterial color="#ffde93" transparent opacity={.07} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
  </mesh></group>;
}

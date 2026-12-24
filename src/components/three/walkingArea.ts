import * as THREE from 'three';

const STEP = .25;
const LIMIT = 22;
const SIZE = LIMIT * 2 + 1;
const WALKER_CLEARANCE = .31;
// Covers the gap between grid samples as well as the widest pedestrian.
const GRID_CLEARANCE = WALKER_CLEARANCE + STEP * Math.SQRT2 / 2;
const WALKING_HEIGHT = 1.75;
const GROUND_LEVEL = .32;

export type WalkPoint = [number, number];

export interface WalkingArea {
  route: WalkPoint[];
  closed: boolean;
  standing: WalkPoint[];
}

export function buildWalkingArea(tile: THREE.Object3D, boundary: THREE.Object3D[], radius: number): WalkingArea {
  tile.updateWorldMatrix(true, true);
  const fromWorld = tile.matrixWorld.clone().invert();
  const blocked = new Uint8Array(SIZE * SIZE);
  const index = (x: number, z: number) => (z + LIMIT) * SIZE + x + LIMIT;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const transform = new THREE.Matrix4();
  const clearance = radius * Math.sqrt(3) / 2 - GRID_CLEARANCE;
  for (let z = -LIMIT; z <= LIMIT; z++) for (let x = -LIMIT; x <= LIMIT; x++) {
    if (Math.max(Math.abs(x), Math.abs(x * .5) + Math.abs(z) * Math.sqrt(3) / 2) * STEP > clearance) {
      blocked[index(x, z)] = 1;
    }
  }

  // Read the originals, including those hidden by BatchStatic. Merged render meshes
  // and decoration above head height do not influence the ground route.
  for (const root of [tile, ...boundary]) {
    root.updateWorldMatrix(true, true);
    root.traverse(object => {
      if (!(object instanceof THREE.Mesh) || object.userData.renderBatch) return;
      for (let parent: THREE.Object3D | null = object; parent && parent !== root; parent = parent.parent) {
        if (parent.userData.moving || parent.userData.walkable) return;
      }
      const position = object.geometry.getAttribute('position');
      if (!position) return;
      transform.multiplyMatrices(fromWorld, object.matrixWorld);
      const indices = object.geometry.getIndex();
      const vertex = (out: THREE.Vector3, i: number) =>
        out.fromBufferAttribute(position, indices ? indices.getX(i) : i).applyMatrix4(transform);
      const count = indices?.count ?? position.count;
      for (let i = 0; i < count; i += 3) {
        vertex(a, i); vertex(b, i + 1); vertex(c, i + 2);
        if (Math.max(a.y, b.y, c.y) <= GROUND_LEVEL + .035 ||
            Math.min(a.y, b.y, c.y) >= GROUND_LEVEL + WALKING_HEIGHT) continue;
        const minX = Math.max(-LIMIT, Math.ceil((Math.min(a.x, b.x, c.x) - GRID_CLEARANCE) / STEP));
        const maxX = Math.min(LIMIT, Math.floor((Math.max(a.x, b.x, c.x) + GRID_CLEARANCE) / STEP));
        const minZ = Math.max(-LIMIT, Math.ceil((Math.min(a.z, b.z, c.z) - GRID_CLEARANCE) / STEP));
        const maxZ = Math.min(LIMIT, Math.floor((Math.max(a.z, b.z, c.z) + GRID_CLEARANCE) / STEP));
        for (let z = minZ; z <= maxZ; z++) for (let x = minX; x <= maxX; x++) {
          blocked[index(x, z)] = 1;
        }
      }
    });
  }

  const rows = new Uint8Array(SIZE * SIZE), columns = new Uint8Array(SIZE * SIZE);
  for (let z = -LIMIT; z <= LIMIT; z++) for (let x = -LIMIT; x <= LIMIT; x++) {
    const at = index(x, z);
    rows[at] = blocked[at] + (x > -LIMIT ? rows[index(x - 1, z)] : 0);
    columns[at] = blocked[at] + (z > -LIMIT ? columns[index(x, z - 1)] : 0);
  }
  const freeRow = (x: number, right: number, z: number) =>
    rows[index(right, z)] === (x > -LIMIT ? rows[index(x - 1, z)] : 0);
  const freeCol = (z: number, end: number, x: number) =>
    columns[index(x, end)] === (z > -LIMIT ? columns[index(x, z - 1)] : 0);
  let gridRoute: WalkPoint[] = [];
  let score = 0;
  for (let z = -LIMIT; z <= LIMIT - 4; z++) for (let end = z + 4; end <= LIMIT; end++) {
    for (let x = -LIMIT; x <= LIMIT - 4; x++) {
      if (!freeCol(z, end, x)) continue;
      for (let right = x + 4; right <= LIMIT; right++) {
        const length = (right - x + end - z) * 2 + (z + end) * .12;
        if (length <= score || !freeRow(x, right, z) || !freeRow(x, right, end) || !freeCol(z, end, right)) continue;
        score = length;
        gridRoute = [[x, z], [right, z], [right, end], [x, end], [x, z]];
      }
    }
  }
  const closed = gridRoute.length > 0;
  if (!closed) {
    let longest = 3;
    for (let z = -LIMIT; z <= LIMIT; z++) for (let x = -LIMIT; x <= LIMIT; x++) {
      if (blocked[index(x, z)]) continue;
      for (let end = x + longest + 1; end <= LIMIT && freeRow(x, end, z); end++) {
        longest = end - x;
        gridRoute = [[x, z], [end, z]];
      }
      for (let end = z + longest + 1; end <= LIMIT && freeCol(z, end, x); end++) {
        longest = end - z;
        gridRoute = [[x, z], [x, end]];
      }
    }
  }

  const route = gridRoute.map(([x, z]): WalkPoint => [x * STEP, z * STEP]);
  const segments = route.slice(1).map(([x, z], i) => ({
    left: Math.min(x, route[i][0]), right: Math.max(x, route[i][0]),
    front: Math.min(z, route[i][1]), back: Math.max(z, route[i][1]),
  }));
  const standing: WalkPoint[] = [];
  for (let z = LIMIT; z >= -LIMIT; z--) for (let x = -LIMIT; x <= LIMIT; x++) {
    if (blocked[index(x, z)]) continue;
    const px = x * STEP, pz = z * STEP;
    if (segments.some(s => Math.hypot(px - THREE.MathUtils.clamp(px, s.left, s.right),
      pz - THREE.MathUtils.clamp(pz, s.front, s.back)) < .9)) continue;
    if (standing.some(([sx, sz]) => Math.hypot(px - sx, pz - sz) < .95)) continue;
    standing.push([px, pz]);
  }
  return { route, closed, standing };
}

import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { buildWalkingArea } from '../walkingArea';

describe('campus walking area', () => {
  it('keeps every route segment clear of scenery and infrastructure at pedestrian height', () => {
    const world = new THREE.Group();
    const tile = new THREE.Group();
    tile.position.set(-9.9, .75, 12.9);
    world.add(tile);
    const stage = new THREE.Mesh(new THREE.BoxGeometry(3, .38, 2.4));
    stage.position.set(-.65, .51, 2.22);
    stage.visible = false; // Original mesh remains navigational geometry after batching.
    tile.add(stage);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(10, .15, 10));
    roof.position.y = 3;
    tile.add(roof);

    const boundary = new THREE.Group();
    const pier = new THREE.Mesh(new THREE.BoxGeometry(.4, 4, .4));
    pier.position.set(-8.4, 2, 11.9);
    boundary.add(pier);
    world.add(boundary);

    const area = buildWalkingArea(tile, [boundary], 5.74);
    expect(area.closed).toBe(true);
    expect(area.route.length).toBeGreaterThan(2);
    const points = [...area.standing];
    area.route.slice(1).forEach(([x, z], index) => {
      const [startX, startZ] = area.route[index];
      for (let n = 0; n <= 100; n++) {
        points.push([THREE.MathUtils.lerp(startX, x, n / 100), THREE.MathUtils.lerp(startZ, z, n / 100)]);
      }
    });
    for (const [x, z] of points) {
      expect(Math.max(Math.abs(x), Math.abs(x * .5) + Math.abs(z) * Math.sqrt(3) / 2)).toBeLessThan(4.7);
      expect(Math.abs(x + .65) > 1.8 || Math.abs(z - 2.22) > 1.5).toBe(true);
      expect(Math.abs(x - 1.5) > .5 || Math.abs(z + 1) > .5).toBe(true);
    }
  });
});

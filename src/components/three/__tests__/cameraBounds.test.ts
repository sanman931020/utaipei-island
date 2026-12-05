import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { constrainBayCamera } from '../cameraBounds';
import { sampleBayClearanceRadius, sampleMountainHeightAtWorld } from '../TaipeiBasinBackdrop';

describe('bay camera clearance', () => {
  it('keeps every azimuth, extreme pan and zoom inside the terrain ring immediately', () => {
    for (const tx of [-200, 0, 200]) for (const tz of [-200, 0, 200]) {
      for (let degree = 0; degree < 360; degree += 2) for (const distance of [12, 56, 150]) {
        const a = degree * Math.PI / 180;
        const p = new Vector3(Math.cos(a) * distance, -10, Math.sin(a) * distance);
        const t = new Vector3(tx, -3, tz);
        constrainBayCamera(p, t);
        const radius = sampleBayClearanceRadius(Math.atan2(p.z, p.x));
        expect(Number.isFinite(radius)).toBe(true);
        expect(Math.hypot(p.x, p.z) / radius).toBeLessThanOrEqual(1.000001);
        expect(p.y).toBeGreaterThanOrEqual(sampleMountainHeightAtWorld(p.x, p.z) + 7);
        expect(p.y).toBeGreaterThanOrEqual(7.5);
        expect(Math.abs(t.x)).toBeLessThanOrEqual(22);
        expect(t.z).toBeGreaterThanOrEqual(-14);
        expect(t.z).toBeLessThanOrEqual(16);
        const again = p.clone(); constrainBayCamera(again, t);
        expect(again.distanceTo(p)).toBeLessThan(.00001);
      }
    }
  });
});

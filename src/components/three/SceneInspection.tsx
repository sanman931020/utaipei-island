import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { sampleBayClearanceRadius } from './TaipeiBasinBackdrop';

/** Opt-in local QA telemetry. No personal data, storage, requests, or research events. */
export function SceneInspection() {
  const gl = useThree(s => s.gl);
  useEffect(() => {
    const previous = gl.info.autoReset;
    gl.info.autoReset = false;
    return () => { gl.info.autoReset = previous; };
  }, [gl]);
  useFrame(() => gl.info.reset(), -2);
  const last = useRef(0);
  const timing = useRef({ frames: 0, seconds: 0, fps: 0 });
  useFrame(({ camera, gl, scene, controls, clock }, dt) => {
    timing.current.frames++; timing.current.seconds += dt;
    if (timing.current.seconds >= 1) {
      timing.current.fps = Math.round(timing.current.frames / timing.current.seconds);
      timing.current.frames = 0; timing.current.seconds = 0;
    }
    if (clock.elapsedTime - last.current < .2) return;
    last.current = clock.elapsedTime;
    const radius = sampleBayClearanceRadius(Math.atan2(camera.position.z, camera.position.x));
    let trees = 0;
    const coastalPiers: { x: number; label: string }[] = [];
    const accentLighting: Record<string, number> = {};
    const citizens = { total: 0, walking: 0, counseling: [] as number[][] };
    scene.traverse(o => {
      if (o instanceof THREE.InstancedMesh && o.name === 'forest-crowns') trees += o.count;
      if (typeof o.userData.coastalPierLabel === 'string') {
        coastalPiers.push({ x: o.getWorldPosition(new THREE.Vector3()).x, label: o.userData.coastalPierLabel });
      }
      if (o instanceof THREE.Mesh && o.name.endsWith('-wash') && o.material instanceof THREE.ShaderMaterial) {
        accentLighting[o.name] = o.material.uniforms.uLevel.value;
      }
      if (o.name !== 'campus-citizen') return;
      citizens.total++;
      if (o.userData.walks) citizens.walking++;
      if (o.userData.landmarkId === 'zone-06-counseling') citizens.counseling.push(o.position.toArray());
    });
    const sculpture = scene.getObjectByName('zone-06-stage-sculpture');
    const sculpturePosition = sculpture?.getWorldPosition(new THREE.Vector3()).toArray();
    const installations = ['campus-logo-installation', 'golden-mailbox-installation', 'foreground-campus-emblem-face']
      .filter(name => scene.getObjectByName(name));
    const emblem = scene.getObjectByName('foreground-campus-emblem-face');
    const emblemProjection = emblem && {
      height: emblem.getWorldPosition(new THREE.Vector3()).y,
      upward: emblem.getWorldDirection(new THREE.Vector3()).y,
    };

    const target = (controls as unknown as { target?: THREE.Vector3 })?.target;
    gl.domElement.dataset.sceneInspection = JSON.stringify({
      camera: camera.position.toArray(), target: target?.toArray(),
      bayNorm: Math.hypot(camera.position.x, camera.position.z) / radius,
      tweening: gsap.isTweening(camera.position) || Boolean(target && gsap.isTweening(target)),
      trees, citizens, sculpturePosition, sculptureRotation: sculpture?.parent?.rotation.y, installations, emblemProjection, fps: timing.current.fps, calls: gl.info.render.calls, triangles: gl.info.render.triangles,
      coastalPierLabels: coastalPiers.sort((a, b) => a.x - b.x).map(pier => pier.label), accentLighting,
      background: scene.background instanceof THREE.Color ? scene.background.getHexString() : null,
    });
  }, 2);
  return null;
}

import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_OFFSETS, samplePath, stageCoord, smoothstep, HOLD } from './layout';
import { worldStore } from '../lib/store';

// 스크롤 진행률(0~1)을 카메라 경로에 매핑한다. 역스크롤 시 자연스럽게 되감긴다.
export function CameraRig({ started, lightRef }) {
  const { camera, size } = useThree();
  const tmp = useMemo(
    () => ({
      char: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      goal: new THREE.Vector3(),
      look: new THREE.Vector3(),
      lookGoal: new THREE.Vector3(),
      right: new THREE.Vector3(),
      fwd: new THREE.Vector3(),
      init: false,
    }),
    []
  );

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05);
    const { progress } = worldStore.get();
    const { seg, frac, x } = stageCoord(progress);
    samplePath(progress, tmp.char);

    const k = smoothstep(0.1, 0.9, frac);
    tmp.offset.lerpVectors(CAMERA_OFFSETS[seg], CAMERA_OFFSETS[seg + 1], k);

    const portrait = size.width / size.height < 0.9;
    const mobile = size.width < 820;
    tmp.offset.multiplyScalar(portrait ? 1.55 : 1);
    if (!started) tmp.offset.multiplyScalar(2.2);

    // 스테이지에 도착했을 때 UI 패널에 가리지 않도록 시선을 옮긴다
    const dist = Math.abs(x - Math.round(x));
    const arrived = 1 - smoothstep(HOLD * 0.6, HOLD + 0.15, dist);

    tmp.goal.copy(tmp.char).add(tmp.offset);
    tmp.lookGoal.copy(tmp.char).y += 1.4;
    camera.getWorldDirection(tmp.fwd);
    tmp.right.crossVectors(tmp.fwd, camera.up).normalize();
    if (started) {
      if (mobile) tmp.lookGoal.y -= 1.8 * arrived * (portrait ? 1.6 : 1);
      else tmp.lookGoal.addScaledVector(tmp.right, 2.6 * arrived);
    }

    if (!tmp.init) {
      camera.position.copy(tmp.goal).add(new THREE.Vector3(0, 14, 18));
      tmp.look.copy(tmp.lookGoal);
      tmp.init = true;
    }
    const lambda = started ? 3.2 : 1.5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, tmp.goal.x, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, tmp.goal.y, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, tmp.goal.z, lambda, dt);
    tmp.look.x = THREE.MathUtils.damp(tmp.look.x, tmp.lookGoal.x, 4, dt);
    tmp.look.y = THREE.MathUtils.damp(tmp.look.y, tmp.lookGoal.y, 4, dt);
    tmp.look.z = THREE.MathUtils.damp(tmp.look.z, tmp.lookGoal.z, 4, dt);
    camera.lookAt(tmp.look);

    // 그림자용 조명이 캐릭터를 따라간다
    const light = lightRef.current;
    if (light) {
      light.position.set(tmp.char.x + 18, tmp.char.y + 30, tmp.char.z + 12);
      light.target.position.copy(tmp.char);
      light.target.updateMatrixWorld();
    }
  });

  return null;
}

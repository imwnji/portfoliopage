import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { samplePath } from './layout';
import { worldStore } from '../lib/store';
import { LAST_STAGE } from '../data/stages';

const SKIN = '#f6cfa8';
const HAIR = '#2b2140';
const SHIRT = '#27b5a5';
const PANTS = '#34406b';
const SHOE = '#1f1a2e';

function Part({ size, position, color }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} flatShading roughness={0.8} />
    </mesh>
  );
}

// 블록형 아바타. 직접 조작하지 않고 스크롤 진행률에 따라 길을 따라 걷는다.
export function Character({ started }) {
  const root = useRef();
  const body = useRef();
  const armL = useRef();
  const armR = useRef();
  const legL = useRef();
  const legR = useRef();
  const st = useRef({
    pos: new THREE.Vector3(),
    prev: new THREE.Vector3(),
    tan: new THREE.Vector3(0, 0, -1),
    heading: 0,
    phase: 0,
    speed: 0,
    spawnAt: null,
  });

  useFrame((state, dt) => {
    const s = st.current;
    const { progress, stage, arrived } = worldStore.get();
    dt = Math.min(dt, 0.05);

    samplePath(progress, s.pos, s.tan);
    const moved = s.pos.distanceTo(s.prev);
    s.prev.copy(s.pos);
    const rawSpeed = moved / Math.max(dt, 1e-4);
    s.speed = THREE.MathUtils.damp(s.speed, rawSpeed, 8, dt);
    const walking = THREE.MathUtils.clamp(s.speed / 4, 0, 1);

    // 스폰 연출: 플랫폼 조립이 끝나면 위에서 떨어진다
    if (started && s.spawnAt === null) s.spawnAt = state.clock.elapsedTime + 1.3;
    let drop = 30;
    if (s.spawnAt !== null) {
      const k = THREE.MathUtils.clamp((state.clock.elapsedTime - s.spawnAt) / 0.5, 0, 1);
      drop = (1 - k * k) * 9;
    }

    // 방향: 걷는 중이면 진행 방향, 멈추면 카메라 쪽
    const cam = state.camera.position;
    const pathHeading = Math.atan2(s.tan.x, s.tan.z);
    const camHeading = Math.atan2(cam.x - s.pos.x, cam.z - s.pos.z);
    const target = walking > 0.15 ? pathHeading : camHeading;
    let diff = target - s.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    s.heading += diff * (1 - Math.exp(-6 * dt));

    // 걷기 애니메이션
    s.phase += dt * (4 + s.speed * 1.6);
    const swing = Math.sin(s.phase) * 0.9 * walking;
    const t = state.clock.elapsedTime;
    const celebrate = stage === LAST_STAGE && arrived ? 1 : 0;
    const hop = celebrate * Math.abs(Math.sin(t * 5)) * 0.5;
    const bob = Math.abs(Math.sin(s.phase)) * 0.12 * walking + Math.sin(t * 2) * 0.02 * (1 - walking);

    root.current.position.set(s.pos.x, s.pos.y + drop + hop, s.pos.z);
    root.current.rotation.y = s.heading;
    body.current.position.y = bob;
    legL.current.rotation.x = swing;
    legR.current.rotation.x = -swing;
    armL.current.rotation.x = -swing * (1 - celebrate) + celebrate * -2.8;
    armR.current.rotation.x = swing * (1 - celebrate) + celebrate * -2.8;
    armL.current.rotation.z = celebrate * 0.3;
    armR.current.rotation.z = -celebrate * 0.3;
  });

  return (
    <group ref={root}>
      <group ref={body}>
        {/* 다리 */}
        <group ref={legL} position={[-0.26, 0.92, 0]}>
          <Part size={[0.46, 0.75, 0.48]} position={[0, -0.38, 0]} color={PANTS} />
          <Part size={[0.48, 0.18, 0.56]} position={[0, -0.83, 0.04]} color={SHOE} />
        </group>
        <group ref={legR} position={[0.26, 0.92, 0]}>
          <Part size={[0.46, 0.75, 0.48]} position={[0, -0.38, 0]} color={PANTS} />
          <Part size={[0.48, 0.18, 0.56]} position={[0, -0.83, 0.04]} color={SHOE} />
        </group>
        {/* 몸통 */}
        <Part size={[1.06, 1.0, 0.58]} position={[0, 1.42, 0]} color={SHIRT} />
        <Part size={[1.08, 0.14, 0.6]} position={[0, 0.98, 0]} color={PANTS} />
        <Part size={[0.7, 0.5, 0.3]} position={[0, 1.5, -0.42]} color="#ffcf4a" />
        {/* 팔 */}
        <group ref={armL} position={[-0.75, 1.86, 0]}>
          <Part size={[0.38, 0.62, 0.42]} position={[0, -0.27, 0]} color={SHIRT} />
          <Part size={[0.34, 0.36, 0.38]} position={[0, -0.74, 0]} color={SKIN} />
        </group>
        <group ref={armR} position={[0.75, 1.86, 0]}>
          <Part size={[0.38, 0.62, 0.42]} position={[0, -0.27, 0]} color={SHIRT} />
          <Part size={[0.34, 0.36, 0.38]} position={[0, -0.74, 0]} color={SKIN} />
        </group>
        {/* 머리 */}
        <Part size={[0.86, 0.82, 0.82]} position={[0, 2.35, 0]} color={SKIN} />
        <Part size={[0.94, 0.26, 0.9]} position={[0, 2.8, -0.02]} color={HAIR} />
        <Part size={[0.94, 0.6, 0.2]} position={[0, 2.5, -0.38]} color={HAIR} />
        <Part size={[0.12, 0.18, 0.04]} position={[-0.2, 2.38, 0.42]} color={HAIR} />
        <Part size={[0.12, 0.18, 0.04]} position={[0.2, 2.38, 0.42]} color={HAIR} />
        <Part size={[0.16, 0.08, 0.04]} position={[-0.3, 2.2, 0.42]} color="#ff9e9e" />
        <Part size={[0.16, 0.08, 0.04]} position={[0.3, 2.2, 0.42]} color="#ff9e9e" />
      </group>
    </group>
  );
}

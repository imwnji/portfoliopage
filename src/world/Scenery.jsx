import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Voxels, block } from './Voxels';
import content from '../data/content.json';
import { STAGE_POINTS, STAIR_START, STAIR_END, STAIR_STEPS, TILE_SIZE, pathTiles } from './layout';

const C = {
  grass: '#6cc75a',
  grassDark: '#4fa84a',
  dirt: '#a8774a',
  dirtLight: '#c99a64',
  sand: '#f0d79a',
  stone: '#a9b1bd',
  stoneDark: '#7b8494',
  wood: '#8a5a3a',
  woodLight: '#b07a4f',
  leaves: '#3fae4f',
  leavesLight: '#6fd065',
  wall: '#f4efe6',
  straw: '#e8c46a',
  red: '#e2574c',
  blue: '#4c7be2',
  water: '#4fb6ea',
  white: '#ffffff',
};

/* ---------- 공용 소품 ---------- */
function tree(x, z, y = 0, s = 1) {
  return [
    block(x, y, z, 0.7 * s, 2 * s, 0.7 * s, C.wood),
    block(x, y + 2 * s, z, 2.6 * s, 1.8 * s, 2.6 * s, C.leaves),
    block(x, y + 3.8 * s, z, 1.6 * s, 1 * s, 1.6 * s, C.leavesLight),
  ];
}

function house(x, z, wall, roof, doorSide) {
  const [dx, dz] = doorSide;
  return [
    block(x, 0, z, 4, 3, 4, wall),
    block(x, 3, z, 4.6, 0.8, 4.6, roof),
    block(x, 3.8, z, 3.4, 0.8, 3.4, roof),
    block(x, 4.6, z, 2, 0.6, 2, roof),
    block(x + 1.2, 4.4, z + 1.2, 0.6, 1.4, 0.6, C.stoneDark), // 굴뚝
    block(x + dx * 2.02, 0, z + dz * 2.02, dx ? 0.12 : 1.1, 1.8, dz ? 0.12 : 1.1, C.wood),
    block(x + dz * 2.02, 1.5, z + dx * 2.02, dz ? 0.12 : 0.8, 0.8, dx ? 0.12 : 0.8, '#bfe6ff'),
  ];
}

function lamp(x, z) {
  return [block(x, 0, z, 0.25, 2.6, 0.25, '#3d3a4a'), block(x, 2.6, z, 0.6, 0.6, 0.6, '#fff1a8')];
}

/* ---------- 정적 지형 ---------- */
function useStaticWorld() {
  return useMemo(() => {
    const items = [];
    const push = (...a) => items.push(...a.flat());

    // 길 타일
    // 굽은 길에서 혹시 살짝 겹쳐도 깜빡이지 않도록 높이를 3단계로 엇갈리게 둔다
    pathTiles().forEach(({ pos, rot }, i) =>
      push(block(pos.x, pos.y - 0.36 + (i % 3) * 0.02, pos.z, TILE_SIZE, 0.4, TILE_SIZE, i % 2 ? C.stone : '#c3c9d3', rot))
    );

    // 1. 스폰 지점 — 마을 광장
    const [p1x, , p1z] = STAGE_POINTS[1].toArray();
    push(
      block(p1x, -3, p1z, 24, 3, 22, C.grass),
      block(p1x, -5, p1z, 21, 2, 19, C.dirt),
      block(p1x, 0, p1z, 9, 0.04, 9, '#d9d2c3'),
      house(p1x - 8, p1z + 6, C.wall, C.red, [1, 0]),
      house(p1x + 7.5, p1z + 6.5, '#ffe2b8', C.blue, [-1, 0]),
      house(p1x + 8.5, p1z - 6, C.wall, '#7a5ce2', [-1, 0]),
      house(p1x - 8.5, p1z - 7, '#ffe2b8', C.red, [1, 0]),
      tree(p1x - 10, p1z - 1),
      tree(p1x + 10.5, p1z + 0.5),
      tree(p1x - 2, p1z - 9.5),
      tree(p1x + 3, p1z + 9.5, 0, 0.8),
      lamp(p1x - 3.5, p1z + 3.5),
      lamp(p1x + 3.5, p1z + 3.5),
      lamp(p1x + 3.5, p1z - 3.5),
      // 분수
      block(p1x - 5, 0, p1z - 2, 3.4, 0.7, 0.4, C.stone),
      block(p1x - 5, 0, p1z + 1, 3.4, 0.7, 0.4, C.stone),
      block(p1x - 6.5, 0, p1z - 0.5, 0.4, 0.7, 3.4, C.stone),
      block(p1x - 3.5, 0, p1z - 0.5, 0.4, 0.7, 3.4, C.stone),
      block(p1x - 5, 0, p1z - 0.5, 2.8, 0.5, 2.8, C.water),
      block(p1x - 5, 0, p1z - 0.5, 0.6, 1.8, 0.6, C.stone),
      block(p1x - 5, 1.8, p1z - 0.5, 1.2, 0.3, 1.2, C.water)
    );

    // 2. 스킬 트리 — 훈련장
    const [p2x, , p2z] = STAGE_POINTS[2].toArray();
    push(
      block(p2x, -3, p2z - 1, 22, 3, 20, C.grass),
      block(p2x, -5, p2z - 1, 19, 2, 17, C.dirt),
      block(p2x + 1, 0, p2z - 1, 13, 0.03, 11, C.dirtLight)
    );
    for (let i = -7; i <= 7; i += 2) {
      push(block(p2x + i, 0, p2z - 7.5, 0.3, 1.2, 0.3, C.wood), block(p2x + i, 0, p2z + 5.5, 0.3, 1.2, 0.3, C.wood));
    }
    for (let j = -7.5; j <= 5.5; j += 2) {
      push(block(p2x + 7.5, 0, p2z + j, 0.3, 1.2, 0.3, C.wood));
    }
    push(
      block(p2x, 0.8, p2z - 7.5, 15, 0.15, 0.15, C.woodLight),
      block(p2x, 0.8, p2z + 5.5, 15, 0.15, 0.15, C.woodLight),
      block(p2x + 7.5, 0.8, p2z - 1, 0.15, 0.15, 13, C.woodLight)
    );
    [
      [4.5, -4],
      [5, 0],
      [4.5, 3.5],
    ].forEach(([dx, dz]) =>
      push(
        block(p2x + dx, 0, p2z + dz, 0.25, 1.4, 0.25, C.wood),
        block(p2x + dx, 1.2, p2z + dz, 0.9, 1, 0.6, C.straw),
        block(p2x + dx, 2.2, p2z + dz, 0.7, 0.7, 0.7, C.straw),
        block(p2x + dx - 0.32, 1.45, p2z + dz, 0.05, 0.5, 0.5, C.red),
        block(p2x + dx, 1.4, p2z + dz, 1.8, 0.2, 0.2, C.wood)
      )
    );
    push(
      block(p2x - 2, 0, p2z + 4, 1, 1, 1, C.woodLight),
      block(p2x - 0.8, 0, p2z + 4.3, 1, 1, 1, C.wood),
      block(p2x - 1.4, 1, p2z + 4.1, 1, 1, 1, C.woodLight),
      // 무기 거치대
      block(p2x + 1, 0, p2z - 6.5, 3, 0.2, 0.6, C.wood),
      block(p2x - 0.2, 0, p2z - 6.5, 0.2, 2, 0.2, C.wood),
      block(p2x + 2.2, 0, p2z - 6.5, 0.2, 2, 0.2, C.wood),
      block(p2x + 0.5, 0.2, p2z - 6.5, 0.12, 1.8, 0.12, C.stone),
      block(p2x + 1.3, 0.2, p2z - 6.5, 0.12, 1.6, 0.12, C.stone),
      // 스킬 트리(나무 기둥)
      block(p2x - 4.5, 0, p2z - 3, 1, 4.5, 1, C.wood),
      block(p2x - 5.7, 2.6, p2z - 3, 1.6, 0.5, 0.5, C.wood),
      block(p2x - 3.3, 3.2, p2z - 3, 1.6, 0.5, 0.5, C.wood),
      tree(p2x - 8, p2z + 3),
      tree(p2x - 8, p2z - 8, 0, 0.9)
    );

    // 3. 월드 갤러리 — 포털 섬
    const [p3x, , p3z] = STAGE_POINTS[3].toArray();
    push(
      block(p3x, -3.5, p3z, 22, 3, 20, C.sand),
      block(p3x, -0.5, p3z - 0.5, 18, 0.5, 16, C.grass),
      tree(p3x - 8, p3z - 5, 0, 0.9),
      tree(p3x + 8, p3z + 6.5, 0, 0.8),
      block(p3x - 7, -0.5, p3z - 6, 1.2, 1, 1.2, C.stone),
      block(p3x - 6, -0.5, p3z - 6.6, 0.8, 0.7, 0.8, C.stoneDark)
    );

    // 4. 퀘스트 로그 — 성장 계단
    const sx = STAIR_END.x - STAIR_START.x;
    const sz = STAIR_END.z - STAIR_START.z;
    const rot = Math.atan2(sx, sz);
    const depth = Math.hypot(sx, sz) / STAIR_STEPS + 0.12;
    const stepColor = new THREE.Color();
    for (let k = 0; k < STAIR_STEPS; k++) {
      const t = (k + 0.5) / STAIR_STEPS;
      const top = STAIR_END.y * t + 0.05;
      const x = STAIR_START.x + sx * t;
      const z = STAIR_START.z + sz * t;
      stepColor.setHSL(0.58 - t * 0.5, 0.55, 0.62);
      items.push({ p: [x, (top - 3) / 2, z], s: [k % 2 ? 3.4 : 3.46, top + 3, depth], c: '#' + stepColor.getHexString(), r: rot });
      if (k % 3 === 1) {
        const ox = Math.cos(rot) * 2.1;
        const oz = -Math.sin(rot) * 2.1;
        push(
          block(x + ox, top, z + oz, 0.2, 2.4, 0.2, C.wood),
          { p: [x + ox * 1.25, top + 2, z + oz * 1.25], s: [0.08, 0.8, 0.9], c: '#' + stepColor.getHexString(), r: rot }
        );
      }
    }

    // 5. 엔딩 — 정상
    const [p5x, p5y, p5z] = STAGE_POINTS[5].toArray();
    push(
      block(p5x, -3, p5z + 2, 8, p5y - 0.5 + 3, 8, C.stoneDark),
      block(p5x, p5y - 0.5, p5z + 2, 9, 0.5, 9, C.grass),
      block(p5x + 3, p5y, p5z - 0.5, 1.4, 1, 1, '#c9862c'),
      block(p5x + 3, p5y + 1, p5z - 0.5, 1.5, 0.35, 1.1, '#e0a63a'),
      tree(p5x - 3, p5z + 4.5, p5y, 0.7)
    );

    // 배경: 먼 섬들
    [
      [-40, -30, 14, 6],
      [45, -20, 10, 9],
      [-35, -90, 12, 12],
      [50, -100, 16, 7],
      [10, -175, 20, 10],
    ].forEach(([x, z, w, h]) =>
      push(block(x, -3, z, w, h, w * 0.8, C.grassDark), block(x, -3 + h, z, w * 0.6, h * 0.5, w * 0.5, C.grass))
    );

    return items;
  }, []);
}

/* ---------- 0. 로딩: 블록이 조립되는 플랫폼 ---------- */
function AssemblingPlatform({ started }) {
  const ref = useRef();
  const startAt = useRef(null);
  const done = useRef(false);
  const blocks = useMemo(() => {
    const out = [];
    for (let x = -3; x <= 3; x++)
      for (let z = -3; z <= 3; z++) {
        const ring = Math.max(Math.abs(x), Math.abs(z));
        out.push({
          p: [x, -0.5, z],
          c: (x + z) % 2 === 0 ? '#ffcf4a' : '#fff4d1',
          delay: ring * 0.18 + (Math.abs(x * 7 + z * 13) % 5) * 0.04,
        });
      }
    // 가장자리 장식 블록
    [
      [-3, 0, -3, '#5ccf6b'],
      [3, 0, -3, '#ff8a4c'],
      [-3, 0, 3, '#8f7bff'],
      [3, 0, 3, '#4cc3ff'],
      [3, 1, 3, '#ff5f7e'],
    ].forEach(([x, y, z, c], i) => out.push({ p: [x, y + 0.5, z], c, delay: 1 + i * 0.12 }));
    // 아래로 늘어진 블록
    [
      [0, -1.5, 0],
      [1, -1.5, 0],
      [0, -1.5, 1],
      [0, -2.5, 0],
    ].forEach(([x, y, z], i) => out.push({ p: [x, y, z], c: '#c9a24a', delay: 0.9 + i * 0.1 }));
    return out;
  }, []);

  const tmp = useMemo(
    () => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color() }),
    []
  );

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh || done.current) return;
    if (!mesh.userData.colored) {
      blocks.forEach((b, i) => mesh.setColorAt(i, tmp.c.set(b.c)));
      mesh.instanceColor.needsUpdate = true;
      mesh.userData.colored = true;
    }
    if (started && startAt.current === null) startAt.current = state.clock.elapsedTime;
    const t = startAt.current === null ? -1 : state.clock.elapsedTime - startAt.current;
    let allDone = t > 0;
    blocks.forEach((b, i) => {
      const k = Math.min(1, Math.max(0, (t - b.delay) / 0.45));
      if (k < 1) allDone = false;
      const e = 1 - Math.pow(1 - k, 3);
      tmp.v.set(b.p[0], b.p[1] + (1 - e) * 9, b.p[2]);
      const sc = k > 0 ? 0.98 : 0.0001;
      tmp.m.compose(tmp.v, tmp.q, tmp.s.set(sc, sc, sc));
      mesh.setMatrixAt(i, tmp.m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (allDone) done.current = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, blocks.length]} castShadow receiveShadow frustumCulled={false}>
      <boxGeometry />
      <meshStandardMaterial roughness={0.8} flatShading />
    </instancedMesh>
  );
}

/* ---------- 3. 포털 ---------- */
const PORTAL_COLORS = ['#8f7bff', '#4cc3ff', '#ff8a4c', '#5ccf6b'];

function Portal({ position, rotation, color, index }) {
  const inner = useRef();
  const orbit = useRef();
  const frame = useMemo(
    () => [
      block(-1.6, 0, 0, 0.6, 4.2, 0.6, C.stoneDark),
      block(1.6, 0, 0, 0.6, 4.2, 0.6, C.stoneDark),
      block(0, 4.2, 0, 3.8, 0.6, 0.6, C.stoneDark),
      block(0, 4.8, 0, 1, 0.5, 0.6, color),
      block(0, -0.3, 0.3, 4.4, 0.3, 2, C.stone),
    ],
    [color]
  );
  useFrame((state) => {
    const t = state.clock.elapsedTime + index;
    if (inner.current) inner.current.material.opacity = 0.65 + Math.sin(t * 2) * 0.15;
    if (orbit.current) {
      orbit.current.rotation.z = t * 0.8;
      orbit.current.position.y = 2.1 + Math.sin(t * 1.5) * 0.1;
    }
  });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Voxels items={frame} />
      <mesh ref={inner} position={[0, 2.1, 0]}>
        <planeGeometry args={[2.6, 4.2]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
      <group ref={orbit} position={[0, 2.1, 0.4]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 1, Math.sin((i * Math.PI) / 2) * 1.6, 0]}>
            <boxGeometry args={[0.18, 0.18, 0.18]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PortalRing() {
  const [cx, , cz] = STAGE_POINTS[3].toArray();
  const R = 7;
  const n = Math.min(4, Math.max(3, content.gallery.maps.length || 4));
  return Array.from({ length: n }, (_, i) => {
    const a = THREE.MathUtils.degToRad(5 + (105 / (n - 1)) * i);
    const pos = [cx + Math.sin(a) * R, 0, cz - Math.cos(a) * R];
    return <Portal key={i} index={i} position={pos} rotation={-a} color={PORTAL_COLORS[i]} />;
  });
}

/* ---------- 2. 스킬 트리의 빛나는 노드 ---------- */
function SkillNodes() {
  const [x, , z] = STAGE_POINTS[2].toArray();
  const ref = useRef();
  const items = useMemo(
    () => [
      block(x - 6.6, 3.1, z - 3, 0.6, 0.6, 0.6, '#ffcf4a'),
      block(x - 2.4, 3.7, z - 3, 0.6, 0.6, 0.6, '#4cc3ff'),
      block(x - 4.5, 4.7, z - 3, 0.7, 0.7, 0.7, '#ff5f7e'),
      block(x - 5.6, 5.6, z - 3, 0.5, 0.5, 0.5, '#5ccf6b'),
      block(x - 3.4, 5.8, z - 3, 0.5, 0.5, 0.5, '#8f7bff'),
    ],
    [x, z]
  );
  useFrame((s) => {
    if (ref.current) ref.current.position.y = Math.sin(s.clock.elapsedTime * 1.4) * 0.12;
  });
  return (
    <group ref={ref}>
      <Voxels items={items} emissive="#555" castShadow={false} />
    </group>
  );
}

/* ---------- 5. 깃발 ---------- */
function Flag() {
  const [x, y, z] = STAGE_POINTS[5].toArray();
  const strips = useRef([]);
  const N = 8;
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    strips.current.forEach((m, i) => {
      if (m) m.position.z = Math.sin(t * 4 - i * 0.7) * 0.12 * (i / N);
    });
  });
  return (
    <group position={[x - 2.5, y, z - 1]}>
      <mesh position={[0, 2.5, 0]} castShadow>
        <boxGeometry args={[0.22, 5, 0.22]} />
        <meshStandardMaterial color="#e9e9f0" flatShading />
      </mesh>
      <mesh position={[0, 5.1, 0]}>
        <boxGeometry args={[0.45, 0.45, 0.45]} />
        <meshStandardMaterial color="#ffcf4a" emissive="#664d00" flatShading />
      </mesh>
      {Array.from({ length: N }).map((_, i) => (
        <mesh key={i} ref={(m) => (strips.current[i] = m)} position={[0.25 + i * 0.3 + 0.15, 4.2, 0]} castShadow>
          <boxGeometry args={[0.3, 1.5, 0.08]} />
          <meshStandardMaterial color={i % 2 ? '#ff5f7e' : '#ff7a91'} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- 구름 ---------- */
function Clouds() {
  const ref = useRef();
  const items = useMemo(() => {
    const out = [];
    [
      [-20, 22, -10],
      [25, 26, -35],
      [-15, 24, -60],
      [35, 28, -90],
      [-30, 30, -120],
      [10, 32, -150],
    ].forEach(([x, y, z], i) => {
      out.push(block(x, y, z, 6, 1.4, 3.5, C.white), block(x + 1, y + 1.2, z, 3.5, 1.2, 2.6, C.white));
      if (i % 2) out.push(block(x - 3, y + 0.2, z + 0.5, 2.5, 1, 2.2, C.white));
    });
    return out;
  }, []);
  useFrame((s) => {
    if (ref.current) ref.current.position.x = Math.sin(s.clock.elapsedTime * 0.05) * 6;
  });
  return (
    <group ref={ref}>
      <Voxels items={items} castShadow={false} receiveShadow={false} />
    </group>
  );
}

export function Scenery({ started }) {
  const items = useStaticWorld();
  return (
    <>
      <Voxels items={items} />
      <AssemblingPlatform started={started} />
      <SkillNodes />
      <PortalRing />
      <Flag />
      <Clouds />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, -60]} receiveShadow>
        <planeGeometry args={[500, 500]} />
        <meshStandardMaterial color="#5cc4f0" roughness={0.4} transparent opacity={0.92} />
      </mesh>
    </>
  );
}

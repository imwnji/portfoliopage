import * as THREE from 'three';
import { stageCoord } from '../lib/progress';

export { smoothstep, HOLD, stageCoord, stageInfo } from '../lib/progress';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// 각 스테이지에서 캐릭터가 멈추는 지점
export const STAGE_POINTS = [
  V(0, 0, 0), // 0 로딩 플랫폼
  V(0, 0, -24), // 1 마을 광장
  V(18, 0, -44), // 2 훈련장
  V(18, 0, -72), // 3 포털 섬
  V(-1, 6.5, -96), // 4 성장 계단 (중턱)
  V(-12, 13, -114), // 5 정상
];

// 계단 시작/끝 (y 0 → 13)
export const STAIR_START = V(8, 0, -85);
export const STAIR_END = V(-10, 13, -107);
export const STAIR_STEPS = 14;

// 스테이지 사이 이동 경로 (중간 경유점 포함)
const SEGMENT_POINTS = [
  [STAGE_POINTS[0], V(1, 0, -12), STAGE_POINTS[1]],
  [STAGE_POINTS[1], V(6, 0, -34), V(12, 0, -40), STAGE_POINTS[2]],
  [STAGE_POINTS[2], V(19, 0, -58), STAGE_POINTS[3]],
  [STAGE_POINTS[3], V(10, 0, -78), STAIR_START, STAGE_POINTS[4]],
  [STAGE_POINTS[4], STAIR_END, V(-11, 13, -110), STAGE_POINTS[5]],
];

export const SEGMENTS = SEGMENT_POINTS.map((pts) => new THREE.CatmullRomCurve3(pts, false, 'centripetal'));

// 스테이지마다 카메라가 캐릭터를 바라보는 위치(월드 오프셋)
export const CAMERA_OFFSETS = [
  V(3, 6, 15),
  V(-3, 9, 16),
  V(-13, 9, 12),
  V(-11, 12, 15),
  V(16, 6, 3),
  V(9, 6, 13),
];

export function samplePath(progress, outPos, outTan) {
  const { seg, walk } = stageCoord(progress);
  SEGMENTS[seg].getPointAt(walk, outPos);
  if (outTan) SEGMENTS[seg].getTangentAt(walk, outTan);
}

// 길 위 바닥 타일을 놓을 좌표들 (계단 구간 제외)
export function pathTiles(spacing = 1.1) {
  const tiles = [];
  const p = new THREE.Vector3();
  SEGMENTS.forEach((curve) => {
    const n = Math.ceil(curve.getLength() / spacing);
    for (let i = 0; i <= n; i++) {
      curve.getPointAt(i / n, p);
      if (p.y > 0.2 && p.y < 12.8) continue; // 계단 구간
      if (p.distanceTo(STAGE_POINTS[0]) < 4.2) continue; // 로딩 플랫폼 위
      tiles.push(p.clone());
    }
  });
  return tiles;
}

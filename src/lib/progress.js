import { LAST_STAGE } from '../data/stages';

// 스크롤 진행률(0~1) → 스테이지 좌표 계산 (three.js 비의존)
const clamp01 = (v) => Math.min(1, Math.max(0, v));

export const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// 스테이지 지점 근처에서는 잠시 멈춰 있도록(콘텐츠를 읽을 시간) 진행률을 재매핑
export const HOLD = 0.16;

export function stageCoord(progress) {
  const x = clamp01(progress) * LAST_STAGE;
  const seg = Math.min(Math.floor(x), LAST_STAGE - 1);
  const frac = x - seg;
  return { x, seg, frac, walk: smoothstep(HOLD, 1 - HOLD, frac) };
}

export function stageInfo(progress) {
  const { x } = stageCoord(progress);
  const stage = Math.round(x);
  return { stage, arrived: Math.abs(x - stage) < HOLD + 0.04 };
}

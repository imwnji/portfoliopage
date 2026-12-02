// 스테이지 구조 정의 (기획서의 "페이지 구성" 표).
// 실제 포트폴리오 내용은 content.json 에서 채운다.
export const STAGES = [
  { id: 'loading', name: '로딩', theme: '블록이 조립되는 빈 플랫폼', speaker: 'SYSTEM', color: '#ffcf4a' },
  { id: 'spawn', name: '스폰 지점', theme: '마을 광장', speaker: '마을 안내원', color: '#5ccf6b' },
  { id: 'skills', name: '스킬 트리', theme: '훈련장', speaker: '훈련 교관', color: '#ff8a4c' },
  { id: 'gallery', name: '월드 갤러리', theme: '포털이 늘어선 섬', speaker: '포털 관리인', color: '#8f7bff' },
  { id: 'quests', name: '퀘스트 로그', theme: '성장 계단', speaker: '기록 보관인', color: '#4cc3ff' },
  { id: 'ending', name: '엔딩', theme: '깃발이 있는 정상', speaker: 'GOAL!', color: '#ff5f7e' },
];

export const LAST_STAGE = STAGES.length - 1;

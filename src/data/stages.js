// 스테이지 구조 정의 (기획서의 "페이지 구성" 표).
// name 은 목차 제목, theme 은 그 아래 한 줄 설명으로 화면에 표시된다.
// 실제 포트폴리오 내용은 content.json 에서 채운다.
export const STAGES = [
  { id: 'loading', name: '프로필', theme: '이름과 한 줄 소개', speaker: 'SYSTEM', color: '#ffcf4a' },
  { id: 'spawn', name: '자기소개', theme: '저는 이런 사람이에요 · 관심 분야', speaker: '마을 안내원', color: '#5ccf6b' },
  { id: 'skills', name: '기술 스택', theme: '프로젝트에 쓴 기술과 사용 가능한 도구', speaker: '훈련 교관', color: '#ff8a4c' },
  { id: 'gallery', name: '대표 프로젝트', theme: '서촌 스탬프 투어 · 도마 · 학교 주변 맛집 지도', speaker: '포털 관리인', color: '#8f7bff' },
  { id: 'quests', name: '활동 기록', theme: '수상·활동·학습 이력과 앞으로의 목표', speaker: '기록 보관인', color: '#4cc3ff' },
  { id: 'ending', name: '연락처', theme: '이메일과 깃허브', speaker: 'GOAL!', color: '#ff5f7e' },
];

export const LAST_STAGE = STAGES.length - 1;

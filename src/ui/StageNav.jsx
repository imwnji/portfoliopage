import { STAGES, LAST_STAGE } from '../data/stages';

function Arrow({ dir }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d={dir === 'prev' ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8'}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

// 하단 좌우 화살표: 스크롤하지 않아도 이전/다음 스테이지로 이동
export function StageNav({ stage, onGo }) {
  const prev = stage - 1;
  const next = stage + 1;
  const hasPrev = prev >= 0;
  const hasNext = next <= LAST_STAGE;

  return (
    <nav className="stage-nav" aria-label="스테이지 이동">
      <button
        className="stage-nav-btn prev"
        onClick={() => onGo(prev)}
        disabled={!hasPrev}
        aria-label={hasPrev ? `이전 스테이지: ${STAGES[prev].name}` : '이전 스테이지 없음'}
      >
        <Arrow dir="prev" />
        {hasPrev && <span className="stage-nav-label">{STAGES[prev].name}</span>}
      </button>
      <button
        className="stage-nav-btn next"
        onClick={() => onGo(next)}
        disabled={!hasNext}
        aria-label={hasNext ? `다음 스테이지: ${STAGES[next].name}` : '다음 스테이지 없음'}
      >
        {hasNext && <span className="stage-nav-label">{STAGES[next].name}</span>}
        <Arrow dir="next" />
      </button>
    </nav>
  );
}

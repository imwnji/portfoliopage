import { STAGES, LAST_STAGE } from '../data/stages';
import { useWorld } from '../lib/store';

function SoundIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      {on ? (
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}

// 상단 HUD: 현재 스테이지 + 진행 바 + 사운드/2D·3D 토글
export function HUD({ sound, onToggleSound, mode, onToggleMode, onJump }) {
  const progress = useWorld((s) => s.progress);
  const stage = useWorld((s) => s.stage);
  const st = STAGES[stage];

  return (
    <header className="hud">
      <div className="hud-brand">
        <span className="hud-logo" aria-hidden="true" />
        <span className="hud-title">WONJI's PORTFOLIO WORLD</span>
      </div>

      <div className="hud-center">
        <div className="hud-stage" aria-live="polite">
          <span className="hud-stage-no" style={{ background: st.color }}>
            {String(stage).padStart(2, '0')}
          </span>
          <span className="hud-stage-name">{st.name}</span>
        </div>
        <div className="hud-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <div className="hud-bar-fill" style={{ width: `${progress * 100}%` }} />
          {STAGES.map((s, i) => (
            <button
              key={s.id}
              className={`hud-node ${i <= stage ? 'done' : ''} ${i === stage ? 'current' : ''}`}
              style={{ left: `${(i / LAST_STAGE) * 100}%`, '--c': s.color }}
              onClick={() => onJump(i)}
              aria-label={`${s.name} 섹션으로 이동`}
              title={`${i}. ${s.name}`}
            />
          ))}
        </div>
      </div>

      <div className="hud-actions">
        <span className="hud-percent">{String(Math.round(progress * 100)).padStart(3, '0')}%</span>
        <button className="hud-btn" onClick={onToggleSound} aria-pressed={sound} aria-label={sound ? '사운드 끄기' : '사운드 켜기'}>
          <SoundIcon on={sound} />
        </button>
        <button className="hud-btn hud-mode" onClick={onToggleMode} aria-label={mode === '3d' ? '2D 버전으로 보기' : '3D 버전으로 보기'}>
          <span className={mode === '2d' ? 'on' : ''}>2D</span>
          <span className={mode === '3d' ? 'on' : ''}>3D</span>
        </button>
      </div>
    </header>
  );
}

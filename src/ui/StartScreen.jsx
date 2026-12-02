import { useState } from 'react';

// 첫 화면: 사운드 ON/OFF 선택(기본값 OFF) 후 시작
export function StartScreen({ onStart, defaultMode }) {
  const [sound, setSound] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const start = () => {
    setLeaving(true);
    onStart(sound);
  };

  return (
    <div className={`start ${leaving ? 'leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="start-title">
      <div className="start-blocks" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <i key={i} style={{ '--i': i }} />
        ))}
      </div>
      <div className="start-box">
        <p className="start-kicker">PRESS START</p>
        <h1 id="start-title" className="start-title">
          WONJI's
          <br />
          PORTFOLIO WORLD
        </h1>
        <p className="start-sub">스크롤하면 캐릭터가 월드를 여행해요</p>

        <fieldset className="start-sound">
          <legend>효과음</legend>
          <button type="button" className={!sound ? 'selected' : ''} onClick={() => setSound(false)} aria-pressed={!sound}>
            OFF
          </button>
          <button type="button" className={sound ? 'selected' : ''} onClick={() => setSound(true)} aria-pressed={sound}>
            ON
          </button>
        </fieldset>

        <button className="start-btn" onClick={start} autoFocus>
          ▶ 시작하기
        </button>
        <p className="start-hint">{defaultMode === '2d' ? '2D 버전으로 시작합니다 · 상단에서 3D로 전환할 수 있어요' : '모바일에서는 상단 토글로 2D 버전을 볼 수 있어요'}</p>
      </div>
    </div>
  );
}

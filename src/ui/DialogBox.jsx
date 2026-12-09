import { useEffect, useState } from 'react';

// 게임 대화창. 텍스트가 있으면 타자기처럼 한 글자씩 나타난다.
export function DialogBox({ speaker, color, text, active = true }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    setShown(0);
    if (!active || !text) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setShown(text.length);
      return;
    }
    // 경과 시간 기준으로 글자 수를 정한다: 기기가 느려도 최대 2.5초면 전부 나온다
    const duration = Math.min(text.length * 26, 2500);
    const t0 = performance.now();
    let raf;
    const tick = (now) => {
      const n = Math.min(text.length, Math.ceil(((now - t0) / duration) * text.length));
      setShown((prev) => Math.max(prev, n)); // 클릭으로 전체를 펼친 뒤에는 줄어들지 않게
      if (n < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, active]);

  return (
    <div
      className="dialog"
      style={{ '--accent': color }}
      onClick={() => text && setShown(text.length)}
      title={text && shown < text.length ? '클릭하면 바로 전체 보기' : undefined}
    >
      <span className="dialog-speaker">{speaker}</span>
      <p className="dialog-text">
        <span aria-hidden="true">{text ? text.slice(0, shown) : ''}</span>
        <span className="caret" aria-hidden="true" />
        {/* 아직 안 나온 글자도 자리를 잡아 두어 대화창 높이가 흔들리지 않게 */}
        {text && shown < text.length && (
          <span className="dialog-ghost" aria-hidden="true">
            {text.slice(shown)}
          </span>
        )}
        <span className="sr-only">{text}</span>
      </p>
    </div>
  );
}

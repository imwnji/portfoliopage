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
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= text.length) {
          clearInterval(id);
          return n;
        }
        return n + 1;
      });
    }, 28);
    return () => clearInterval(id);
  }, [text, active]);

  return (
    <div className="dialog" style={{ '--accent': color }}>
      <span className="dialog-speaker">{speaker}</span>
      <p className="dialog-text">
        <span aria-hidden="true">{text ? text.slice(0, shown) : ''}</span>
        <span className="sr-only">{text}</span>
        <span className="caret" aria-hidden="true" />
      </p>
    </div>
  );
}

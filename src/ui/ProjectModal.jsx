import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// 프로젝트 상세 창 (게임 UI 스타일 모달)
export function ProjectModal({ project, color, onClose }) {
  const closeRef = useRef();

  useEffect(() => {
    const prevFocus = document.activeElement;
    document.documentElement.classList.add('modal-open');
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [onClose]);

  const d = project.detail || {};
  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        style={{ '--portal': color }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-head">
          <div>
            <p className="modal-kicker">{project.subtitle || 'PROJECT'}</p>
            <h2 id="modal-title" className="modal-title">
              {project.title}
            </h2>
            <div className="tags">
              {project.badge && <span className="tag tag-badge">{project.badge}</span>}
              {project.engine?.split('·').map((t) => (
                <span className="tag" key={t}>
                  {t.trim()}
                </span>
              ))}
            </div>
          </div>
          <button ref={closeRef} className="modal-close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </header>

        <div className="modal-body">
          {d.question && <h3 className="modal-question">{d.question}</h3>}
          {d.blocks?.map((b, i) => {
            if (b.type === 'text') return <p key={i}>{b.text}</p>;
            if (b.type === 'image')
              return (
                <figure key={i} className="modal-figure">
                  <img src={b.src} alt={b.alt} loading="lazy" />
                </figure>
              );
            if (b.type === 'steps')
              return (
                <ol key={i} className="modal-steps">
                  {b.items.map((s, k) => (
                    <li key={k}>
                      <span className="modal-step-label">
                        <b>{k + 1}</b> {s.label}
                      </span>
                      <img src={s.src} alt={s.alt} loading="lazy" />
                    </li>
                  ))}
                </ol>
              );
            return null;
          })}
        </div>

        {d.cta && (
          <footer className="modal-foot">
            <a className="btn-primary" href={d.cta.url} target="_blank" rel="noreferrer">
              {d.cta.label} ↗
            </a>
          </footer>
        )}
      </div>
    </div>,
    document.body
  );
}

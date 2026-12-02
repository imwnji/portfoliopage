import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STAGES } from '../data/stages';
import { worldStore } from '../lib/store';
import { DialogBox } from './DialogBox';
import { StageCards, dialogFor } from './StageContent';
import { Illustration } from './Illustrations';

gsap.registerPlugin(ScrollTrigger);

// 2D 버전: 일러스트 + 텍스트. 모바일/저사양/모션 감소 환경을 위한 대체 화면.
export function FlatView({ initialStage, registerNav }) {
  const root = useRef();
  const sections = useRef([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => worldStore.set({ progress: self.progress }),
      });
      sections.current.forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && worldStore.set({ stage: i, arrived: true }),
        });
        gsap.from(el.querySelectorAll('.reveal'), {
          y: 30,
          opacity: 0,
          stagger: 0.08,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 75%' },
        });
      });
    }, root);

    const jump = (i, smooth = true) =>
      sections.current[i]?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    registerNav(jump);
    if (initialStage > 0) requestAnimationFrame(() => jump(initialStage, false));
    else window.scrollTo(0, 0);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="flat" ref={root}>
      {STAGES.map((st, i) => (
        <section key={st.id} className="flat-stage" ref={(el) => (sections.current[i] = el)} style={{ '--accent': st.color }}>
          <div className="flat-illu reveal">
            <Illustration stage={i} />
          </div>
          <div className="flat-text">
            <div className="stage-panel-head reveal">
              <span className="stage-panel-no" style={{ background: st.color }}>
                {String(i).padStart(2, '0')}
              </span>
              <div>
                <h2 className="stage-panel-title">{st.name}</h2>
                <p className="stage-panel-theme">{st.theme}</p>
              </div>
            </div>
            <div className="reveal">
              <DialogBox speaker={st.speaker} color={st.color} text={dialogFor(st.id)} />
            </div>
            <div className="reveal">
              <StageCards stage={i} />
            </div>
          </div>
        </section>
      ))}
    </main>
  );
}

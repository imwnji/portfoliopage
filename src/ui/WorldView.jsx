import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LAST_STAGE } from '../data/stages';
import { stageInfo } from '../lib/progress';
import { worldStore } from '../lib/store';
import { StagePanel } from './StagePanel';

gsap.registerPlugin(ScrollTrigger);
const World = lazy(() => import('../world/World'));

// 3D 버전: 긴 스크롤 트랙의 진행률(0~100%)을 GSAP ScrollTrigger로 읽어 월드에 전달
export function WorldView({ started, initialStage, registerNav }) {
  const track = useRef();

  useLayoutEffect(() => {
    const proxy = { p: 0 };
    let st;
    const ctx = gsap.context(() => {
      const tween = gsap.fromTo(
        proxy,
        { p: 0 },
        {
          p: 1,
          ease: 'none',
          scrollTrigger: { trigger: track.current, start: 'top top', end: 'bottom bottom', scrub: 1.2 },
          onUpdate: () => worldStore.set({ progress: proxy.p, ...stageInfo(proxy.p) }),
        }
      );
      st = tween.scrollTrigger;
    });

    const yFor = (i) => st.start + (i / LAST_STAGE) * (st.end - st.start);
    registerNav((i, smooth = true) => window.scrollTo({ top: yFor(i), behavior: smooth ? 'smooth' : 'auto' }));
    worldStore.set({ progress: 0, ...stageInfo(0) });
    requestAnimationFrame(() => window.scrollTo(0, initialStage > 0 ? yFor(initialStage) : 0));

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="world-fixed">
        <Suspense fallback={<div className="world-loading">블록 조립 중…</div>}>
          <World started={started} />
        </Suspense>
      </div>
      <StagePanel started={started} />
      <div ref={track} className="scroll-track" style={{ height: `${LAST_STAGE * 150 + 100}vh` }} aria-hidden="true" />
    </>
  );
}

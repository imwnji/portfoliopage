import { useCallback, useEffect, useRef, useState } from 'react';
import { HUD } from './ui/HUD';
import { StageNav } from './ui/StageNav';
import { StartScreen } from './ui/StartScreen';
import { WorldView } from './ui/WorldView';
import { FlatView } from './ui/FlatView';
import { worldStore, useWorld } from './lib/store';
import { play, setSoundEnabled } from './lib/sfx';
import { LAST_STAGE } from './data/stages';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function initialMode() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce || !hasWebGL() ? '2d' : '3d';
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [sound, setSound] = useState(false);
  const [mode, setMode] = useState(initialMode);
  const [resumeStage, setResumeStage] = useState(0);
  const nav = useRef(() => {});
  const stage = useWorld((s) => s.stage);
  // 화살표로 이동 중인 목표 스테이지 (연속 클릭 시 기준점)
  const [pending, setPending] = useState(null);
  const current = pending ?? stage;

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  // 시작 전에는 스크롤 잠금
  useEffect(() => {
    document.documentElement.classList.toggle('locked', !started);
  }, [started]);

  // 스테이지 도착 효과음
  useEffect(() => {
    let last = worldStore.get().stage;
    let lastArrived = worldStore.get().arrived;
    return worldStore.subscribe(() => {
      const { stage, arrived } = worldStore.get();
      if (arrived && (!lastArrived || stage !== last)) play(stage === LAST_STAGE ? 'goal' : 'arrive');
      last = stage;
      lastArrived = arrived;
    });
  }, []);

  // 목표 스테이지에 도착하거나 직접 스크롤/터치하면 목표를 해제
  useEffect(() => {
    if (pending === null) return;
    const clear = () => setPending(null);
    // 이동이 막히거나 끝나지 않아도 실제 위치 기준으로 되돌아오도록
    const timer = setTimeout(clear, 3000);
    const unsub = worldStore.subscribe(() => {
      const s = worldStore.get();
      if (s.stage === pending && s.arrived) clear();
    });
    window.addEventListener('wheel', clear, { passive: true });
    window.addEventListener('touchstart', clear, { passive: true });
    window.addEventListener('keydown', clear);
    return () => {
      clearTimeout(timer);
      unsub();
      window.removeEventListener('wheel', clear);
      window.removeEventListener('touchstart', clear);
      window.removeEventListener('keydown', clear);
    };
  }, [pending]);

  const goTo = (i) => {
    const target = Math.max(0, Math.min(LAST_STAGE, i));
    play('click');
    setPending(target);
    nav.current(target);
  };

  const handleStart = (withSound) => {
    setSoundEnabled(withSound);
    setSound(withSound);
    play('click');
    setStarted(true);
  };

  const toggleSound = () => {
    const next = !sound;
    setSoundEnabled(next);
    setSound(next);
    play('click');
  };

  const toggleMode = () => {
    play('click');
    setResumeStage(current);
    setPending(null);
    setMode((m) => (m === '3d' ? '2d' : '3d'));
  };

  const registerNav = useCallback((fn) => {
    nav.current = fn;
  }, []);

  return (
    <div className={`app mode-${mode}`}>
      {!started && <StartScreen onStart={handleStart} defaultMode={mode} />}
      <HUD
        sound={sound}
        onToggleSound={toggleSound}
        mode={mode}
        onToggleMode={toggleMode}
        onJump={goTo}
      />
      {started && <StageNav stage={current} onGo={goTo} />}
      {mode === '3d' ? (
        <WorldView key="3d" started={started} initialStage={resumeStage} registerNav={registerNav} />
      ) : (
        <FlatView key="2d" initialStage={resumeStage} registerNav={registerNav} />
      )}
    </div>
  );
}

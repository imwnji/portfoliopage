import { useCallback, useEffect, useRef, useState } from 'react';
import { HUD } from './ui/HUD';
import { StartScreen } from './ui/StartScreen';
import { WorldView } from './ui/WorldView';
import { FlatView } from './ui/FlatView';
import { worldStore } from './lib/store';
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
    setResumeStage(worldStore.get().stage);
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
        onJump={(i) => {
          play('click');
          nav.current(i);
        }}
      />
      {mode === '3d' ? (
        <WorldView key="3d" started={started} initialStage={resumeStage} registerNav={registerNav} />
      ) : (
        <FlatView key="2d" initialStage={resumeStage} registerNav={registerNav} />
      )}
    </div>
  );
}

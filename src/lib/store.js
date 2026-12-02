import { useSyncExternalStore } from 'react';

// 아주 작은 전역 스토어: 3D(useFrame)는 get()으로 직접 읽고, UI는 훅으로 구독한다.
function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    set: (patch) => {
      const next = { ...state, ...patch };
      for (const k in patch) {
        if (state[k] !== next[k]) {
          state = next;
          listeners.forEach((l) => l());
          return;
        }
      }
    },
    subscribe: (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

// progress: 0~1 스크롤 진행률, stage: 현재(가장 가까운) 스테이지, arrived: 스테이지 지점에 도착했는지
export const worldStore = createStore({ progress: 0, stage: 0, arrived: true });

export function useWorld(selector) {
  return useSyncExternalStore(worldStore.subscribe, () => selector(worldStore.get()));
}

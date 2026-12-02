import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scenery } from './Scenery';
import { Character } from './Character';
import { CameraRig } from './CameraRig';

function Lights({ lightRef }) {
  return (
    <>
      <hemisphereLight args={['#dff2ff', '#6b8f5a', 1.4]} />
      <directionalLight
        ref={lightRef}
        intensity={2.4}
        color="#fff6e6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0005}
      />
    </>
  );
}

export default function World({ started }) {
  const lightRef = useRef();
  return (
    <Canvas
      className="world-canvas"
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ fov: 45, near: 0.1, far: 400, position: [20, 20, 30] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#9fdcff']} />
      <fog attach="fog" args={['#bfe7ff', 45, 150]} />
      <Lights lightRef={lightRef} />
      <Scenery started={started} />
      <Character started={started} />
      <CameraRig started={started} lightRef={lightRef} />
    </Canvas>
  );
}

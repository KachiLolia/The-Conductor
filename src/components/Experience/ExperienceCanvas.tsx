import { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { BusScene } from './BusScene';
import { CameraController } from './CameraController';
import { LoadingScreen } from '../UI/LoadingScreen';
import { useRideStore } from '../../store/rideStore';

function checkWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function ExperienceCanvas() {
  const cameraMode = useRideStore((s) => s.cameraMode);
  const lowPowerMode = useRideStore((s) => s.lowPowerMode);

  const webglAvailable = useMemo(() => checkWebGLAvailable(), []);
  const [contextLost, setContextLost] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  if (!webglAvailable || contextLost) {
    return (
      <div className="canvas-layer">
        <div className="no3d-backdrop" role="region" aria-label="No-3D journey fallback">
          <p className="no3d-status">3D Unavailable · Scroll &amp; Story Mode Active</p>
        </div>
      </div>
    );
  }

  const canvasClass =
    cameraMode === 'exploration' ? 'canvas-layer is-exploring' : 'canvas-layer';

  return (
    <div className={canvasClass}>
      {!canvasReady && <LoadingScreen />}
      <Canvas
        shadows={!lowPowerMode}
        dpr={lowPowerMode ? [1, 1] : [1, 2]}
        camera={{ position: [0.6, 1.45, 7.6], fov: 42, near: 0.1, far: 80 }}
        gl={{ antialias: !lowPowerMode, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          setCanvasReady(true);
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <Suspense fallback={null}>
          <CameraController />
          <BusScene />
        </Suspense>
      </Canvas>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getMomentForProgress, sampleCinematicPose } from '../../data/cameraPath';
import { useRideStore } from '../../store/rideStore';

export function CameraController() {
  const cameraMode = useRideStore((s) => s.cameraMode);
  const lookResetTrigger = useRideStore((s) => s.lookResetTrigger);
  const reducedMotion = useRideStore((s) => s.reducedMotion);
  const { camera, gl, size } = useThree();

  const currentPos = useRef(new THREE.Vector3(0.6, 1.45, 7.6));
  const currentLook = useRef(new THREE.Vector3(0, 1.35, 1.2));
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const forwardDir = useRef(new THREE.Vector3());
  const rotatedLook = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  const targetOffset = useRef({ yaw: 0, pitch: 0 });
  const currentOffset = useRef({ yaw: 0, pitch: 0 });
  const dragState = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Reset look offset when returning to cinematic or pressing reset
  useEffect(() => {
    targetOffset.current.yaw = 0;
    targetOffset.current.pitch = 0;
  }, [cameraMode, lookResetTrigger]);

  // Pointer, touch & keyboard exploration listeners (active only in exploration mode)
  useEffect(() => {
    const dom = gl.domElement;
    dom.style.touchAction = cameraMode === 'exploration' ? 'none' : 'pan-y';

    const applyDelta = (dx: number, dy: number) => {
      const state = useRideStore.getState();
      if (state.cameraMode !== 'exploration') return;

      const moment = getMomentForProgress(state.scrollProgress);
      if (moment.explorationZone === 'none') return;

      const sensitivity = 0.0055;
      targetOffset.current.yaw = THREE.MathUtils.clamp(
        targetOffset.current.yaw - dx * sensitivity,
        -moment.maxYawRad,
        moment.maxYawRad
      );
      targetOffset.current.pitch = THREE.MathUtils.clamp(
        targetOffset.current.pitch - dy * sensitivity,
        moment.minPitchRad,
        moment.maxPitchRad
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (useRideStore.getState().cameraMode !== 'exploration') return;
      dragState.current.active = true;
      dragState.current.lastX = e.clientX;
      dragState.current.lastY = e.clientY;
      try {
        dom.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture unsupported
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState.current.active) return;
      const dx = e.clientX - dragState.current.lastX;
      const dy = e.clientY - dragState.current.lastY;
      dragState.current.lastX = e.clientX;
      dragState.current.lastY = e.clientY;
      applyDelta(dx, dy);
    };

    const onPointerUp = () => {
      dragState.current.active = false;
    };

    // Explicit touch fallback for mobile browsers that intercept pointer events
    const onTouchStart = (e: TouchEvent) => {
      if (useRideStore.getState().cameraMode !== 'exploration' || e.touches.length === 0) return;
      dragState.current.active = true;
      dragState.current.lastX = e.touches[0].clientX;
      dragState.current.lastY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!dragState.current.active || e.touches.length === 0) return;
      if (useRideStore.getState().cameraMode === 'exploration') {
        e.preventDefault();
      }
      const dx = e.touches[0].clientX - dragState.current.lastX;
      const dy = e.touches[0].clientY - dragState.current.lastY;
      dragState.current.lastX = e.touches[0].clientX;
      dragState.current.lastY = e.touches[0].clientY;
      applyDelta(dx, dy);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const state = useRideStore.getState();
      if (state.activeView !== 'greybox') return;

      if (e.key === 'r' || e.key === 'R' || e.key === 'Escape') {
        state.requestLookReset();
        return;
      }

      if (e.key === 'e' || e.key === 'E') {
        if (state.explorationZone !== 'none') {
          state.setCameraMode(state.cameraMode === 'exploration' ? 'cinematic' : 'exploration');
        }
        return;
      }

      if (state.cameraMode !== 'exploration') return;
      const step = 36;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        applyDelta(step, 0);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        applyDelta(-step, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        applyDelta(0, step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        applyDelta(0, -step);
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('touchend', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('touchend', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [cameraMode, gl.domElement]);

  useFrame((_, delta) => {
    const state = useRideStore.getState();
    const aspect = size.width / Math.max(size.height, 1);
    const isPortrait = aspect < 0.78;
    const dt = reducedMotion ? 1 : Math.min(1, delta * 7.5);

    const baseFov = sampleCinematicPose(
      state.scrollProgress,
      isPortrait,
      targetPos.current,
      targetLook.current
    );

    // Preserve horizontal framing on narrow portrait screens instead of cropping to 9:16
    let targetFov = baseFov;
    if (aspect < 1.0) {
      const desktopRefAspect = 1.45;
      const refHFovRad =
        2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov) / 2) * desktopRefAspect);
      const portraitVFovRad = 2 * Math.atan(Math.tan(refHFovRad / 2) / Math.max(0.45, aspect));
      targetFov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(portraitVFovRad), baseFov, 84);
    }

    currentPos.current.lerp(targetPos.current, dt);
    currentLook.current.lerp(targetLook.current, dt);

    // Smoothly damp exploration yaw/pitch (returns to 0 in cinematic mode)
    const desiredYaw = state.cameraMode === 'exploration' ? targetOffset.current.yaw : 0;
    const desiredPitch = state.cameraMode === 'exploration' ? targetOffset.current.pitch : 0;
    currentOffset.current.yaw = THREE.MathUtils.lerp(currentOffset.current.yaw, desiredYaw, dt);
    currentOffset.current.pitch = THREE.MathUtils.lerp(
      currentOffset.current.pitch,
      desiredPitch,
      dt
    );

    // Apply bounded rotation around camera anchor so camera never clips into geometry
    forwardDir.current.subVectors(currentLook.current, currentPos.current);
    const dist = Math.max(0.5, forwardDir.current.length());
    forwardDir.current.normalize();

    euler.current.set(currentOffset.current.pitch, currentOffset.current.yaw, 0, 'YXZ');
    forwardDir.current.applyEuler(euler.current);
    rotatedLook.current.copy(currentPos.current).addScaledVector(forwardDir.current, dist);

    camera.position.copy(currentPos.current);
    camera.lookAt(rotatedLook.current);

    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - targetFov) > 0.05) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, dt);
      persp.updateProjectionMatrix();
    }
  });

  return null;
}

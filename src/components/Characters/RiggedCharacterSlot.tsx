import { ReactNode, useEffect, useRef } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface LoadedGlbCharacterProps {
  modelUrl: string;
  activeClip: string;
  crossfadeSec?: number;
}

function LoadedGlbCharacter({
  modelUrl,
  activeClip,
  crossfadeSec = 0.25,
}: LoadedGlbCharacterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(modelUrl);
  const { actions } = useAnimations(animations, groupRef);
  const prevClipRef = useRef<string | null>(null);

  useEffect(() => {
    const nextAction = actions[activeClip] ?? actions.idle ?? Object.values(actions)[0];
    if (!nextAction) return;

    const prevName = prevClipRef.current;
    if (prevName && prevName !== activeClip && actions[prevName]) {
      actions[prevName]!.fadeOut(crossfadeSec);
    }

    nextAction.reset().fadeIn(crossfadeSec).play();
    prevClipRef.current = activeClip;

    return () => {
      nextAction.fadeOut(crossfadeSec);
    };
  }, [actions, activeClip, crossfadeSec]);

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

export interface RiggedCharacterSlotProps {
  modelUrl: string;
  activeClip: string;
  /** Set true only once the exported Blender GLB exists at modelUrl */
  hasFinalAsset: boolean;
  fallback: ReactNode;
}

/**
 * Modular Stage 6 character slot.
 * Plays named AnimationMixer clips with smooth crossfading once the Blender GLB
 * is exported; renders the labelled GreyboxStandIn fallback until then.
 */
export function RiggedCharacterSlot({
  modelUrl,
  activeClip,
  hasFinalAsset,
  fallback,
}: RiggedCharacterSlotProps) {
  if (!hasFinalAsset) {
    return <>{fallback}</>;
  }

  return <LoadedGlbCharacter modelUrl={modelUrl} activeClip={activeClip} />;
}

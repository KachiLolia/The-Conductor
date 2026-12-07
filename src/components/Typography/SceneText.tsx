import { Text } from '@react-three/drei';
import { BUS_COLORS } from '../../data/busLayout';

interface SceneTextProps {
  children: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  fontSize?: number;
  color?: string;
  outlineColor?: string;
  maxWidth?: number;
}

/**
 * Reusable 3D typography wrapper using troika-three-text (via @react-three/drei <Text>).
 * Uses crisp SDF rendering without heavy extruded geometry overhead.
 */
export function SceneText({
  children,
  position,
  rotation = [0, 0, 0],
  fontSize = 0.16,
  color = BUS_COLORS.ticketCream,
  outlineColor = BUS_COLORS.tyreBlack,
  maxWidth = 3,
}: SceneTextProps) {
  return (
    <Text
      position={position}
      rotation={rotation}
      fontSize={fontSize}
      color={color}
      outlineWidth={fontSize * 0.06}
      outlineColor={outlineColor}
      anchorX="center"
      anchorY="middle"
      maxWidth={maxWidth}
      letterSpacing={0.04}
    >
      {children}
    </Text>
  );
}

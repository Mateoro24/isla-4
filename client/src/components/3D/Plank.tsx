import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh } from "three";

interface PlankProps {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  teamId: string;
}

export default function Plank({ position, rotation, color, teamId }: PlankProps) {
  const plankRef = useRef<Mesh>(null);

  // Slight floating animation
  useFrame((state) => {
    if (plankRef.current) {
      plankRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.05;
    }
  });

  return (
    <mesh 
      ref={plankRef}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[2, 0.2, 0.5]} />
      <meshStandardMaterial 
        color="#DEB887" // Beige color for planks
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  );
}

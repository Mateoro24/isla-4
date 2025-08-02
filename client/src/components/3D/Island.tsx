import { useRef } from "react";
import { Mesh } from "three";

interface IslandProps {
  position: [number, number, number];
}

export default function Island({ position }: IslandProps) {
  const meshRef = useRef<Mesh>(null);

  return (
    <group position={position}>
      {/* Main island */}
      <mesh ref={meshRef} position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2, 3, 1, 16]} />
        <meshStandardMaterial 
          color="#228B22"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      {/* Island base (sand) */}
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <cylinderGeometry args={[3.2, 3.2, 0.2, 16]} />
        <meshStandardMaterial color="#F4A460" />
      </mesh>

      {/* Palm tree */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.1, 0.15, 2]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>

      {/* Palm leaves */}
      {[0, 1, 2, 3].map((i) => (
        <mesh 
          key={i}
          position={[
            Math.cos(i * Math.PI / 2) * 0.8,
            2.5,
            Math.sin(i * Math.PI / 2) * 0.8
          ]}
          rotation={[0, i * Math.PI / 2, -Math.PI / 6]}
        >
          <planeGeometry args={[1.5, 0.3]} />
          <meshStandardMaterial 
            color="#228B22" 
            side={2}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}

      {/* Victory beacon */}
      <mesh position={[0, 3, 0]}>
        <sphereGeometry args={[0.2]} />
        <meshStandardMaterial 
          color="#FFD700"
          emissive="#FFD700"
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  );
}

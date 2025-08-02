import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh } from "three";
import * as THREE from "three";

interface RaftProps {
  position: [number, number, number];
  color: string;
  teamId: string;
}

export default function Raft({ position, color, teamId }: RaftProps) {
  const raftRef = useRef<Mesh>(null);

  // Gentle bobbing animation
  useFrame((state) => {
    if (raftRef.current) {
      raftRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.2;
    }
  });

  const getTeamColor = () => {
    switch (color.toLowerCase()) {
      case 'blue': return '#0066ff';
      case 'green': return '#00ff66';
      case 'red': return '#ff3333';
      case 'yellow': return '#ffff00';
      default: return '#666666';
    }
  };

  return (
    <group position={position}>
      {/* Main raft platform */}
      <mesh ref={raftRef} position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 0.3, 3]} />
        <meshStandardMaterial 
          color={getTeamColor()}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      {/* Raft logs */}
      {[-1, 0, 1].map((x, i) => (
        <mesh key={i} position={[x, -0.1, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 3]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
      ))}

      {/* Team marker/flag */}
      <mesh position={[0, 2, 0]}>
        <coneGeometry args={[0.3, 1]} />
        <meshStandardMaterial 
          color={getTeamColor()}
          emissive={getTeamColor()}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Flag pole */}
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 2]} />
        <meshStandardMaterial color="#444444" />
      </mesh>
    </group>
  );
}
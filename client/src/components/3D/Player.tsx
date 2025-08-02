import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture, Text } from "@react-three/drei";
import { Mesh } from "three";
import * as THREE from "three";

interface PlayerProps {
  position: [number, number, number];
  playerId: string;
  playerName: string;
  teamColor: string;
  spriteIndex: number;
}

export default function Player({ position, playerId, playerName, teamColor, spriteIndex }: PlayerProps) {
  const meshRef = useRef<Mesh>(null);
  const textRef = useRef<Mesh>(null);

  // Gentle bobbing animation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.1;
    }
  });

  // Create player code (first letter of name + team color initial)
  const playerCode = useMemo(() => {
    const nameInitial = playerName.charAt(0).toUpperCase();
    const colorInitial = teamColor.charAt(0).toUpperCase();
    return `${nameInitial}${colorInitial}`;
  }, [playerName, teamColor]);

  const getTeamColor = () => {
    switch (teamColor.toLowerCase()) {
      case 'blue': return '#0066ff';
      case 'green': return '#00ff66';
      case 'red': return '#ff3333';
      case 'yellow': return '#ffff00';
      default: return '#666666';
    }
  };

  // Get monkey texture based on sprite index
  const monkeyTexture = useTexture(`/sprites/monkey${spriteIndex}.svg`);

  return (
    <group position={position}>
      {/* Monkey sprite as a plane */}
      <mesh ref={meshRef} position={[0, 0.8, 0]} castShadow>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial 
          map={monkeyTexture}
          transparent={true}
          alphaTest={0.1}
        />
      </mesh>

      {/* Team color base/platform */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.1]} />
        <meshStandardMaterial 
          color={getTeamColor()}
          emissive={getTeamColor()}
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Player code text (floating above) */}
      <Text
        position={[0, 1.8, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="black"
      >
        {playerCode}
      </Text>
    </group>
  );
}

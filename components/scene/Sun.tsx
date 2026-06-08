import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SunProps {
  position?: [number, number, number];
  texture?: THREE.Texture | null;
  size?: number;
}

export default function Sun({ position = [-15, 3, -10], texture, size = 4 }: SunProps) {
  const sunRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (sunRef.current) {
      sunRef.current.rotation.y = state.clock.getElapsedTime() * 0.008;
    }
  });

  return (
    <group position={position}>
      {/* Sun body */}
      <mesh ref={sunRef}>
        <sphereGeometry args={[size, 64, 64]} />
        <meshBasicMaterial
          map={texture || undefined}
          color={texture ? "#ffffff" : "#ff8800"}
        />
      </mesh>

      {/* Inner corona */}
      <mesh>
        <sphereGeometry args={[size * 1.08, 32, 32]} />
        <meshBasicMaterial
          color="#ff5500"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Outer corona */}
      <mesh>
        <sphereGeometry args={[size * 1.25, 32, 32]} />
        <meshBasicMaterial
          color="#ffaa00"
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Sunlight */}
      <pointLight intensity={3000} distance={250} decay={1.5} color="#ffcc88" />
    </group>
  );
}

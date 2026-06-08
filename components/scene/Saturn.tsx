import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { PlanetData } from "@/lib/planets";

interface Props {
  planet: PlanetData;
  texture: THREE.Texture | null;
  ringTexture: THREE.Texture | null;
  atmosVert: string;
  atmosFrag: (r: number, g: number, b: number) => string;
}

export default function Saturn({ planet, texture, ringTexture, atmosVert, atmosFrag }: Props) {
  const saturnRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (saturnRef.current) saturnRef.current.rotation.y = t * 0.03;
  });

  return (
    <group position={planet.position}>
      <mesh ref={saturnRef}>
        <sphereGeometry args={[planet.size, 128, 128]} />
        <meshPhysicalMaterial 
          map={texture || undefined} 
          color={texture ? "#ffffff" : "#c6a87c"} 
          roughness={0.9} 
          metalness={0} 
        />
      </mesh>
      
      {/* Rings */}
      <mesh rotation={[-Math.PI / 2.2, 0, 0]}>
        <ringGeometry args={[planet.size * 1.3, planet.size * 2.5, 128]} />
        <meshPhysicalMaterial 
          map={ringTexture || undefined} 
          color={ringTexture ? "#ffffff" : "#d1be9b"} 
          transparent 
          opacity={0.85} 
          side={THREE.DoubleSide} 
          roughness={1}
        />
      </mesh>
      
      {/* Atmosphere Glow */}
      <mesh>
        <sphereGeometry args={[planet.size * 1.04, 64, 64]} />
        <shaderMaterial 
          vertexShader={atmosVert} 
          fragmentShader={atmosFrag(...planet.atmosphereColor)} 
          blending={THREE.AdditiveBlending} 
          transparent 
          depthWrite={false} 
        />
      </mesh>
      
      <Sparkles count={2000} scale={16} size={2} color="#ffffff" speed={0.1} opacity={0.5} />
    </group>
  );
}

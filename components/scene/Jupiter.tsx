import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { PlanetData } from "@/lib/planets";

interface Props {
  planet: PlanetData;
  texture: THREE.Texture | null;
  atmosVert: string;
  atmosFrag: (r: number, g: number, b: number) => string;
}

export default function Jupiter({ planet, texture, atmosVert, atmosFrag }: Props) {
  const jupiterRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (jupiterRef.current) jupiterRef.current.rotation.y = t * 0.04;
  });

  return (
    <group position={planet.position}>
      <mesh ref={jupiterRef}>
        <sphereGeometry args={[planet.size, 128, 128]} />
        <meshPhysicalMaterial 
          map={texture || undefined} 
          color={texture ? "#ffffff" : "#c29b76"} 
          roughness={0.9} 
          metalness={0} 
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
    </group>
  );
}

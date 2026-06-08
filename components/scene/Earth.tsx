import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { PlanetData } from "@/lib/planets";

interface Props {
  planet: PlanetData;
  dayMap: THREE.Texture | null;
  nightMap?: THREE.Texture | null;
  cloudMap?: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
  specularMap?: THREE.Texture | null;
  atmosVert: string;
  atmosFrag: (r: number, g: number, b: number) => string;
}

export default function Earth({ planet, dayMap, nightMap, cloudMap, normalMap, specularMap, atmosVert, atmosFrag }: Props) {
  const earthRef = useRef<THREE.Mesh>(null!);
  const cloudsRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (earthRef.current) earthRef.current.rotation.y = t * 0.015;
    if (cloudsRef.current) cloudsRef.current.rotation.y = t * 0.02;
  });

  return (
    <group position={planet.position}>
      <mesh ref={earthRef}>
        <sphereGeometry args={[planet.size, 128, 128]} />
        <meshPhysicalMaterial
          map={dayMap || undefined}
          emissiveMap={nightMap || undefined}
          emissive={nightMap ? "#ffcc88" : "#000000"}
          emissiveIntensity={nightMap ? 1.5 : 0}
          normalMap={normalMap || undefined}
          roughnessMap={specularMap || undefined}
          color={dayMap ? "#ffffff" : "#0a2a5c"}
          roughness={0.8}
          metalness={0.1}
          clearcoat={0.1}
          clearcoatRoughness={0.8}
        />
      </mesh>
      
      {/* Clouds */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[planet.size * 1.015, 128, 128]} />
        <meshPhysicalMaterial 
          map={cloudMap || undefined} 
          transparent 
          opacity={cloudMap ? 0.6 : 0.15} 
          color="#ffffff" 
          depthWrite={false} 
          roughness={1}
        />
      </mesh>

      {/* Atmosphere Glow */}
      <mesh>
        <sphereGeometry args={[planet.size * 1.06, 64, 64]} />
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

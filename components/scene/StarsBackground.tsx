import * as THREE from "three";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";

interface Props {
  starMap: THREE.Texture | null;
}

export default function StarsBackground({ starMap }: Props) {
  const meshRef = useRef<THREE.Mesh>(null!);

  useMemo(() => {
    if (starMap) {
      starMap.colorSpace = THREE.SRGBColorSpace;
    }
  }, [starMap]);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.00005;
    }
  });

  return (
    <>
      {/* Real 8K Milky Way photograph */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[500, 64, 64]} />
        <meshBasicMaterial 
          map={starMap || undefined} 
          side={THREE.BackSide} 
          toneMapped={false}
        />
      </mesh>

      {/* 3D Stars for depth */}
      <Stars radius={400} depth={50} count={5000} factor={2} saturation={0} fade speed={0.3} />
    </>
  );
}


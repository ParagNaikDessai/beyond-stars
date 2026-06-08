import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function AsteroidBelt() {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const count = 4000;

  // Generate random positions, sizes, and rotations for asteroids
  const { dummy, asteroids } = useMemo(() => {
    const dummy = new THREE.Object3D();
    const asteroids = [];
    
    // The asteroid belt exists roughly between Mars (16) and Jupiter (24)
    const innerRadius = 18.5;
    const outerRadius = 21.5;

    for (let i = 0; i < count; i++) {
      // Random angle around the sun
      const theta = Math.random() * Math.PI * 2;
      // Random radius within the belt
      const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
      
      // Elliptical distortion (make the belt slightly non-perfect)
      const x = Math.cos(theta) * radius + (Math.random() - 0.5) * 1.5;
      const y = (Math.random() - 0.5) * 2.0; // slight vertical scatter
      const z = Math.sin(theta) * radius + (Math.random() - 0.5) * 1.5;

      // Random scale (tiny to small)
      const scale = 0.02 + Math.random() * 0.08;

      asteroids.push({
        position: new THREE.Vector3(x, y, z),
        rotation: new THREE.Euler(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        ),
        scale: new THREE.Vector3(scale, scale, scale),
        // Each asteroid orbits at slightly different speeds
        speed: (Math.random() * 0.005 + 0.002) * (Math.random() > 0.5 ? 1 : 0.9),
      });
    }
    return { dummy, asteroids };
  }, []);

  useMemo(() => {
    if (!meshRef.current) return;
    for (let i = 0; i < count; i++) {
      const { position, rotation, scale } = asteroids[i];
      dummy.position.copy(position);
      dummy.rotation.copy(rotation);
      dummy.scale.copy(scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, asteroids]);

  // Slowly rotate the entire belt
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial 
        color="#888888" 
        roughness={0.9} 
        metalness={0.1}
      />
    </instancedMesh>
  );
}

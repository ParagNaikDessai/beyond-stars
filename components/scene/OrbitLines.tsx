import { useMemo } from "react";
import * as THREE from "three";
import { PLANETS } from "@/lib/planets";

export default function OrbitLines() {
  const sunPos = PLANETS[0].position; // The Sun is the center of the orbits
  
  // We will create circular orbits centered around the sun's position.
  // The radius of each orbit is the distance from the Sun to the Planet.
  const orbitLines = useMemo(() => {
    const sunVector = new THREE.Vector3(...sunPos);
    
    return PLANETS.slice(1).map((planet) => { // Skip Sun
      const planetVector = new THREE.Vector3(...planet.position);
      
      // Calculate distance (radius) from Sun
      const radius = sunVector.distanceTo(planetVector);
      
      // Create a smooth circle path
      const points = [];
      const segments = 128;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        // Assume orbits are relatively flat on the XZ plane, with slight Y variance.
        // For accurate 3D drawing, we should calculate the orbit plane, but since we placed
        // planets somewhat arbitrarily, drawing a simple circle on XZ is best and elegant.
        points.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
      }
      
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      return { id: planet.id, geometry, radius };
    });
  }, [sunPos]);

  return (
    <group position={sunPos}>
      {orbitLines.map((orbit) => {
        return (
          // @ts-expect-error React 19 typings clash with three.js line element
          <line key={`orbit-${orbit.id}`} geometry={orbit.geometry}>
            <lineBasicMaterial color="#ffffff" transparent opacity={0.05} linewidth={1} />
          </line>
        );
      })}
    </group>
  );
}

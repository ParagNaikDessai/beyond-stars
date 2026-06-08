import { useFrame } from "@react-three/fiber";
import { useTexture, Sparkles, Environment } from "@react-three/drei";
import { useRef, useEffect, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { PLANETS } from "@/lib/planets";

// Scene Components
import Earth from "./Earth";
import Jupiter from "./Jupiter";
import Saturn from "./Saturn";
import StarsBackground from "./StarsBackground";
import Effects from "./Effects";
import OrbitLines from "./OrbitLines";

/* ─── Shaders ─── */
const atmosVert = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

function atmosFrag(r: number, g: number, b: number) {
  return `
    varying vec3 vNormal;
    void main() {
      float intensity = pow(0.65 - dot(vNormal, vec3(0,0,1.0)), 4.0);
      gl_FragColor = vec4(${r}, ${g}, ${b}, 1.0) * intensity * 1.5;
    }
  `;
}

const sunVert = `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const sunFrag = `
  uniform float time;
  varying vec2 vUv;
  varying vec3 vNormal;
  float rand(vec2 st) { return fract(sin(dot(st, vec2(12.9898,78.233))) * 43758.5453); }
  float noise(vec2 st) {
    vec2 i = floor(st); vec2 f = fract(st);
    float a = rand(i); float b = rand(i + vec2(1,0));
    float c = rand(i + vec2(0,1)); float d = rand(i + vec2(1,1));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;
  }
  void main() {
    vec2 pos = vUv * 12.0;
    float n = noise(pos + time*0.06)*0.5 + noise(pos*2.0 - time*0.1)*0.25;
    vec3 color = mix(vec3(0.8, 0.05, 0.0), vec3(1.0, 0.4, 0.0), n);
    float fresnel = pow(1.0 - dot(vNormal, vec3(0,0,1)), 1.5);
    gl_FragColor = vec4(color + vec3(1.0, 0.3, 0.0) * fresnel, 1.0);
  }
`;

/* ─── Main Scene ─── */
interface Props {
  activePlanet: number;
  isTransitioning: boolean;
  onTransitionEnd: () => void;
}

export default function SolarScene({ activePlanet, isTransitioning, onTransitionEnd }: Props) {
  const sunRef = useRef<THREE.Mesh>(null!);
  const mercuryRef = useRef<THREE.Mesh>(null!);
  const venusRef = useRef<THREE.Mesh>(null!);
  const marsRef = useRef<THREE.Mesh>(null!);
  const uranusRef = useRef<THREE.Mesh>(null!);
  const neptuneRef = useRef<THREE.Mesh>(null!);

  const sunUniforms = useMemo(() => ({ time: { value: 0 } }), []);

  // Camera targets
  const cameraTarget = useRef({ x: -1.5, y: 1.5, z: 7 });
  const lookAtTarget = useRef({ x: 3, y: -0.2, z: -2 });

  // Textures
  const [
    sunMap, mercuryMap, venusSurfaceMap, venusAtmosMap, earthDayMap, earthCloudMap, earthNightMap, 
    earthNormalMap, earthSpecularMap, moonMap, marsMap, jupiterMap, saturnMap, saturnRingMap, 
    uranusMap, neptuneMap, starmapMap
  ] = useTexture([
    "/textures/sun.jpg", "/textures/mercury.jpg", "/textures/venus_surface.jpg", "/textures/venus_atmosphere.jpg", 
    "/textures/earth_daymap.jpg", "/textures/earth_clouds.jpg", "/textures/earth_nightmap.jpg", 
    "/textures/earth_normal.jpg", "/textures/earth_specular.jpg", "/textures/moon.jpg", "/textures/mars.jpg",
    "/textures/jupiter.jpg", "/textures/saturn.jpg", "/textures/saturn_ring.png", 
    "/textures/uranus.jpg", "/textures/neptune.jpg", "/textures/starmap.jpg"
  ]);

  useMemo(() => {
    [sunMap, mercuryMap, venusSurfaceMap, venusAtmosMap, earthDayMap, earthCloudMap, earthNightMap, 
     earthNormalMap, earthSpecularMap, moonMap, marsMap, jupiterMap, saturnMap, saturnRingMap, uranusMap, neptuneMap]
     .forEach(tex => { if (tex) tex.colorSpace = THREE.SRGBColorSpace; });
  }, [sunMap, mercuryMap, venusSurfaceMap, venusAtmosMap, earthDayMap, earthCloudMap, earthNightMap, earthNormalMap, earthSpecularMap, moonMap, marsMap, jupiterMap, saturnMap, saturnRingMap, uranusMap, neptuneMap]);

  // Animate camera on planet change
  useEffect(() => {
    const planet = PLANETS[activePlanet];
    gsap.to(cameraTarget.current, {
      x: planet.cameraPosition[0],
      y: planet.cameraPosition[1],
      z: planet.cameraPosition[2],
      duration: 2.5,
      ease: "power3.inOut",
      onComplete: onTransitionEnd,
    });
    gsap.to(lookAtTarget.current, {
      x: planet.cameraLookAt[0],
      y: planet.cameraLookAt[1],
      z: planet.cameraLookAt[2],
      duration: 2.5,
      ease: "power3.inOut",
    });
  }, [activePlanet, onTransitionEnd]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    sunUniforms.time.value = t;

    if (sunRef.current) sunRef.current.rotation.y = t * 0.005;
    if (mercuryRef.current) mercuryRef.current.rotation.y = t * 0.01;
    if (venusRef.current) venusRef.current.rotation.y = t * -0.008;
    if (marsRef.current) marsRef.current.rotation.y = t * 0.015;
    if (uranusRef.current) uranusRef.current.rotation.y = t * -0.02;
    if (neptuneRef.current) neptuneRef.current.rotation.y = t * 0.03;

    // Mouse parallax
    const mx = state.pointer.x * 0.3;
    const my = state.pointer.y * 0.2;

    state.camera.position.set(
      cameraTarget.current.x + mx,
      cameraTarget.current.y + my,
      cameraTarget.current.z
    );

    const look = new THREE.Vector3(
      lookAtTarget.current.x + mx * 0.1,
      lookAtTarget.current.y + my * 0.1,
      lookAtTarget.current.z
    );
    state.camera.lookAt(look);
  });

  const P = PLANETS;

  return (
    <>
      <ambientLight intensity={0.1} />
      <directionalLight position={[-20, 5, 10]} intensity={4} color="#fff0dd" />
      <pointLight position={P[0].position} intensity={3500} distance={300} decay={1.5} color="#ffaa00" />

      {/* Orbit Lines */}
      <OrbitLines />

      {/* SUN */}
      <group position={P[0].position}>
        <mesh ref={sunRef}>
          <sphereGeometry args={[P[0].size, 128, 128]} />
          <meshPhysicalMaterial 
            map={sunMap || undefined} 
            emissiveMap={sunMap || undefined} 
            emissive="#ffffff" 
            emissiveIntensity={2.5} 
            roughness={1} 
            metalness={0} 
          />
        </mesh>
        {/* Glow Layers */}
        <mesh>
          <sphereGeometry args={[P[0].size * 1.05, 32, 32]} />
          <meshBasicMaterial color="#ff5500" transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[0].size * 1.15, 32, 32]} />
          <meshBasicMaterial color="#ffaa00" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* MERCURY */}
      <group position={P[1].position}>
        <mesh ref={mercuryRef}>
          <sphereGeometry args={[P[1].size, 128, 128]} />
          <meshPhysicalMaterial map={mercuryMap || undefined} color={mercuryMap ? "#ffffff" : "#555555"} roughness={0.9} metalness={0.1} />
        </mesh>
      </group>

      {/* VENUS */}
      <group position={P[2].position}>
        <mesh ref={venusRef}>
          <sphereGeometry args={[P[2].size, 128, 128]} />
          <meshPhysicalMaterial map={venusSurfaceMap || undefined} color={venusSurfaceMap ? "#ffffff" : "#c27d38"} roughness={0.9} metalness={0.1} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[2].size * 1.03, 64, 64]} />
          <meshPhysicalMaterial map={venusAtmosMap || undefined} color={venusAtmosMap ? "#ffffff" : "#e5a352"} transparent opacity={0.6} depthWrite={false} roughness={1} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[2].size * 1.08, 64, 64]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[2].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* EARTH */}
      <Earth 
        planet={P[3]} 
        dayMap={earthDayMap} nightMap={earthNightMap} cloudMap={earthCloudMap} 
        normalMap={earthNormalMap} specularMap={earthSpecularMap} 
        atmosVert={atmosVert} atmosFrag={atmosFrag} 
      />

      {/* MARS */}
      <group position={P[4].position}>
        <mesh ref={marsRef}>
          <sphereGeometry args={[P[4].size, 128, 128]} />
          <meshPhysicalMaterial map={marsMap || undefined} color={marsMap ? "#ffffff" : "#a83b0c"} roughness={0.9} metalness={0.1} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[4].size * 1.06, 64, 64]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[4].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* JUPITER */}
      <Jupiter planet={P[5]} texture={jupiterMap} atmosVert={atmosVert} atmosFrag={atmosFrag} />

      {/* SATURN */}
      <Saturn planet={P[6]} texture={saturnMap} ringTexture={saturnRingMap} atmosVert={atmosVert} atmosFrag={atmosFrag} />

      {/* URANUS */}
      <group position={P[7].position}>
        <mesh ref={uranusRef}>
          <sphereGeometry args={[P[7].size, 128, 128]} />
          <meshPhysicalMaterial map={uranusMap || undefined} color={uranusMap ? "#ffffff" : "#8ab5b5"} roughness={0.9} metalness={0} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[7].size * 1.03, 64, 64]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[7].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* NEPTUNE */}
      <group position={P[8].position}>
        <mesh ref={neptuneRef}>
          <sphereGeometry args={[P[8].size, 128, 128]} />
          <meshPhysicalMaterial map={neptuneMap || undefined} color={neptuneMap ? "#ffffff" : "#12254a"} roughness={0.9} metalness={0} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[8].size * 1.03, 64, 64]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[8].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* Stars & Postprocessing */}
      <StarsBackground starMap={starmapMap} />
      <Effects />
    </>
  );
}

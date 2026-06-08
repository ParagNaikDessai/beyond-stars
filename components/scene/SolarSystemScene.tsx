"use client";

import { useFrame } from "@react-three/fiber";
import { Stars, Sparkles } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useRef, useEffect, useState, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { PLANETS } from "@/lib/planets";

import { useTexture } from "@react-three/drei";




/* ─── Atmosphere Shader ─── */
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

/* ─── Sun Shader ─── */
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
    vec2 pos = vUv * 8.0;
    float n = noise(pos + time*0.04)*0.5 + noise(pos*2.0 - time*0.08)*0.25;
    vec3 color = mix(vec3(1.0,0.1,0.0), vec3(1.0,0.6,0.1), n);
    float fresnel = pow(1.0 - dot(vNormal, vec3(0,0,1)), 1.5);
    gl_FragColor = vec4(color + vec3(1.0,0.3,0.0)*fresnel, 1.0);
  }
`;

/* ─── Main Scene ─── */
interface Props {
  activePlanet: number;
  isTransitioning: boolean;
  onTransitionEnd: () => void;
}

export default function SolarSystemScene({ activePlanet, isTransitioning, onTransitionEnd }: Props) {
  const sunRef = useRef<THREE.Mesh>(null!);
  const mercuryRef = useRef<THREE.Mesh>(null!);
  const venusRef = useRef<THREE.Mesh>(null!);
  const earthRef = useRef<THREE.Mesh>(null!);
  const cloudsRef = useRef<THREE.Mesh>(null!);
  const marsRef = useRef<THREE.Mesh>(null!);
  const jupiterRef = useRef<THREE.Mesh>(null!);
  const saturnRef = useRef<THREE.Mesh>(null!);
  const uranusRef = useRef<THREE.Mesh>(null!);
  const neptuneRef = useRef<THREE.Mesh>(null!);

  const sunUniforms = useMemo(() => ({ time: { value: 0 } }), []);

  // Camera animation targets
  const cameraTarget = useRef({ x: -1.5, y: 1.5, z: 7 });
  const lookAtTarget = useRef({ x: 3, y: -0.2, z: -2 });

  // Textures
  const [
    mercuryMap,
    venusSurfaceMap,
    venusAtmosMap,
    earthDayMap,
    earthCloudMap,
    earthNightMap,
    earthNormalMap,
    earthSpecularMap,
    moonMap,
    jupiterMap,
    saturnMap,
    saturnRingMap,
    uranusMap,
    neptuneMap
  ] = useTexture([
    "/textures/mercury.jpg",
    "/textures/venus_surface.jpg",
    "/textures/venus_atmosphere.jpg",
    "/textures/earth_daymap.jpg",
    "/textures/earth_clouds.jpg",
    "/textures/earth_nightmap.jpg",
    "/textures/earth_normal.jpg",
    "/textures/earth_specular.jpg",
    "/textures/moon.jpg",
    "/textures/jupiter.jpg",
    "/textures/saturn.jpg",
    "/textures/saturn_ring.png",
    "/textures/uranus.jpg",
    "/textures/neptune.jpg"
  ]);

  // Set color spaces
  useMemo(() => {
    [mercuryMap, venusSurfaceMap, venusAtmosMap, earthDayMap, earthCloudMap, earthNightMap, earthNormalMap, earthSpecularMap, moonMap, jupiterMap, saturnMap, saturnRingMap, uranusMap, neptuneMap].forEach(tex => {
      if (tex) tex.colorSpace = THREE.SRGBColorSpace;
    });
  }, [mercuryMap, venusSurfaceMap, venusAtmosMap, earthDayMap, earthCloudMap, earthNightMap, earthNormalMap, earthSpecularMap, moonMap, jupiterMap, saturnMap, saturnRingMap, uranusMap, neptuneMap]);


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

    // Planet rotations
    if (sunRef.current) sunRef.current.rotation.y = t * 0.005;
    if (mercuryRef.current) mercuryRef.current.rotation.y = t * 0.01;
    if (venusRef.current) venusRef.current.rotation.y = t * -0.008;
    if (earthRef.current) earthRef.current.rotation.y = t * 0.015;
    if (cloudsRef.current) cloudsRef.current.rotation.y = t * 0.02;
    if (marsRef.current) marsRef.current.rotation.y = t * 0.015;
    if (jupiterRef.current) jupiterRef.current.rotation.y = t * 0.04;
    if (saturnRef.current) saturnRef.current.rotation.y = t * 0.03;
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
      <ambientLight intensity={0.08} />
      <directionalLight position={[-20, 5, 10]} intensity={1.8} color="#ffeedd" />
      <pointLight position={P[0].position} intensity={800} distance={120} decay={2} color="#ffaa00" />

      {/* ═══ SUN ═══ */}
      <group position={P[0].position}>
        <mesh ref={sunRef}>
          <sphereGeometry args={[P[0].size, 64, 64]} />
          <shaderMaterial vertexShader={sunVert} fragmentShader={sunFrag} uniforms={sunUniforms} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[0].size * 1.08, 32, 32]} />
          <meshBasicMaterial color="#ff6600" transparent opacity={0.25} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[0].size * 1.25, 32, 32]} />
          <meshBasicMaterial color="#ffaa00" transparent opacity={0.1} blending={THREE.AdditiveBlending} />
        </mesh>
        <Sparkles count={1500} scale={20} size={15} color="#ffaa00" speed={4} opacity={0.7} />
      </group>

      {/* ═══ MERCURY ═══ */}
      <group position={P[1].position}>
        <mesh ref={mercuryRef}>
          <sphereGeometry args={[P[1].size, 32, 32]} />
          <meshStandardMaterial map={mercuryMap || undefined} color={mercuryMap ? "#ffffff" : "#555555"} roughness={0.9} />
        </mesh>
      </group>

      {/* ═══ VENUS ═══ */}
      <group position={P[2].position}>
        <mesh ref={venusRef}>
          <sphereGeometry args={[P[2].size, 32, 32]} />
          <meshStandardMaterial map={venusSurfaceMap || undefined} color={venusSurfaceMap ? "#ffffff" : "#c27d38"} roughness={0.9} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[2].size * 1.03, 32, 32]} />
          <meshStandardMaterial map={venusAtmosMap || undefined} color={venusAtmosMap ? "#ffffff" : "#e5a352"} transparent opacity={0.6} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[2].size * 1.08, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[2].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* ═══ EARTH ═══ */}
      <group position={P[3].position}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[P[3].size, 64, 64]} />
          <meshStandardMaterial
            map={earthDayMap || undefined}
            emissiveMap={earthNightMap || undefined}
            emissive={earthNightMap ? "#ffcc88" : "#000000"}
            emissiveIntensity={earthNightMap ? 1.5 : 0}
            normalMap={earthNormalMap || undefined}
            roughnessMap={earthSpecularMap || undefined}
            color={earthDayMap ? "#ffffff" : "#0a2a5c"}
            roughness={0.7}
            metalness={0.1}
          />
        </mesh>
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[P[3].size * 1.015, 64, 64]} />
          <meshStandardMaterial map={earthCloudMap || undefined} transparent opacity={earthCloudMap ? 0.5 : 0.15} color="#ffffff" depthWrite={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[3].size * 1.06, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[3].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
        {/* Moon */}
        <mesh position={[4, 1.2, -1.5]}>
          <sphereGeometry args={[0.35, 32, 32]} />
          <meshStandardMaterial map={moonMap || undefined} color={moonMap ? "#ffffff" : "#888888"} roughness={0.9} />
        </mesh>
      </group>

      {/* ═══ MARS ═══ */}
      <group position={P[4].position}>
        <mesh ref={marsRef}>
          <sphereGeometry args={[P[4].size, 32, 32]} />
          <meshStandardMaterial color="#a83b0c" roughness={0.9} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[4].size * 1.06, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[4].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
        <Sparkles count={200} scale={4} size={2} color="#d6680b" speed={1} opacity={0.3} />
      </group>

      {/* ═══ JUPITER ═══ */}
      <group position={P[5].position}>
        <mesh ref={jupiterRef}>
          <sphereGeometry args={[P[5].size, 64, 64]} />
          <meshStandardMaterial map={jupiterMap || undefined} color={jupiterMap ? "#ffffff" : "#8a5e2a"} roughness={0.7} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[5].size * 1.02, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[5].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* ═══ SATURN ═══ */}
      <group position={P[6].position}>
        <mesh ref={saturnRef}>
          <sphereGeometry args={[P[6].size, 64, 64]} />
          <meshStandardMaterial map={saturnMap || undefined} color={saturnMap ? "#ffffff" : "#b89a72"} roughness={0.5} />
        </mesh>
        <mesh rotation={[-Math.PI / 2.2, 0, 0]}>
          <ringGeometry args={[P[6].size * 1.3, P[6].size * 2.5, 128]} />
          <meshStandardMaterial map={saturnRingMap || undefined} color={saturnRingMap ? "#ffffff" : "#d1be9b"} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[6].size * 1.02, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[6].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
        <Sparkles count={2000} scale={16} size={2} color="#ffffff" speed={0.1} opacity={0.5} />
      </group>

      {/* ═══ URANUS ═══ */}
      <group position={P[7].position}>
        <mesh ref={uranusRef}>
          <sphereGeometry args={[P[7].size, 32, 32]} />
          <meshStandardMaterial map={uranusMap || undefined} color={uranusMap ? "#ffffff" : "#8ab5b5"} roughness={0.4} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[7].size * 1.03, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[7].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* ═══ NEPTUNE ═══ */}
      <group position={P[8].position}>
        <mesh ref={neptuneRef}>
          <sphereGeometry args={[P[8].size, 32, 32]} />
          <meshStandardMaterial map={neptuneMap || undefined} color={neptuneMap ? "#ffffff" : "#12254a"} roughness={0.3} />
        </mesh>
        <mesh>
          <sphereGeometry args={[P[8].size * 1.03, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(...P[8].atmosphereColor)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* ═══ STARS ═══ */}
      <Stars radius={100} depth={50} count={8000} factor={4} saturation={0} fade speed={0.2} />
      <Stars radius={300} depth={200} count={15000} factor={7} saturation={0.5} fade speed={0.05} />

      {/* ═══ DEEP SPACE SPARKLES ═══ */}
      <group position={[10, 5, -30]}>
        <Sparkles count={5000} scale={80} size={2} color="#99aaff" speed={0.02} opacity={0.6} />
      </group>

      {/* ═══ POSTPROCESSING ═══ */}
      <EffectComposer multisampling={4}>
        <Bloom luminanceThreshold={0.15} luminanceSmoothing={0.9} intensity={1.8} mipmapBlur />
        <Noise opacity={0.03} blendFunction={BlendFunction.OVERLAY} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
}

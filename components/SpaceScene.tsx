"use client";

import { useFrame } from "@react-three/fiber";
import { Stars, Sparkles } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useRef, useEffect, useState, useMemo } from "react";
import * as THREE from "three";

// ─── Texture Loader ───

function useSafeTexture(url: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    new THREE.TextureLoader().load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      },
      undefined,
      () => { /* silently skip missing textures */ }
    );
  }, [url]);
  return texture;
}

// ─── Atmosphere Shader ───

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

// ─── Sun Shader ───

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

// ─── Main Scene ───

export default function SpaceScene({ scrollData }: { scrollData: { progress: number } }) {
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
  const galaxyRef = useRef<THREE.Group>(null!);

  const sunUniforms = useMemo(() => ({ time: { value: 0 } }), []);

  // Local textures (from download script)
  const sunMap = useSafeTexture("/textures/sun.jpg");
  const mercuryMap = useSafeTexture("/textures/mercury.jpg");
  const venusSurfaceMap = useSafeTexture("/textures/venus_surface.jpg");
  const venusAtmosMap = useSafeTexture("/textures/venus_atmosphere.jpg");
  const earthDayMap = useSafeTexture("/textures/earth_daymap.jpg");
  const earthCloudMap = useSafeTexture("/textures/earth_clouds.jpg");
  const earthNightMap = useSafeTexture("/textures/earth_nightmap.jpg");
  const earthNormalMap = useSafeTexture("/textures/earth_normal.jpg");
  const earthSpecularMap = useSafeTexture("/textures/earth_specular.jpg");
  const moonMap = useSafeTexture("/textures/moon.jpg");
  const jupiterMap = useSafeTexture("/textures/jupiter.jpg");
  const saturnMap = useSafeTexture("/textures/saturn.jpg");
  const saturnRingMap = useSafeTexture("/textures/saturn_ring.png");
  const uranusMap = useSafeTexture("/textures/uranus.jpg");
  const neptuneMap = useSafeTexture("/textures/neptune.jpg");

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    sunUniforms.time.value = t;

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
    if (galaxyRef.current) galaxyRef.current.rotation.y = t * 0.002;

    // Camera
    const progress = scrollData.progress;
    const targetZ = THREE.MathUtils.lerp(8, -600, progress);
    const curveX = Math.sin(progress * Math.PI * 6) * 5;
    const curveY = Math.cos(progress * Math.PI * 6) * 2;

    state.camera.position.lerp(
      new THREE.Vector3(
        curveX + state.mouse.x * 1.5,
        curveY + state.mouse.y * 1.5,
        targetZ
      ),
      0.015
    );

    const tilt = Math.sin(progress * Math.PI * 3) * 0.08;
    state.camera.rotation.z = THREE.MathUtils.lerp(state.camera.rotation.z, tilt, 0.02);

    // Jupiter vibration
    if (targetZ < -190 && targetZ > -250) {
      state.camera.position.x += (Math.random() - 0.5) * 0.02;
      state.camera.position.y += (Math.random() - 0.5) * 0.02;
    }

    state.camera.lookAt(curveX * 0.1, curveY * 0.1, state.camera.position.z - 30);
  });

  return (
    <>
      <ambientLight intensity={0.05} />
      <directionalLight position={[0, 0, 1]} intensity={1.5} color="#ffeedd" />
      <pointLight position={[3, 0, 0]} intensity={500} distance={100} decay={2} color="#ffaa00" />

      {/* ═══ SUN z=0 ═══ */}
      <group position={[3, 0, 0]}>
        <mesh ref={sunRef}>
          <sphereGeometry args={[6, 64, 64]} />
          <shaderMaterial vertexShader={sunVert} fragmentShader={sunFrag} uniforms={sunUniforms} />
        </mesh>
        <mesh>
          <sphereGeometry args={[6.5, 32, 32]} />
          <meshBasicMaterial color="#ff6600" transparent opacity={0.25} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh>
          <sphereGeometry args={[7.5, 32, 32]} />
          <meshBasicMaterial color="#ffaa00" transparent opacity={0.1} blending={THREE.AdditiveBlending} />
        </mesh>
        <Sparkles count={1500} scale={20} size={15} color="#ffaa00" speed={4} opacity={0.7} />
      </group>

      {/* ═══ MERCURY z=-50 ═══ */}
      <group position={[-3.5, -2, -50]}>
        <mesh ref={mercuryRef}>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshStandardMaterial map={mercuryMap || undefined} color={mercuryMap ? "#ffffff" : "#555555"} roughness={0.9} />
        </mesh>
      </group>

      {/* ═══ VENUS z=-100 ═══ */}
      <group position={[4, 1.5, -100]}>
        <mesh ref={venusRef}>
          <sphereGeometry args={[1.5, 32, 32]} />
          <meshStandardMaterial map={venusSurfaceMap || undefined} color={venusSurfaceMap ? "#ffffff" : "#c27d38"} roughness={0.9} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.55, 32, 32]} />
          <meshStandardMaterial map={venusAtmosMap || undefined} color={venusAtmosMap ? "#ffffff" : "#e5a352"} transparent opacity={0.6} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.65, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(0.9, 0.6, 0.1)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* ═══ EARTH z=-150 ═══ */}
      <group position={[-4, 0, -150]}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[1.6, 64, 64]} />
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
        {/* Clouds */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[1.62, 64, 64]} />
          <meshStandardMaterial
            map={earthCloudMap || undefined}
            transparent
            opacity={earthCloudMap ? 0.5 : 0.15}
            color="#ffffff"
            depthWrite={false}
          />
        </mesh>
        {/* Atmosphere */}
        <mesh>
          <sphereGeometry args={[1.72, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(0.2, 0.5, 1.0)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
        {/* Moon */}
        <mesh position={[4, 1.5, -2]}>
          <sphereGeometry args={[0.4, 32, 32]} />
          <meshStandardMaterial map={moonMap || undefined} color={moonMap ? "#ffffff" : "#888888"} roughness={0.9} />
        </mesh>
      </group>

      {/* ═══ MARS z=-200 ═══ */}
      <group position={[3.5, -2, -200]}>
        <mesh ref={marsRef}>
          <sphereGeometry args={[1.2, 32, 32]} />
          <meshStandardMaterial color="#a83b0c" roughness={0.9} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.25, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(0.8, 0.3, 0.05)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
        <Sparkles count={300} scale={5} size={3} color="#d6680b" speed={1} opacity={0.3} />
      </group>

      {/* ═══ JUPITER z=-260 ═══ */}
      <group position={[-8, 4, -260]}>
        <mesh ref={jupiterRef}>
          <sphereGeometry args={[7, 64, 64]} />
          <meshStandardMaterial map={jupiterMap || undefined} color={jupiterMap ? "#ffffff" : "#8a5e2a"} roughness={0.7} />
        </mesh>
        <mesh>
          <sphereGeometry args={[7.15, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(0.7, 0.4, 0.1)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* ═══ SATURN z=-320 ═══ */}
      <group position={[6, -1.5, -320]}>
        <mesh ref={saturnRef}>
          <sphereGeometry args={[5, 64, 64]} />
          <meshStandardMaterial map={saturnMap || undefined} color={saturnMap ? "#ffffff" : "#b89a72"} roughness={0.5} />
        </mesh>
        <mesh rotation={[-Math.PI / 2.2, 0, 0]}>
          <ringGeometry args={[6, 12, 128]} />
          <meshStandardMaterial map={saturnRingMap || undefined} color={saturnRingMap ? "#ffffff" : "#d1be9b"} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <sphereGeometry args={[5.1, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(0.8, 0.65, 0.3)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
        <Sparkles count={3000} scale={20} size={2} color="#ffffff" speed={0.1} opacity={0.6} />
      </group>

      {/* ═══ URANUS z=-380 ═══ */}
      <group position={[-5, 2, -380]}>
        <mesh ref={uranusRef}>
          <sphereGeometry args={[3.5, 32, 32]} />
          <meshStandardMaterial map={uranusMap || undefined} color={uranusMap ? "#ffffff" : "#8ab5b5"} roughness={0.4} />
        </mesh>
        <mesh>
          <sphereGeometry args={[3.6, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(0.4, 0.7, 0.7)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* ═══ NEPTUNE z=-440 ═══ */}
      <group position={[4.5, 0, -440]}>
        <mesh ref={neptuneRef}>
          <sphereGeometry args={[3.5, 32, 32]} />
          <meshStandardMaterial map={neptuneMap || undefined} color={neptuneMap ? "#ffffff" : "#12254a"} roughness={0.3} />
        </mesh>
        <mesh>
          <sphereGeometry args={[3.6, 32, 32]} />
          <shaderMaterial vertexShader={atmosVert} fragmentShader={atmosFrag(0.1, 0.2, 0.8)} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* ═══ KUIPER BELT z=-500 ═══ */}
      <group position={[0, 0, -500]}>
        <Sparkles count={10000} scale={80} size={4} color="#666666" speed={0.02} opacity={0.4} />
      </group>

      {/* ═══ GALAXY z=-600 ═══ */}
      <group position={[0, 0, -600]} ref={galaxyRef}>
        <Sparkles count={15000} scale={120} size={2} color="#99aaff" speed={0.02} opacity={0.9} />
        <Sparkles count={5000} scale={60} size={5} color="#ffffff" speed={0.05} opacity={1} />
      </group>

      <Stars radius={100} depth={50} count={8000} factor={4} saturation={0} fade speed={0.2} />
      <Stars radius={300} depth={200} count={15000} factor={7} saturation={0.5} fade speed={0.05} />

      <EffectComposer multisampling={4}>
        <Bloom 
          luminanceThreshold={0.2} 
          luminanceSmoothing={0.9} 
          intensity={1.5} 
          mipmapBlur 
        />
        <Noise opacity={0.035} blendFunction={BlendFunction.OVERLAY} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
}

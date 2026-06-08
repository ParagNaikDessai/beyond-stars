import { useFrame } from "@react-three/fiber";
import { useTexture, OrbitControls, Html } from "@react-three/drei";
import { useRef, useMemo } from "react";
import * as THREE from "three";

// Scene components
import Sun from "./Sun";
import CameraRig from "./CameraRig";
import Effects from "./Effects";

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

/* ─── Real Solar System Layout ───
   Sun at CENTER [0, 0, 0]
   Planets at realistic orbital radii
   ─────────────────────────────────── */
// Real scientific orbital tilts (inclination) and Longitude of Ascending Node in radians
const SOLAR_SYSTEM = {
  sun:     { pos: [0, 0, 0] as [number, number, number], size: 4 },
  mercury: { pos: [6, 0, 0] as [number, number, number], size: 0.35, i: 0.122, node: 0.843 },
  venus:   { pos: [9, 0, 0] as [number, number, number], size: 0.65, i: 0.059, node: 1.338 },
  earth:   { pos: [12, 0, 0] as [number, number, number], size: 1.8, i: 0, node: 0 },
  mars:    { pos: [16, 0, 0] as [number, number, number], size: 0.5, i: 0.032, node: 0.865 },
  jupiter: { pos: [24, 0, 0] as [number, number, number], size: 2.8, i: 0.023, node: 1.753 },
  saturn:  { pos: [34, 0, 0] as [number, number, number], size: 2.2, i: 0.043, node: 1.984 },
  uranus:  { pos: [44, 0, 0] as [number, number, number], size: 1.4, i: 0.013, node: 1.291 },
  neptune: { pos: [54, 0, 0] as [number, number, number], size: 1.3, i: 0.031, node: 2.300 },
  pluto:   { pos: [64, 0, 0] as [number, number, number], size: 0.3, i: 0.299, node: 1.925 },
};

/* ─── Main Scene ─── */
interface Props {
  phase: "journey" | "transition" | "solar";
  activePlanetIndex: number;
  onTransitionEnd: () => void;
}

export default function MainScene({ phase, activePlanetIndex, onTransitionEnd }: Props) {
  const earthRef = useRef<THREE.Mesh>(null!);
  const earthOrbitRef = useRef<THREE.Group>(null!);
  const earthPosRef = useRef<THREE.Group>(null!);
  const cloudsRef = useRef<THREE.Mesh>(null!);
  const moonRef = useRef<THREE.Mesh>(null!);
  const starsRef = useRef<THREE.Mesh>(null!);

  const mercuryOrbit = useRef<THREE.Group>(null!);
  const venusOrbit = useRef<THREE.Group>(null!);
  const marsOrbit = useRef<THREE.Group>(null!);
  const jupiterOrbit = useRef<THREE.Group>(null!);
  const saturnOrbit = useRef<THREE.Group>(null!);
  const uranusOrbit = useRef<THREE.Group>(null!);
  const neptuneOrbit = useRef<THREE.Group>(null!);
  const plutoOrbit = useRef<THREE.Group>(null!);

  const mercuryPosRef = useRef<THREE.Group>(null!);
  const venusPosRef = useRef<THREE.Group>(null!);
  const marsPosRef = useRef<THREE.Group>(null!);
  const jupiterPosRef = useRef<THREE.Group>(null!);
  const saturnPosRef = useRef<THREE.Group>(null!);
  const uranusPosRef = useRef<THREE.Group>(null!);
  const neptunePosRef = useRef<THREE.Group>(null!);
  const plutoPosRef = useRef<THREE.Group>(null!);

  // Load ALL textures in one batch
  const [
    sunMap, earthDayMap, earthCloudMap, earthNightMap,
    earthNormalMap, earthSpecularMap, moonMap, starmapMap,
    mercuryMap, venusSurfaceMap, venusAtmosMap, marsMap,
    jupiterMap, saturnMap, saturnRingMap, uranusMap, neptuneMap
  ] = useTexture([
    "/textures/sun.jpg", "/textures/earth_daymap.jpg", "/textures/earth_clouds.jpg",
    "/textures/earth_nightmap.jpg", "/textures/earth_normal.jpg", "/textures/earth_specular.jpg",
    "/textures/moon.jpg", "/textures/starmap.jpg",
    "/textures/mercury.jpg", "/textures/venus_surface.jpg", "/textures/venus_atmosphere.jpg",
    "/textures/mars.jpg", "/textures/jupiter.jpg", "/textures/saturn.jpg",
    "/textures/saturn_ring.png", "/textures/uranus.jpg", "/textures/neptune.jpg"
  ]);

  useMemo(() => {
    [sunMap, earthDayMap, earthCloudMap, earthNightMap, earthNormalMap, earthSpecularMap,
     moonMap, starmapMap, mercuryMap, venusSurfaceMap, venusAtmosMap, marsMap,
     jupiterMap, saturnMap, saturnRingMap, uranusMap, neptuneMap]
      .forEach(tex => { if (tex) tex.colorSpace = THREE.SRGBColorSpace; });
  }, [sunMap, earthDayMap, earthCloudMap, earthNightMap, earthNormalMap, earthSpecularMap,
      moonMap, starmapMap, mercuryMap, venusSurfaceMap, venusAtmosMap, marsMap,
      jupiterMap, saturnMap, saturnRingMap, uranusMap, neptuneMap]);

  const S = SOLAR_SYSTEM;

  // Animation loop
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (earthRef.current) earthRef.current.rotation.y = t * 0.02;
    if (cloudsRef.current) cloudsRef.current.rotation.y = t * 0.025;
    
    // Orbital motion (pause in journey mode to focus on planet)
    const speedMultiplier = phase === "solar" ? 1 : 0; 
    
    // Fixed initial angles so they aren't in a straight line
    if (mercuryOrbit.current) mercuryOrbit.current.rotation.y = 1.2 + (t * 0.04) * speedMultiplier;
    if (venusOrbit.current) venusOrbit.current.rotation.y = 3.4 + (t * 0.015) * speedMultiplier;
    if (earthOrbitRef.current) earthOrbitRef.current.rotation.y = 0 + (t * 0.01) * speedMultiplier;
    if (marsOrbit.current) marsOrbit.current.rotation.y = 5.1 + (t * 0.008) * speedMultiplier;
    if (jupiterOrbit.current) jupiterOrbit.current.rotation.y = 0.8 + (t * 0.002) * speedMultiplier;
    if (saturnOrbit.current) saturnOrbit.current.rotation.y = 2.2 + (t * 0.0009) * speedMultiplier;
    if (uranusOrbit.current) uranusOrbit.current.rotation.y = 4.1 + (t * 0.0004) * speedMultiplier;
    if (neptuneOrbit.current) neptuneOrbit.current.rotation.y = 5.8 + (t * 0.0001) * speedMultiplier;
    if (plutoOrbit.current) plutoOrbit.current.rotation.y = 2.5 + (t * 0.00005) * speedMultiplier;

    if (moonRef.current) {
      // Moon orbits Earth
      const earthPos = S.earth.pos;
      moonRef.current.position.x = earthPos[0] + Math.cos(t * 0.1) * 3.5;
      moonRef.current.position.z = earthPos[2] + Math.sin(t * 0.1) * 3.5;
      moonRef.current.position.y = Math.sin(t * 0.05) * 0.3;
      moonRef.current.rotation.y = t * 0.05;
    }
    if (starsRef.current) starsRef.current.rotation.y = t * 0.0001;
  });

  const showSolar = phase === "solar" || phase === "transition";

  // Other planets data
  const otherPlanets = [
    { name: "MERCURY", orbitRef: mercuryOrbit, posRef: mercuryPosRef, ...S.mercury, map: mercuryMap },
    { name: "VENUS",   orbitRef: venusOrbit,   posRef: venusPosRef,   ...S.venus,   map: venusSurfaceMap },
    { name: "MARS",    orbitRef: marsOrbit,    posRef: marsPosRef,    ...S.mars,    map: marsMap },
    { name: "JUPITER", orbitRef: jupiterOrbit, posRef: jupiterPosRef, ...S.jupiter, map: jupiterMap },
    { name: "SATURN",  orbitRef: saturnOrbit,  posRef: saturnPosRef,  ...S.saturn,  map: saturnMap },
    { name: "URANUS",  orbitRef: uranusOrbit,  posRef: uranusPosRef,  ...S.uranus,  map: uranusMap },
    { name: "NEPTUNE", orbitRef: neptuneOrbit, posRef: neptunePosRef, ...S.neptune, map: neptuneMap },
    { name: "PLUTO",   orbitRef: plutoOrbit,   posRef: plutoPosRef,   ...S.pluto,   map: null, tint: "#77aadd" },
  ];

  // Ordered list of pos refs to pass to CameraRig based on activePlanetIndex
  const planetPosRefs = [
    mercuryPosRef, venusPosRef, earthPosRef, marsPosRef, 
    jupiterPosRef, saturnPosRef, uranusPosRef, neptunePosRef, plutoPosRef
  ];
  const planetSizes = [
    S.mercury.size, S.venus.size, S.earth.size, S.mars.size,
    S.jupiter.size, S.saturn.size, S.uranus.size, S.neptune.size, S.pluto.size
  ];
  const activeTargetRef = planetPosRefs[activePlanetIndex];
  const activeSize = planetSizes[activePlanetIndex];

  // All orbital radii (including Earth) for orbit lines, colored like theskylive.com
  const allOrbits = [
    { name: "mercury", radius: S.mercury.pos[0], color: "#888888", i: S.mercury.i, node: S.mercury.node },
    { name: "venus", radius: S.venus.pos[0], color: "#e3bb76", i: S.venus.i, node: S.venus.node },
    { name: "earth", radius: S.earth.pos[0], color: "#4b90ff", i: S.earth.i, node: S.earth.node },
    { name: "mars", radius: S.mars.pos[0], color: "#ff5533", i: S.mars.i, node: S.mars.node },
    { name: "jupiter", radius: S.jupiter.pos[0], color: "#d39c7e", i: S.jupiter.i, node: S.jupiter.node },
    { name: "saturn", radius: S.saturn.pos[0], color: "#ead6b8", i: S.saturn.i, node: S.saturn.node },
    { name: "uranus", radius: S.uranus.pos[0], color: "#00ffff", i: S.uranus.i, node: S.uranus.node },
    { name: "neptune", radius: S.neptune.pos[0], color: "#3a5b8b", i: S.neptune.i, node: S.neptune.node },
    { name: "pluto", radius: S.pluto.pos[0], color: "#cccccc", i: S.pluto.i, node: S.pluto.node },
  ];

  return (
    <>
      {/* Lighting — Sun is the main light source at center */}
      <ambientLight intensity={0.06} />
      <directionalLight position={[0, 5, 10]} intensity={2} color="#fff5dd" />

      {/* Camera & Controls */}
      <CameraRig 
        phase={phase} 
        activeTargetRef={activeTargetRef}
        activeSize={activeSize}
        onTransitionEnd={onTransitionEnd} 
      />
      {phase === "solar" && (
        <OrbitControls 
          makeDefault
          enablePan={false} 
          maxDistance={120} 
          minDistance={15} 
          enableDamping 
          dampingFactor={0.05} 
        />
      )}

      {/* ═══ MILKY WAY SKYBOX ═══ */}
      <mesh ref={starsRef}>
        <sphereGeometry args={[500, 64, 64]} />
        <meshBasicMaterial
          map={starmapMap || undefined}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>

      {/* ═══ SUN — CENTER OF SOLAR SYSTEM [0,0,0] ═══ */}
      <Sun position={S.sun.pos} texture={sunMap} size={S.sun.size} />

      {/* ═══ EARTH — at orbital position [12, 0, 0] ═══ */}
      <group rotation={[S.earth.i, S.earth.node, 0]}>
        <group ref={earthOrbitRef}>
          <group ref={earthPosRef} position={S.earth.pos}>
          {/* Label */}
          <Html position={[0, S.earth.size + 1.5, 0]} center distanceFactor={15}>
            <div className="planet-label" style={{ opacity: phase === 'solar' ? 1 : 0, transition: 'opacity 1s' }}>EARTH</div>
          </Html>
          {/* Earth body */}
          <mesh ref={earthRef}>
            <sphereGeometry args={[S.earth.size, 128, 128]} />
            <meshPhysicalMaterial
              map={earthDayMap || undefined}
              emissiveMap={earthNightMap || undefined}
              emissive={earthNightMap ? "#ffcc88" : "#000000"}
              emissiveIntensity={earthNightMap ? 2 : 0}
              normalMap={earthNormalMap || undefined}
              roughnessMap={earthSpecularMap || undefined}
              color={earthDayMap ? "#ffffff" : "#0a2a5c"}
              roughness={0.75}
              metalness={0.1}
              clearcoat={0.15}
              clearcoatRoughness={0.7}
            />
          </mesh>

          {/* Cloud layer */}
          <mesh ref={cloudsRef}>
            <sphereGeometry args={[S.earth.size * 1.015, 128, 128]} />
            <meshPhysicalMaterial
              map={earthCloudMap || undefined}
              transparent
              opacity={earthCloudMap ? 0.55 : 0.1}
              color="#ffffff"
              depthWrite={false}
              roughness={1}
            />
          </mesh>

          {/* Atmosphere glow */}
          <mesh>
            <sphereGeometry args={[S.earth.size * 1.06, 64, 64]} />
            <shaderMaterial
              vertexShader={atmosVert}
              fragmentShader={atmosFrag(0.3, 0.6, 1.0)}
              blending={THREE.AdditiveBlending}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* ═══ MOON — orbits Earth ═══ */}
        <mesh ref={moonRef} position={[S.earth.pos[0] + 3.5, 0, 0]}>
          <sphereGeometry args={[0.3, 64, 64]} />
          <meshPhysicalMaterial
            map={moonMap || undefined}
            color={moonMap ? "#ffffff" : "#888888"}
            roughness={0.95}
            metalness={0}
          />
        </mesh>
      </group>
      </group>

      {/* ═══ OTHER PLANETS (always visible) ═══ */}
      <group>
        {/* Orbit lines centered on Sun */}
          {allOrbits.map((orbit) => {
            const points: THREE.Vector3[] = [];
            for (let i = 0; i <= 128; i++) {
              const theta = (i / 128) * Math.PI * 2;
              points.push(new THREE.Vector3(
                Math.cos(theta) * orbit.radius,
                0,
                Math.sin(theta) * orbit.radius
              ));
            }
            const geo = new THREE.BufferGeometry().setFromPoints(points);
            return (
              <group key={`orbit-${orbit.name}`} rotation={[orbit.i, orbit.node, 0]}>
                {/* @ts-expect-error React 19 typings clash with three.js line element */}
                <line geometry={geo}>
                  <lineBasicMaterial color={orbit.color} transparent opacity={0.35} />
                </line>
              </group>
            );
          })}

          {/* Planets */}
          {otherPlanets.map((p) => (
            <group key={p.name} rotation={[p.i, p.node, 0]}>
              <group ref={p.orbitRef}>
                <group ref={p.posRef} position={p.pos}>
                  {/* HTML Label */}
                <Html position={[0, p.size + 1.5, 0]} center distanceFactor={15}>
                  <div className="planet-label" style={{ opacity: phase === 'solar' ? 1 : 0, transition: 'opacity 1s' }}>{p.name}</div>
                </Html>
                
                <mesh>
                  <sphereGeometry args={[p.size, 64, 64]} />
                  <meshPhysicalMaterial
                    map={p.map || undefined}
                    color={(p as any).tint || (p.map ? "#ffffff" : "#888888")}
                    roughness={0.9}
                    metalness={0.05}
                  />
                </mesh>

                {/* Specific additions per planet */}
                {p.name === "SATURN" && (
                  <mesh rotation={[-Math.PI / 2.2, 0, 0]}>
                    <ringGeometry args={[p.size * 1.3, p.size * 2.5, 128]} />
                    <meshPhysicalMaterial
                      map={saturnRingMap || undefined}
                      color={saturnRingMap ? "#ffffff" : "#d1be9b"}
                      transparent
                      opacity={0.85}
                      side={THREE.DoubleSide}
                      roughness={1}
                    />
                  </mesh>
                )}
                {p.name === "V E N U S" && (
                  <mesh>
                    <sphereGeometry args={[p.size * 1.04, 32, 32]} />
                    <meshPhysicalMaterial
                      map={venusAtmosMap || undefined}
                      transparent
                      opacity={0.5}
                      depthWrite={false}
                      roughness={1}
                    />
                  </mesh>
                )}
              </group>
            </group>
            </group>
          ))}
        </group>

      {/* Post-processing */}
      <Effects />
    </>
  );
}

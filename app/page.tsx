"use client";

import { Canvas } from "@react-three/fiber";
import { useProgress, Html } from "@react-three/drei";
import { useState, useEffect, useCallback, Suspense } from "react";
import gsap from "gsap";
import MainScene from "@/components/scene/MainScene";
import Navbar from "@/components/ui/Navbar";
import Hero, { PLANET_INFO } from "@/components/ui/Hero";

/* ─── Loader ─── */
function Loader() {
  const { progress, active } = useProgress();
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!active && progress === 100) setTimeout(() => setShow(false), 2000);
  }, [active, progress]);

  if (!show) return null;
  return (
    <Html center>
      <div className="loader-overlay" style={{ opacity: active ? 1 : 0 }}>
        <div className="loader-title">B E Y O N D &nbsp; S T A R S</div>
        <div className="loader-bar">
          <div className="loader-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="loader-percent">LOADING UNIVERSE // {Math.round(progress)}%</div>
      </div>
    </Html>
  );
}

/* ─── Home ─── */
export default function Home() {
  const [phase, setPhase] = useState<"journey" | "transition" | "solar">("journey");
  const [activePlanetIndex, setActivePlanetIndex] = useState(2); // Earth is index 2
  
  const activePlanet = PLANET_INFO[activePlanetIndex];

  const handleExplore = useCallback(() => {
    setPhase("transition");
  }, []);

  const handleTransitionEnd = useCallback(() => {
    setPhase("solar");
  }, []);

  const handleBackToEarth = useCallback(() => {
    setPhase("journey");
    setActivePlanetIndex(2); // Back to Earth
  }, []);

  // Wheel handling for planet exploration
  useEffect(() => {
    let accumulator = 0;
    let lastScrollTime = Date.now();
    
    const handleWheel = (e: WheelEvent) => {
      if (phase !== "journey") return;
      
      const now = Date.now();
      // Reset accumulator if user stopped scrolling for a bit
      if (now - lastScrollTime > 150) {
        accumulator = 0;
      }
      lastScrollTime = now;
      
      accumulator += e.deltaY;
      
      const threshold = 120; // Scroll amount needed to trigger jump
      
      if (accumulator > threshold) {
        setActivePlanetIndex(prev => Math.min(prev + 1, PLANET_INFO.length - 1));
        accumulator = 0; // Reset after trigger
      } else if (accumulator < -threshold) {
        setActivePlanetIndex(prev => Math.max(prev - 1, 0));
        accumulator = 0; // Reset after trigger
      }
    };
    
    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [phase]);

  // Ambient audio
  useEffect(() => {
    let audio: HTMLAudioElement | null = null;
    const startAudio = () => {
      audio = new Audio("https://cdn.pixabay.com/download/audio/2022/03/10/audio_51df9af544.mp3?filename=deep-space-111166.mp3");
      audio.loop = true;
      audio.volume = 0;
      audio.play().catch(() => {});
      gsap.to(audio, { volume: 0.15, duration: 8, ease: "power2.inOut" });
      window.removeEventListener("click", startAudio);
    };
    window.addEventListener("click", startAudio);
    return () => {
      window.removeEventListener("click", startAudio);
      if (audio) { audio.pause(); audio = null; }
    };
  }, []);

  return (
    <main className="app-root">
      {/* ═══ 3D CANVAS ═══ */}
      <div className="canvas-container">
        <Canvas
          dpr={[1, 2]}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          camera={{ fov: 45, near: 0.1, far: 2000, position: [13.2, 0.8, 5] }}
        >
          <Suspense fallback={<Loader />}>
            <MainScene phase={phase} activePlanetIndex={activePlanetIndex} onTransitionEnd={handleTransitionEnd} />
          </Suspense>
        </Canvas>
      </div>

      {/* ═══ UI OVERLAY ═══ */}
      <Navbar />
      <Hero onExplore={handleExplore} visible={phase === "journey"} activePlanet={activePlanet} />

      {/* Solar system phase UI */}
      {phase === "solar" && (
        <div className="solar-ui">
          <button className="back-btn" onClick={handleBackToEarth}>
            <span className="back-arrow">←</span>
            <span>BACK TO EARTH</span>
          </button>
          <div className="solar-hint">
            <span>🖱</span>
            <span>DRAG TO ROTATE</span>
          </div>
        </div>
      )}
    </main>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "./Navbar";
import PlanetSidebar from "./PlanetSidebar";
import PlanetInfo from "./PlanetInfo";
import BottomPlanets from "./BottomPlanets";

interface Props {
  activePlanet: number;
  onPlanetChange: (index: number) => void;
  isTransitioning: boolean;
}

export default function SolarSystemUI({ activePlanet, onPlanetChange, isTransitioning }: Props) {
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [showContent, setShowContent] = useState(true);

  // Animate content on planet change
  useEffect(() => {
    setShowContent(false);
    const timer = setTimeout(() => setShowContent(true), 600);
    return () => clearTimeout(timer);
  }, [activePlanet]);

  const toggleAudio = useCallback(() => {
    setAudioPlaying(prev => !prev);
    window.dispatchEvent(new CustomEvent("toggle-audio", { detail: { play: !audioPlaying } }));
  }, [audioPlaying]);

  return (
    <div className="solar-ui">
      <Navbar />
      
      <PlanetSidebar 
        activePlanet={activePlanet} 
        onPlanetChange={onPlanetChange} 
        isTransitioning={isTransitioning} 
      />

      <PlanetInfo 
        activePlanet={activePlanet} 
        showContent={showContent} 
      />

      <BottomPlanets 
        activePlanet={activePlanet} 
        onPlanetChange={onPlanetChange} 
        isTransitioning={isTransitioning}
        audioPlaying={audioPlaying}
        toggleAudio={toggleAudio}
      />
    </div>
  );
}

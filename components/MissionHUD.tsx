"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";

export default function MissionHUD({ scrollData }: { scrollData: { progress: number } }) {
  const [audioPlaying, setAudioPlaying] = useState(false);

  useEffect(() => {
    // We will sync the UI active state based on scroll progress
  }, [scrollData]);

  const toggleAudio = () => {
    setAudioPlaying(!audioPlaying);
    // Audio logic is handled in page.tsx, we can just dispatch an event or rely on global state
    window.dispatchEvent(new CustomEvent("toggle-audio", { detail: { play: !audioPlaying } }));
  };

  const planets = [
    { name: "SUN", p: 0 },
    { name: "MERCURY", p: 0.1 },
    { name: "VENUS", p: 0.2 },
    { name: "EARTH", p: 0.3 },
    { name: "MARS", p: 0.4 },
    { name: "JUPITER", p: 0.5 },
    { name: "SATURN", p: 0.6 },
    { name: "URANUS", p: 0.7 },
    { name: "NEPTUNE", p: 0.8 },
  ];

  const currentPlanetIdx = Math.min(
    planets.length - 1,
    Math.max(0, Math.floor(scrollData.progress * 10))
  );

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex flex-col justify-between p-8 md:p-12 font-sans">
      
      {/* --- TOP NAVIGATION --- */}
      <header className="flex justify-between items-center w-full pointer-events-auto">
        <div className="flex items-center gap-3 tracking-[0.3em] text-xs md:text-sm font-light text-white/90">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-5 h-5 opacity-70">
            <circle cx="12" cy="12" r="6" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          </svg>
          THE SOLAR SYSTEM
        </div>
        
        <nav className="hidden md:flex gap-10 text-[10px] tracking-[0.2em] text-white/50 uppercase">
          <a href="#" className="hover:text-white transition-colors cursor-pointer">The Sun</a>
          <a href="#" className="text-white border-b border-white/30 pb-1 cursor-pointer">Planets</a>
          <a href="#" className="hover:text-white transition-colors cursor-pointer">Dwarf Planets</a>
          <a href="#" className="hover:text-white transition-colors cursor-pointer">Moons</a>
          <a href="#" className="hover:text-white transition-colors cursor-pointer">Beyond</a>
          <a href="#" className="hover:text-white transition-colors cursor-pointer">About</a>
        </nav>
        
        <button className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
          <div className="flex flex-col gap-1.5 w-4">
            <span className="w-full h-[1px] bg-white"></span>
            <span className="w-full h-[1px] bg-white"></span>
          </div>
        </button>
      </header>

      {/* --- LEFT TIMELINE --- */}
      <aside className="absolute left-8 md:left-12 top-1/2 -translate-y-1/2 flex flex-col items-center gap-6 z-10 pointer-events-auto">
        <div className="w-[1px] h-32 bg-gradient-to-b from-transparent via-white/20 to-transparent absolute -z-10"></div>
        {planets.map((planet, i) => (
          <div key={planet.name} className="relative flex items-center group cursor-pointer">
            <div className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${currentPlanetIdx === i ? 'bg-white shadow-[0_0_8px_#fff] scale-150' : 'bg-white/20 group-hover:bg-white/50'}`}></div>
            <span className={`absolute left-6 text-[8px] tracking-[0.3em] uppercase transition-all duration-500 ${currentPlanetIdx === i ? 'text-white opacity-100' : 'text-white/30 opacity-0 group-hover:opacity-100'}`}>
              {planet.name}
            </span>
          </div>
        ))}
      </aside>

      {/* --- RIGHT PAGINATION --- */}
      <aside className="absolute right-8 md:right-12 top-1/2 -translate-y-1/2 flex flex-col items-center gap-4 text-[10px] tracking-[0.2em] text-white/50 z-10">
        <div className="flex flex-col gap-2 mb-4">
          <span className="w-1 h-1 rounded-full bg-white/20"></span>
          <span className="w-1 h-1 rounded-full bg-white/20"></span>
          <span className="w-1 h-1 rounded-full bg-white/20"></span>
        </div>
        <span className="text-white text-sm">0{currentPlanetIdx + 1}</span>
        <span className="w-4 h-[1px] bg-white/30 transform rotate-45 my-1"></span>
        <span>09</span>
      </aside>

      {/* --- BOTTOM ROW --- */}
      <footer className="flex justify-between items-end w-full pointer-events-auto">
        
        {/* Bottom Left Stats (Static placeholder for layout) */}
        <div className="hidden md:flex flex-col gap-4 text-[9px] tracking-[0.2em] text-white/40 border border-white/10 rounded-2xl p-6 backdrop-blur-md bg-black/20">
          <div className="flex items-center gap-6 justify-between">
            <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full border border-white/40"></div> DIAMETER</span>
            <span className="text-white/80">VARIES</span>
          </div>
          <div className="flex items-center gap-6 justify-between">
            <span className="flex items-center gap-2"><div className="w-3 h-3 border border-white/40 rotate-45"></div> ORBITAL PERIOD</span>
            <span className="text-white/80">VARIES</span>
          </div>
          <div className="flex items-center gap-6 justify-between">
            <span className="flex items-center gap-2"><div className="w-1 h-3 border border-white/40 rounded-full mx-1"></div> SURFACE TEMP.</span>
            <span className="text-white/80">VARIES</span>
          </div>
        </div>

        {/* Bottom Center Planet Navigation */}
        <div className="hidden lg:flex items-center gap-8 px-10 py-4 border-t border-white/10">
          {planets.map((planet, i) => (
            <div key={planet.name} className="flex flex-col items-center gap-3 cursor-pointer group">
              <div className={`w-8 h-8 rounded-full border transition-all duration-500 ${currentPlanetIdx === i ? 'border-white/50 scale-110 shadow-[0_0_15px_rgba(255,255,255,0.1)]' : 'border-transparent opacity-40 group-hover:opacity-80 group-hover:scale-105'}`} style={{
                background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2), transparent 70%), ${['#ffaa00', '#aaaaaa', '#e5a352', '#4b91ff', '#ff6600', '#d1a775', '#e2bf7d', '#b1d8e0', '#4a73b7'][i]}`
              }}></div>
              <span className={`text-[8px] tracking-[0.2em] transition-colors duration-500 ${currentPlanetIdx === i ? 'text-white' : 'text-white/30'}`}>{planet.name}</span>
            </div>
          ))}
        </div>

        {/* Bottom Right Audio Toggle */}
        <div className="flex items-center gap-4 text-[9px] tracking-[0.2em]">
          <div className="flex flex-col items-end gap-1 text-white/50">
            <span>AMBIENT SOUND</span>
            <span className="text-white">{audioPlaying ? 'ON' : 'OFF'}</span>
          </div>
          <button onClick={toggleAudio} className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={`w-6 h-6 ${audioPlaying ? 'animate-pulse text-white' : 'text-white/40'}`}>
              <path d="M3 12h3l3 -9l6 18l3 -9h3" />
            </svg>
          </button>
        </div>

      </footer>
    </div>
  );
}

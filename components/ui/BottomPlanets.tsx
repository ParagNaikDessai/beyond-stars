import { PLANETS } from "@/lib/planets";

interface Props {
  activePlanet: number;
  onPlanetChange: (index: number) => void;
  isTransitioning: boolean;
  audioPlaying: boolean;
  toggleAudio: () => void;
}

export default function BottomPlanets({ activePlanet, onPlanetChange, isTransitioning, audioPlaying, toggleAudio }: Props) {
  return (
    <>
      <div className="planet-selector">
        {PLANETS.map((p, i) => (
          <button
            key={p.id}
            className={`selector-item ${activePlanet === i ? "active" : ""}`}
            onClick={() => {
              if (!isTransitioning && activePlanet !== i) onPlanetChange(i);
            }}
          >
            <div
              className="selector-sphere"
              style={{
                backgroundImage: p.textureUrl ? `url(${p.textureUrl})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundColor: !p.textureUrl ? p.selectorColor : "transparent",
                boxShadow: activePlanet === i ? `0 0 16px ${p.selectorColor}40` : "none",
                ...(p.textureUrl ? {} : { background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3), ${p.selectorColor} 60%, rgba(0,0,0,0.4))` })
              }}
            />
            <span className="selector-name">{p.name}</span>
          </button>
        ))}
      </div>

      <div className="audio-toggle">
        <div className="audio-label">
          <span className="audio-text">AMBIENT SOUND</span>
          <span className="audio-state">{audioPlaying ? "ON" : "OFF"}</span>
        </div>
        <button onClick={toggleAudio} className="audio-btn" aria-label="Toggle audio">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={audioPlaying ? "playing" : ""}>
            <path d="M3 12h3l3 -9l6 18l3 -9h3" />
          </svg>
        </button>
      </div>

      <div className="scroll-hint">
        <span>SCROLL TO EXPLORE</span>
        <div className="scroll-line" />
      </div>
    </>
  );
}

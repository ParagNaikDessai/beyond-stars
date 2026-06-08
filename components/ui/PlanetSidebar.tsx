import { PLANETS } from "@/lib/planets";

interface Props {
  activePlanet: number;
  onPlanetChange: (index: number) => void;
  isTransitioning: boolean;
}

export default function PlanetSidebar({ activePlanet, onPlanetChange, isTransitioning }: Props) {
  return (
    <aside className="timeline">
      {PLANETS.map((p, i) => (
        <button
          key={p.id}
          className={`timeline-item ${activePlanet === i ? "active" : ""}`}
          onClick={() => {
            if (!isTransitioning && activePlanet !== i) onPlanetChange(i);
          }}
        >
          <div className="timeline-dot" />
          <span className="timeline-label">{p.name}</span>
        </button>
      ))}
      <div className="timeline-line" />
      <div 
        className="timeline-progress" 
        style={{ height: `${(activePlanet / (PLANETS.length - 1)) * 100}%` }} 
      />
    </aside>
  );
}

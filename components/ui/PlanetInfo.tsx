import { PLANETS } from "@/lib/planets";

interface Props {
  activePlanet: number;
  showContent: boolean;
}

export default function PlanetInfo({ activePlanet, showContent }: Props) {
  const planet = PLANETS[activePlanet];

  return (
    <>
      <div className={`center-content ${showContent ? "visible" : "hidden"}`}>
        <p className="planet-subtitle">{planet.subtitle}</p>
        <h1 className="planet-title">{planet.name}</h1>
        <p className="planet-description">{planet.description}</p>
        <button className="explore-btn">
          <span>EXPLORE PLANET</span>
          <div className="explore-arrow">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </button>
      </div>

      <div className={`planet-counter ${showContent ? "visible" : "hidden"}`}>
        <span className="counter-current">0{activePlanet + 1}</span>
        <div className="counter-divider" />
        <span className="counter-total">/ 0{PLANETS.length}</span>
      </div>

      <div className={`info-card ${showContent ? "visible" : "hidden"}`}>
        <h3 className="info-card-title">{planet.factTitle}</h3>
        <p className="info-card-text">{planet.factDescription}</p>
        <button className="info-card-link">
          LEARN MORE
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="link-arrow">
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </button>
      </div>

      <div className={`planet-stats ${showContent ? "visible" : "hidden"}`}>
        <div className="stat-row">
          <span className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="9" /><path d="M12 3v18M3 12h18" strokeDasharray="2 2" /></svg>
          </span>
          <span className="stat-label">DIAMETER</span>
          <span className="stat-value">{planet.diameter}</span>
        </div>
        <div className="stat-row">
          <span className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /></svg>
          </span>
          <span className="stat-label">ORBITAL PERIOD</span>
          <span className="stat-value">{planet.orbitalPeriod}</span>
        </div>
        <div className="stat-row">
          <span className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="6" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg>
          </span>
          <span className="stat-label">SURFACE TEMP.</span>
          <span className="stat-value">{planet.surfaceTemp}</span>
        </div>
      </div>
    </>
  );
}

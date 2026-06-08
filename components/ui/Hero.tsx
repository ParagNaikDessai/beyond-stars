export const PLANET_INFO = [
  {
    id: "mercury",
    index: "01",
    name: "MERCURY",
    desc: "The smallest planet in our solar system and closest to the Sun. A barren, cratered world.",
  },
  {
    id: "venus",
    index: "02",
    name: "VENUS",
    desc: "A toxic, incredibly hot world wrapped in a thick, heat-trapping atmosphere.",
  },
  {
    id: "earth",
    index: "03",
    name: "EARTH",
    desc: "Our home planet. A beautiful world of oceans, mountains, and life, floating in the vastness of space.",
  },
  {
    id: "mars",
    index: "04",
    name: "MARS",
    desc: "The Red Planet. A dusty, cold, desert world with a very thin atmosphere.",
  },
  {
    id: "jupiter",
    index: "05",
    name: "JUPITER",
    desc: "A gas giant and the largest planet in our solar system, famous for its Great Red Spot.",
  },
  {
    id: "saturn",
    index: "06",
    name: "SATURN",
    desc: "Adorned with a dazzling, complex system of icy rings, Saturn is unique in our solar system.",
  },
  {
    id: "uranus",
    index: "07",
    name: "URANUS",
    desc: "An ice giant that rotates on its side, making it entirely unique among the planets.",
  },
  {
    id: "neptune",
    index: "08",
    name: "NEPTUNE",
    desc: "Dark, cold, and whipped by supersonic winds, Neptune is the last of the hydrogen and helium gas giants.",
  },
  {
    id: "pluto",
    index: "09",
    name: "PLUTO",
    desc: "A complex and mysterious dwarf planet with mountains of water ice and a severely tilted, elliptical orbit.",
  },
];

interface HeroProps {
  onExplore: () => void;
  visible: boolean;
  activePlanet: typeof PLANET_INFO[0];
}

export default function Hero({ onExplore, visible, activePlanet }: HeroProps) {
  return (
    <div className={`hero-overlay ${visible ? "hero-visible" : "hero-hidden"}`}>
      {/* Left content */}
      <div className="hero-left">
        <div className="hero-index">{activePlanet.index} —</div>
        <h1 className="hero-title">{activePlanet.name}</h1>
        <p className="hero-description">{activePlanet.desc}</p>
        <div className="hero-scroll-hint">
          <span className="hero-scroll-plus">+</span>
          <span>SCROLL TO EXPLORE</span>
        </div>
      </div>

      {/* Right CTA */}
      <div className="hero-right">
        <div className="hero-cta-label">READY TO EXPLORE?</div>
        <button className="explore-btn" onClick={onExplore}>
          <span>VIEW SOLAR SYSTEM</span>
          <span className="explore-arrow">→</span>
        </button>
      </div>
    </div>
  );
}

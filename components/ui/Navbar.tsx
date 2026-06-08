export default function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-logo">
        B E Y O N D
        <br />
        S T A R S
      </div>

      <nav className="navbar-links">
        <a href="#" className="nav-link active">HOME</a>
        <a href="#" className="nav-link">SOLAR SYSTEM</a>
        <a href="#" className="nav-link">JOURNEY</a>
        <a href="#" className="nav-link">ABOUT</a>
      </nav>

      <button className="menu-btn" aria-label="Menu">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <span className="brand__name">
            PHYS<span className="brand__slashes">//</span>LAB
          </span>
          <p>Explore the physics behind everything.</p>
        </div>
        <div className="footer__meta">
          <span>Phase 01 · Gravity online</span>
          <span>Idealised models · no air resistance</span>
        </div>
        <nav className="footer__links" aria-label="Footer navigation">
          <a href="#/">Home</a>
          <a href="#/gravity">Gravity Lab</a>
        </nav>
      </div>
    </footer>
  );
}

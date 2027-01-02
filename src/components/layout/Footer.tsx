import { scrollToTop } from '../../lib/scroll';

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
        <nav className="footer__links" aria-label="Footer navigation">
          <a href="#/">Home</a>
          <a href="#/gravity">Gravity Lab</a>
          <a href="#/inertia">Inertia Lab</a>
          <a href="#/projectile">Projectile Lab</a>
          <a href="#/collisions">Collisions Lab</a>
          <a href="#/friction">Friction Lab</a>
          <a href="#/motion">Motion Lab</a>
          <a href="#/circular">Circular Motion Lab</a>
          <button type="button" className="footer__top" onClick={scrollToTop}>
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </nav>
        <div className="footer__meta">
          <span>Phase 07 · Seven labs online: Gravity, Inertia, Motion, Projectile, Collisions, Friction + Circular Motion</span>
          <span>Idealised models · SI units</span>
        </div>
      </div>
    </footer>
  );
}

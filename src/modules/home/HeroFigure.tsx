/** Decorative lab diagrams. Animation is CSS only; the numbers are fixed examples. */
export function HeroFigure() {
  return (
    <div className="hero-figures">
      <figure className="figure" aria-label="Diagram of an idealised free fall from 10 metres">
        <div className="figure__head">
          <span>FIG. 01 · FREE FALL</span>
          <span>g = 9.81 m/s²</span>
        </div>
        <div className="figure__body">
          <div className="figure__ruler" aria-hidden="true">
            {[10, 8, 6, 4, 2, 0].map((value) => (
              <span key={value} className="figure__tick">
                {value} m
              </span>
            ))}
          </div>
          <div className="figure__track" aria-hidden="true">
            <span className="figure__release" />
            <span className="figure__ball" />
            <span className="figure__ground" />
          </div>
          <div className="figure__data">
            <div>
              <span>height</span>
              <strong>10.0 m</strong>
            </div>
            <div>
              <span>time</span>
              <strong>1.43 s</strong>
            </div>
            <div>
              <span>impact</span>
              <strong>14.0 m/s</strong>
            </div>
          </div>
        </div>
        <div className="figure__spark" aria-hidden="true">
          <div className="figure__spark-head">
            <span>velocity</span>
            <span>v / m·s⁻¹</span>
          </div>
          <svg viewBox="0 0 240 44" preserveAspectRatio="none">
            <defs>
              <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3fe0cf" stopOpacity="0.3" />
                <stop offset="1" stopColor="#3fe0cf" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 42 L240 2 L240 44 L0 44 Z" fill="url(#spark-fill)" />
            <path d="M0 42 L240 2" fill="none" stroke="#3fe0cf" strokeWidth="1.6" />
            <circle cx="238" cy="2.5" r="2.6" fill="#3fe0cf" />
          </svg>
          <div className="figure__spark-labels">
            <span>t = 0</span>
            <span>velocity grows steadily</span>
            <span>t = 1.43 s</span>
          </div>
        </div>
        <figcaption>Idealised free fall from 10 m, no air resistance.</figcaption>
      </figure>

      <figure
        className="figure figure--inertia"
        aria-label="Diagram of a cart moving at constant velocity with zero net force"
      >
        <div className="figure__head">
          <span>FIG. 02 · INERTIA</span>
          <span>ΣF = 0</span>
        </div>
        <div className="mini-inertia" aria-hidden="true">
          <span className="mini-inertia__arrow">v = 6.00 m/s →</span>
          <span className="mini-inertia__track" />
          <span className="mini-inertia__pin" style={{ left: '16%' }} />
          <span className="mini-inertia__pin" style={{ left: '32%' }} />
          <span className="mini-inertia__pin" style={{ left: '48%' }} />
          <span className="mini-inertia__pin" style={{ left: '64%' }} />
          <span className="mini-inertia__pin" style={{ left: '80%' }} />
          <span className="mini-inertia__cart">2.0 kg</span>
        </div>
        <figcaption>No net force: the cart keeps moving at constant velocity.</figcaption>
      </figure>
    </div>
  );
}

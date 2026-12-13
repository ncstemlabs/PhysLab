/** Decorative free-fall diagram. Animation is CSS only; no simulation values. */
export function HeroFigure() {
  return (
    <figure className="figure" aria-label="Diagram of an idealised free fall from 10 metres">
      <div className="figure__head">
        <span>FIG. 01</span>
        <span>FREE FALL · g = 9.81 m/s²</span>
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
      <figcaption>Idealised free fall, no air resistance.</figcaption>
    </figure>
  );
}

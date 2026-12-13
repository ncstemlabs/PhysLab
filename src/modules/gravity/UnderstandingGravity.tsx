export function UnderstandingGravity() {
  return (
    <div className="understand">
      <div className="understand__prose">
        <h3>What gravity is</h3>
        <p>
          Gravity is the attraction between masses. Near a planet&apos;s surface it gives every
          object a weight and pulls it toward the ground. At that surface the acceleration is
          effectively constant, which is why the same idealised equations describe every fall.
        </p>

        <h3>Why objects accelerate</h3>
        <p>
          A net force changes velocity. Gravity is that force here, and it points downward, so the
          downward velocity grows by <strong>g</strong> metres per second every second. Nothing
          pushes the object: its velocity changes because a force acts on it.
        </p>

        <h3>Force is not acceleration</h3>
        <div className="compare">
          <div className="compare__item">
            <span className="compare__label">Gravitational force</span>
            <p>
              Weight is a force in newtons. It depends on mass: a 10 kg object is pulled ten times
              as strongly as a 1 kg object.
            </p>
          </div>
          <div className="compare__item">
            <span className="compare__label">Gravitational acceleration</span>
            <p>
              g is the rate of change of velocity in m/s². At one location it is the same for every
              object, whatever its mass.
            </p>
          </div>
        </div>

        <div className="callout">
          <h3>Why do different masses fall at the same rate?</h3>
          <p>
            The force grows with mass, but so does the resistance to acceleration. Divide force by
            mass and the mass disappears:
          </p>
          <p className="callout__equation">a = F / m = (m·g) / m = g</p>
          <p>
            That is why a 1 kg sphere and a 20 kg sphere released together stay level in ideal free
            fall. Air resistance is the missing term in this model. Add it and lighter or larger
            objects can indeed fall slower.
          </p>
        </div>
      </div>

      <div className="equations">
        <div className="equation-card">
          <div className="equation-card__head">
            <span className="equation-card__tag">Weight</span>
            <span className="equation-card__name">Gravitational force</span>
          </div>
          <p className="equation-card__formula">F = m g</p>
          <dl className="equation-card__terms">
            <div>
              <dt>F</dt>
              <dd>gravitational force (weight), in newtons (N)</dd>
            </div>
            <div>
              <dt>m</dt>
              <dd>mass, in kilograms (kg)</dd>
            </div>
            <div>
              <dt>g</dt>
              <dd>gravitational acceleration, in m/s²</dd>
            </div>
          </dl>
        </div>

        <div className="equation-card">
          <div className="equation-card__head">
            <span className="equation-card__tag">Free fall 01</span>
            <span className="equation-card__name">Velocity</span>
          </div>
          <p className="equation-card__formula">v = u + g t</p>
          <dl className="equation-card__terms">
            <div>
              <dt>u</dt>
              <dd>initial velocity in the direction of gravity, in m/s</dd>
            </div>
            <div>
              <dt>v</dt>
              <dd>final velocity after time t, in m/s</dd>
            </div>
            <div>
              <dt>t</dt>
              <dd>elapsed time, in seconds (s)</dd>
            </div>
          </dl>
        </div>

        <div className="equation-card">
          <div className="equation-card__head">
            <span className="equation-card__tag">Free fall 02</span>
            <span className="equation-card__name">Displacement</span>
          </div>
          <p className="equation-card__formula">s = u t + ½ g t²</p>
          <dl className="equation-card__terms">
            <div>
              <dt>s</dt>
              <dd>displacement in the direction of gravity, in metres (m)</dd>
            </div>
            <div>
              <dt>u</dt>
              <dd>initial velocity in the direction of gravity, in m/s</dd>
            </div>
            <div>
              <dt>g</dt>
              <dd>gravitational acceleration, in m/s²</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

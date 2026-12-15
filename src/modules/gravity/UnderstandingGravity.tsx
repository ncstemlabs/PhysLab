import { EquationCard } from '../../components/ui/EquationCard';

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
        <EquationCard
          tag="Weight"
          name="Gravitational force"
          formula="F = m g"
          terms={[
            { symbol: 'F', meaning: 'gravitational force (weight), in newtons (N)' },
            { symbol: 'm', meaning: 'mass, in kilograms (kg)' },
            { symbol: 'g', meaning: 'gravitational acceleration, in m/s²' },
          ]}
        />
        <EquationCard
          tag="Free fall 01"
          name="Velocity"
          formula="v = u + g t"
          terms={[
            { symbol: 'u', meaning: 'initial velocity in the direction of gravity, in m/s' },
            { symbol: 'v', meaning: 'final velocity after time t, in m/s' },
            { symbol: 't', meaning: 'elapsed time, in seconds (s)' },
          ]}
        />
        <EquationCard
          tag="Free fall 02"
          name="Displacement"
          formula="s = u t + ½ g t²"
          terms={[
            { symbol: 's', meaning: 'displacement in the direction of gravity, in metres (m)' },
            { symbol: 'u', meaning: 'initial velocity in the direction of gravity, in m/s' },
            { symbol: 'g', meaning: 'gravitational acceleration, in m/s²' },
          ]}
        />
      </div>
    </div>
  );
}

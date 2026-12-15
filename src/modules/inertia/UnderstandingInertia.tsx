import { EquationCard } from '../../components/ui/EquationCard';

export function UnderstandingInertia() {
  return (
    <div className="understand">
      <div className="understand__prose">
        <h3>What inertia is</h3>
        <p>
          Inertia is the tendency of an object to resist a change in its motion. It is a{' '}
          <strong>property of matter</strong>, measured by mass, not a force. A heavy cart is
          harder to start moving, harder to stop, and harder to turn than a light one.
        </p>

        <h3>Why objects keep doing what they are doing</h3>
        <p>
          An object at rest has zero velocity. With no net force, nothing changes that velocity, so
          it stays at rest. An object that is already moving keeps moving in the same direction at
          the same speed. It does <strong>not</strong> need a continuous push. On an ideal
          frictionless track, a cart moving at 6 m/s simply keeps moving at 6 m/s. That is
          Newton&apos;s first law at work.
        </p>

        <h3>Inertia is not force</h3>
        <div className="compare">
          <div className="compare__item">
            <span className="compare__label">Inertia</span>
            <p>
              A property of an object, measured in kilograms. It tells you how strongly the object
              resists a change in velocity. It has no direction and does not appear as a force in
              ΣF = ma.
            </p>
          </div>
          <div className="compare__item">
            <span className="compare__label">Force</span>
            <p>
              A push or a pull, measured in newtons. It has a direction. Forces add to give the net
              force ΣF, and only an unbalanced net force changes the motion.
            </p>
          </div>
        </div>

        <h3>How mass changes inertia</h3>
        <p>
          Mass is the measure of inertia. Give two carts the same net force and the heavier one
          gains speed more slowly. Rearranging ΣF = ma gives a = ΣF/m: for the same ΣF, doubling the
          mass halves the acceleration. The heavy cart&apos;s larger inertia is exactly what makes
          it harder to accelerate.
        </p>

        <h3>How unbalanced forces change motion</h3>
        <p>
          When the forces on a cart do not cancel, ΣF is not zero and the cart accelerates. A
          rightward net force increases a rightward velocity; a leftward net force can slow the
          cart, stop it, or reverse it. Friction is a real force here: it always opposes sliding and
          is what makes a cart on an ordinary track roll to a stop. In this model, static and
          kinetic friction share the same coefficient μ.
        </p>

        <div className="callout">
          <h3>Why does a real cart slow down?</h3>
          <p>
            Because the real track is not frictionless. Friction and air resistance push backward
            on the moving cart, so the net force is not zero and the cart decelerates. Remove those
            forces in the model (μ = 0, applied force 0) and the velocity stays constant forever.
            That is Newton&apos;s first law in its purest form.
          </p>
        </div>
      </div>

      <div className="equations">
        <EquationCard
          tag="First law"
          name="Zero net force"
          formula="ΣF = 0  ⇒  a = 0"
          terms={[
            { symbol: 'ΣF', meaning: 'vector sum of all external forces, in newtons (N)' },
            { symbol: 'a', meaning: 'acceleration, in m/s²; zero means constant velocity' },
          ]}
        />
        <EquationCard
          tag="Second law"
          name="Net force and inertia"
          formula="ΣF = m a"
          terms={[
            { symbol: 'ΣF', meaning: 'net force, in newtons (N)' },
            { symbol: 'm', meaning: 'mass, in kilograms (kg); the measure of inertia' },
            { symbol: 'a', meaning: 'acceleration, in m/s²' },
          ]}
        />
        <EquationCard
          tag="Friction"
          name="Sliding friction"
          formula="f = μ N = μ m g"
          terms={[
            { symbol: 'f', meaning: 'friction force, in newtons (N); it opposes sliding' },
            { symbol: 'μ', meaning: 'coefficient of friction, dimensionless' },
            { symbol: 'N', meaning: 'normal force, in newtons (N); on a level track N = mg' },
          ]}
        />
        <EquationCard
          tag="Kinematics"
          name="Constant acceleration"
          formula="v = v₀ + a t"
          terms={[
            { symbol: 'v₀', meaning: 'initial velocity, in m/s' },
            { symbol: 'v', meaning: 'velocity after time t, in m/s' },
            { symbol: 't', meaning: 'elapsed time, in seconds (s)' },
          ]}
        />
        <EquationCard
          tag="Kinematics"
          name="Position"
          formula="x = x₀ + v₀ t + ½ a t²"
          terms={[
            { symbol: 'x₀', meaning: 'starting position, in metres (m)' },
            { symbol: 'a', meaning: 'acceleration, in m/s²' },
            { symbol: 't', meaning: 'elapsed time, in seconds (s)' },
          ]}
        />
      </div>
    </div>
  );
}

import { EquationCard } from '../../components/ui/EquationCard';

export function UnderstandingCollisions() {
  return (
    <div className="understand understand--collisions">
      <div className="understand__prose">
        <h3>What is momentum?</h3>
        <p>
          Momentum describes how much motion an object has. It is the product of mass and velocity,{' '}
          <strong>p = mv</strong>, measured in <strong>kg·m/s</strong>. Momentum has direction. In
          one dimension, a positive sign means motion to the right and a negative sign means motion
          to the left. Two objects with the same speed can have very different momenta when their
          masses differ, and a heavy slow object can have the same momentum as a light fast one.
        </p>

        <h3>What happens during a collision?</h3>
        <p>
          When two objects collide, they push on each other with equal and opposite forces for the
          same short time (Newton&apos;s third law). Each object receives an impulse of the same
          size in the opposite direction, so one object&apos;s momentum falls by exactly as much as
          the other&apos;s rises. When no net external force acts on the pair, the total momentum
          before the collision equals the total momentum after it:
        </p>
        <p>
          <strong>m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂</strong>
        </p>
        <p>
          Here <strong>u₁ and u₂</strong> are the initial velocities before the collision, and{' '}
          <strong>v₁ and v₂</strong> are the final velocities after it. Keep the signs: an object
          moving left has a negative velocity and a negative momentum.
        </p>

        <h3>Elastic and inelastic collisions</h3>
        <div className="compare">
          <div className="compare__item">
            <span className="compare__label">Elastic · e = 1</span>
            <p>
              Momentum and kinetic energy are both conserved. The objects bounce apart with the same
              total kinetic energy they had before the impact. A perfectly elastic collision is an
              ideal model; steel balls and gas molecules come close.
            </p>
          </div>
          <div className="compare__item">
            <span className="compare__label">Inelastic · 0 &lt; e &lt; 1</span>
            <p>
              Momentum is conserved, but some kinetic energy turns into heat, sound or permanent
              deformation. The objects separate with a lower relative speed than they approached.
            </p>
          </div>
          <div className="compare__item">
            <span className="compare__label">Perfectly inelastic · e = 0</span>
            <p>
              Momentum is conserved and the objects stick together, moving with one shared final
              velocity. This gives the largest kinetic energy loss possible for the given masses and
              initial velocities.
            </p>
          </div>
        </div>

        <h3>Coefficient of restitution</h3>
        <p>
          The coefficient of restitution compares how fast the objects separate to how fast they
          approached: <strong>e = (v₂ − v₁) / (u₁ − u₂)</strong>. A value of 1 means an elastic
          collision; a value of 0 means the objects leave with no relative velocity and move
          together. Values between 0 and 1 describe a real, partially elastic collision. In this
          lab the elastic type uses e = 1, the perfectly inelastic type uses e = 0, and the
          inelastic type lets you set e between 0.05 and 0.95.
        </p>

        <h3>Solving for the final velocities</h3>
        <p>
          Combining momentum conservation with v₂ − v₁ = e(u₁ − u₂) gives the two final velocities
          used by the simulator:
        </p>
        <p>
          <strong>v₁ = [(m₁ − e m₂)u₁ + (1 + e)m₂u₂] / (m₁ + m₂)</strong>
        </p>
        <p>
          <strong>v₂ = [(1 + e)m₁u₁ + (m₂ − e m₁)u₂] / (m₁ + m₂)</strong>
        </p>
        <p>
          These equations handle objects moving in the same direction or in opposite directions,
          because every velocity carries its sign. They also cover the special cases: for equal
          masses and e = 1 with B at rest, the velocities simply swap; for e = 0 both objects get
          the common velocity (m₁u₁ + m₂u₂)/(m₁ + m₂). A collision is resolved only when the objects
          are approaching each other and the surface gap closes. The simulator checks this once and
          solves the contact time exactly, so the same pair never collides twice. The masses are
          kept above zero, so the equations never divide by zero.
        </p>

        <div className="callout">
          <h3>Where does the kinetic energy go?</h3>
          <p>
            Kinetic energy is <strong>KE = ½mv²</strong>, a scalar measured in joules. It is not a
            conserved quantity in every collision: in an inelastic collision some of it converts
            into internal energy. The loss is ΔKE = ½·μ·(1 − e²)·(u₁ − u₂)², where μ = m₁m₂/(m₁ +
            m₂) is the reduced mass. For e = 1 the loss is zero; for e = 0 it is as large as it can
            be for a one-dimensional collision. Momentum, unlike kinetic energy, has a direction,
            and the equal and opposite impulses during contact always cancel exactly.
          </p>
          <p className="callout__equation">ΔKE = ½ μ (1 − e²) (u₁ − u₂)²</p>
        </div>
      </div>

      <div className="equations">
        <EquationCard
          tag="Momentum"
          name="Linear momentum"
          formula="p = m v"
          terms={[
            { symbol: 'p', meaning: 'momentum, in kg·m/s; its sign shows the direction' },
            { symbol: 'm', meaning: 'mass, in kilograms (kg)' },
            { symbol: 'v', meaning: 'signed velocity, in m/s; positive points right' },
          ]}
        />
        <EquationCard
          tag="Conservation"
          name="Isolated collision"
          formula="m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂"
          terms={[
            { symbol: 'm₁, m₂', meaning: 'masses of the two objects, in kilograms (kg)' },
            { symbol: 'u₁, u₂', meaning: 'initial velocities before the collision, in m/s' },
            { symbol: 'v₁, v₂', meaning: 'final velocities after the collision, in m/s' },
          ]}
        />
        <EquationCard
          tag="Energy"
          name="Kinetic energy"
          formula="KE = ½ m v²"
          terms={[
            { symbol: 'KE', meaning: 'kinetic energy, in joules (J); never negative' },
            { symbol: 'm', meaning: 'mass, in kilograms (kg)' },
            { symbol: 'v', meaning: 'velocity, in m/s' },
          ]}
        />
        <EquationCard
          tag="Restitution"
          name="Relative velocities"
          formula="e = (v₂ − v₁) / (u₁ − u₂)"
          terms={[
            { symbol: 'e', meaning: 'coefficient of restitution, from 0 to 1' },
            { symbol: 'v₂ − v₁', meaning: 'separation speed after the collision, in m/s' },
            { symbol: 'u₁ − u₂', meaning: 'approach speed before the collision, in m/s' },
          ]}
        />
        <EquationCard
          tag="Solution"
          name="Final velocity of object A"
          formula="v₁ = [(m₁ − e m₂)u₁ + (1 + e)m₂u₂] / (m₁ + m₂)"
          terms={[
            { symbol: 'v₁', meaning: 'final velocity of object A, in m/s' },
            { symbol: 'u₁, u₂', meaning: 'initial velocities, in m/s' },
            { symbol: 'm₁, m₂', meaning: 'masses, in kg; m₁ + m₂ is never zero' },
          ]}
        />
        <EquationCard
          tag="Solution"
          name="Final velocity of object B"
          formula="v₂ = [(1 + e)m₁u₁ + (m₂ − e m₁)u₂] / (m₁ + m₂)"
          terms={[
            { symbol: 'v₂', meaning: 'final velocity of object B, in m/s' },
            { symbol: 'e', meaning: 'coefficient of restitution, from 0 to 1' },
            { symbol: 'm₁, m₂', meaning: 'masses, in kg; m₁ + m₂ is never zero' },
          ]}
        />
      </div>
    </div>
  );
}

import { EquationCard } from '../../components/ui/EquationCard';
import { FRICTION_SURFACES, criticalAngle } from '../../physics/friction';

export function UnderstandingFriction() {
  return (
    <div className="understand understand--friction">
      <div className="understand__prose">
        <h3>What is friction?</h3>
        <p>
          Friction is a force that acts along the contact between two surfaces. It opposes relative
          motion, or the tendency of the surfaces to slide against each other. If you push a book
          across a table, friction points opposite the push. If the book is not moving yet, static
          friction points opposite the push that is trying to start it. Friction does not always
          stop motion; it acts against sliding, so it can slow an object or balance another force.
        </p>
        <p>
          In this lab, friction comes from dry contact between a block and a surface. The model
          ignores air resistance, rolling, deformation and the small effect of contact area. It
          uses the standard rules for static and kinetic friction, with gravity{' '}
          <strong>g = 9.81 m/s²</strong>.
        </p>

        <h3>Static friction</h3>
        <p>
          Static friction prevents an object from starting to slide. It adjusts to match the
          applied force up to a maximum value. While the block is at rest, static friction is a
          response to the push, not a fixed number:
        </p>
        <p>
          <strong>fₛ ≤ μₛN</strong>
        </p>
        <p>
          The largest value it can reach is the <strong>maximum static friction</strong>:
        </p>
        <p>
          <strong>fₛ(max) = μₛN</strong>
        </p>
        <p>
          On a flat surface, if the applied push is smaller than or equal to fₛ(max), static
          friction matches the push, the net force is zero, and the block stays still. When the
          push becomes larger than fₛ(max), static friction can no longer hold the block. The
          contact starts to slide and kinetic friction takes over. In the simulator this is the
          static-to-kinetic transition, marked by a notice and a change in the friction type.
        </p>

        <h3>Kinetic friction</h3>
        <p>
          Kinetic friction acts when two surfaces are already sliding against each other. It
          always points opposite the direction of sliding:
        </p>
        <p>
          <strong>fₖ = μₖN</strong>
        </p>
        <p>
          Kinetic friction is commonly lower than maximum static friction. When the push just
          exceeds fₛ(max), the block breaks free and the friction force drops from the peak value
          μₛN to the lower kinetic value μₖN. If the applied push is still larger than fₖ, the net
          force is F_applied − fₖ and the block accelerates. If the push is removed or is smaller
          than fₖ, friction slows the block until it stops; then static friction can hold it again.
        </p>

        <div className="compare">
          <div className="compare__item">
            <span className="compare__label">Static · fₛ ≤ μₛN</span>
            <p>
              The block is at rest. Static friction matches the push up to fₛ(max). At exactly the
              limit the block is still in equilibrium.
            </p>
          </div>
          <div className="compare__item">
            <span className="compare__label">Kinetic · fₖ = μₖN</span>
            <p>
              The block is sliding. Kinetic friction has a fixed size for a given normal force and
              points opposite the velocity. It is never applied at the same time as static
              friction.
            </p>
          </div>
          <div className="compare__item">
            <span className="compare__label">Net force · F_net = ma</span>
            <p>
              Newton&apos;s second law links the forces to the motion. At rest with static
              friction holding, F_net = 0. While sliding, F_net = F_applied + fₖ, with signs.
            </p>
          </div>
        </div>

        <h3>Normal force</h3>
        <p>
          The normal force is the push a surface exerts perpendicular to itself. It is not always
          equal to weight. For a block on a horizontal surface with no other vertical forces, the
          surface supports the full weight:
        </p>
        <p>
          <strong>N = mg</strong>
        </p>
        <p>
          On an inclined plane, only the part of gravity perpendicular to the slope presses the
          block into the surface, so the normal force is smaller:
        </p>
        <p>
          <strong>N = mg cos θ</strong>
        </p>
        <p>
          A larger normal force presses the surfaces together harder, so both the static limit
          μₛN and kinetic friction μₖN grow in proportion to N.
        </p>

        <h3>Coefficient of friction</h3>
        <p>
          The coefficient of friction compares friction with the normal force. It has no units.
          There are two coefficients for each pair of contacting surfaces:
        </p>
        <ul className="friction-list">
          <li>
            <strong>μₛ</strong> is the coefficient of static friction. It sets the maximum static
            friction: fₛ(max) = μₛN.
          </li>
          <li>
            <strong>μₖ</strong> is the coefficient of kinetic friction. It sets kinetic friction:
            fₖ = μₖN.
          </li>
        </ul>
        <p>
          These coefficients depend on the pair of contacting materials, and also on surface
          finish, temperature, moisture, wear and lubrication. They are not properties of one
          material alone. In this model μₛ ≥ μₖ, because starting to slide normally takes at least
          as much force as keeping the surfaces sliding. The table gives the approximate
          dry-contact values used by the surface presets.
        </p>

        <div
          className="coefficient-table-wrap"
          role="region"
          aria-label="Approximate friction coefficients table, scrolls sideways on small screens"
          tabIndex={0}
        >
          <table className="coefficient-table">
            <caption>Approximate dry-contact coefficients used by the surface presets</caption>
            <thead>
              <tr>
                <th scope="col">Preset</th>
                <th scope="col">Typical contact</th>
                <th scope="col">μₛ</th>
                <th scope="col">μₖ</th>
                <th scope="col">Critical angle</th>
              </tr>
            </thead>
            <tbody>
              {FRICTION_SURFACES.map((surface) => (
                <tr key={surface.id}>
                  <th scope="row">{surface.name}</th>
                  <td>{surface.note}</td>
                  <td>{surface.muS.toFixed(2)}</td>
                  <td>{surface.muK.toFixed(2)}</td>
                  <td>{criticalAngle(surface.muS).toFixed(2)}°</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="friction-footnote">
          Values are approximate and only for teaching and comparison. Real friction can be
          higher or lower depending on the exact materials and conditions.
        </p>

        <h3>Inclined planes</h3>
        <p>
          On a slope, gravity has two components. The part parallel to the slope pulls the block
          down the slope:
        </p>
        <p>
          <strong>F_parallel = mg sin θ</strong>
        </p>
        <p>
          The part perpendicular to the slope presses into the surface, so it sets the normal
          force:
        </p>
        <p>
          <strong>F_perpendicular = mg cos θ = N</strong>
        </p>
        <p>
          With no applied push, static friction acting up the slope can hold the block while the
          downhill pull is no larger than the static limit:
        </p>
        <p>
          <strong>mg sin θ ≤ μₛmg cos θ</strong>
        </p>
        <p>
          Dividing both sides by mg cos θ gives the simple condition <strong>tan θ ≤ μₛ</strong>.
          The boundary is the <strong>critical angle</strong>:
        </p>
        <p>
          <strong>tan θ_c = μₛ, so θ_c = arctan(μₛ)</strong>
        </p>
        <p>
          At or below θ_c, the block stays stationary and static friction matches mg sin θ. Above
          θ_c, the downhill gravity component exceeds the static limit, so the block begins to
          slide down and kinetic friction takes over:
        </p>
        <p>
          <strong>a = g(sin θ − μₖ cos θ)</strong> down the slope.
        </p>
        <p>
          If a block is already moving up the slope, kinetic friction points down the slope,
          along with the gravity component, so both slow it. When it stops, the solver checks tan
          θ against μₛ again. If the slope is gentle enough, static friction holds it; if not, it
          slides back down. Mass cancels from tan θ ≤ μₛ, so the critical angle is the same for
          every mass on the same surfaces.
        </p>

        <div className="callout">
          <h3>Why does the block lurch when it starts to move?</h3>
          <p>
            While the block is at rest, static friction rises to match the push, up to μₛN. Once
            the push passes that limit, the surfaces slide and friction drops to the lower value
            μₖN. The push has not changed, but the force opposing it has become smaller, so the
            net force jumps upward. That is why a heavy box can be hard to start and then easier
            to keep moving.
          </p>
          <p className="callout__equation">fₛ(max) = μₛN &gt; fₖ = μₖN</p>
        </div>
      </div>

      <div className="equations">
        <EquationCard
          tag="Static"
          name="Static friction limit"
          formula="fₛ ≤ μₛN"
          terms={[
            { symbol: 'fₛ', meaning: 'static friction while the block is at rest, in N' },
            { symbol: 'μₛ', meaning: 'coefficient of static friction, no units' },
            { symbol: 'N', meaning: 'normal force pressing the surfaces together, in N' },
          ]}
        />
        <EquationCard
          tag="Static"
          name="Maximum static friction"
          formula="fₛ(max) = μₛN"
          terms={[
            { symbol: 'fₛ(max)', meaning: 'largest static friction before sliding starts, in N' },
            { symbol: 'μₛ', meaning: 'coefficient of static friction' },
            { symbol: 'N', meaning: 'normal force, in N' },
          ]}
        />
        <EquationCard
          tag="Kinetic"
          name="Kinetic friction"
          formula="fₖ = μₖN"
          terms={[
            { symbol: 'fₖ', meaning: 'kinetic friction while sliding, in N; opposes velocity' },
            { symbol: 'μₖ', meaning: 'coefficient of kinetic friction, usually ≤ μₛ' },
            { symbol: 'N', meaning: 'normal force, in N' },
          ]}
        />
        <EquationCard
          tag="Normal"
          name="Horizontal surface"
          formula="N = m g"
          terms={[
            { symbol: 'N', meaning: 'normal force, in N' },
            { symbol: 'm', meaning: 'mass, in kg' },
            { symbol: 'g', meaning: 'gravitational acceleration, 9.81 m/s²' },
          ]}
        />
        <EquationCard
          tag="Incline"
          name="Normal force on a slope"
          formula="N = m g cos θ"
          terms={[
            { symbol: 'θ', meaning: 'incline angle above the horizontal, in degrees' },
            { symbol: 'N', meaning: 'normal force perpendicular to the slope, in N' },
            { symbol: 'm g', meaning: 'weight, in N' },
          ]}
        />
        <EquationCard
          tag="Incline"
          name="Parallel gravity component"
          formula="F_parallel = m g sin θ"
          terms={[
            { symbol: 'F_parallel', meaning: 'part of weight pulling down the slope, in N' },
            { symbol: 'θ', meaning: 'incline angle, in degrees' },
            { symbol: 'm g', meaning: 'weight, in N' },
          ]}
        />
        <EquationCard
          tag="Incline"
          name="Critical angle"
          formula="tan θ_c = μₛ"
          terms={[
            { symbol: 'θ_c', meaning: 'angle at which sliding is just about to start, in degrees' },
            { symbol: 'μₛ', meaning: 'coefficient of static friction' },
            { symbol: 'tan', meaning: 'opposite over adjacent: (mg sin θ)/(mg cos θ)' },
          ]}
        />
        <EquationCard
          tag="Dynamics"
          name="Newton's second law"
          formula="F_net = m a"
          terms={[
            { symbol: 'F_net', meaning: 'vector sum of forces along the motion axis, in N' },
            { symbol: 'm', meaning: 'mass, in kg' },
            { symbol: 'a', meaning: 'acceleration along that axis, in m/s²' },
          ]}
        />
      </div>
    </div>
  );
}

import { EquationCard } from '../../components/ui/EquationCard';

export function UnderstandingProjectile() {
  return (
    <div className="understand">
      <div className="understand__prose">
        <h3>What projectile motion is</h3>
        <p>
          A projectile is any object launched into the air and then left to move on its own under
          gravity. Its motion is the combination of two simpler motions that happen at the same
          time: a <strong>horizontal</strong> motion and a <strong>vertical</strong> motion. In the
          ideal model gravity is uniform and air resistance is ignored, so the two parts do not
          affect each other.
        </p>

        <h3>Horizontal motion</h3>
        <p>
          Nothing pushes or pulls the projectile sideways, so its horizontal acceleration is zero.
          Its horizontal velocity <strong>vx = v₀ cos θ</strong> stays constant for the whole
          flight, and the horizontal distance grows steadily: x = vx·t. If the horizontal velocity
          is zero, as in a straight-up launch, the projectile never leaves the vertical line above
          the launcher.
        </p>

        <h3>Vertical motion</h3>
        <p>
          Gravity constantly accelerates the projectile downward at g. If the launch angle is above
          the horizontal, the projectile first moves upward, but its vertical velocity decreases by
          g every second: vy = v₀ sin θ − g·t. At the highest point vy is zero for an instant. After
          that the projectile accelerates downward, so vy becomes negative and its magnitude grows.
          The height follows y = h₀ + v₀ sin θ·t − ½·g·t².
        </p>

        <h3>Two independent motions make one parabola</h3>
        <div className="compare">
          <div className="compare__item">
            <span className="compare__label">Horizontal</span>
            <p>
              Constant velocity. Distance x grows in direct proportion to time t. Equal time steps
              cover equal horizontal distances.
            </p>
          </div>
          <div className="compare__item">
            <span className="compare__label">Vertical</span>
            <p>
              Constant acceleration. Height rises, turns at the peak, then falls faster and faster.
              Equal time steps cover changing heights.
            </p>
          </div>
        </div>
        <p>
          Put the two together and the path is a <strong>parabola</strong>. For a launch from ground
          level at angle θ and speed v₀, eliminating t from x = vx·t and y = vy·t − ½·g·t² gives
          y = tan θ·x − g·x² / (2·v₀²·cos²θ). With no air resistance and the launch and landing at
          the same height, the path is symmetric and the range is R = v₀²·sin(2θ) / g, which is
          greatest at θ = 45°.
        </p>

        <div className="callout">
          <h3>What changes when air resistance or launch height changes?</h3>
          <p>
            Launch height simply adds a head start: landing time solves
            h₀ + v₀ sin θ·t − ½·g·t² = 0, so a higher launch stays in the air longer and travels
            farther with the same horizontal velocity.
          </p>
          <p>
            Air resistance adds a drag acceleration opposite to the velocity:
          </p>
          <p className="callout__equation">a_drag = −k·|v|·v</p>
          <p>
            Drag removes horizontal speed (so vx is no longer constant), limits the height, and
            slows the fall. The path becomes asymmetric: the descent is steeper than the ascent, the
            range shrinks, and the ideal parabola no longer fits. The simulator integrates this model
            numerically in small time steps instead of using the closed-form equations.
          </p>
        </div>
      </div>

      <div className="equations">
        <EquationCard
          tag="Components"
          name="Resolving the launch velocity"
          formula="vx = v₀ cos θ   vy = v₀ sin θ"
          terms={[
            { symbol: 'v₀', meaning: 'launch speed, in m/s' },
            { symbol: 'θ', meaning: 'launch angle above the horizontal, in degrees' },
            { symbol: 'vx', meaning: 'horizontal velocity component, in m/s' },
            { symbol: 'vy', meaning: 'vertical velocity component, in m/s' },
          ]}
        />
        <EquationCard
          tag="Horizontal"
          name="Constant horizontal motion"
          formula="ax = 0   x = v₀ cos θ · t"
          terms={[
            { symbol: 'ax', meaning: 'horizontal acceleration, in m/s²; zero without air resistance' },
            { symbol: 'x', meaning: 'horizontal distance from the launch point, in metres (m)' },
            { symbol: 't', meaning: 'elapsed time since launch, in seconds (s)' },
          ]}
        />
        <EquationCard
          tag="Vertical"
          name="Vertical motion under gravity"
          formula="y = h₀ + v₀ sin θ · t − ½ g t²"
          terms={[
            { symbol: 'y', meaning: 'height above the ground, in metres (m)' },
            { symbol: 'h₀', meaning: 'launch height above the ground, in metres (m)' },
            { symbol: 'g', meaning: 'gravitational acceleration, in m/s²' },
            { symbol: 'vy', meaning: 'vertical velocity v₀ sin θ − g·t, in m/s' },
          ]}
        />
        <EquationCard
          tag="Flight time"
          name="Time to reach the ground"
          formula="t = (v₀ sin θ + √(v₀² sin²θ + 2 g h₀)) / g"
          terms={[
            { symbol: 't', meaning: 'time of flight until y = 0, in seconds (s)' },
            { symbol: 'h₀', meaning: 'launch height; when h₀ = 0 the solution reduces to 2·v₀ sin θ / g' },
          ]}
        />
        <EquationCard
          tag="Range"
          name="Range and peak on level ground"
          formula="R = v₀² sin 2θ / g   H = v₀² sin²θ / (2 g)"
          terms={[
            { symbol: 'R', meaning: 'horizontal range, in metres (m); largest at θ = 45°' },
            { symbol: 'H', meaning: 'maximum height above ground, in metres (m)' },
            { symbol: 'g', meaning: 'gravitational acceleration, in m/s²' },
          ]}
        />
      </div>
    </div>
  );
}

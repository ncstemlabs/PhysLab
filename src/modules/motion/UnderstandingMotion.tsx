import { EquationCard } from '../../components/ui/EquationCard';

const SIGN_CASES = [
  {
    id: 'speed-up-right',
    velocity: 'v > 0 (right)',
    acceleration: 'a > 0 (right)',
    verdict: 'Speeds up to the right',
    note: 'Velocity and acceleration point the same way, so each second adds speed.',
    tone: 'same',
  },
  {
    id: 'slow-right',
    velocity: 'v > 0 (right)',
    acceleration: 'a < 0 (left)',
    verdict: 'Slows down; may reverse',
    note: 'Opposite directions. If the run lasts long enough, velocity reaches zero and the object turns left.',
    tone: 'opposite',
  },
  {
    id: 'speed-up-left',
    velocity: 'v < 0 (left)',
    acceleration: 'a < 0 (left)',
    verdict: 'Speeds up to the left',
    note: 'Both point left. Negative acceleration here makes the object faster, not slower.',
    tone: 'same',
  },
  {
    id: 'slow-left',
    velocity: 'v < 0 (left)',
    acceleration: 'a > 0 (right)',
    verdict: 'Slows down; may reverse',
    note: 'Opposite directions. The leftward velocity shrinks toward zero and can then turn right.',
    tone: 'opposite',
  },
] as const;

/** Complete reference explanation for one-dimensional kinematics. */
export function UnderstandingMotion() {
  return (
    <div className="understand understand--motion">
      <div className="understand__prose">
        <h3>Describing motion along a line</h3>
        <p>
          One-dimensional motion happens along a single straight line, such as a track or a
          corridor. To describe it, choose a <strong>reference point</strong> called the origin and
          a positive direction. In this lab the origin is fixed at <strong>x = 0</strong>, positive
          points to the right along the track, and negative points to the left. Every position is
          then one number with the unit metre (m). A sign is not an optional extra: it tells which
          side of the origin the object is on, or which way a vector points.
        </p>
        <p>
          Motion is described with SI units throughout: position and displacement in metres (m),
          time in seconds (s), velocity in metres per second (m/s) and acceleration in metres per
          second squared (m/s²). This lab uses an ideal <strong>constant-acceleration</strong>{' '}
          model. Air resistance, friction and the size of the object are ignored, so the equations
          below describe the motion exactly.
        </p>

        <h3>Position</h3>
        <p>
          <strong>Position</strong> is an object’s location relative to the chosen reference point.
          At any instant t the position is written x(t). For example, x = +5 m means 5 m to the
          right of the origin, x = 0 means the object is at the origin, and x = −12 m means 12 m to
          the left. Position is a coordinate, so its sign tells where the object is, not which way
          it is moving: an object at x = −12 m can be moving left, moving right, or standing still.
        </p>

        <h3>Distance and displacement</h3>
        <p>
          <strong>Distance</strong> is the total length of the path actually travelled. It is a{' '}
          <strong>scalar</strong>: it has a size but no direction, is measured in metres, and can
          never decrease during a run. <strong>Displacement</strong> is the change in position from
          start to finish. It is a <strong>vector</strong> along the x axis: its sign gives the
          direction of the net change.
        </p>
        <p>
          <strong>Δx = x_final − x_initial</strong>
        </p>
        <p>
          If an object moves from x = 0 m to x = +8 m and then back to x = +5 m, the distance is 8 +
          3 = 11 m, because both legs count. The displacement is only x_final − x_initial = +5 − 0
          = +5 m, because only the final and starting positions matter. If the object returns
          exactly to its start, the distance is still positive but the displacement is zero. A
          negative displacement, such as −48 m, means a net change of 48 m to the left.
        </p>
        <p>
          With constant acceleration, displacement from the start is{' '}
          <strong>Δx = v₀t + ½at²</strong>. Before any reversal, distance equals |Δx|. After a
          reversal the path must be split at the turning point:
        </p>
        <p>
          <strong>distance = |x_turn − x₀| + |x(t) − x_turn|</strong>
        </p>
        <p>
          The simulator calculates distance and displacement separately, so after a reversal the
          distance keeps growing while the displacement can shrink or even pass through zero.
        </p>

        <h3>Speed and velocity</h3>
        <p>
          <strong>Speed</strong> tells how quickly distance is covered. It is a scalar and is never
          negative. <strong>Average speed</strong> divides the total distance by the elapsed time:
        </p>
        <p>
          <strong>average speed = total distance / total time</strong>
        </p>
        <p>
          <strong>Velocity</strong> tells how quickly position changes, including direction. It is
          a vector along the line. <strong>Average velocity</strong> divides displacement by the
          elapsed time interval:
        </p>
        <p>
          <strong>v_avg = Δx / Δt</strong>
        </p>
        <p>
          At t = 0 no time has elapsed (Δt = 0), so the averages are undefined; the simulator shows
          an em dash instead of dividing by zero. Instantaneous velocity v(t) is the velocity at one
          moment, and it is what the speedometer-like readout and the velocity arrow show. The
          magnitude |v| is the instantaneous speed. A cyclist moving left at 6 m/s has velocity −6
          m/s and speed 6 m/s.
        </p>
        <p>
          Speed and velocity answer different questions. An out-and-back run can have a large
          average speed and a zero average velocity, because the return trip cancels the
          displacement but adds to the distance.
        </p>

        <h3>Acceleration</h3>
        <p>
          <strong>Acceleration</strong> is the rate at which velocity changes. It is a vector along
          the line, measured in m/s². For constant acceleration:
        </p>
        <p>
          <strong>a = Δv / Δt</strong>
        </p>
        <p>
          Acceleration is about how velocity changes, not about how fast the object moves. An
          object can move very fast with zero acceleration (constant velocity), or be momentarily at
          rest with a large acceleration (the instant it turns around). A positive acceleration
          points right; a negative acceleration points left.
        </p>
        <p>
          A negative acceleration does <strong>not</strong> always mean slowing down. Whether an
          object speeds up or slows down depends on whether velocity and acceleration point in the
          same direction or in opposite directions. Multiply the signed values: if v·a &gt; 0 they
          point the same way and speed increases; if v·a &lt; 0 they point opposite ways and speed
          decreases. The four cases are:
        </p>

        <div className="sign-grid" role="list" aria-label="How the signs of velocity and acceleration decide whether an object speeds up or slows down">
          {SIGN_CASES.map((item) => (
            <div className={`sign-case sign-case--${item.tone}`} role="listitem" key={item.id}>
              <div className="sign-case__signs">
                <span>{item.velocity}</span>
                <span>{item.acceleration}</span>
              </div>
              <strong>{item.verdict}</strong>
              <p>{item.note}</p>
            </div>
          ))}
        </div>
        <p>
          If acceleration is zero, velocity stays constant and the object keeps its direction (or
          stays at rest). If velocity is momentarily zero while acceleration is not, the object is
          at a turning point: its direction of motion is about to change. That happens at t = −v₀/a
          when v₀ and a have opposite signs.
        </p>

        <div className="callout">
          <h3>Negative acceleration can speed an object up</h3>
          <p>
            Take left as negative. An object moving left at 6 m/s (v = −6 m/s) with a = −2 m/s²
            has velocity −8 m/s one second later: it is moving left faster and faster because both
            vectors point left. The same acceleration applied to an object moving right at +10 m/s
            reduces its velocity to +8 m/s, so there it slows the object down. Read the two signs
            together, never acceleration alone.
          </p>
          <p className="callout__equation">v·a &gt; 0 → speeding up · v·a &lt; 0 → slowing down</p>
        </div>

        <h3>The constant-acceleration equations</h3>
        <p>
          When acceleration a is constant, velocity changes by the same amount a every second:
        </p>
        <p>
          <strong>v(t) = v₀ + at</strong>
        </p>
        <p>
          Position follows from adding the initial position, the displacement at constant velocity
          v₀t, and the extra displacement ½at² caused by the changing velocity:
        </p>
        <p>
          <strong>x(t) = x₀ + v₀t + ½at²</strong>
        </p>
        <p>
          Subtracting x₀ gives displacement: <strong>Δx = v₀t + ½at²</strong>. Eliminating time
          between the position and velocity equations gives the useful velocity-squared relation:
        </p>
        <p>
          <strong>v² = v₀² + 2aΔx</strong>
        </p>
        <p>
          That relation is handy when you know positions and speeds but not the time. It also
          confirms that at a reversal, where v = 0, the turning position satisfies 2a(x_turn − x₀)
          = −v₀².
        </p>

        <h3>Worked example: slowing, turning and coming back</h3>
        <p>
          Let x₀ = −20 m, v₀ = +10 m/s and a = −2 m/s² for 8 s. Velocity is v(t) = 10 − 2t, so it
          reaches zero at t = 5 s. The position at that moment is x(5) = −20 + 50 − 25 = +5 m: the
          turning point. After 5 s velocity is negative, and because acceleration is also negative
          the object speeds up to the left. At t = 8 s:
        </p>
        <ul className="motion-list">
          <li>x(8) = −20 + 80 − 64 = −4 m; displacement Δx = −4 − (−20) = +16 m.</li>
          <li>Total distance = |5 − (−20)| + |−4 − 5| = 25 + 9 = 34 m.</li>
          <li>v(8) = 10 − 16 = −6 m/s; a = −2 m/s² throughout.</li>
          <li>Average velocity = Δx/Δt = 16/8 = +2 m/s; average speed = 34/8 = 4.25 m/s.</li>
        </ul>
        <p>
          The two averages differ because the object covered 34 m of path but ended only 16 m to
          the right of where it started. Check the speed relation: v² = (−6)² = 36 and v₀² + 2aΔx
          = 100 + 2(−2)(16) = 36.
        </p>

        <h3>Reading the three graphs</h3>
        <div className="graph-reading">
          <div className="graph-reading__item">
            <span className="graph-reading__tag">x–t graph</span>
            <p>
              The vertical value is position. The <strong>slope</strong> at any time is the
              velocity. A straight line means constant velocity (zero acceleration); a horizontal
              line means the object is at rest. Constant nonzero acceleration bends the graph into
              a parabola. The graph rises while the object moves right and falls while it moves
              left; a peak or valley marks a reversal.
            </p>
          </div>
          <div className="graph-reading__item">
            <span className="graph-reading__tag">v–t graph</span>
            <p>
              The vertical value is velocity, so the graph can be above (positive) or below
              (negative) the time axis. The <strong>slope</strong> is acceleration: a straight line
              with constant slope means constant acceleration, and a horizontal line means a = 0.
              The value crossing zero is the instant the object turns around. The area between the
              line and the time axis is the displacement, with area below the axis counted as
              negative.
            </p>
          </div>
          <div className="graph-reading__item">
            <span className="graph-reading__tag">a–t graph</span>
            <p>
              The vertical value is acceleration. In this model acceleration is constant, so graph
              is a horizontal line at height a. A line at zero means constant velocity; a line
              above zero means acceleration points right; a line below zero means it points left.
              The same negative line can describe slowing down (while v &gt; 0) and speeding up (once
              v &lt; 0).
            </p>
          </div>
        </div>
        <p>
          All three graphs share the same time axis and playhead. They come from the same recorded
          simulation samples as the track and the live readings, so a value read from one graph
          agrees with the numbers in the readouts at the same time.
        </p>

        <h3>When two objects meet</h3>
        <p>
          Two objects on the same track meet when their position functions are equal:{' '}
          <strong>x_A(t) = x_B(t)</strong>. With constant acceleration each side has a t² term, so
          subtracting gives a quadratic equation in time. It can have no solution (they never
          meet), one solution (they meet once), or two solutions (they meet twice, for example
          starting together and later catching up again). Only non-negative times inside the run
          count.
        </p>
        <p>
          For example, A starts at −30 m with v₀ = +8 m/s and B starts at 0 m with v₀ = +4 m/s,
          both with a = 0. Setting −30 + 8t = 4t gives 4t = 30, so t = 7.5 s and x = 4 × 7.5 = 30 m.
          The simulator solves the full quadratic for any pair of setups, including ones where
          acceleration differs. A destination race is solved with the same position equation: find
          the earliest time at which x(t) equals the destination position, then compare that time
          for A and B.
        </p>
        <p>
          One caution: meeting means sharing a position at the same instant, not having the same
          velocity. Two objects can pass each other with different velocities, and can share the
          same velocity forever while staying a fixed distance apart (parallel motion, never
          meeting).
        </p>
      </div>

      <div className="equations">
        <EquationCard
          tag="Position"
          name="Position at time t"
          formula="x(t) = x₀ + v₀t + ½at²"
          terms={[
            { symbol: 'x(t)', meaning: 'position at time t, in m' },
            { symbol: 'x₀', meaning: 'initial position at t = 0, in m' },
            { symbol: 'v₀', meaning: 'initial velocity, in m/s' },
            { symbol: 'a', meaning: 'constant acceleration, in m/s²' },
            { symbol: 't', meaning: 'elapsed time, in s' },
          ]}
        />
        <EquationCard
          tag="Velocity"
          name="Velocity at time t"
          formula="v(t) = v₀ + at"
          terms={[
            { symbol: 'v(t)', meaning: 'instantaneous velocity at time t, in m/s' },
            { symbol: 'v₀', meaning: 'initial velocity, in m/s; sign gives direction' },
            { symbol: 'a', meaning: 'constant acceleration, in m/s²' },
            { symbol: 't', meaning: 'elapsed time, in s' },
          ]}
        />
        <EquationCard
          tag="Acceleration"
          name="Constant acceleration"
          formula="a(t) = a = Δv / Δt"
          terms={[
            { symbol: 'a', meaning: 'constant acceleration, in m/s²' },
            { symbol: 'Δv', meaning: 'change in velocity v(t) − v₀, in m/s' },
            { symbol: 'Δt', meaning: 'elapsed time interval, in s' },
          ]}
        />
        <EquationCard
          tag="Displacement"
          name="Displacement from the start"
          formula="Δx = x(t) − x₀ = v₀t + ½at²"
          terms={[
            { symbol: 'Δx', meaning: 'net change in position, in m; can be negative' },
            { symbol: 'x(t)', meaning: 'final position, in m' },
            { symbol: 'x₀', meaning: 'initial position, in m' },
          ]}
        />
        <EquationCard
          tag="Average"
          name="Average velocity"
          formula="v_avg = Δx / Δt"
          terms={[
            { symbol: 'v_avg', meaning: 'average velocity, in m/s; sign gives net direction' },
            { symbol: 'Δx', meaning: 'displacement x_final − x_initial, in m' },
            { symbol: 'Δt', meaning: 'elapsed time, in s; must be greater than zero' },
          ]}
        />
        <EquationCard
          tag="Average"
          name="Average speed"
          formula="average speed = total distance / Δt"
          terms={[
            { symbol: 'total distance', meaning: 'length of the whole path travelled, in m' },
            { symbol: 'Δt', meaning: 'elapsed time, in s' },
            { symbol: 'average speed', meaning: 'scalar speed, in m/s; never negative' },
          ]}
        />
        <EquationCard
          tag="Check"
          name="Velocity–displacement relation"
          formula="v² = v₀² + 2aΔx"
          terms={[
            { symbol: 'v', meaning: 'velocity at time t, in m/s' },
            { symbol: 'v₀', meaning: 'initial velocity, in m/s' },
            { symbol: 'a', meaning: 'constant acceleration, in m/s²' },
            { symbol: 'Δx', meaning: 'displacement from the start, in m' },
          ]}
        />
        <EquationCard
          tag="Turning point"
          name="Time when velocity is zero"
          formula="t_turn = −v₀ / a"
          terms={[
            { symbol: 't_turn', meaning: 'time when v = 0 and the object reverses, in s' },
            { symbol: 'v₀', meaning: 'initial velocity, in m/s' },
            { symbol: 'a', meaning: 'nonzero acceleration opposite in sign to v₀, in m/s²' },
          ]}
        />
      </div>
    </div>
  );
}

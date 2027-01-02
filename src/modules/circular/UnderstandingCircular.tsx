import { EquationCard } from '../../components/ui/EquationCard';

/** Complete reference explanation for circular motion. */
export function UnderstandingCircular() {
  return (
    <div className="understand understand--circular">
      <div className="understand__prose">
        <h3>Motion on a circle</h3>
        <p>
          Circular motion occurs when an object travels along a circular path around a central
          point or axis. This lab shows a <strong>top view</strong> of the path. A reference ray
          points to the right from the centre, at 0°. The object’s position on the circle is the
          angle θ measured from that ray, and the radius r is the distance from the centre to the
          object. The radius of the path is always positive.
        </p>
        <p>
          All calculations use SI units and radians. Angles are stored in radians internally and
          converted to degrees only for display. One full revolution is 2π rad, which equals 360°,
          so 1 rad ≈ 57.3°. Counterclockwise rotation is positive: θ and ω increase for
          counterclockwise motion and decrease for clockwise motion.
        </p>

        <h3>Angular displacement and angular velocity</h3>
        <p>
          <strong>Angular displacement</strong> θ is the angle through which the object rotates
          from its starting ray. It is the arc length s divided by the radius: <strong>θ = s / r</strong>,
          with θ in radians when s and r are in metres. In the simulator the angle starts at zero
          and accumulates signed revolutions, so two full counterclockwise turns read θ = 4π rad,
          while one clockwise turn reads θ = −2π rad.
        </p>
        <p>
          <strong>Angular velocity</strong> ω is the rate at which angular displacement changes:
        </p>
        <p>
          <strong>ω = Δθ / Δt</strong>
        </p>
        <p>
          It is measured in radians per second (rad/s). A larger ω means the object sweeps a larger
          angle each second. Its sign gives the rotation direction: positive for counterclockwise,
          negative for clockwise. In uniform circular motion ω is constant, so the object turns
          through equal angles in equal times.
        </p>

        <h3>Period and frequency</h3>
        <p>
          The <strong>period</strong> T is the time required for one complete revolution. One full
          revolution is 2π radians, so at constant angular speed |ω|:
        </p>
        <p>
          <strong>T = 2π / |ω| = 2πr / v</strong>
        </p>
        <p>
          The <strong>frequency</strong> f is the number of complete revolutions per second,
          measured in hertz (Hz). Frequency and period are reciprocals:
        </p>
        <p>
          <strong>f = 1 / T</strong>
        </p>
        <p>
          For example, r = 3 m and v = 6 m/s give ω = 2 rad/s, T = 2π / 2 = π ≈ 3.14 s, and f = 1/π
          ≈ 0.32 Hz. A faster object at the same radius has a larger ω, a shorter period and a
          higher frequency. If the object is momentarily at rest, T and f are undefined; the
          simulator shows a dash instead of dividing by zero.
        </p>

        <h3>Tangential speed</h3>
        <p>
          The <strong>tangential speed</strong> v is the speed of the object along its circular
          path. At every instant its direction is tangent to the circle, perpendicular to the
          radius, and pointing the way the object moves. Angular velocity and tangential speed are
          linked by:
        </p>
        <p>
          <strong>v = rω</strong>
        </p>
        <p>
          This is a strict relationship, not two independent settings. If r = 3 m and ω = 2 rad/s,
          then v = 3 × 2 = 6 m/s. At the same angular velocity, doubling the radius doubles the
          tangential speed. At the same tangential speed, doubling the radius halves the angular
          velocity. In this lab you choose whether the speed controls edit v or ω; the other
          quantity is always recalculated so v = rω stays exact.
        </p>

        <h3>Centripetal acceleration</h3>
        <p>
          Speed and velocity are different. Speed is a magnitude; velocity is a vector with both
          magnitude and direction. On a circular path the direction of the velocity arrow changes
          at every instant, even when its length stays constant. A changing velocity is an
          acceleration, so an object in uniform circular motion is accelerating even though its
          speed does not change.
        </p>
        <p>
          That acceleration points directly toward the centre of the circle and is called{' '}
          <strong>centripetal acceleration</strong> (from Latin words meaning “centre-seeking”). Its
          magnitude is:
        </p>
        <p>
          <strong>a_c = v² / r = rω²</strong>
        </p>
        <p>
          The two forms agree because v = rω: substituting v = rω into v² / r gives r²ω² / r =
          rω². For v = 6 m/s and r = 3 m, a_c = 36 / 3 = 12 m/s². With ω = 2 rad/s, rω² = 3 × 4 = 12
          m/s². In uniform circular motion the acceleration arrow has constant length and stays
          perpendicular to the velocity arrow, always pointing at the centre.
        </p>

        <h3>Centripetal force</h3>
        <p>
          By Newton’s second law, a net force is needed to produce an acceleration. The net inward
          force required to keep an object moving in a circle is called{' '}
          <strong>centripetal force</strong>:
        </p>
        <p>
          <strong>F_c = m a_c = m v² / r = m r ω²</strong>
        </p>
        <p>
          It points in the same direction as the centripetal acceleration, toward the centre. Its
          magnitude grows with mass, with the square of the tangential speed, and with radius when
          ω is fixed. For m = 2 kg, v = 6 m/s and r = 3 m: F_c = 2 × 12 = 24 N. If the speed
          doubles to 12 m/s at the same radius, a_c quadruples to 48 m/s² and F_c quadruples to 96
          N.
        </p>

        <div className="callout">
          <h3>Centripetal force is not a separate kind of force</h3>
          <p>
            “Centripetal force” is a role, not a new force to add to a free-body diagram. It is the
            name for the <strong>net inward force</strong> that produces circular motion. A real
            force supplies it: the tension in a string, gravity on an orbiting satellite, static
            friction between tyres and a road, the normal force from a banked track or the wall of
            a rotating drum, or an electric force on a charged particle. Only the real forces act
            on the object; their inward net component is what we call centripetal force.
          </p>
          <p>
            There is no outward “centrifugal force” pushing the object away from the centre in the
            inertial point of view used here. When you feel pushed outward while a car turns, your
            body tends to keep moving in a straight line by inertia while the car turns inward
            beneath you. If the inward force disappears, for example if a string breaks, the object
            does not fly radially outward; it continues along the tangent to the circle at the
            moment the force vanished.
          </p>
          <p className="callout__equation">F_c = m a_c = m v² / r = m r ω² · always inward</p>
        </div>

        <h3>Uniform and non-uniform circular motion</h3>
        <p>
          <strong>Uniform circular motion</strong> means the object moves around the circle with
          constant tangential speed. Then ω is constant, the period and frequency are constant, and
          the centripetal acceleration has constant magnitude a_c = v² / r even though its
          direction keeps turning to stay pointed at the centre.
        </p>
        <p>
          <strong>Non-uniform circular motion</strong> means the tangential speed changes as the
          object travels around the same path. The rate of change of the tangential speed is the{' '}
          <strong>tangential acceleration</strong> a_t = dv/dt, measured in m/s². If the object
          speeds up, a_t points along the velocity and makes v grow. If the object slows down, a_t
          points opposite to the velocity and makes v shrink. Tangential acceleration changes the{' '}
          <em>magnitude</em> of the velocity; centripetal acceleration a_c = v² / r changes its{' '}
          <em>direction</em> and always points to the centre.
        </p>
        <p>
          Because the tangential acceleration is tangent to the circle and the centripetal
          acceleration is radial, they are perpendicular. Their vector sum is the total
          acceleration, with magnitude:
        </p>
        <p>
          <strong>a_total = √(a_t² + a_c²)</strong>
        </p>
        <p>
          Its direction lies between the inward radial direction and the tangent: ahead of the
          inward direction when speeding up, behind it when slowing down. In this lab the speed
          changes linearly at constant a_t: v(t) = v₀ + a_t·t. When a_t is negative, the speed
          decreases to zero and the object stops on the circle; it does not reverse direction.
        </p>

        <div className="compare" role="list" aria-label="How tangential acceleration changes circular motion">
          <div className="compare__item" role="listitem">
            <span className="compare__label">Speeding up · a_t &gt; 0</span>
            <p>
              Tangential acceleration points the same way as the velocity. Speed grows, so a_c =
              v² / r grows too. The total acceleration arrow points inward and slightly forward,
              ahead of the radius.
            </p>
          </div>
          <div className="compare__item" role="listitem">
            <span className="compare__label">Slowing down · a_t &lt; 0</span>
            <p>
              Tangential acceleration points opposite to the velocity. Speed shrinks, so a_c = v² /
              r shrinks too. The total acceleration arrow points inward and slightly backward.
              At zero speed the object stops.
            </p>
          </div>
          <div className="compare__item" role="listitem">
            <span className="compare__label">Constant speed · a_t = 0</span>
            <p>
              The tangential acceleration is zero, so total acceleration equals the centripetal
              acceleration and points straight at the centre. This is uniform circular motion.
            </p>
          </div>
        </div>

        <h3>Worked examples</h3>
        <p>
          <strong>Uniform motion.</strong> An object of mass 2 kg moves counterclockwise on a circle
          of radius 3 m at 6 m/s for 10 s.
        </p>
        <ul className="compare__list circular-list">
          <li>ω = v / r = 6 / 3 = 2 rad/s (positive, because the motion is counterclockwise).</li>
          <li>T = 2π / ω = π ≈ 3.14 s; f = 1 / T ≈ 0.32 Hz.</li>
          <li>a_c = v² / r = 36 / 3 = 12 m/s², inward; F_c = m a_c = 2 × 12 = 24 N, inward.</li>
          <li>
            In 10 s the angle is θ = ωt = 20 rad ≈ 1145.9°, which is 3 complete revolutions
            (6π ≈ 18.85 rad) plus 1.15 rad. The angle readout keeps the full cumulative value θ =
            20.00 rad; the revolution counter reads 3.
          </li>
        </ul>
        <p>
          <strong>Non-uniform motion.</strong> The same object starts at 6 m/s with tangential
          acceleration +2 m/s². After 2 s, v = 6 + 2 × 2 = 10 m/s. The arc travelled is s = v₀t +
          ½a_t t² = 12 + 4 = 16 m, so θ = 16 / 3 ≈ 5.33 rad. At that instant a_c = 10² / 3 ≈ 33.33
          m/s² and a_total = √(2² + 33.33²) ≈ 33.39 m/s². If instead a_t = −2 m/s², the object slows
          from 10 m/s and reaches zero speed after 5 s, having travelled 25 m along the path
          (θ ≈ 6.25 rad). It then remains at rest on the circle for the rest of the run.
        </p>

        <h3>Reading the four graphs</h3>
        <div className="graph-reading">
          <div className="graph-reading__item">
            <span className="graph-reading__tag">θ–t graph</span>
            <p>
              The vertical value is angular displacement θ in radians, signed by direction. In
              uniform circular motion θ grows linearly in time: a straight line whose slope is the
              angular velocity ω. A clockwise rotation gives a straight line sloping downward. In
              non-uniform motion the curve bends, showing that ω changes.
            </p>
          </div>
          <div className="graph-reading__item">
            <span className="graph-reading__tag">ω–t graph</span>
            <p>
              The vertical value is angular velocity ω in rad/s. For uniform motion it is a
              horizontal line at constant ω. With constant tangential acceleration a_t, the
              magnitude of ω changes at the constant rate a_t / r, so the graph is a straight slope
              until a slowing object stops, where it reaches zero and stays there.
            </p>
          </div>
          <div className="graph-reading__item">
            <span className="graph-reading__tag">a_c–t graph</span>
            <p>
              The vertical value is the magnitude of centripetal acceleration, a_c = v² / r. For
              uniform motion it is a horizontal line. When the object speeds up, a_c grows with
              the square of the speed, so the graph curves upward; when it slows down, a_c falls
              to zero at the moment the object stops.
            </p>
          </div>
          <div className="graph-reading__item">
            <span className="graph-reading__tag">F_c–t graph</span>
            <p>
              The vertical value is the net inward force, F_c = m a_c. Its shape matches the a_c–t
              graph multiplied by mass. Changing the mass slider updates the force readings and
              the F_c graph immediately without restarting the run. Increasing mass does not change
              the centripetal acceleration needed for the same path and speed; it increases the
              force required to provide it.
            </p>
          </div>
        </div>
        <p>
          All four graphs use the same recorded simulation samples as the orbit, vectors and
          live readouts, and they share the same time axis and playhead. Hover or tap a graph, or
          focus it and use the left and right arrow keys, to inspect the recorded value at any
          earlier time.
        </p>

        <h3>How the quantities fit together</h3>
        <p>
          Start with the geometry: a circle of radius r and an angle θ in radians. Angular
          velocity connects angle to time: ω = Δθ / Δt, which gives T = 2π / |ω| and f = 1 / T.
          The radius connects angle to distance along the path: v = rω. The direction change of
          that velocity requires a_c = v² / r = rω² toward the centre, and Newton’s second law
          turns that acceleration into the net inward force F_c = m a_c. Every simulator readout,
          vector and graph in this lab is calculated from these relationships.
        </p>
      </div>

      <div className="equations">
        <EquationCard
          tag="Angle"
          name="Angular displacement"
          formula="θ = s / r"
          terms={[
            { symbol: 'θ', meaning: 'signed angle swept from the reference ray, in rad (counterclockwise positive)' },
            { symbol: 's', meaning: 'arc length travelled along the circle, in m' },
            { symbol: 'r', meaning: 'radius of the circular path, in m; always positive' },
          ]}
        />
        <EquationCard
          tag="Rotation rate"
          name="Angular velocity"
          formula="ω = Δθ / Δt"
          terms={[
            { symbol: 'ω', meaning: 'signed angular velocity, in rad/s; + counterclockwise, − clockwise' },
            { symbol: 'Δθ', meaning: 'change in angular displacement, in rad' },
            { symbol: 'Δt', meaning: 'elapsed time interval, in s' },
          ]}
        />
        <EquationCard
          tag="One revolution"
          name="Period"
          formula="T = 2π / |ω| = 2πr / v"
          terms={[
            { symbol: 'T', meaning: 'time for one full revolution (2π rad), in s' },
            { symbol: 'ω', meaning: 'angular velocity, in rad/s; only the magnitude sets the period' },
            { symbol: 'r', meaning: 'radius, in m' },
            { symbol: 'v', meaning: 'tangential speed, in m/s' },
          ]}
        />
        <EquationCard
          tag="Revolution rate"
          name="Frequency"
          formula="f = 1 / T = |ω| / 2π"
          terms={[
            { symbol: 'f', meaning: 'number of complete revolutions per second, in Hz' },
            { symbol: 'T', meaning: 'period, in s' },
            { symbol: 'ω', meaning: 'angular velocity, in rad/s' },
          ]}
        />
        <EquationCard
          tag="Along the path"
          name="Tangential speed"
          formula="v = rω"
          terms={[
            { symbol: 'v', meaning: 'speed along the tangent to the circle, in m/s' },
            { symbol: 'r', meaning: 'radius of the circular path, in m' },
            { symbol: 'ω', meaning: 'angular velocity magnitude, in rad/s' },
          ]}
        />
        <EquationCard
          tag="Toward the centre"
          name="Centripetal acceleration"
          formula="a_c = v² / r = rω²"
          terms={[
            { symbol: 'a_c', meaning: 'centripetal acceleration magnitude, in m/s²; points to the centre' },
            { symbol: 'v', meaning: 'tangential speed, in m/s' },
            { symbol: 'r', meaning: 'radius of the circular path, in m' },
            { symbol: 'ω', meaning: 'angular velocity magnitude, in rad/s' },
          ]}
        />
        <EquationCard
          tag="Net inward force"
          name="Centripetal force"
          formula="F_c = m a_c = m v² / r = m r ω²"
          terms={[
            { symbol: 'F_c', meaning: 'net inward force that produces circular motion, in N' },
            { symbol: 'm', meaning: 'mass of the moving object, in kg' },
            { symbol: 'a_c', meaning: 'centripetal acceleration, in m/s²' },
            { symbol: 'v', meaning: 'tangential speed, in m/s' },
            { symbol: 'r', meaning: 'radius of the circular path, in m' },
          ]}
        />
        <EquationCard
          tag="Non-uniform"
          name="Tangential and total acceleration"
          formula="a_t = dv/dt   ·   a_total = √(a_t² + a_c²)"
          terms={[
            { symbol: 'a_t', meaning: 'rate of change of tangential speed, in m/s²; along the tangent' },
            { symbol: 'a_c', meaning: 'centripetal acceleration, a_c = v² / r, in m/s²; radial' },
            { symbol: 'a_total', meaning: 'magnitude of the resultant acceleration, in m/s²' },
            { symbol: 'v', meaning: 'instantaneous tangential speed, in m/s' },
          ]}
        />
      </div>
    </div>
  );
}

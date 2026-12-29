import { describe, expect, it } from 'vitest';
import { GRAVITY_PRESETS } from './gravity';
import {
  PROJECTILE_ANGLE_MAX,
  PROJECTILE_ANGLE_MIN,
  PROJECTILE_DRAG_DEFAULT,
  PROJECTILE_DRAG_MAX,
  PROJECTILE_DRAG_MIN,
  PROJECTILE_GRAVITY_MAX,
  PROJECTILE_GRAVITY_MIN,
  PROJECTILE_HEIGHT_MAX,
  PROJECTILE_HEIGHT_MIN,
  PROJECTILE_SPEED_MAX,
  PROJECTILE_SPEED_MIN,
  accelerationAt,
  apexTime,
  computeTrajectory,
  idealStateAt,
  idealSummary,
  initialVelocities,
  landingTime,
  usesDrag,
  type ProjectileConditions,
} from './projectile';

const earth: ProjectileConditions = {
  speed: 20,
  angle: 45,
  gravity: 9.81,
  height: 0,
  airResistance: false,
  drag: 0,
};

function withDrag(overrides: Partial<ProjectileConditions> = {}): ProjectileConditions {
  return { ...earth, airResistance: true, drag: 0.05, ...overrides };
}

describe('initial velocity components', () => {
  it('resolves a 45° launch into equal components', () => {
    const { vx, vy } = initialVelocities(earth);
    expect(vx).toBeCloseTo(20 * Math.cos(Math.PI / 4), 10);
    expect(vy).toBeCloseTo(20 * Math.sin(Math.PI / 4), 10);
    expect(vx).toBeCloseTo(14.1421356, 6);
    expect(vy).toBeCloseTo(14.1421356, 6);
  });

  it('gives a purely horizontal velocity at 0°', () => {
    const { vx, vy } = initialVelocities({ ...earth, angle: 0 });
    expect(vx).toBe(20);
    expect(vy).toBe(0);
  });

  it('gives a purely vertical velocity at 90°', () => {
    const { vx, vy } = initialVelocities({ ...earth, angle: 90 });
    expect(vx).toBe(0);
    expect(vy).toBe(20);
  });

  it('uses radians internally: 30° gives sin = 0.5', () => {
    const { vx, vy } = initialVelocities({ ...earth, angle: 30 });
    expect(vx).toBeCloseTo(20 * Math.sqrt(3) / 2, 10);
    expect(vy).toBeCloseTo(10, 10);
  });
});

describe('horizontal launch (θ = 0, nonzero height)', () => {
  const horizontal: ProjectileConditions = { ...earth, speed: 12, angle: 0, height: 20 };

  it('falls for t = √(2h/g) and keeps vx constant', () => {
    const t = Math.sqrt((2 * 20) / 9.81);
    const summary = idealSummary(horizontal);
    expect(summary.flightTime).toBeCloseTo(t, 10);
    expect(summary.range).toBeCloseTo(12 * t, 10);
    expect(summary.range).toBeCloseTo(24.2313, 4);
    expect(summary.maxHeight).toBe(20);
    expect(summary.apexTime).toBe(0);
    const state = idealStateAt(1, horizontal);
    expect(state.vx).toBe(12);
    expect(state.vy).toBeCloseTo(-9.81, 10);
    expect(state.x).toBeCloseTo(12, 10);
    expect(state.y).toBeCloseTo(20 - 4.905, 10);
    expect(state.ax).toBe(0);
    expect(state.ay).toBe(-9.81);
  });

  it('reaches the ground at the computed range and speed', () => {
    const summary = idealSummary(horizontal);
    expect(summary.finalVx).toBe(12);
    expect(summary.finalVy).toBeCloseTo(-9.81 * summary.flightTime, 9);
    expect(summary.finalSpeed).toBeCloseTo(Math.sqrt(12 ** 2 + 2 * 9.81 * 20), 9);
    expect(summary.finalSpeed).toBeCloseTo(23.1603, 4);
    expect(summary.finalAngle).toBeCloseTo(58.79, 1);
    const end = idealStateAt(summary.flightTime, horizontal);
    expect(end.landed).toBe(true);
    expect(end.y).toBe(0);
    expect(end.x).toBeCloseTo(summary.range, 9);
  });

  it('ends at once when launched along the ground', () => {
    const ground: ProjectileConditions = { ...earth, speed: 10, angle: 0, height: 0 };
    expect(landingTime(ground)).toBe(0);
    const summary = idealSummary(ground);
    expect(summary.range).toBe(0);
    expect(idealStateAt(0, ground).landed).toBe(true);
  });
});

describe('45° launch from ground level', () => {
  it('gives R = v0²/g, H = v0²/(4g) and t = √2·v0/g', () => {
    const summary = idealSummary(earth);
    expect(summary.range).toBeCloseTo(400 / 9.81, 10);
    expect(summary.range).toBeCloseTo(40.7747, 4);
    expect(summary.maxHeight).toBeCloseTo(400 / (4 * 9.81), 10);
    expect(summary.maxHeight).toBeCloseTo(10.1937, 4);
    expect(summary.flightTime).toBeCloseTo((Math.SQRT2 * 20) / 9.81, 10);
    expect(summary.flightTime).toBeCloseTo(2.8832, 4);
    expect(summary.apexTime).toBeCloseTo(summary.flightTime / 2, 10);
    expect(summary.apexX).toBeCloseTo(summary.range / 2, 10);
  });

  it('has zero vertical velocity and maximum height at the apex', () => {
    const summary = idealSummary(earth);
    const apex = idealStateAt(summary.apexTime, earth);
    expect(apex.vy).toBeCloseTo(0, 9);
    expect(apex.y).toBeCloseTo(summary.maxHeight, 9);
    expect(apex.landed).toBe(false);
    expect(idealStateAt(summary.apexTime - 0.01, earth).vy).toBeGreaterThan(0);
    expect(idealStateAt(summary.apexTime + 0.01, earth).vy).toBeLessThan(0);
  });

  it('lands with the launch speed at 45° below the horizontal', () => {
    const summary = idealSummary(earth);
    expect(summary.finalSpeed).toBeCloseTo(20, 9);
    expect(summary.finalVx).toBeCloseTo(20 * Math.cos(Math.PI / 4), 9);
    expect(summary.finalVy).toBeCloseTo(-20 * Math.sin(Math.PI / 4), 9);
    expect(summary.finalAngle).toBeCloseTo(45, 9);
  });

  it('is symmetric: y(t) = y(t_f - t)', () => {
    const t = 0.7;
    const flight = landingTime(earth);
    expect(idealStateAt(t, earth).y).toBeCloseTo(idealStateAt(flight - t, earth).y, 9);
    expect(idealStateAt(t, earth).vy).toBeCloseTo(-idealStateAt(flight - t, earth).vy, 9);
  });
});

describe('90° vertical launch', () => {
  it('rises straight up and returns to the launch point', () => {
    const vertical: ProjectileConditions = { ...earth, angle: 90 };
    const summary = idealSummary(vertical);
    expect(summary.range).toBeCloseTo(0, 12);
    expect(summary.apexX).toBeCloseTo(0, 12);
    expect(summary.maxHeight).toBeCloseTo(400 / (2 * 9.81), 10);
    expect(summary.flightTime).toBeCloseTo((2 * 20) / 9.81, 10);
    expect(summary.finalSpeed).toBeCloseTo(20, 9);
    expect(summary.finalVx).toBe(0);
    expect(summary.finalAngle).toBeCloseTo(90, 9);
    const mid = idealStateAt(summary.apexTime, vertical);
    expect(mid.x).toBe(0);
    expect(mid.vx).toBe(0);
    expect(mid.vy).toBeCloseTo(0, 9);
  });

  it('adds flight time when launched from a height', () => {
    const vertical: ProjectileConditions = { ...earth, angle: 90, height: 10 };
    const expected = (20 + Math.sqrt(20 ** 2 + 2 * 9.81 * 10)) / 9.81;
    expect(landingTime(vertical)).toBeCloseTo(expected, 10);
    expect(idealSummary(vertical).maxHeight).toBeCloseTo(10 + 400 / (2 * 9.81), 9);
    expect(idealStateAt(landingTime(vertical), vertical).vy).toBeCloseTo(
      -Math.sqrt(20 ** 2 + 2 * 9.81 * 10),
      8,
    );
  });
});

describe('different gravitational accelerations', () => {
  it('scales range and height inversely with g for a ground launch', () => {
    for (const preset of GRAVITY_PRESETS) {
      const conditions = { ...earth, gravity: preset.gravity };
      const summary = idealSummary(conditions);
      expect(summary.range).toBeCloseTo(400 / preset.gravity, 8);
      expect(summary.maxHeight).toBeCloseTo(100 / preset.gravity, 8);
      expect(summary.flightTime).toBeCloseTo((2 * 20 * Math.sin(Math.PI / 4)) / preset.gravity, 8);
    }
  });

  it('gives the documented values on the Moon, Mars and Jupiter', () => {
    const moon = idealSummary({ ...earth, gravity: 1.62 });
    const mars = idealSummary({ ...earth, gravity: 3.71 });
    const jupiter = idealSummary({ ...earth, gravity: 24.79 });
    expect(moon.range).toBeCloseTo(246.9136, 3);
    expect(mars.range).toBeCloseTo(107.8167, 3);
    expect(jupiter.range).toBeCloseTo(16.1355, 3);
    expect(moon.flightTime).toBeGreaterThan(mars.flightTime);
    expect(mars.flightTime).toBeGreaterThan(idealSummary(earth).flightTime);
    expect(idealSummary(earth).flightTime).toBeGreaterThan(jupiter.flightTime);
  });

  it('works for any custom gravity value', () => {
    const custom = idealSummary({ ...earth, gravity: 5 });
    expect(custom.range).toBeCloseTo(80, 10);
    expect(custom.maxHeight).toBeCloseTo(20, 10);
  });
});

describe('nonzero launch height', () => {
  const raised: ProjectileConditions = { ...earth, speed: 15, angle: 30, height: 10 };

  it('solves the full quadratic for the landing time', () => {
    const vy0 = 15 * Math.sin(Math.PI / 6);
    const expected = (vy0 + Math.sqrt(vy0 ** 2 + 2 * 9.81 * 10)) / 9.81;
    expect(landingTime(raised)).toBeCloseTo(expected, 10);
    expect(landingTime(raised)).toBeCloseTo(2.3842, 4);
    expect(landingTime(raised)).toBeGreaterThan(landingTime({ ...raised, height: 0 }));
  });

  it('increases the range and the maximum height above the ground', () => {
    const flat = idealSummary({ ...raised, height: 0 });
    const high = idealSummary(raised);
    expect(high.range).toBeCloseTo(15 * Math.cos(Math.PI / 6) * landingTime(raised), 9);
    expect(high.range).toBeGreaterThan(flat.range);
    expect(high.maxHeight).toBeCloseTo(10 + (15 * Math.sin(Math.PI / 6)) ** 2 / (2 * 9.81), 9);
    expect(high.maxHeight).toBeGreaterThan(flat.maxHeight);
    expect(high.finalAngle).toBeGreaterThan(flat.finalAngle);
  });

  it('keeps impact speed equal to √(v0² + 2gh0) by energy conservation', () => {
    const summary = idealSummary(raised);
    expect(summary.finalSpeed).toBeCloseTo(Math.sqrt(15 ** 2 + 2 * 9.81 * 10), 8);
    expect(summary.finalVy).toBeCloseTo(-Math.sqrt(summary.finalSpeed ** 2 - summary.finalVx ** 2), 8);
  });

  it('starts at the launch height and touches y = 0 at the landing time', () => {
    expect(idealStateAt(0, raised).y).toBe(10);
    expect(idealStateAt(0, raised).x).toBe(0);
    const t = landingTime(raised);
    expect(idealStateAt(t, raised).y).toBe(0);
    expect(idealStateAt(t - 1e-6, raised).y).toBeGreaterThan(0);
    expect(idealStateAt(t, raised).landed).toBe(true);
  });
});

describe('state clamping and trajectory structure', () => {
  it('clamps negative times to the launch state', () => {
    const state = idealStateAt(-4, { ...earth, height: 5 });
    expect(state.time).toBe(0);
    expect(state.x).toBe(0);
    expect(state.y).toBe(5);
    expect(state.landed).toBe(false);
  });

  it('stops at the landing point after touchdown', () => {
    const summary = idealSummary(earth);
    const state = idealStateAt(50, earth);
    expect(state.landed).toBe(true);
    expect(state.time).toBeCloseTo(summary.flightTime, 10);
    expect(state.x).toBeCloseTo(summary.range, 9);
    expect(state.y).toBe(0);
  });

  it('builds an ideal trajectory whose samples match at()', () => {
    const trajectory = computeTrajectory(earth);
    expect(trajectory.model).toBe('ideal');
    expect(trajectory.points.length).toBe(241);
    expect(trajectory.points[0].x).toBe(0);
    expect(trajectory.points[0].y).toBe(0);
    const last = trajectory.points[trajectory.points.length - 1];
    expect(last.landed).toBe(true);
    expect(last.y).toBe(0);
    expect(last.x).toBeCloseTo(trajectory.summary.range, 9);
    for (const t of [0, 0.4, 1.3, 2.2, 5]) {
      expect(trajectory.at(t)).toEqual(trajectory.at(t));
      expect(trajectory.at(t).x).toBeCloseTo(idealStateAt(t, earth).x, 12);
      expect(trajectory.at(t).y).toBeCloseTo(idealStateAt(t, earth).y, 12);
    }
  });
});

describe('air resistance — quadratic drag model', () => {
  it('switches to the drag model only when air resistance is on and k > 0', () => {
    expect(usesDrag(earth)).toBe(false);
    expect(usesDrag({ ...earth, airResistance: true, drag: 0 })).toBe(false);
    expect(usesDrag(withDrag())).toBe(true);
    expect(computeTrajectory({ ...earth, airResistance: true, drag: 0 }).model).toBe('ideal');
    expect(computeTrajectory(withDrag()).model).toBe('drag');
  });

  it('accelerates opposite to the velocity vector', () => {
    const still = accelerationAt(0, 0, 9.81, 0.05);
    expect(still.ax).toBeCloseTo(0, 12);
    expect(still.ay).toBe(-9.81);

    const right = accelerationAt(10, 0, 9.81, 0.1);
    expect(right.ax).toBeCloseTo(-10, 10);
    expect(right.ay).toBe(-9.81);
    expect(right.speed).toBe(10);

    const rising = accelerationAt(12, 16, 9.81, 0.05);
    // |v| = 20, k|v| = 1 → drag = (-12, -16)
    expect(rising.ax).toBeCloseTo(-12, 9);
    expect(rising.ay).toBeCloseTo(-9.81 - 16, 9);
    // The drag part has a negative dot product with the velocity.
    expect(rising.ax * 12 + (rising.ay + 9.81) * 16).toBeLessThan(0);
  });

  it('reduces range, maximum height, flight time and impact speed', () => {
    const ideal = idealSummary(earth);
    const dragged = computeTrajectory(withDrag()).summary;
    expect(dragged.range).toBeLessThan(ideal.range);
    expect(dragged.maxHeight).toBeLessThan(ideal.maxHeight);
    expect(dragged.flightTime).toBeLessThan(ideal.flightTime);
    expect(dragged.finalSpeed).toBeLessThan(ideal.finalSpeed);
    // Sanity: the change is large enough to see, not a rounding artefact.
    expect(ideal.range - dragged.range).toBeGreaterThan(3);
    expect(ideal.maxHeight - dragged.maxHeight).toBeGreaterThan(1);
  });

  it('makes the path asymmetric with a steeper descent', () => {
    const trajectory = computeTrajectory(withDrag());
    const s = trajectory.summary;
    // Drag slows the rise more than the fall, so the apex arrives before the
    // half-way point in time and the projectile lands steeper than it launched.
    expect(s.apexTime).toBeLessThan(s.flightTime / 2);
    expect(s.finalAngle).toBeGreaterThan(45);
    expect(s.finalVy).toBeLessThan(0);
    // Height at the landing time is still exactly zero.
    expect(trajectory.at(s.flightTime).y).toBe(0);
  });

  it('slows the horizontal velocity continuously', () => {
    const trajectory = computeTrajectory(withDrag());
    const vx0 = trajectory.at(0).vx;
    const vxMid = trajectory.at(1).vx;
    const vxEnd = trajectory.at(trajectory.summary.flightTime).vx;
    expect(vxMid).toBeLessThan(vx0);
    expect(vxEnd).toBeLessThan(vxMid);
    expect(vxEnd).toBeGreaterThan(0);
    const mid = trajectory.at(1);
    expect(mid.ax).toBeLessThan(0);
    expect(mid.ax).toBeCloseTo(-0.05 * mid.speed * mid.vx, 9);
    expect(mid.ay).toBeCloseTo(-9.81 - 0.05 * mid.speed * mid.vy, 9);
  });

  it('lands exactly on the ground with a consistent summary', () => {
    for (const preset of GRAVITY_PRESETS) {
      for (const angle of [15, 45, 60, 90]) {
        const conditions = withDrag({
          gravity: preset.gravity,
          angle,
          speed: 24,
          height: 12,
          drag: 0.04,
        });
        const trajectory = computeTrajectory(conditions);
        const s = trajectory.summary;
        const last = trajectory.points[trajectory.points.length - 1];
        expect(last.y).toBe(0);
        expect(last.landed).toBe(true);
        expect(last.time).toBeCloseTo(s.flightTime, 12);
        expect(last.x).toBeCloseTo(s.range, 12);
        expect(last.vx).toBeCloseTo(s.finalVx, 12);
        expect(last.vy).toBeCloseTo(s.finalVy, 12);
        const end = trajectory.at(s.flightTime + 5);
        expect(end.landed).toBe(true);
        expect(end.y).toBe(0);
        expect(end.x).toBeCloseTo(s.range, 12);
        expect(trajectory.at(-1).time).toBe(0);
        if (s.flightTime > 0.05) {
          expect(trajectory.at(s.flightTime - 0.01).y).toBeGreaterThan(0);
          expect(trajectory.at(s.flightTime).landed).toBe(true);
        }
      }
    }
  });

  it('shortens the range further as the drag coefficient grows', () => {
    const light = computeTrajectory(withDrag({ drag: 0.02 })).summary;
    const medium = computeTrajectory(withDrag({ drag: 0.05 })).summary;
    const heavy = computeTrajectory(withDrag({ drag: 0.12 })).summary;
    expect(light.range).toBeGreaterThan(medium.range);
    expect(medium.range).toBeGreaterThan(heavy.range);
    expect(light.maxHeight).toBeGreaterThan(medium.maxHeight);
    expect(medium.maxHeight).toBeGreaterThan(heavy.maxHeight);
  });

  it('agrees with the ideal model as the drag coefficient approaches zero', () => {
    const ideal = idealSummary(earth);
    const nearlyIdeal = computeTrajectory(withDrag({ drag: 1e-9 }));
    expect(nearlyIdeal.summary.flightTime).toBeCloseTo(ideal.flightTime, 5);
    expect(nearlyIdeal.summary.range).toBeCloseTo(ideal.range, 5);
    expect(nearlyIdeal.summary.maxHeight).toBeCloseTo(ideal.maxHeight, 5);
    expect(nearlyIdeal.summary.finalSpeed).toBeCloseTo(ideal.finalSpeed, 5);
    expect(nearlyIdeal.summary.apexTime).toBeCloseTo(ideal.apexTime, 4);
  });

  it('matches the closed-form solution when gravity is the only acceleration', () => {
    // Tiny drag makes the trajectory use RK4; the result must still follow
    // x = vx0·t and vy = vy0 - g·t to high precision.
    const conditions = withDrag({ drag: 1e-12 });
    const trajectory = computeTrajectory(conditions);
    for (const t of [0.5, 1.25, 2]) {
      const state = trajectory.at(t);
      expect(state.x).toBeCloseTo(14.1421356 * t, 4);
      expect(state.vx).toBeCloseTo(14.1421356, 4);
      expect(state.vy).toBeCloseTo(14.1421356 - 9.81 * t, 4);
    }
  });

  it('keeps a vertical launch on the y axis with a lower apex', () => {
    const vertical = withDrag({ angle: 90 });
    const trajectory = computeTrajectory(vertical);
    const ideal = idealSummary({ ...earth, angle: 90 });
    expect(trajectory.summary.range).toBeCloseTo(0, 10);
    expect(trajectory.summary.maxHeight).toBeLessThan(ideal.maxHeight);
    expect(trajectory.summary.flightTime).toBeLessThan(ideal.flightTime);
    expect(trajectory.summary.finalAngle).toBeCloseTo(90, 2);
    // Drag opposes the fall too: impact speed is below the launch speed.
    expect(trajectory.summary.finalSpeed).toBeLessThan(20);
    for (const point of trajectory.points) expect(Math.abs(point.x)).toBeLessThan(1e-9);
  });

  it('reduces the range of a horizontal launch from a tower', () => {
    const tower: ProjectileConditions = {
      ...earth,
      angle: 0,
      height: 20,
      speed: 14,
      airResistance: true,
      drag: 0.03,
    };
    const ideal = idealSummary({ ...tower, airResistance: false, drag: 0 });
    const dragged = computeTrajectory(tower).summary;
    expect(dragged.range).toBeLessThan(ideal.range);
    expect(dragged.range).toBeGreaterThan(0);
    expect(dragged.flightTime).toBeGreaterThan(ideal.flightTime);
    expect(dragged.finalSpeed).toBeLessThan(ideal.finalSpeed);
  });

  it('finishes at once when launched along the ground', () => {
    const drag = computeTrajectory(withDrag({ angle: 0, height: 0, speed: 10 }));
    expect(drag.summary.flightTime).toBe(0);
    expect(drag.summary.range).toBe(0);
    expect(drag.at(0).landed).toBe(true);
    expect(drag.points).toHaveLength(1);
    expect(drag.points[0].y).toBe(0);
  });

  it('keeps the integration stable for long lunar flights', () => {
    const lunar = withDrag({ gravity: 1.62, speed: 30, angle: 75, drag: 0.01 });
    const trajectory = computeTrajectory(lunar);
    const s = trajectory.summary;
    expect(Number.isFinite(s.flightTime)).toBe(true);
    expect(s.flightTime).toBeGreaterThan(10);
    expect(s.maxHeight).toBeGreaterThan(0);
    for (const point of trajectory.points) {
      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.y)).toBe(true);
      expect(point.y).toBeGreaterThanOrEqual(0);
    }
    expect(trajectory.points.length).toBeLessThanOrEqual(601);
    const last = trajectory.at(s.flightTime);
    expect(last.landed).toBe(true);
    expect(last.y).toBe(0);
    expect(last.x).toBeCloseTo(s.range, 9);
  });
});

describe('projectile presets and input ranges', () => {
  it('keeps every gravity preset inside the supported slider range', () => {
    for (const preset of GRAVITY_PRESETS) {
      expect(preset.gravity).toBeGreaterThanOrEqual(PROJECTILE_GRAVITY_MIN);
      expect(preset.gravity).toBeLessThanOrEqual(PROJECTILE_GRAVITY_MAX);
    }
  });

  it('has sensible bounds and a valid default drag coefficient', () => {
    expect(PROJECTILE_SPEED_MIN).toBeLessThan(PROJECTILE_SPEED_MAX);
    expect(PROJECTILE_ANGLE_MIN).toBe(0);
    expect(PROJECTILE_ANGLE_MAX).toBe(90);
    expect(PROJECTILE_HEIGHT_MIN).toBe(0);
    expect(PROJECTILE_HEIGHT_MIN).toBeLessThan(PROJECTILE_HEIGHT_MAX);
    expect(PROJECTILE_DRAG_DEFAULT).toBeGreaterThanOrEqual(PROJECTILE_DRAG_MIN);
    expect(PROJECTILE_DRAG_DEFAULT).toBeLessThanOrEqual(PROJECTILE_DRAG_MAX);
  });

  it('clamps nonsense inputs without producing NaN', () => {
    const summary = idealSummary({ ...earth, speed: -5, height: -3, gravity: 9.81 });
    expect(Number.isNaN(summary.range)).toBe(false);
    expect(summary.range).toBeGreaterThanOrEqual(0);
    expect(apexTime({ ...earth, angle: 0 })).toBe(0);
    expect(apexTime(earth)).toBeGreaterThan(0);
    expect(computeTrajectory({ ...earth, speed: 0, height: 5, angle: 45 }).summary.range).toBe(0);
  });
});

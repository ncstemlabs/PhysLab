import { describe, expect, it } from 'vitest';
import {
  angularDisplacementAt,
  angularVelocityAt,
  angularVelocityMagnitude,
  arcLengthAt,
  centripetalAcceleration,
  centripetalAccelerationVector,
  centripetalForce,
  centripetalForceVector,
  circularStateAt,
  clampCircularDuration,
  clampCircularMass,
  clampCircularRadius,
  clampCircularSpeed,
  clampCircularTangentialAcceleration,
  directionSign,
  effectiveTangentialAccelerationAt,
  frequencyOf,
  normalizeCircularObjectParams,
  periodOf,
  positionVector,
  radialUnit,
  speedAt,
  tangentialAccelerationVector,
  tangentialSpeed,
  tangentUnit,
  totalAccelerationVector,
  vectorMagnitude,
  velocityVector,
  type CircularObjectParams,
} from './circular';

const object = (patch: Partial<CircularObjectParams> = {}): CircularObjectParams => ({
  mass: 2,
  radius: 3,
  speed: 6,
  direction: 'ccw',
  ...patch,
});

const TAU = Math.PI * 2;

describe('circular parameter clamping', () => {
  it('clamps mass, radius, speed, tangential acceleration and duration', () => {
    expect(clampCircularMass(0)).toBe(0.1);
    expect(clampCircularMass(-4)).toBe(0.1);
    expect(clampCircularMass(50)).toBe(20);
    expect(clampCircularMass(Number.NaN)).toBe(0.1);

    expect(clampCircularRadius(0)).toBe(0.2);
    expect(clampCircularRadius(-3)).toBe(0.2);
    expect(clampCircularRadius(99)).toBe(20);

    expect(clampCircularSpeed(0)).toBe(0.1);
    expect(clampCircularSpeed(-2)).toBe(0.1);
    expect(clampCircularSpeed(100)).toBe(30);

    expect(clampCircularTangentialAcceleration(-50)).toBe(-5);
    expect(clampCircularTangentialAcceleration(50)).toBe(5);
    expect(clampCircularTangentialAcceleration(Number.NaN)).toBe(0);

    expect(clampCircularDuration(0)).toBe(2);
    expect(clampCircularDuration(500)).toBe(60);
  });

  it('normalizes a full object setup and keeps the radius positive', () => {
    const p = normalizeCircularObjectParams({
      mass: 0,
      radius: 0,
      speed: 999,
      direction: 'cw',
    });
    expect(p).toEqual({ mass: 0.1, radius: 0.2, speed: 30, direction: 'cw' });
    expect(directionSign('ccw')).toBe(1);
    expect(directionSign('cw')).toBe(-1);
  });
});

describe('tangential speed and angular velocity', () => {
  it('uses v = rω and ω = v / r', () => {
    expect(angularVelocityMagnitude(6, 3)).toBeCloseTo(2, 12);
    expect(tangentialSpeed(3, 2)).toBeCloseTo(6, 12);
    expect(tangentialSpeed(4, 1.5)).toBeCloseTo(6, 12);

    for (const [radius, omega] of [
      [0.2, 150],
      [0.5, 4],
      [3, 2],
      [20, 0.5],
    ] as const) {
      const v = tangentialSpeed(radius, omega);
      expect(angularVelocityMagnitude(v, radius)).toBeCloseTo(omega, 10);
      expect(v).toBeCloseTo(radius * omega, 10);
    }
  });

  it('handles zero angular velocity without dividing by zero', () => {
    expect(angularVelocityMagnitude(0, 3)).toBe(0);
    expect(tangentialSpeed(3, 0)).toBe(0);
    expect(angularVelocityMagnitude(6, 0)).toBeCloseTo(6 / 0.2, 10);
  });
});

describe('period and frequency', () => {
  it('computes T = 2π / |ω| and f = 1 / T', () => {
    const period = periodOf(3, 6);
    expect(period).toBeCloseTo(Math.PI, 12);
    expect(frequencyOf(3, 6)).toBeCloseTo(1 / Math.PI, 12);
    expect(period).toBeCloseTo(TAU / angularVelocityMagnitude(6, 3), 12);

    const slow = periodOf(4, 2);
    expect(slow).toBeCloseTo(4 * Math.PI, 12);
    expect(frequencyOf(4, 2)).toBeCloseTo(1 / (4 * Math.PI), 12);
  });

  it('returns null at zero speed instead of dividing by zero', () => {
    expect(periodOf(3, 0)).toBeNull();
    expect(frequencyOf(3, 0)).toBeNull();
  });
});

describe('centripetal acceleration and force', () => {
  it('uses a_c = v² / r and the equivalent rω²', () => {
    expect(centripetalAcceleration(6, 3)).toBeCloseTo(12, 12);
    expect(centripetalAcceleration(9, 3)).toBeCloseTo(27, 12);
    expect(centripetalAcceleration(3, 3)).toBeCloseTo(3, 12);

    const omega = angularVelocityMagnitude(6, 3);
    expect(centripetalAcceleration(6, 3)).toBeCloseTo(3 * omega * omega, 12);
  });

  it('uses F_c = m v² / r and the equivalent m r ω²', () => {
    expect(centripetalForce(2, 6, 3)).toBeCloseTo(24, 12);
    expect(centripetalForce(5, 8, 4)).toBeCloseTo(80, 12);
    expect(centripetalForce(5, 8, 4)).toBeCloseTo(5 * 4 * 2 * 2, 12);
    expect(centripetalForce(1, 6, 3)).toBeCloseTo(12, 12);
  });

  it('keeps a finite result when radius is given as zero', () => {
    expect(Number.isFinite(centripetalAcceleration(6, 0))).toBe(true);
    expect(Number.isFinite(centripetalForce(2, 6, 0))).toBe(true);
  });
});

describe('uniform circular motion', () => {
  const p = object();

  it('keeps speed, angular speed, acceleration and force constant', () => {
    const states = [0, 1, 2.5, 5].map((t) => circularStateAt(p, 0, t));
    for (const state of states) {
      expect(state.speed).toBeCloseTo(6, 12);
      expect(state.angularSpeed).toBeCloseTo(2, 12);
      expect(state.centripetalAcceleration).toBeCloseTo(12, 12);
      expect(state.centripetalForce).toBeCloseTo(24, 12);
      expect(state.tangentialAcceleration).toBe(0);
      expect(state.totalAcceleration).toBeCloseTo(12, 12);
      expect(state.phase).toBe('uniform');
    }
  });

  it('advances angular displacement linearly: θ(t) = ωt', () => {
    const p2 = object({ radius: 2, speed: Math.PI, mass: 1 });
    // ω = π / 2 rad/s, so one full revolution takes 4 s.
    expect(angularDisplacementAt(p2, 0, 1)).toBeCloseTo(Math.PI / 2, 12);
    expect(angularDisplacementAt(p2, 0, 2)).toBeCloseTo(Math.PI, 12);
    expect(angularDisplacementAt(p2, 0, 4)).toBeCloseTo(TAU, 12);
    expect(angularVelocityAt(p2, 0, 3)).toBeCloseTo(Math.PI / 2, 12);
    const state = circularStateAt(p2, 0, 1);
    expect(state.angularDisplacementDegrees).toBeCloseTo(90, 10);
    expect(state.angularDisplacement).toBeCloseTo(state.angularVelocity * 1, 12);
  });

  it('completes full revolutions accurately and counts them', () => {
    const p2 = object({ radius: 2, speed: Math.PI });
    const before = circularStateAt(p2, 0, 3.99);
    expect(before.completedRevolutions).toBe(0);
    expect(before.revolutions).toBeCloseTo(3.99 / 4, 12);

    const one = circularStateAt(p2, 0, 4);
    expect(one.completedRevolutions).toBe(1);
    expect(one.revolutions).toBeCloseTo(1, 12);
    expect(one.period).toBeCloseTo(4, 12);
    expect(one.frequency).toBeCloseTo(0.25, 12);
    expect(one.angularDisplacement).toBeCloseTo(TAU, 12);

    const two = circularStateAt(p2, 0, 8);
    expect(two.completedRevolutions).toBe(2);
    expect(two.angularDisplacement).toBeCloseTo(2 * TAU, 12);
  });

  it('matches v = rω and a_c = rω² along the whole run', () => {
    for (const t of [0, 0.75, 2, 7.5]) {
      const state = circularStateAt(p, 0, t);
      expect(state.speed).toBeCloseTo(state.radius * state.angularSpeed, 12);
      expect(state.speed).toBeCloseTo(state.radius * Math.abs(state.angularVelocity), 12);
      expect(state.centripetalAcceleration).toBeCloseTo(state.radius * state.angularSpeed ** 2, 12);
      expect(state.centripetalForce).toBeCloseTo(state.mass * state.centripetalAcceleration, 12);
    }
  });
});

describe('clockwise and counterclockwise rotation', () => {
  const ccw = object({ radius: 2, speed: Math.PI, mass: 1, direction: 'ccw' });
  const cw = object({ radius: 2, speed: Math.PI, mass: 1, direction: 'cw' });

  it('uses positive angles for counterclockwise and negative for clockwise', () => {
    const left = circularStateAt(ccw, 0, 1);
    const right = circularStateAt(cw, 0, 1);
    expect(left.angularDisplacement).toBeCloseTo(Math.PI / 2, 12);
    expect(right.angularDisplacement).toBeCloseTo(-Math.PI / 2, 12);
    expect(left.angularVelocity).toBeCloseTo(Math.PI / 2, 12);
    expect(right.angularVelocity).toBeCloseTo(-Math.PI / 2, 12);
    expect(left.directionSign).toBe(1);
    expect(right.directionSign).toBe(-1);
    expect(left.angularDisplacementDegrees).toBeCloseTo(90, 10);
    expect(right.angularDisplacementDegrees).toBeCloseTo(-90, 10);
    expect(left.centripetalAcceleration).toBeCloseTo(right.centripetalAcceleration, 12);
  });

  it('counts revolutions as a magnitude in both directions', () => {
    expect(circularStateAt(cw, 0, 4).completedRevolutions).toBe(1);
    expect(circularStateAt(cw, 0, 4).revolutions).toBeCloseTo(1, 12);
    expect(circularStateAt(cw, 0, 4).angularDisplacement).toBeCloseTo(-TAU, 12);
  });

  it('moves clockwise from the rightmost point toward the bottom', () => {
    const state = circularStateAt(cw, 0, 1); // θ = −π/2, bottom of the circle
    const velocity = velocityVector(state);
    expect(velocity.x).toBeCloseTo(-Math.PI, 12);
    expect(velocity.y).toBeCloseTo(0, 12);
    const aC = centripetalAccelerationVector(state);
    expect(aC.x).toBeCloseTo(0, 12);
    expect(aC.y).toBeGreaterThan(0);
  });
});

describe('non-uniform circular motion', () => {
  it('speeds up linearly and integrates angle and arc length correctly', () => {
    const p = object({ radius: 3, speed: 6, mass: 2 });
    const aT = 2;

    expect(speedAt(p, aT, 0)).toBeCloseTo(6, 12);
    expect(speedAt(p, aT, 2)).toBeCloseTo(10, 12);
    expect(speedAt(p, aT, 10)).toBeCloseTo(26, 12);
    expect(arcLengthAt(p, aT, 2)).toBeCloseTo(16, 12); // 6·2 + ½·2·4
    expect(angularDisplacementAt(p, aT, 2)).toBeCloseTo(16 / 3, 12);

    const state = circularStateAt(p, aT, 2);
    expect(state.speed).toBeCloseTo(10, 12);
    expect(state.angularVelocity).toBeCloseTo(10 / 3, 12);
    expect(state.centripetalAcceleration).toBeCloseTo(100 / 3, 12);
    expect(state.centripetalForce).toBeCloseTo(200 / 3, 12);
    expect(state.tangentialAcceleration).toBeCloseTo(2, 12);
    expect(state.totalAcceleration).toBeCloseTo(Math.hypot(100 / 3, 2), 12);
    expect(state.phase).toBe('speeding-up');
    expect(state.tangentialAcceleration).toBeCloseTo(2, 12);
    expect(circularStateAt(p, aT, 10).speed).toBeCloseTo(26, 12);
  });

  it('slows down with negative a_t, stops at zero speed and stays at rest', () => {
    const p = object({ radius: 4, speed: 10, mass: 2 });
    const aT = -2;
    const stopTime = 5;

    const early = circularStateAt(p, aT, 2);
    expect(early.speed).toBeCloseTo(6, 12);
    expect(early.angularVelocity).toBeCloseTo(1.5, 12);
    expect(early.centripetalAcceleration).toBeCloseTo(9, 12);
    expect(early.tangentialAcceleration).toBeCloseTo(-2, 12);
    expect(early.totalAcceleration).toBeCloseTo(Math.hypot(9, 2), 12);
    expect(early.angularDisplacement).toBeCloseTo(4, 12); // (20 − 4) / 4
    expect(early.phase).toBe('slowing-down');

    const atStop = circularStateAt(p, aT, stopTime);
    expect(atStop.speed).toBeCloseTo(0, 12);
    expect(atStop.stopped).toBe(true);
    expect(atStop.phase).toBe('at-rest');
    expect(atStop.angularDisplacement).toBeCloseTo(25 / 4, 12);
    expect(atStop.arcLength).toBeCloseTo(25, 12);
    expect(atStop.centripetalAcceleration).toBeCloseTo(0, 12);
    expect(atStop.centripetalForce).toBeCloseTo(0, 12);
    expect(atStop.tangentialAcceleration).toBe(0);
    expect(atStop.totalAcceleration).toBe(0);
    expect(atStop.period).toBeNull();
    expect(atStop.frequency).toBeNull();
    expect(effectiveTangentialAccelerationAt(p, aT, stopTime)).toBe(0);

    const later = circularStateAt(p, aT, 8);
    expect(later.speed).toBe(0);
    expect(later.angularDisplacement).toBeCloseTo(25 / 4, 12);
    expect(later.arcLength).toBeCloseTo(25, 12);
    expect(speedAt(p, aT, 100)).toBe(0);
  });

  it('counts completed revolutions before a stop accurately', () => {
    // v₀ = 12 m/s, a_t = −2 m/s², r = 1 m: stops at 6 s after 36 m = 36 rad.
    const p = object({ radius: 1, speed: 12, mass: 1 });
    const stop = circularStateAt(p, -2, 6);
    const revolutions = 36 / TAU;
    expect(stop.arcLength).toBeCloseTo(36, 12);
    expect(stop.revolutions).toBeCloseTo(revolutions, 12);
    expect(stop.completedRevolutions).toBe(Math.floor(revolutions + 1e-9));
    expect(stop.completedRevolutions).toBe(5);
  });

  it('treats a_t = 0 as uniform motion and keeps total acceleration finite', () => {
    const p = object();
    const state = circularStateAt(p, 0, 3);
    expect(state.phase).toBe('uniform');
    expect(state.tangentialAcceleration).toBe(0);
    expect(state.totalAcceleration).toBeCloseTo(state.centripetalAcceleration, 12);
  });

  it('keeps speed positive for positive a_t and never flips sign', () => {
    const p = object({ speed: 0.1 });
    for (const t of [0, 1, 2, 5, 20]) {
      expect(speedAt(p, 5, t)).toBeGreaterThan(0);
    }
  });
});

describe('vector direction and magnitude', () => {
  it('uses a right-handed tangent perpendicular to the radius', () => {
    for (const angle of [0, 0.7, Math.PI / 2, 2.4, Math.PI, -1.1]) {
      const radial = radialUnit(angle);
      const tangent = tangentUnit(angle, 'ccw');
      const dot = radial.x * tangent.x + radial.y * tangent.y;
      expect(dot).toBeCloseTo(0, 12);
      expect(vectorMagnitude(tangent)).toBeCloseTo(1, 12);
      expect(-Math.sin(angle)).toBeCloseTo(tangent.x, 12);
      expect(Math.cos(angle)).toBeCloseTo(tangent.y, 12);
    }
    expect(positionVector(3, 0)).toEqual({ x: 3, y: 0 });
    expect(positionVector(3, Math.PI / 2).y).toBeCloseTo(3, 12);
  });

  it('points velocity along the tangent with magnitude v (CCW)', () => {
    const state = circularStateAt(object({ radius: 3, speed: 6 }), 0, 0);
    const velocity = velocityVector(state);
    expect(velocity.x).toBeCloseTo(0, 12);
    expect(velocity.y).toBeCloseTo(6, 12);
    expect(vectorMagnitude(velocity)).toBeCloseTo(state.speed, 12);
  });

  it('points centripetal acceleration and force toward the centre', () => {
    const p = object({ radius: 3, speed: 6, mass: 2 });
    const start = circularStateAt(p, 0, 0);
    const aC = centripetalAccelerationVector(start);
    const force = centripetalForceVector(start);
    expect(aC.x).toBeCloseTo(-12, 12);
    expect(aC.y).toBeCloseTo(0, 12);
    expect(force.x).toBeCloseTo(-24, 12);
    expect(force.y).toBeCloseTo(0, 12);
    expect(vectorMagnitude(aC)).toBeCloseTo(start.centripetalAcceleration, 12);
    expect(vectorMagnitude(force)).toBeCloseTo(start.centripetalForce, 12);
    // Inward is opposite to the outward radius direction.
    expect(aC.x).toBeLessThan(0);
  });

  it('keeps v perpendicular to a_c throughout uniform motion at any angle', () => {
    const p = object({ radius: 2, speed: Math.PI, mass: 1 });
    for (const t of [0, 0.4, 1, 1.75, 3.2]) {
      const state = circularStateAt(p, 0, t);
      const v = velocityVector(state);
      const aC = centripetalAccelerationVector(state);
      const dot = v.x * aC.x + v.y * aC.y;
      expect(dot).toBeCloseTo(0, 10);
      const radial = radialUnit(state.angularDisplacement);
      const vRadial = v.x * radial.x + v.y * radial.y;
      expect(vRadial).toBeCloseTo(0, 10);
      // a_c is anti-parallel to the outward radial unit vector.
      expect(aC.x).toBeCloseTo(-state.centripetalAcceleration * radial.x, 10);
      expect(aC.y).toBeCloseTo(-state.centripetalAcceleration * radial.y, 10);
    }
  });

  it('adds tangential and centripetal acceleration as perpendicular vectors', () => {
    const p = object({ radius: 3, speed: 6, mass: 2 });
    const speeding = circularStateAt(p, 2, 0);
    const v = velocityVector(speeding);
    const aC = centripetalAccelerationVector(speeding);
    const aT = tangentialAccelerationVector(speeding);
    const total = totalAccelerationVector(speeding);

    expect(aT.x).toBeCloseTo(0, 12);
    expect(aT.y).toBeCloseTo(2, 12);
    expect(aT.x * v.x + aT.y * v.y).toBeGreaterThan(0); // same direction as v
    expect(aT.x * aC.x + aT.y * aC.y).toBeCloseTo(0, 12); // perpendicular components
    expect(total.x).toBeCloseTo(aC.x + aT.x, 12);
    expect(total.y).toBeCloseTo(aC.y + aT.y, 12);
    expect(vectorMagnitude(total)).toBeCloseTo(speeding.totalAcceleration, 12);
    expect(vectorMagnitude(total)).toBeCloseTo(Math.hypot(12, 2), 12);

    const slowing = circularStateAt(p, -2, 0);
    const aTSlow = tangentialAccelerationVector(slowing);
    expect(aTSlow.y).toBeCloseTo(-2, 12); // opposite to upward velocity
    expect(aTSlow.x * v.x + aTSlow.y * v.y).toBeLessThan(0);
  });

  it('points tangential acceleration opposite the motion when slowing down, at any angle', () => {
    const p = object({ radius: 2, speed: Math.PI, direction: 'cw' });
    const state = circularStateAt(p, -1, 0.5);
    const v = velocityVector(state);
    const aT = tangentialAccelerationVector(state);
    const dot = v.x * aT.x + v.y * aT.y;
    expect(dot).toBeLessThan(0);
    expect(vectorMagnitude(aT)).toBeCloseTo(1, 12);
  });

  it('gives zero velocity and acceleration vectors once a slowing object stops', () => {
    const p = object({ radius: 4, speed: 10, mass: 2 });
    const stopped = circularStateAt(p, -2, 6);
    expect(vectorMagnitude(velocityVector(stopped))).toBe(0);
    expect(vectorMagnitude(centripetalAccelerationVector(stopped))).toBe(0);
    expect(vectorMagnitude(centripetalForceVector(stopped))).toBe(0);
    expect(vectorMagnitude(tangentialAccelerationVector(stopped))).toBe(0);
    expect(vectorMagnitude(totalAccelerationVector(stopped))).toBe(0);
  });

  it('scales the centripetal force vector with mass in the same direction', () => {
    const light = circularStateAt(object({ mass: 1 }), 0, 1.2);
    const heavy = circularStateAt(object({ mass: 5 }), 0, 1.2);
    const fLight = centripetalForceVector(light);
    const fHeavy = centripetalForceVector(heavy);
    expect(fHeavy.x).toBeCloseTo(5 * fLight.x, 10);
    expect(fHeavy.y).toBeCloseTo(5 * fLight.y, 10);
    expect(vectorMagnitude(fHeavy) / vectorMagnitude(fLight)).toBeCloseTo(5, 10);
    // Force stays parallel to acceleration, not a new independent direction.
    const aHeavy = centripetalAccelerationVector(heavy);
    expect(fHeavy.x * aHeavy.y - fHeavy.y * aHeavy.x).toBeCloseTo(0, 10);
  });
});

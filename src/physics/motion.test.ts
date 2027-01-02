import { describe, expect, it } from 'vitest';
import {
  analyzeMeeting,
  averageSpeedAt,
  averageVelocityAt,
  clampMotionDuration,
  clampMotionDestination,
  clampMotionPosition,
  clampMotionVelocity,
  directionChange,
  displacementAt,
  distanceAt,
  isSlowingDown,
  isSpeedingUp,
  motionPhaseAt,
  motionStateAt,
  positionAt,
  positionRange,
  reversalTime,
  sampleMotionAt,
  timeToReachPosition,
  velocityAt,
  type MotionParams,
} from './motion';

const params = (patch: Partial<MotionParams> = {}): MotionParams => ({
  initialPosition: 0,
  initialVelocity: 0,
  acceleration: 0,
  ...patch,
});

describe('stationary motion', () => {
  it('keeps position and velocity at zero', () => {
    const p = params();
    expect(positionAt(p, 0)).toBe(0);
    expect(positionAt(p, 5)).toBe(0);
    expect(velocityAt(p, 5)).toBe(0);
    expect(displacementAt(p, 5)).toBe(0);
    expect(distanceAt(p, 5)).toBe(0);
    expect(averageVelocityAt(p, 2)).toBe(0);
    expect(averageSpeedAt(p, 2)).toBe(0);
  });

  it('holds an object at a non-zero initial position', () => {
    const p = params({ initialPosition: -12.5 });
    const state = motionStateAt(p, 7);
    expect(state.x).toBe(-12.5);
    expect(state.initialPosition).toBe(-12.5);
    expect(state.v).toBe(0);
    expect(state.a).toBe(0);
    expect(state.displacement).toBe(0);
    expect(state.distance).toBe(0);
    expect(state.phase).toBe('at-rest');
  });

  it('reports undefined averages at t = 0', () => {
    expect(averageVelocityAt(params({ initialVelocity: 4 }), 0)).toBeNull();
    expect(averageSpeedAt(params({ initialVelocity: 4 }), 0)).toBeNull();
    const state = motionStateAt(params({ initialPosition: 3, initialVelocity: 4 }), 0);
    expect(state.averageVelocity).toBeNull();
    expect(state.averageSpeed).toBeNull();
    // A nonzero initial velocity already means the object is moving at t = 0.
    expect(state.phase).toBe('constant-velocity');
  });
});

describe('constant velocity', () => {
  it('follows x(t) = x0 + v0·t with zero acceleration', () => {
    const p = params({ initialPosition: -20, initialVelocity: 6 });
    expect(positionAt(p, 0)).toBe(-20);
    expect(positionAt(p, 2)).toBe(-8);
    expect(positionAt(p, 4)).toBe(4);
    expect(positionAt(p, 8)).toBe(28);
    expect(velocityAt(p, 8)).toBe(6);
    expect(displacementAt(p, 8)).toBe(48);
    expect(distanceAt(p, 8)).toBe(48);
    expect(averageVelocityAt(p, 8)).toBeCloseTo(6, 12);
    expect(averageSpeedAt(p, 8)).toBeCloseTo(6, 12);
  });

  it('moves left with negative constant velocity', () => {
    const p = params({ initialPosition: 20, initialVelocity: -6 });
    expect(positionAt(p, 4)).toBe(-4);
    expect(positionAt(p, 8)).toBe(-28);
    expect(velocityAt(p, 8)).toBe(-6);
    expect(displacementAt(p, 8)).toBe(-48);
    expect(distanceAt(p, 8)).toBe(48);
    expect(averageVelocityAt(p, 8)).toBe(-6);
    expect(averageSpeedAt(p, 8)).toBe(6);
  });

  it('keeps equal displacements over equal time intervals', () => {
    const p = params({ initialPosition: -20, initialVelocity: 6 });
    const positions = [0, 2, 4, 6, 8].map((t) => positionAt(p, t));
    const gaps = positions.slice(1).map((x, index) => x - positions[index]);
    for (const gap of gaps) expect(gap).toBeCloseTo(12, 12);
  });

  it('is labelled constant velocity, not at rest', () => {
    const p = params({ initialVelocity: -4 });
    expect(motionPhaseAt(p, 1)).toBe('constant-velocity');
    expect(isSpeedingUp(p, 1)).toBe(false);
    expect(isSlowingDown(p, 1)).toBe(false);
  });
});

describe('positive acceleration', () => {
  it('starts from rest and follows the constant-acceleration equations', () => {
    const p = params({ initialPosition: -30, initialVelocity: 0, acceleration: 2 });
    expect(positionAt(p, 0)).toBe(-30);
    expect(positionAt(p, 2)).toBe(-26);
    expect(positionAt(p, 4)).toBe(-14);
    expect(positionAt(p, 8)).toBe(34);
    expect(velocityAt(p, 2)).toBe(4);
    expect(velocityAt(p, 8)).toBe(16);
    expect(displacementAt(p, 8)).toBe(64);
    expect(distanceAt(p, 8)).toBe(64);
    expect(averageVelocityAt(p, 8)).toBeCloseTo(8, 12);
    expect(averageSpeedAt(p, 8)).toBeCloseTo(8, 12);
  });

  it('obeys v² = v0² + 2aΔx', () => {
    const p = params({ initialPosition: -30, initialVelocity: 0, acceleration: 2 });
    const t = 8;
    const v = velocityAt(p, t);
    const v0 = p.initialVelocity;
    const dx = displacementAt(p, t);
    expect(v * v).toBeCloseTo(v0 * v0 + 2 * p.acceleration * dx, 10);
  });

  it('adds acceleration to a positive initial velocity', () => {
    const p = params({ initialPosition: -20, initialVelocity: 10, acceleration: 2 });
    expect(velocityAt(p, 4)).toBe(18);
    expect(positionAt(p, 4)).toBe(36);
    expect(positionAt(p, 8)).toBe(124);
    expect(velocityAt(p, 8)).toBe(26);
    expect(motionPhaseAt(p, 4)).toBe('speeding-up');
    expect(isSpeedingUp(p, 4)).toBe(true);
  });

  it('clamps the full input range without non-finite results', () => {
    const p = params({
      initialPosition: 999,
      initialVelocity: -999,
      acceleration: 999,
    });
    const state = motionStateAt(p, 60);
    expect(Number.isFinite(state.x)).toBe(true);
    expect(Number.isFinite(state.v)).toBe(true);
    expect(motionStateAt(params({ acceleration: 10 }), 60).x).toBeCloseTo(0.5 * 10 * 3600, 6);
  });
});

describe('negative acceleration', () => {
  it('slows a right-moving object when acceleration points left', () => {
    const p = params({ initialPosition: -20, initialVelocity: 10, acceleration: -2 });
    expect(velocityAt(p, 0)).toBe(10);
    expect(velocityAt(p, 2)).toBe(6);
    expect(velocityAt(p, 4)).toBe(2);
    expect(positionAt(p, 4)).toBe(4);
    expect(positionAt(p, 5)).toBe(5);
    expect(velocityAt(p, 5)).toBe(0);
    expect(positionAt(p, 8)).toBe(-4);
    expect(velocityAt(p, 8)).toBe(-6);
    expect(motionPhaseAt(p, 2)).toBe('slowing-down');
    expect(isSlowingDown(p, 2)).toBe(true);
  });

  it('speeds up a left-moving object when acceleration also points left', () => {
    const p = params({ initialPosition: 20, initialVelocity: -6, acceleration: -2 });
    expect(velocityAt(p, 1)).toBe(-8);
    expect(motionPhaseAt(p, 1)).toBe('speeding-up');
    expect(isSpeedingUp(p, 1)).toBe(true);
    expect(isSlowingDown(p, 1)).toBe(false);
  });

  it('does not treat negative acceleration as always slowing down', () => {
    const leftAndFaster = params({ initialVelocity: -5, acceleration: -3 });
    const leftAndSlower = params({ initialVelocity: -5, acceleration: 3 });
    expect(motionPhaseAt(leftAndFaster, 1)).toBe('speeding-up');
    expect(motionPhaseAt(leftAndSlower, 1)).toBe('slowing-down');
    const state = motionStateAt(leftAndFaster, 1);
    expect(state.v).toBe(-8);
    expect(state.a).toBe(-3);
  });
});

describe('negative initial velocity', () => {
  it('moves in the negative direction and gives negative displacement', () => {
    const p = params({ initialPosition: 20, initialVelocity: -6 });
    expect(positionAt(p, 4)).toBe(-4);
    expect(positionAt(p, 8)).toBe(-28);
    expect(displacementAt(p, 8)).toBe(-48);
    expect(distanceAt(p, 8)).toBe(48);
    expect(velocityAt(p, 8)).toBe(-6);
    expect(averageVelocityAt(p, 8)).toBe(-6);
    expect(averageSpeedAt(p, 8)).toBe(6);
  });

  it('handles a negative initial velocity with positive acceleration', () => {
    const p = params({ initialPosition: 20, initialVelocity: -10, acceleration: 2 });
    expect(velocityAt(p, 5)).toBe(0);
    expect(positionAt(p, 5)).toBe(-5);
    expect(reversalTime(p)).toBeCloseTo(5, 12);
    expect(motionPhaseAt(p, 2)).toBe('slowing-down');
    expect(velocityAt(p, 6)).toBe(2);
    expect(motionPhaseAt(p, 6)).toBe('speeding-up');
  });
});

describe('direction reversal and distance vs displacement', () => {
  const p = params({ initialPosition: -20, initialVelocity: 10, acceleration: -2 });

  it('finds the reversal time t = -v0/a and the turning position', () => {
    expect(reversalTime(p)).toBeCloseTo(5, 12);
    const change = directionChange(p, 8);
    expect(change?.time).toBeCloseTo(5, 12);
    expect(change?.position).toBeCloseTo(5, 12);
    expect(positionAt(p, 5)).toBeCloseTo(5, 12);
    expect(velocityAt(p, 5)).toBeCloseTo(0, 12);
    expect(velocityAt(p, 4.9)).toBeGreaterThan(0);
    expect(velocityAt(p, 5.1)).toBeLessThan(0);
    expect(motionPhaseAt(p, 5)).toBe('turning-point');
  });

  it('keeps total distance increasing after the reversal while displacement decreases', () => {
    const before = motionStateAt(p, 4);
    const after = motionStateAt(p, 7);
    expect(before.displacement).toBeCloseTo(24, 12);
    expect(before.distance).toBeCloseTo(24, 12);
    expect(after.displacement).toBeCloseTo(21, 12);
    expect(after.distance).toBeCloseTo(29, 12);
    expect(after.distance).toBeGreaterThan(before.distance);
    expect(after.displacement).toBeLessThan(before.displacement);
    expect(after.x).toBeCloseTo(1, 12);
  });

  it('uses |x_turn − x0| + |x − x_turn| for distance after reversal', () => {
    expect(distanceAt(p, 5)).toBeCloseTo(25, 12);
    expect(distanceAt(p, 8)).toBeCloseTo(25 + 9, 12);
    expect(displacementAt(p, 8)).toBeCloseTo(16, 12);
    expect(distanceAt(p, 8)).toBeGreaterThan(Math.abs(displacementAt(p, 8)));
    expect(averageSpeedAt(p, 8)).toBeCloseTo(34 / 8, 12);
    expect(averageVelocityAt(p, 8)).toBeCloseTo(16 / 8, 12);
  });

  it('returns zero displacement after a symmetric out-and-back run', () => {
    const outAndBack = params({ initialPosition: 0, initialVelocity: 12, acceleration: -3 });
    expect(reversalTime(outAndBack)).toBeCloseTo(4, 12);
    expect(positionAt(outAndBack, 4)).toBeCloseTo(24, 12);
    expect(positionAt(outAndBack, 8)).toBeCloseTo(0, 12);
    expect(displacementAt(outAndBack, 8)).toBeCloseTo(0, 12);
    expect(distanceAt(outAndBack, 8)).toBeCloseTo(48, 12);
    expect(averageSpeedAt(outAndBack, 8)).toBeCloseTo(6, 12);
    expect(averageVelocityAt(outAndBack, 8)).toBeCloseTo(0, 12);
    expect(velocityAt(outAndBack, 8)).toBeCloseTo(-12, 12);
  });

  it('does not report a reversal when v0 and a have the same sign or a = 0', () => {
    expect(reversalTime(params({ initialVelocity: 5, acceleration: 2 }))).toBeNull();
    expect(reversalTime(params({ initialVelocity: -5, acceleration: -2 }))).toBeNull();
    expect(reversalTime(params({ initialVelocity: 5, acceleration: 0 }))).toBeNull();
    expect(reversalTime(params({ initialVelocity: 0, acceleration: 2 }))).toBeNull();
    expect(directionChange(p, 4)).toBeNull();
    expect(directionChange(p, 8)?.time).toBeCloseTo(5, 12);
  });

  it('does not report a reversal that only reaches zero velocity at the final instant', () => {
    const endpointTurn = params({ initialPosition: 0, initialVelocity: 20, acceleration: -2 });
    expect(reversalTime(endpointTurn)).toBeCloseTo(10, 12);
    expect(directionChange(endpointTurn, 10)).toBeNull();
    expect(directionChange(endpointTurn, 12)?.time).toBeCloseTo(10, 12);
    expect(directionChange(endpointTurn, 12)?.position).toBeCloseTo(100, 12);
    expect(distanceAt(endpointTurn, 10)).toBeCloseTo(100, 12);

    // A fractional case where the boundary needs the floating-point tolerance.
    const fractional = params({ initialVelocity: 6, acceleration: -1.2 });
    expect(reversalTime(fractional)).toBeCloseTo(5, 12);
    expect(directionChange(fractional, 5)).toBeNull();
    expect(directionChange(fractional, 5.1)?.time).toBeCloseTo(5, 12);
  });

  it('never reports decreasing distance', () => {
    let previous = 0;
    for (let t = 0; t <= 10; t += 0.05) {
      const current = distanceAt(p, t);
      expect(current).toBeGreaterThanOrEqual(previous - 1e-9);
      previous = current;
    }
  });

  it('reports distance = |displacement| before any reversal', () => {
    const before = motionStateAt(p, 3);
    expect(before.distance).toBeCloseTo(Math.abs(before.displacement), 12);
  });
});

describe('state snapshots and position range', () => {
  it('returns every measurement consistently at one time', () => {
    const p = params({ initialPosition: -20, initialVelocity: 10, acceleration: -2 });
    const state = motionStateAt(p, 6);
    expect(state.t).toBe(6);
    expect(state.x).toBeCloseTo(4, 12);
    expect(state.initialPosition).toBe(-20);
    expect(state.displacement).toBeCloseTo(24, 12);
    expect(state.distance).toBeCloseTo(26, 12);
    expect(state.v).toBeCloseTo(-2, 12);
    expect(state.a).toBe(-2);
    expect(state.averageVelocity).toBeCloseTo(24 / 6, 12);
    expect(state.averageSpeed).toBeCloseTo(26 / 6, 12);
    // After turning, velocity and acceleration both point left: speeding up.
    expect(state.phase).toBe('speeding-up');
  });

  it('matches sampleMotionAt to the analytic equations', () => {
    const p = params({ initialPosition: 3, initialVelocity: -4, acceleration: 1.5 });
    const sample = sampleMotionAt(p, 2);
    expect(sample).toEqual({
      t: 2,
      x: positionAt(p, 2),
      v: velocityAt(p, 2),
      a: 1.5,
    });
  });

  it('includes endpoints and an interior turning point in positionRange', () => {
    const p = params({ initialPosition: -20, initialVelocity: 10, acceleration: -2 });
    const range = positionRange(p, 8);
    expect(range.min).toBeCloseTo(-20, 12);
    expect(range.max).toBeCloseTo(5, 12);

    const monotonic = params({ initialPosition: -30, initialVelocity: 0, acceleration: 2 });
    const monoRange = positionRange(monotonic, 8);
    expect(monoRange.min).toBeCloseTo(-30, 12);
    expect(monoRange.max).toBeCloseTo(34, 12);
  });

  it('clamps inputs and ignores negative times safely', () => {
    const p = params({ initialPosition: 0, initialVelocity: 2, acceleration: 1 });
    expect(positionAt(p, -5)).toBe(0);
    expect(distanceAt(p, -5)).toBe(0);
    expect(averageVelocityAt(p, -1)).toBeNull();
    expect(clampMotionPosition(200)).toBe(50);
    expect(clampMotionPosition(-200)).toBe(-50);
    expect(clampMotionVelocity(50)).toBe(20);
    expect(clampMotionVelocity(-50)).toBe(-20);
    expect(clampMotionDuration(0)).toBe(1);
    expect(clampMotionDuration(500)).toBe(60);
    expect(clampMotionDestination(500)).toBe(100);
    expect(Number.isFinite(positionAt(params({ initialPosition: NaN }), Number.NaN))).toBe(true);
  });
});

describe('meeting and intersection calculations', () => {
  it('finds when a moving object catches a slower object ahead', () => {
    const a = params({ initialPosition: -30, initialVelocity: 8 });
    const b = params({ initialPosition: 0, initialVelocity: 4 });
    const result = analyzeMeeting(a, b, 10);
    expect(result.kind).toBe('once');
    expect(result.times).toHaveLength(1);
    expect(result.times[0]).toBeCloseTo(7.5, 12);
    expect(result.positions[0]).toBeCloseTo(30, 12);
    expect(positionAt(a, 7.5)).toBeCloseTo(positionAt(b, 7.5), 12);
  });

  it('finds head-on meetings', () => {
    const a = params({ initialPosition: -30, initialVelocity: 6 });
    const b = params({ initialPosition: 30, initialVelocity: -6 });
    const result = analyzeMeeting(a, b, 10);
    expect(result.kind).toBe('once');
    expect(result.times[0]).toBeCloseTo(5, 12);
    expect(result.positions[0]).toBeCloseTo(0, 12);
  });

  it('returns never when parallel motions keep their separation', () => {
    const a = params({ initialPosition: -30, initialVelocity: 4 });
    const b = params({ initialPosition: 0, initialVelocity: 4 });
    const result = analyzeMeeting(a, b, 10);
    expect(result).toEqual({ kind: 'never', times: [], positions: [] });
  });

  it('handles equal starting position but different velocities', () => {
    const a = params({ initialPosition: -20, initialVelocity: 2 });
    const b = params({ initialPosition: -20, initialVelocity: 6 });
    const result = analyzeMeeting(a, b, 10);
    expect(result.kind).toBe('once');
    expect(result.times[0]).toBe(0);
    expect(result.positions[0]).toBe(-20);
  });

  it('identifies identical motions as always together', () => {
    const a = params({ initialPosition: -5, initialVelocity: 3, acceleration: 1 });
    const b = params({ initialPosition: -5, initialVelocity: 3, acceleration: 1 });
    expect(analyzeMeeting(a, b, 8)).toEqual({ kind: 'always', times: [], positions: [] });
  });

  it('solves quadratic intersections with two roots inside the run', () => {
    // A: x = 12t − 2t², B: x = 0 → 2t(6 − t) = 0, so t = 0 and t = 6 s.
    const a = params({ initialPosition: 0, initialVelocity: 12, acceleration: -4 });
    const b = params({ initialPosition: 0, initialVelocity: 0, acceleration: 0 });
    const result = analyzeMeeting(a, b, 8);
    expect(result.kind).toBe('twice');
    expect(result.times[0]).toBeCloseTo(0, 12);
    expect(result.times[1]).toBeCloseTo(6, 12);
    expect(result.positions[0]).toBeCloseTo(positionAt(b, result.times[0]), 12);
    expect(result.positions[1]).toBeCloseTo(positionAt(b, result.times[1]), 12);
  });

  it('finds a quadratic catch-up where one object accelerates', () => {
    const a = params({ initialPosition: -20, initialVelocity: 0, acceleration: 2 });
    const b = params({ initialPosition: 10, initialVelocity: 4, acceleration: 0.5 });
    const result = analyzeMeeting(a, b, 12);
    expect(result.kind).toBe('once');
    const t = result.times[0];
    expect(t).toBeCloseTo((4 + Math.sqrt(16 + 90)) / 1.5, 10);
    expect(positionAt(a, t)).toBeCloseTo(positionAt(b, t), 9);
    expect(result.positions[0]).toBeCloseTo(positionAt(a, t), 9);
  });

  it('finds a single tangent meeting when the discriminant is zero', () => {
    // A: x = t² − 4t + 3, B: x = 0 → t² − 4t + 3 = 0 has two roots, so tune to
    // a repeated root: A: x = t² − 4t + 4 = (t − 2)², B: x = 0 → t = 2 only.
    const a = params({ initialPosition: 4, initialVelocity: -4, acceleration: 2 });
    const b = params({ initialPosition: 0, initialVelocity: 0, acceleration: 0 });
    const result = analyzeMeeting(a, b, 6);
    expect(result.kind).toBe('once');
    expect(result.times[0]).toBeCloseTo(2, 12);
    expect(result.positions[0]).toBeCloseTo(0, 12);
  });

  it('ignores meetings outside the run duration', () => {
    const a = params({ initialPosition: -30, initialVelocity: 8 });
    const b = params({ initialPosition: 0, initialVelocity: 4 });
    expect(analyzeMeeting(a, b, 5).kind).toBe('never');
    // Meeting at the exact end of the run counts.
    expect(analyzeMeeting(a, b, 7.5).kind).toBe('once');
  });

  it('handles non-finite input without throwing', () => {
    const result = analyzeMeeting(
      params({ initialPosition: NaN, initialVelocity: Infinity, acceleration: -Infinity }),
      params({ initialPosition: 0, initialVelocity: 0, acceleration: 0 }),
      10,
    );
    expect(['never', 'always', 'once', 'twice']).toContain(result.kind);
    for (const t of result.times) expect(Number.isFinite(t)).toBe(true);
  });
});

describe('time to reach a destination', () => {
  it('solves a constant-velocity run', () => {
    const p = params({ initialPosition: 0, initialVelocity: 6 });
    expect(timeToReachPosition(p, 30)).toBeCloseTo(5, 12);
    expect(timeToReachPosition(p, 0)).toBe(0);
    expect(timeToReachPosition(p, -10)).toBeNull();
  });

  it('solves accelerated runs and chooses the earliest non-negative root', () => {
    const a = params({ initialPosition: -30, initialVelocity: 6, acceleration: 1.2 });
    const b = params({ initialPosition: -30, initialVelocity: 3, acceleration: 2 });
    const ta = timeToReachPosition(a, 20);
    const tb = timeToReachPosition(b, 20);
    expect(ta).toBeCloseTo((-6 + Math.sqrt(36 + 120)) / 1.2, 10);
    expect(tb).toBeCloseTo((-3 + Math.sqrt(9 + 200)) / 2, 10);
    expect(ta).not.toBeNull();
    expect(tb).not.toBeNull();
    expect(ta! < tb!).toBe(true);
    expect(positionAt(a, ta!)).toBeCloseTo(20, 9);
    expect(positionAt(b, tb!)).toBeCloseTo(20, 9);
  });

  it('finds a destination reached only after a reversal', () => {
    // Starts at x = 20 m moving right, reverses at t = 5 s (x = 45 m), then
    // passes x = 15 m on the way back at t = 5 + √30 s.
    const p = params({ initialPosition: 20, initialVelocity: 10, acceleration: -2 });
    const t = timeToReachPosition(p, 15);
    expect(t).toBeCloseTo(5 + Math.sqrt(30), 10);
    expect(positionAt(p, t!)).toBeCloseTo(15, 9);
  });

  it('returns null when the destination is beyond the reachable range', () => {
    const p = params({ initialPosition: 0, initialVelocity: 10, acceleration: -2 });
    expect(timeToReachPosition(p, 30)).toBeNull();
    const stationary = params({ initialPosition: 4 });
    expect(timeToReachPosition(stationary, 4)).toBe(0);
    expect(timeToReachPosition(stationary, 5)).toBeNull();
  });
});

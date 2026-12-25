/**
 * Unit tests for timing utilities
 */
import { describe, it, expect } from 'vitest';
import { startTimer, createPhasedTimer } from './timing';

function createFakeClock(): { now: () => number; advance: (ms: number) => void } {
  let current = 1000;

  return {
    now: () => current,
    advance: (ms) => {
      current += ms;
    },
  };
}

describe('startTimer', () => {
  it('tracks elapsed time accurately', () => {
    const clock = createFakeClock();
    const timer = startTimer(clock.now);

    // Advance time by 100ms
    clock.advance(100);

    const elapsed = timer.elapsed();
    expect(elapsed).toBeCloseTo(100, 0);
  });

  it('formats duration as milliseconds when less than 1 second', () => {
    const clock = createFakeClock();
    const timer = startTimer(clock.now);

    // Advance time by 500ms
    clock.advance(500);

    const duration = timer.end();
    expect(duration.ms).toBeCloseTo(500, 0);
    expect(duration.formatted).toMatch(/^\d+ms$/);
    expect(duration.formatted).toBe('500ms');
  });

  it('formats duration as seconds when 1 second or more', () => {
    const clock = createFakeClock();
    const timer = startTimer(clock.now);

    // Advance time by 2.5 seconds
    clock.advance(2500);

    const duration = timer.end();
    expect(duration.ms).toBeCloseTo(2500, 0);
    expect(duration.formatted).toMatch(/^\d+\.\d{2}s$/);
    expect(duration.formatted).toBe('2.50s');
  });

  it('end() returns final duration with both ms and formatted', () => {
    const clock = createFakeClock();
    const timer = startTimer(clock.now);

    clock.advance(1234);

    const duration = timer.end();
    expect(duration).toHaveProperty('ms');
    expect(duration).toHaveProperty('formatted');
    expect(typeof duration.ms).toBe('number');
    expect(typeof duration.formatted).toBe('string');
  });

  it('generates unique timers that do not interfere with each other', () => {
    const clock = createFakeClock();
    const timer1 = startTimer(clock.now);
    clock.advance(100);

    const timer2 = startTimer(clock.now);
    clock.advance(50);

    const duration1 = timer1.end();
    const duration2 = timer2.end();

    expect(duration1.ms).toBeCloseTo(150, 0);
    expect(duration2.ms).toBeCloseTo(50, 0);
  });

  it('handles zero duration correctly', () => {
    const clock = createFakeClock();
    const timer = startTimer(clock.now);

    const duration = timer.end();
    expect(duration.ms).toBeGreaterThanOrEqual(0);
    expect(duration.formatted).toMatch(/^\d+ms$/);
  });

  it('rounds milliseconds to nearest integer in formatted output', () => {
    const clock = createFakeClock();
    const timer = startTimer(clock.now);

    clock.advance(123.7);

    const duration = timer.end();
    expect(duration.formatted).toBe('124ms');
  });

  it('formats seconds with 2 decimal places', () => {
    const clock = createFakeClock();
    const timer = startTimer(clock.now);

    clock.advance(1234.567);

    const duration = timer.end();
    expect(duration.formatted).toBe('1.23s');
  });
});

describe('createPhasedTimer', () => {
  it('measures sequential phases and total duration independently', () => {
    const clock = createFakeClock();
    const timer = createPhasedTimer(clock.now);

    const middlewarePhase = timer.startPhase('setupBaseMiddleware');
    clock.advance(75);
    const middlewareResult = middlewarePhase.end();

    const securityPhase = timer.startPhase('applySecurity');
    clock.advance(125);
    const securityResult = securityPhase.end();

    const total = timer.end();

    expect(middlewareResult.name).toBe('setupBaseMiddleware');
    expect(middlewareResult.duration.ms).toBeCloseTo(75, 0);
    expect(middlewareResult.duration.formatted).toBe('75ms');

    expect(securityResult.name).toBe('applySecurity');
    expect(securityResult.duration.ms).toBeCloseTo(125, 0);
    expect(securityResult.duration.formatted).toBe('125ms');

    expect(total.ms).toBeCloseTo(200, 0);
    expect(total.formatted).toBe('200ms');
  });

  it('supports measuring an in-flight phase without ending it', () => {
    const clock = createFakeClock();
    const timer = createPhasedTimer(clock.now);

    const phase = timer.startPhase('initializeCoreEndpoints');
    clock.advance(90);

    const inFlightElapsed = phase.elapsed();
    expect(inFlightElapsed).toBeCloseTo(90, 0);

    clock.advance(10);
    const result = phase.end();
    expect(result.duration.ms).toBeCloseTo(100, 0);
  });

  it('allows ending timer without active phase', () => {
    const clock = createFakeClock();
    const timer = createPhasedTimer(clock.now);

    clock.advance(30);

    const total = timer.end();

    expect(total.ms).toBeCloseTo(30, 0);
    expect(total.formatted).toBe('30ms');
  });

  it('throws when ending a phase more than once to avoid inconsistent metrics', () => {
    const clock = createFakeClock();
    const timer = createPhasedTimer(clock.now);
    const phase = timer.startPhase('setup');

    clock.advance(10);
    phase.end();

    expect(() => {
      phase.end();
    }).toThrow(new Error('Phase "setup" has already ended'));
  });
});

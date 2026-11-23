import { describe, it, expect } from 'vitest';
import {
  add,
  subtract,
  multiply,
  divide,
  percentage,
  percentageOf,
  compute,
  InvalidOperationError,
  MAX_SAFE_MAGNITUDE,
} from '../../../src/calculator/engine.js';

describe('Calculation Engine (TASK-004)', () => {
  it('adds two numbers', () => {
    expect(add(2, 3)).toBe(5);
  });

  it('subtracts two numbers', () => {
    expect(subtract(10, 4)).toBe(6);
  });

  it('multiplies two numbers', () => {
    expect(multiply(3, 4)).toBe(12);
  });

  it('divides two numbers', () => {
    expect(divide(10, 2)).toBe(5);
  });

  it('supports decimal arithmetic', () => {
    expect(multiply(1.5, 2)).toBe(3);
  });

  it('rounds away binary floating-point noise for exact-looking decimal results', () => {
    // 0.1 + 0.2 is 0.30000000000000004 in IEEE-754 binary floating point;
    // the displayed/returned result must match the accurate decimal value.
    expect(add(0.1, 0.2)).toBe(0.3);
    expect(subtract(0.3, 0.1)).toBe(0.2);
    expect(multiply(0.1, 3)).toBe(0.3);
    expect(divide(1, 3)).toBeCloseTo(0.3333333333, 10);
  });

  it('preserves small-magnitude, valid non-zero results instead of zeroing them', () => {
    // A fixed-decimal-place rounding (e.g. toFixed(10)) would truncate these
    // to 0; significant-digit rounding must not, since they are accurate,
    // non-zero mathematical results within the supported numeric range.
    expect(divide(1, 100000000000)).toBeCloseTo(1e-11, 20);
    expect(divide(1, 100000000000)).not.toBe(0);
    expect(multiply(0.000000000001, 2)).not.toBe(0);
    expect(multiply(0.000000000001, 2)).toBeCloseTo(2e-12, 20);
  });

  it('handles small-decimal arithmetic near the precision boundary', () => {
    expect(add(0.00000000001, 0.00000000002)).toBeCloseTo(0.00000000003, 20);
    expect(subtract(0.1, 0.09999999999)).toBeGreaterThan(0);
  });

  it('raises an invalid-operation condition for division by zero', () => {
    expect(() => divide(10, 0)).toThrow(InvalidOperationError);
    try {
      divide(5, 0);
    } catch (error) {
      expect(error.code).toBe('DIVIDE_BY_ZERO');
    }
  });

  it('computes percentage of a single value', () => {
    expect(percentage(50)).toBe(0.5);
    expect(percentage(200)).toBe(2);
  });

  it('computes percentage relative to a pending operand (e.g. 200 + 10%)', () => {
    // Proposed example pending product-owner sign-off (NEEDS CLARIFICATION
    // in the architecture): 200 + 10% => operand2 becomes 20.
    expect(percentageOf(200, 10)).toBe(20);
  });

  it('computes via the generic compute() dispatcher for all supported operators', () => {
    expect(compute(2, '+', 3)).toBe(5);
    expect(compute(2, '-', 3)).toBe(-1);
    expect(compute(2, '*', 3)).toBe(6);
    expect(compute(6, '/', 3)).toBe(2);
  });

  it('raises an invalid-operation condition for unsupported operators', () => {
    expect(() => compute(1, '^', 2)).toThrow(InvalidOperationError);
  });

  it('raises an invalid-operation condition for results outside the numeric range', () => {
    expect(() => multiply(MAX_SAFE_MAGNITUDE, MAX_SAFE_MAGNITUDE)).toThrow(InvalidOperationError);
  });

  it('raises an invalid-operation condition for non-finite operands', () => {
    expect(() => add(Infinity, 1)).toThrow(InvalidOperationError);
    expect(() => add(NaN, 1)).toThrow(InvalidOperationError);
  });

  it('handles numeric boundary values at the edge of the supported range', () => {
    expect(add(MAX_SAFE_MAGNITUDE, 0)).toBe(MAX_SAFE_MAGNITUDE);
    expect(add(-MAX_SAFE_MAGNITUDE, 0)).toBe(-MAX_SAFE_MAGNITUDE);
  });

  it('raises an invalid-operation condition just beyond the supported range boundary', () => {
    expect(() => add(MAX_SAFE_MAGNITUDE, 2)).toThrow(InvalidOperationError);
  });
});

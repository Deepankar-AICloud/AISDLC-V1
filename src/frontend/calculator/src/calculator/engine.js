/**
 * Calculation Engine (ARCH-COMP-005).
 * Pure arithmetic + percentage logic with no server-side state (TASK-003).
 * Runs entirely in the browser; raises invalid-operation conditions
 * (e.g. division by zero, numeric overflow) instead of throwing crashes.
 */

/** Supported binary operators. */
export const OPERATORS = Object.freeze(['+', '-', '*', '/']);

/** Numeric range supported by the engine (proposed, pending product sign-off). */
export const MAX_SAFE_MAGNITUDE = Number.MAX_SAFE_INTEGER;

/**
 * Significant digits results are rounded to (proposed, pending product
 * sign-off), chosen to absorb IEEE-754 binary floating-point noise (e.g.
 * 0.1 + 0.2 === 0.30000000000000004) without affecting the supported
 * integer range. A double has ~15-17 significant decimal digits, so 15 is
 * used as a safe round-trip precision. Unlike rounding to a fixed number of
 * *decimal places*, rounding to significant *digits* scales with magnitude,
 * so small-but-valid results (e.g. 1e-11) are preserved instead of being
 * truncated to zero.
 */
export const DISPLAY_PRECISION = 15;

/**
 * Rounds away binary floating-point representation noise from arithmetic
 * results so displayed decimals match the accurate mathematical result
 * (e.g. 0.1 + 0.2 -> 0.3), while preserving small-magnitude results that a
 * fixed-decimal-place rounding would zero out. Integers are returned
 * unchanged since they are exactly representable.
 */
function roundToDisplayPrecision(value) {
  if (!Number.isFinite(value) || Number.isInteger(value) || value === 0) {
    return value;
  }
  return Number(value.toPrecision(DISPLAY_PRECISION));
}

/**
 * Represents an invalid-operation condition (e.g. divide by zero, overflow).
 * Thrown by the engine and caught by the Error Handler (ARCH-COMP-006).
 */
export class InvalidOperationError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'InvalidOperationError';
    this.code = code;
  }
}

function assertFiniteOperand(value, label) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new InvalidOperationError('INVALID_OPERAND', `${label} is not a valid number`);
  }
  if (!Number.isFinite(value)) {
    throw new InvalidOperationError('OVERFLOW', `${label} is out of the supported numeric range`);
  }
}

function assertResultInRange(result) {
  if (!Number.isFinite(result)) {
    throw new InvalidOperationError('OVERFLOW', 'Result is out of the supported numeric range');
  }
  if (Math.abs(result) > MAX_SAFE_MAGNITUDE) {
    throw new InvalidOperationError('OVERFLOW', 'Result exceeds the supported numeric range');
  }
  return roundToDisplayPrecision(result);
}

export function add(a, b) {
  assertFiniteOperand(a, 'First operand');
  assertFiniteOperand(b, 'Second operand');
  return assertResultInRange(a + b);
}

export function subtract(a, b) {
  assertFiniteOperand(a, 'First operand');
  assertFiniteOperand(b, 'Second operand');
  return assertResultInRange(a - b);
}

export function multiply(a, b) {
  assertFiniteOperand(a, 'First operand');
  assertFiniteOperand(b, 'Second operand');
  return assertResultInRange(a * b);
}

export function divide(a, b) {
  assertFiniteOperand(a, 'First operand');
  assertFiniteOperand(b, 'Second operand');
  if (b === 0) {
    throw new InvalidOperationError('DIVIDE_BY_ZERO', 'Division by zero is not supported');
  }
  return assertResultInRange(a / b);
}

/**
 * Percentage semantics (proposed, NEEDS CLARIFICATION resolved as follows pending
 * product-owner sign-off): `percentage(value)` converts a value to its
 * percentage form (value / 100). `percentageOf(base, percent)` applies a
 * percentage relative to a pending operand, e.g. 200 + 10% => 200 + 20.
 */
export function percentage(value) {
  assertFiniteOperand(value, 'Value');
  return assertResultInRange(value / 100);
}

export function percentageOf(base, percent) {
  assertFiniteOperand(base, 'Base value');
  assertFiniteOperand(percent, 'Percent value');
  return assertResultInRange((base * percent) / 100);
}

/**
 * Executes a binary operation. Throws InvalidOperationError for unsupported
 * operators, division by zero, or results outside the supported range.
 */
export function compute(operand1, operator, operand2) {
  if (!OPERATORS.includes(operator)) {
    throw new InvalidOperationError('UNSUPPORTED_OPERATOR', `Unsupported operator: ${operator}`);
  }
  switch (operator) {
    case '+':
      return add(operand1, operand2);
    case '-':
      return subtract(operand1, operand2);
    case '*':
      return multiply(operand1, operand2);
    case '/':
      return divide(operand1, operand2);
    default:
      throw new InvalidOperationError('UNSUPPORTED_OPERATOR', `Unsupported operator: ${operator}`);
  }
}

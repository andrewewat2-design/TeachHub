import { compile, type EvalFunction } from 'mathjs';

const ALLOWED_IDENTIFIERS = new Set([
  'x', 'pi', 'e',
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'sinh', 'cosh', 'tanh',
  'sqrt', 'abs', 'exp', 'log', 'log10',
  'min', 'max', 'pow', 'floor', 'ceil', 'round',
]);

const TOKEN_PATTERN = /(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[A-Za-z_][A-Za-z0-9_]*|[()+\-*/^%,]/gi;

export interface MonteCarloResult {
  estimatedArea: number;
  samplesEvaluated: number;
}

function validateExpression(expression: string): void {
  if (typeof expression !== 'string' || expression.length < 1 || expression.length > 120) {
    throw new Error('Expression must contain between 1 and 120 characters.');
  }

  const compact = expression.replace(/\s+/g, '');
  const tokens = compact.match(TOKEN_PATTERN);

  if (!tokens || tokens.join('') !== compact || tokens.length > 80) {
    throw new Error('Expression contains unsupported syntax or is too complex.');
  }

  for (const token of tokens) {
    if (/^[A-Za-z_]/.test(token) && !ALLOWED_IDENTIFIERS.has(token.toLowerCase())) {
      throw new Error('Expression uses an unsupported symbol or function.');
    }
  }
}

/**
 * Estimates a signed definite integral using the sample mean:
 * integral ~= (xMax - xMin) * mean(f(x)).
 * This is a numerical estimate, not an engineering verification.
 */
export function simulateIntegral(
  expression: string,
  xMin: number,
  xMax: number,
  simulations = 50000,
): MonteCarloResult {
  if (!Number.isFinite(xMin) || !Number.isFinite(xMax)) {
    throw new Error('Integration bounds must be finite numbers.');
  }
  if (xMax <= xMin) {
    throw new Error('The upper integration bound must be greater than the lower bound.');
  }
  if (xMax - xMin > 1000000) {
    throw new Error('The integration interval is too large.');
  }
  if (!Number.isInteger(simulations) || simulations < 1000 || simulations > 100000) {
    throw new Error('Simulation count must be an integer between 1,000 and 100,000.');
  }

  validateExpression(expression);

  let fn: EvalFunction;
  try {
    fn = compile(expression);
  } catch {
    throw new Error('The mathematical expression could not be parsed.');
  }

  const range = xMax - xMin;
  let sum = 0;

  for (let index = 0; index < simulations; index += 1) {
    const x = xMin + Math.random() * range;
    let y: unknown;

    try {
      y = fn.evaluate({ x });
    } catch {
      throw new Error('The expression could not be evaluated over the requested interval.');
    }

    if (typeof y !== 'number' || !Number.isFinite(y)) {
      throw new Error('The expression produced a non-finite or non-real value.');
    }

    sum += y;
  }

  const estimatedArea = (range * sum) / simulations;
  if (!Number.isFinite(estimatedArea)) {
    throw new Error('The numerical estimate exceeded the supported range.');
  }

  return { estimatedArea, samplesEvaluated: simulations };
}

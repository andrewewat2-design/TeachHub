import { simulateIntegral } from '../monteCarloCore';

describe('simulateIntegral', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('estimates a negative integral instead of assuming positive area', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    const result = simulateIntegral('-x', 0, 1, 1000);
    expect(result.estimatedArea).toBeCloseTo(-0.5, 10);
    expect(result.samplesEvaluated).toBe(1000);
  });

  it('supports an allowed mathematical function', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    const result = simulateIntegral('sin(x)', 0, 1, 1000);
    expect(result.estimatedArea).toBeCloseTo(Math.sin(0.5), 10);
  });

  it('rejects identifiers outside the mathematical allowlist', () => {
    expect(() => simulateIntegral('x + process.exit()', 0, 1, 1000))
      .toThrow('unsupported syntax');
  });

  it('rejects invalid integration bounds', () => {
    expect(() => simulateIntegral('x', 1, 1, 1000)).toThrow('upper integration bound');
    expect(() => simulateIntegral('x', 0, Number.POSITIVE_INFINITY, 1000)).toThrow('finite');
  });

  it('rejects excessive simulation counts', () => {
    expect(() => simulateIntegral('x', 0, 1, 100001)).toThrow('between 1,000 and 100,000');
  });

  it('rejects expressions that produce non-finite values', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(() => simulateIntegral('1 / (x - 0.5)', 0, 1, 1000))
      .toThrow('non-finite or non-real');
  });
});

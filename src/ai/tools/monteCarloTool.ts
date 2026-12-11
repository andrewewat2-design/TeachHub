'use server';
/** Bounded Monte Carlo integration tool for academic use. */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { simulateIntegral } from './monteCarloCore';

const MonteCarloIntegrationInputSchema = z.object({
  functionBody: z.string().min(1).max(120).describe('A restricted single-variable mathematical expression using x and supported math functions.'),
  xMin: z.number().finite().describe('Finite lower integration bound.'),
  xMax: z.number().finite().describe('Finite upper integration bound, greater than xMin.'),
  simulations: z.number().int().min(1000).max(100000).optional().default(50000).describe('Number of samples; maximum 100,000.'),
}).strict();

const MonteCarloIntegrationOutputSchema = z.object({
  estimatedArea: z.number().finite().describe('Estimated signed definite integral.'),
  samplesEvaluated: z.number().int().describe('Number of samples evaluated.'),
});

export const runMonteCarloIntegration = ai.defineTool(
  {
    name: 'runMonteCarloIntegration',
    description: 'Estimates a signed definite integral using bounded Monte Carlo sampling. This is a numerical estimate, not an exact result or engineering safety verification.',
    inputSchema: MonteCarloIntegrationInputSchema,
    outputSchema: MonteCarloIntegrationOutputSchema,
  },
  async (input) => simulateIntegral(input.functionBody, input.xMin, input.xMax, input.simulations),
);

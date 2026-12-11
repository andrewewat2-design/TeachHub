'use server';
/** Bounded Wolfram Alpha Short Answers integration. */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WolframAlphaQueryInputSchema = z.object({
  query: z.string().trim().min(1).max(250).describe('A concise mathematical or factual query.'),
}).strict();

const WolframAlphaQueryOutputSchema = z.string()
  .describe('A short computational result. Treat it as evidence to explain, not a verified academic decision.');

export const askWolframAlpha = ai.defineTool(
  {
    name: 'askWolframAlpha',
    description: 'Queries Wolfram Alpha for a concise mathematical computation or factual result.',
    inputSchema: WolframAlphaQueryInputSchema,
    outputSchema: WolframAlphaQueryOutputSchema,
  },
  async (input): Promise<string> => {
    const apiKey = process.env.WOLFRAM_ALPHA_APPID;
    if (!apiKey) return '[Wolfram Alpha is not configured for this environment.]';

    try {
      const url = new URL('https://api.wolframalpha.com/v1/result');
      url.searchParams.set('appid', apiKey);
      url.searchParams.set('i', input.query);

      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        if (response.status === 501) {
          return '[Wolfram Alpha could not interpret this query. Please clarify the mathematical expression.]';
        }
        return '[The external computation service is temporarily unavailable.]';
      }

      const resultText = await response.text();
      if (!resultText.trim()) return '[The external computation service returned an empty result.]';
      return resultText.slice(0, 4000);
    } catch {
      return '[The external computation service timed out or could not be reached.]';
    }
  },
);

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI({ store: false })],
  model: 'googleai/gemini-3.8-flash',
});

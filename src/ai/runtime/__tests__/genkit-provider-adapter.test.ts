import { createGenkitProviderAdapter } from '../genkit-provider-adapter';
import type { GenkitGenerateClient } from '../genkit-provider-adapter';

describe('createGenkitProviderAdapter', () => {
  it('passes the selected model and bounded request to Genkit', async () => {
    const calls: unknown[] = [];
    const client: GenkitGenerateClient = {
      generate: async options => {
        calls.push(options);
        return { text: 'A guided answer.' };
      },
    };
    const adapter = createGenkitProviderAdapter('googleai', client);

    await expect(adapter.generate({
      modelId: 'googleai/gemini-3.8-flash',
      systemPrompt: 'Teach the concept.',
      prompt: 'Explain the pitch circle.',
      maxOutputTokens: 700,
      requestId: 'turn-101',
    })).resolves.toEqual({ text: 'A guided answer.' });

    expect(calls).toEqual([{
      model: 'googleai/gemini-3.8-flash',
      system: 'Teach the concept.',
      prompt: 'Explain the pitch circle.',
      config: { maxOutputTokens: 700 },
    }]);
  });

  it('does not send a model ID to the wrong provider adapter', async () => {
    const client: GenkitGenerateClient = {
      generate: jest.fn().mockResolvedValue({ text: 'should not run' }),
    };
    const adapter = createGenkitProviderAdapter('googleai', client);

    await expect(adapter.generate({
      modelId: 'anthropic/claude-sonnet',
      systemPrompt: 'System',
      prompt: 'Question',
      maxOutputTokens: 100,
      requestId: 'turn-102',
    })).rejects.toThrow('does not belong');

    expect(client.generate).not.toHaveBeenCalled();
  });
});

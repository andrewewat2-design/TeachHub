import type {
  ModelProviderAdapter,
  ProviderGenerationRequest,
  ProviderGenerationResult,
} from './types';

export interface GenkitGenerateClient {
  generate(options: {
    model: string;
    system: string;
    prompt: string;
    config: { maxOutputTokens: number };
  }): Promise<{ text: string }>;
}

/**
 * Adapts Genkit's per-request model selection API to the TeachHub provider
 * contract. Register one adapter per configured Genkit provider plugin.
 *
 * This does not install or approve a provider. The plugin, credentials, model
 * metadata and privacy terms must be configured and reviewed separately.
 */
export function createGenkitProviderAdapter(
  providerId: string,
  client: GenkitGenerateClient,
): ModelProviderAdapter {
  if (!providerId.trim()) {
    throw new Error('A Genkit provider ID is required.');
  }

  return {
    providerId,
    async generate(request: ProviderGenerationRequest): Promise<ProviderGenerationResult> {
      if (!request.modelId.startsWith(`${providerId}/`)) {
        throw new Error('The selected model does not belong to this Genkit provider adapter.');
      }

      const response = await client.generate({
        model: request.modelId,
        system: request.systemPrompt,
        prompt: request.prompt,
        config: { maxOutputTokens: request.maxOutputTokens },
      });

      return { text: response.text };
    },
  };
}

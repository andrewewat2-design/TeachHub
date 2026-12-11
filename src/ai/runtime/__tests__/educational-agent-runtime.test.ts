import {
  EducationalAgentRuntime,
  ModelPolicyError,
  ModelRegistry,
} from '../educational-agent-runtime';
import type {
  ModelDescriptor,
  ModelProviderAdapter,
  PrivacyGateway,
  ProviderSafeEducationalContext,
} from '../types';

const safeContext: ProviderSafeEducationalContext = {
  task: 'tutoring',
  dataClassification: 'course-content',
  curriculum: {
    title: 'Mechanical Engineering',
    learningOutcomes: ['Construct and dimension a spur gear'],
    curriculumVersion: 'pilot-v1',
  },
  lesson: {
    title: 'Gear construction',
    objective: 'Understand pitch circle and tooth depth',
    teacherSequence: ['Calculate module', 'Draw pitch circle', 'Construct teeth'],
    currentStepIndex: 1,
    teacherOverride: 'Pause and explain the pitch circle before continuing.',
  },
  activeResource: {
    title: 'Gear drawing demonstration',
    type: 'video',
    position: '03:25',
    excerpt: 'The pitch circle is the theoretical rolling circle.',
    version: 'resource-v2',
  },
  studentQuestion: 'Why do we draw the pitch circle before the teeth?',
};

const approvedModel: ModelDescriptor = {
  id: 'googleai/gemini-3.8-flash',
  providerId: 'googleai',
  displayName: 'Gemini Flash',
  capabilities: ['tutoring'],
  allowedDataClassifications: ['public', 'course-content'],
  enabled: true,
  approved: true,
  maxInputCharacters: 12000,
  maxOutputTokens: 900,
  costPer1kInputTokens: 0.01,
  dataPolicy: {
    termsReviewed: true,
    trainingUse: 'no-training',
    retention: 'limited',
  },
};

function makeRuntime(overrides: Partial<ModelDescriptor> = {}) {
  const registry = new ModelRegistry([{ ...approvedModel, ...overrides }]);
  const calls: Array<{ modelId: string; prompt: string; systemPrompt: string }> = [];
  const adapter: ModelProviderAdapter = {
    providerId: 'googleai',
    generate: async request => {
      calls.push({
        modelId: request.modelId,
        prompt: request.prompt,
        systemPrompt: request.systemPrompt,
      });
      return { text: 'The pitch circle defines the theoretical rolling contact.' };
    },
  };
  const gateway: PrivacyGateway = {
    prepare: async input => {
      if (input !== safeContext) throw new Error('unexpected context');
      return safeContext;
    },
  };
  return {
    runtime: new EducationalAgentRuntime(registry, [adapter], gateway),
    calls,
  };
}

describe('EducationalAgentRuntime', () => {
  it('routes an authorized tutoring request through the gateway and provider adapter', async () => {
    const { runtime, calls } = makeRuntime();
    const result = await runtime.run({ requestId: 'turn-001', context: safeContext });

    expect(result).toEqual({
      answer: 'The pitch circle defines the theoretical rolling contact.',
      providerId: 'googleai',
      modelId: 'googleai/gemini-3.8-flash',
      requestId: 'turn-001',
      learningStateChanged: false,
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].systemPrompt).toContain('teacher override');
    expect(calls[0].systemPrompt).toContain('Pause and explain the pitch circle');
    expect(calls[0].prompt).toContain('03:25');
    expect(calls[0].prompt).toContain('pitch circle before the teeth');
  });

  it('rejects models whose provider terms have not been reviewed', async () => {
    const { runtime, calls } = makeRuntime({
      dataPolicy: { termsReviewed: false, trainingUse: 'unknown', retention: 'unknown' },
    });

    await expect(runtime.run({ requestId: 'turn-002', context: safeContext }))
      .rejects.toBeInstanceOf(ModelPolicyError);
    expect(calls).toHaveLength(0);
  });

  it('rejects a preferred model that is not approved for the data classification', async () => {
    const { runtime, calls } = makeRuntime({
      allowedDataClassifications: ['public'],
    });

    await expect(runtime.run({
      requestId: 'turn-003',
      context: safeContext,
      preferredModelId: 'googleai/gemini-3.8-flash',
    })).rejects.toBeInstanceOf(ModelPolicyError);
    expect(calls).toHaveLength(0);
  });

  it('does not silently route to a model that lacks the requested task capability', async () => {
    const { runtime, calls } = makeRuntime({ capabilities: ['lesson-planning'] });

    await expect(runtime.run({ requestId: 'turn-004', context: safeContext }))
      .rejects.toBeInstanceOf(ModelPolicyError);
    expect(calls).toHaveLength(0);
  });

  it('rejects oversized prepared context before contacting a provider', async () => {
    const { runtime, calls } = makeRuntime({ maxInputCharacters: 20 });

    await expect(runtime.run({ requestId: 'turn-005', context: safeContext }))
      .rejects.toThrow('exceeds the selected model input limit');
    expect(calls).toHaveLength(0);
  });

  it('requires a non-identifying request correlation ID', async () => {
    const { runtime, calls } = makeRuntime();

    await expect(runtime.run({ requestId: '', context: safeContext }))
      .rejects.toThrow('request ID');
    expect(calls).toHaveLength(0);
  });

  it('rejects invalid model limits and cost metadata', () => {
    expect(() => new ModelRegistry([{ ...approvedModel, maxOutputTokens: 0 }]))
      .toThrow('Invalid limits or cost metadata');
    expect(() => new ModelRegistry([{ ...approvedModel, costPer1kInputTokens: -1 }]))
      .toThrow('Invalid limits or cost metadata');
  });

  it('returns defensive copies so callers cannot mutate registered policy', () => {
    const registry = new ModelRegistry([approvedModel]);
    const listed = registry.list();
    listed[0].allowedDataClassifications.push('student-sensitive');
    listed[0].dataPolicy.termsReviewed = false;

    const registered = registry.get(approvedModel.id);
    expect(registered?.allowedDataClassifications).toEqual(['public', 'course-content']);
    expect(registered?.dataPolicy.termsReviewed).toBe(true);
  });
});

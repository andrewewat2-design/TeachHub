/**
 * Provider-neutral contracts for the TeachHub Educational Agent Runtime.
 *
 * These types deliberately keep curriculum/lesson state separate from model
 * providers. Provider adapters receive only a privacy-gateway-approved request.
 */

export type EducationalTask =
  | 'tutoring'
  | 'lesson-planning'
  | 'resource-explanation'
  | 'assessment-feedback';

export type DataClassification =
  | 'public'
  | 'course-content'
  | 'student-generated'
  | 'student-sensitive';

export type ProviderRetention = 'zero' | 'limited' | 'unknown';
export type ProviderTrainingUse = 'no-training' | 'unknown';

export interface ProviderDataPolicy {
  /** Must be based on reviewed provider terms/configuration, not an assumption. */
  termsReviewed: boolean;
  trainingUse: ProviderTrainingUse;
  retention: ProviderRetention;
}

export interface ModelDescriptor {
  /** Stable TeachHub identifier, independent of provider display names. */
  id: string;
  providerId: string;
  displayName: string;
  capabilities: EducationalTask[];
  allowedDataClassifications: DataClassification[];
  enabled: boolean;
  approved: boolean;
  maxInputCharacters: number;
  maxOutputTokens: number;
  /** Relative routing cost; use 0 when a verified price is not available. */
  costPer1kInputTokens: number;
  dataPolicy: ProviderDataPolicy;
}

export interface ProviderGenerationRequest {
  modelId: string;
  systemPrompt: string;
  prompt: string;
  maxOutputTokens: number;
  /** Correlation ID only; must not contain student identifiers. */
  requestId: string;
}

export interface ProviderGenerationResult {
  text: string;
  finishReason?: string;
}

export interface ModelProviderAdapter {
  providerId: string;
  generate(request: ProviderGenerationRequest): Promise<ProviderGenerationResult>;
}

/**
 * Only the privacy gateway may construct this shape from untrusted user and
 * lesson input. Do not pass database records or raw profile objects here.
 */
export interface ProviderSafeEducationalContext {
  task: EducationalTask;
  dataClassification: DataClassification;
  curriculum?: {
    title?: string;
    learningOutcomes: string[];
    prerequisites?: string[];
    curriculumVersion?: string;
  };
  lesson?: {
    title: string;
    objective: string;
    teacherSequence: string[];
    currentStepIndex: number;
    teacherOverride?: string;
  };
  activeResource?: {
    title: string;
    type: 'video' | 'pdf' | 'image' | 'drawing' | 'text';
    position?: string;
    excerpt?: string;
    version?: string;
  };
  studentQuestion: string;
  studentAttempt?: string;
}

export interface PrivacyGateway {
  /**
   * Validate, classify and minimise a raw turn. Implementations must reject
   * unexpected identity/profile fields and must not infer authorisation.
   */
  prepare(input: unknown): Promise<ProviderSafeEducationalContext>;
}

export interface EducationalTurnInput {
  requestId: string;
  context: unknown;
  preferredModelId?: string;
}

export interface EducationalTurnResult {
  answer: string;
  providerId: string;
  modelId: string;
  requestId: string;
  /** The runtime does not advance lessons or award mastery from chat output. */
  learningStateChanged: false;
}

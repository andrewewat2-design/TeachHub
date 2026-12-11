export interface AcademicQuestionProviderInput {
  question: string;
  studentContext?: {
    course?: string;
    topic?: string;
  };
}

const emailAddressPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;

function rejectRequest(): never {
  throw new Error('Please check your question and remove unsupported or excessive information before trying again.');
}

/**
 * Builds the smallest supported academic-question payload for an AI provider.
 * Identity, contact details, institution membership and unrelated profile fields
 * are intentionally not part of this contract.
 *
 * This is a minimisation boundary, not a complete DLP or PII detector. It detects
 * email addresses in free text, but cannot reliably identify names, addresses or
 * every sensitive detail written in natural language.
 */
export function prepareAcademicQuestionForProvider(input: unknown): AcademicQuestionProviderInput {
  if (!input || typeof input !== 'object' || Array.isArray(input)) rejectRequest();

  const candidate = input as Record<string, unknown>;
  if (Object.keys(candidate).some(key => key !== 'question' && key !== 'studentContext')) rejectRequest();

  if (typeof candidate.question !== 'string') rejectRequest();
  const question = candidate.question.trim();
  if (question.length < 10 || question.length > 4000) rejectRequest();

  let studentContext: AcademicQuestionProviderInput['studentContext'];
  if (candidate.studentContext !== undefined) {
    if (
      !candidate.studentContext ||
      typeof candidate.studentContext !== 'object' ||
      Array.isArray(candidate.studentContext)
    ) rejectRequest();

    const context = candidate.studentContext as Record<string, unknown>;
    if (Object.keys(context).some(key => key !== 'course' && key !== 'topic')) rejectRequest();

    studentContext = {};
    if (context.course !== undefined) {
      if (typeof context.course !== 'string' || context.course.trim().length > 160) rejectRequest();
      studentContext.course = context.course.trim();
    }
    if (context.topic !== undefined) {
      if (typeof context.topic !== 'string' || context.topic.trim().length > 160) rejectRequest();
      studentContext.topic = context.topic.trim();
    }
  }

  const contextText = [question, studentContext?.course ?? '', studentContext?.topic ?? ''].join(' ');
  if (emailAddressPattern.test(contextText)) {
    throw new Error('Please remove email addresses from your question before sending it to the AI assistant.');
  }

  return studentContext ? { question, studentContext } : { question };
}

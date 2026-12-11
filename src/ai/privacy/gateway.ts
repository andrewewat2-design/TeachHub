import { z } from 'genkit';

const academicQuestionSchema = z.object({
  question: z.string().trim().min(10).max(4000),
  studentContext: z.object({
    course: z.string().trim().max(160).optional(),
    topic: z.string().trim().max(160).optional(),
  }).strict().optional(),
}).strict();

const emailAddressPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;

/**
 * Builds the smallest supported academic-question payload for an AI provider.
 * Identity, contact details, institution membership and unrelated profile fields
 * are intentionally not part of this contract.
 *
 * This is a minimisation boundary, not a complete DLP or PII detector. It detects
 * email addresses in free text, but cannot reliably identify names, addresses or
 * every sensitive detail written in natural language.
 */
export function prepareAcademicQuestionForProvider(input: unknown) {
  const parsed = academicQuestionSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error('Please check your question and remove unsupported or excessive information before trying again.');
  }

  const contextText = [
    parsed.data.question,
    parsed.data.studentContext?.course ?? '',
    parsed.data.studentContext?.topic ?? '',
  ].join(' ');

  if (emailAddressPattern.test(contextText)) {
    throw new Error('Please remove email addresses from your question before sending it to the AI assistant.');
  }

  return parsed.data;
}

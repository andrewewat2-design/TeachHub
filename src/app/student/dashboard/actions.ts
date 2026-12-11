'use server';

import {
  askAcademicQuestion,
  type AskAcademicQuestionInput,
  type AskAcademicQuestionOutput,
} from '@/ai/flows/ask-academic-question-flow';
import { submitStudentQuestion } from '@/app/trainer/student-questions/actions';
import type { StudentQuestionInput } from '@/app/trainer/student-questions/data';

export async function getAiAcademicHelp(input: AskAcademicQuestionInput): Promise<AskAcademicQuestionOutput> {
  try {
    return await askAcademicQuestion(input);
  } catch {
    throw new Error('The academic assistant is temporarily unavailable. Please try again.');
  }
}

export async function submitStudentQuestionToTrainer(
  questionData: StudentQuestionInput
): Promise<{ success: boolean; message?: string }> {
  return submitStudentQuestion(questionData);
}

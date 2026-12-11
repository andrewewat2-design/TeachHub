'use server';

import { mockStudentQuestions, type StudentQuestion, type StudentQuestionInput } from './data';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Demonstration-only in-memory workflow. Do not use for real student records.
export async function submitStudentQuestion(questionData: StudentQuestionInput): Promise<{ success: boolean; message?: string }> {
  await delay(500);
  const newQuestion: StudentQuestion = {
    id: 'sq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    studentId: questionData.studentId,
    studentName: questionData.studentName,
    courseId: questionData.courseId,
    courseTitle: questionData.courseTitle,
    questionText: questionData.questionText,
    dateAsked: new Date().toISOString(),
    isRead: false,
    trainerId: "trainerJane",
  };
  mockStudentQuestions.unshift(newQuestion);
  return { success: true, message: "Question submitted successfully (demo only)." };
}

export async function getStudentQuestionsForTrainer(trainerId: string = "trainerJane"): Promise<StudentQuestion[]> {
  await delay(700);
  return mockStudentQuestions.filter(q => q.trainerId === trainerId);
}

export async function markQuestionAsRead(questionId: string): Promise<{ success: boolean; message?: string }> {
  await delay(300);
  const questionIndex = mockStudentQuestions.findIndex(q => q.id === questionId);
  if (questionIndex > -1) {
    mockStudentQuestions[questionIndex].isRead = true;
    return { success: true, message: "Question marked as read (demo only)." };
  }
  return { success: false, message: "Question not found." };
}

export async function sendReplyToStudent(questionId: string, replyText: string): Promise<{ success: boolean; message?: string }> {
  void replyText;
  await delay(500);
  const questionIndex = mockStudentQuestions.findIndex(q => q.id === questionId);
  if (questionIndex > -1) {
    mockStudentQuestions[questionIndex].isRead = true;
    return { success: true, message: "Reply workflow completed (demo only)." };
  }
  return { success: false, message: "Question not found for replying." };
}

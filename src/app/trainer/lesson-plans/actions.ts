'use server';

import {
  suggestLessonPlanElements as genkitSuggestElements,
  type SuggestLessonPlanElementsInput,
  type SuggestLessonPlanElementsOutput
} from '@/ai/flows/suggest-lesson-plan-elements';
import {
  generateLessonNotes as genkitGenerateNotes,
  type GenerateLessonNotesInput,
  type GenerateLessonNotesOutput
} from '@/ai/flows/generate-lesson-notes-flow';
import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

export async function getAiSuggestions(input: SuggestLessonPlanElementsInput): Promise<SuggestLessonPlanElementsOutput> {
  try {
    return await genkitSuggestElements(input);
  } catch (error) {
    console.error('Lesson-plan suggestion failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to generate lesson-plan suggestions right now.');
  }
}

export async function getAiLessonNotes(input: GenerateLessonNotesInput): Promise<GenerateLessonNotesOutput> {
  try {
    return await genkitGenerateNotes({ ...input, isCbcCurriculum: input.isCbcCurriculum ?? false });
  } catch (error) {
    console.error('Lesson-note generation failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to generate lesson notes right now.');
  }
}

// Legacy Firestore actions: server-side identity, tenant and trainer authorization are not yet implemented.
export async function getLessonPlans(): Promise<any[]> {
  try {
    if (!db) return [];
    const snapshot = await getDocs(collection(db, 'lessonPlans'));
    return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
  } catch (error) {
    console.error('Lesson-plan retrieval failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to retrieve lesson plans right now.');
  }
}

export async function saveLessonPlan(lessonPlanData: any) {
  try {
    const { id, ...dataToSave } = lessonPlanData;
    if (!db) return { success: false, message: 'Database unavailable.' };

    if (id) {
      dataToSave.updatedAt = serverTimestamp();
      await updateDoc(doc(db, 'lessonPlans', id), dataToSave);
      return { success: true, message: 'Lesson plan updated successfully!', id };
    }

    dataToSave.createdAt = serverTimestamp();
    const docRef = await addDoc(collection(db, 'lessonPlans'), dataToSave);
    return { success: true, message: 'Lesson plan saved successfully!', id: docRef.id };
  } catch (error) {
    console.error('Lesson-plan save failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to save the lesson plan right now.');
  }
}

export async function deleteLessonPlan(lessonPlanId: string) {
  if (!db) return { success: false, message: 'Database unavailable.' };
  try {
    if (!lessonPlanId) throw new Error('Lesson plan ID is required.');
    await deleteDoc(doc(db, 'lessonPlans', lessonPlanId));
    return { success: true, message: 'Lesson plan deleted successfully!' };
  } catch (error) {
    console.error('Lesson-plan deletion failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to delete the lesson plan right now.');
  }
}

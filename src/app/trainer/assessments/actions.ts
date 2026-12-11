'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

// Demonstration placeholder. A trusted trainer identity and course assignment check are still required.
const MOCK_TRAINER_ID = "trainerJane";

export async function getAssessments() {
  try {
    if (!db) return [];
    const snapshot = await getDocs(collection(db, 'assessments'));
    return snapshot.docs.map(item => {
      const data = item.data();
      return {
        id: item.id,
        ...data,
        testDate: data.testDate instanceof Timestamp ? data.testDate.toDate() : new Date(),
      };
    });
  } catch (error) {
    console.error('Assessment retrieval failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to retrieve assessments right now.');
  }
}

export async function saveAssessment(assessmentData: any) {
  try {
    const { id, ...dataToSave } = assessmentData;
    dataToSave.trainerId = MOCK_TRAINER_ID;

    if (id) {
      dataToSave.updatedAt = serverTimestamp();
      if (!db) return { success: false, message: 'Database unavailable.' };
      await updateDoc(doc(db, 'assessments', id), dataToSave);
      return { success: true, message: 'Assessment updated successfully!', id };
    }

    dataToSave.createdAt = serverTimestamp();
    if (!db) return { success: false, message: 'Database unavailable.' };
    const docRef = await addDoc(collection(db, 'assessments'), dataToSave);
    return { success: true, message: 'Assessment saved successfully!', id: docRef.id };
  } catch (error) {
    console.error('Assessment save failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to save the assessment right now.');
  }
}

export async function deleteAssessment(assessmentId: string) {
  if (!db) return { success: false, message: 'Database unavailable.' };
  try {
    if (!assessmentId) throw new Error('Assessment ID is required.');
    await deleteDoc(doc(db, 'assessments', assessmentId));
    return { success: true, message: 'Assessment deleted successfully!' };
  } catch (error) {
    console.error('Assessment deletion failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to delete the assessment right now.');
  }
}

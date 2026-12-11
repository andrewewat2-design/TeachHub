'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

export interface StudentData {
  id?: string;
  fullName: string;
  admissionNumber: string;
  email: string;
  phone?: string;
  course: string;
  yearOfStudy: string;
}

export async function getStudents(): Promise<StudentData[]> {
  try {
    if (!db) return [];
    const snapshot = await getDocs(collection(db, "students"));
    return snapshot.docs.map(item => ({ id: item.id, ...item.data() } as StudentData));
  } catch (error) {
    console.error('Student list retrieval failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to retrieve student records right now.');
  }
}

export async function saveStudent(studentData: StudentData): Promise<{ success: boolean; message: string; id?: string }> {
  if (!db) return { success: false, message: "Database unavailable." };
  try {
    const { id, ...dataToSave } = studentData;
    if (id) {
      (dataToSave as any).updatedAt = serverTimestamp();
      await updateDoc(doc(db, 'students', id), dataToSave);
      return { success: true, message: "Student record updated successfully!", id };
    }

    (dataToSave as any).createdAt = serverTimestamp();
    const docRef = await addDoc(collection(db, 'students'), dataToSave);
    return { success: true, message: "New student added successfully!", id: docRef.id };
  } catch (error) {
    console.error('Student record save failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to save the student record right now.');
  }
}

export async function deleteStudent(studentId: string): Promise<{ success: boolean; message: string }> {
  if (!db) return { success: false, message: "Database unavailable." };
  try {
    if (!studentId) throw new Error("Student ID is required.");
    await deleteDoc(doc(db, 'students', studentId));
    return { success: true, message: "Student record deleted successfully!" };
  } catch (error) {
    console.error('Student record deletion failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to delete the student record right now.');
  }
}

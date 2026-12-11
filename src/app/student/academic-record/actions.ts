'use server';

import { db } from '@/lib/firebase';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import type { AcademicRecord, CourseRecord, AssessmentResult } from './data';
import type { Student } from '@/app/trainer/class-lists/data';
import type { Invoice } from '../finance/data';

function calculateAverage(items: { mark: number | null; totalMarks: number }[]): number | null {
  const validItems = items.filter(item => typeof item.mark === 'number' && typeof item.totalMarks === 'number' && item.totalMarks > 0);
  if (!validItems.length) return null;
  const totalPercentage = validItems.reduce((sum, item) => sum + (item.mark! / item.totalMarks), 0);
  return Math.round((totalPercentage / validItems.length) * 100);
}

// WARNING: This legacy action still accepts a caller-supplied studentId. Server-side
// identity and ownership authorization must be added before it can serve real records.
export async function getStudentAcademicRecord(studentId: string): Promise<AcademicRecord | null> {
  if (!studentId) return null;

  try {
    if (!db) return null;
    const studentDoc = await getDoc(doc(db, 'students', studentId));
    if (!studentDoc.exists()) return null;

    const studentData = { id: studentDoc.id, ...studentDoc.data() } as Student;
    const enrollmentsSnapshot = await getDocs(query(collection(db, 'enrollments'), where("studentId", "==", studentId)));
    if (enrollmentsSnapshot.empty) {
      return { studentId, studentName: studentData.name, admissionNumber: studentData.admissionNumber, records: [] };
    }

    const courseIds = enrollmentsSnapshot.docs.map(item => item.data().courseId);
    const coursesSnapshot = await getDocs(query(collection(db, 'courses'), where('__name__', 'in', courseIds)));
    const courses = coursesSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    const courseRecords: CourseRecord[] = [];
    const allAssessmentsForAverage: { mark: number | null; totalMarks: number }[] = [];

    for (const course of courses) {
      const assessmentsSnapshot = await getDocs(query(collection(db, 'assessments'), where("courseId", "==", course.id)));
      const assessments = assessmentsSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
      const assessmentResults: AssessmentResult[] = [];

      for (const assessment of assessments) {
        const markDoc = await getDoc(doc(db, 'studentMarks', \`\${assessment.id}_\${studentId}\`));
        const markData = markDoc.exists() ? markDoc.data() : { mark: null, comments: '' };
        assessmentResults.push({
          assessmentId: assessment.id,
          assessmentTitle: (assessment as any).title,
          mark: typeof markData.mark === 'number' ? markData.mark : null,
          totalMarks: (assessment as any).totalMarks,
          comments: markData.comments,
        });
      }

      const courseAverage = calculateAverage(assessmentResults);
      if (courseAverage !== null) {
        assessmentResults.forEach(item => {
          if (typeof item.mark === 'number' && typeof item.totalMarks === 'number' && item.totalMarks > 0) {
            allAssessmentsForAverage.push(item);
          }
        });
      }

      courseRecords.push({
        courseId: course.id,
        courseCode: (course as any).code,
        courseName: (course as any).name,
        assessments: assessmentResults,
        courseAverage,
      });
    }

    return {
      studentId,
      studentName: studentData.name,
      admissionNumber: studentData.admissionNumber,
      records: courseRecords,
      overallAverage: calculateAverage(allAssessmentsForAverage),
    };
  } catch (error) {
    console.error('Academic record retrieval failed:', error instanceof Error ? error.name : 'UnknownError');
    throw new Error('Unable to retrieve the academic record right now.');
  }
}

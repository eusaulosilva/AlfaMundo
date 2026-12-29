import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  BimesterNumber,
  GradeYear,
  LearningIndicatorId,
  MissionAttemptRecord,
  MultiYearActivityType,
  MultiYearFluencyMetrics,
} from '../../types/alfamundo';
import { normalizeEmail } from './shared';

export function subscribeMissionAttempts(
  filterField: 'ownerId' | 'familyEmail',
  filterValue: string,
  onData: (attempts: MissionAttemptRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'missionAttempts'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: MissionAttemptRecord[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<MissionAttemptRecord, 'id'>),
        id: d.id,
      }));
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'missionAttempts')
  );
}

export async function recordMissionAttemptInCloud(
  ownerId: string,
  input: {
    parentUid: string;
    familyEmail: string;
    studentId: string;
    studentName: string;
    missionCode: string;
    gradeYear: GradeYear;
    phaseNumber: number;
    bimester: BimesterNumber;
    activityType: MultiYearActivityType;
    bnccCodes: string[];
    saebCodes: string[];
    score: number;
    totalQuestions: number;
    starsEarned: number;
    indicatorId: LearningIndicatorId;
    fluencyMetrics?: MultiYearFluencyMetrics;
    writtenResponse?: string;
    adaptedModeUsed: boolean;
    source: 'digital' | 'impresso';
    teacherNote?: string;
  }
): Promise<string> {
  const safeTotal = Math.max(1, Math.min(30, Math.round(input.totalQuestions)));
  const safeScore = Math.max(0, Math.min(safeTotal, Math.round(input.score)));
  const safeStars = Math.max(0, Math.min(100, Math.round(input.starsEarned)));

  const payload: Record<string, unknown> = {
    ownerId,
    parentUid: input.parentUid || '',
    familyEmail: normalizeEmail(input.familyEmail),
    studentId: input.studentId.slice(0, 80),
    studentName: input.studentName.trim().slice(0, 60),
    missionCode: input.missionCode.trim().toUpperCase().slice(0, 20),
    gradeYear: input.gradeYear,
    phaseNumber: Math.max(1, Math.min(20, Math.round(input.phaseNumber))),
    bimester: input.bimester,
    activityType: input.activityType,
    bnccCodes: Array.from(new Set(input.bnccCodes)).slice(0, 10),
    saebCodes: Array.from(new Set(input.saebCodes)).slice(0, 15),
    score: safeScore,
    totalQuestions: safeTotal,
    starsEarned: safeStars,
    indicatorId: input.indicatorId,
    adaptedModeUsed: Boolean(input.adaptedModeUsed),
    source: input.source,
    createdAt: new Date().toISOString(),
  };

  if (input.fluencyMetrics) {
    payload.fluencyMetrics = {
      ppm: Math.max(1, Math.min(300, Math.round(input.fluencyMetrics.ppm))),
      accuracyPercent: Math.max(0, Math.min(100, Math.round(input.fluencyMetrics.accuracyPercent))),
      expressiveness: input.fluencyMetrics.expressiveness,
      comprehensionPercent: Math.max(
        0,
        Math.min(100, Math.round(input.fluencyMetrics.comprehensionPercent))
      ),
    };
  }
  if (typeof input.writtenResponse === 'string' && input.writtenResponse.trim()) {
    payload.writtenResponse = input.writtenResponse.trim().slice(0, 2000);
  }
  if (typeof input.teacherNote === 'string' && input.teacherNote.trim()) {
    payload.teacherNote = input.teacherNote.trim().slice(0, 400);
  }

  try {
    const ref = await addDoc(collection(db, 'missionAttempts'), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'missionAttempts');
  }
}

export async function deleteMissionAttemptInCloud(attemptId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'missionAttempts', attemptId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `missionAttempts/${attemptId}`);
  }
}

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { deduplicateFamilyStudents } from "../studentDedupe";
import type {
  AttemptLog,
  EnrollmentStatus,
  FluencyLevel,
  FluencyRecord,
  FluencyTimedTest,
  GradeYear,
  InclusiveSettings,
  LiteracyPhase,
  ReadingBankCategory,
  ReadingEntry,
  SchoolShift,
  StudentCreatorRole,
  StudentProfile,
  TerritoryId,
} from "../../types/alfamundo";
import { hydrateStudent, inferGradeYearFromTurma, normalizeEmail } from "./shared";

// Teacher-scoped subscriptions (by ownerId)
export function subscribeTeacherStudents(
  ownerId: string,
  onData: (students: StudentProfile[]) => void
): Unsubscribe {
  const q = query(collection(db, 'students'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: StudentProfile[] = snap.docs.map((d) =>
        hydrateStudent(d.id, d.data() as Partial<StudentProfile>)
      );
      items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'students')
  );
}

// Student/Family-scoped subscriptions:
// - Always listens to parent's own home profiles via where('parentUid', '==', userUid) (works immediately for Email/Password AND Google!)
// - When emailVerified is true, ALSO listens to teacher-linked classroom records via where('familyEmail', '==', normalized)
// - Waits for both initial snapshots before emitting so onboarding never races ahead of teacher-linked students,
//   and deduplicates redundant home/join records for the same child.
export function subscribeFamilyStudents(
  userUid: string,
  familyEmail: string,
  emailVerified: boolean,
  onData: (students: StudentProfile[]) => void,
  onRedundantHomeIds?: (ids: string[]) => void
): Unsubscribe {
  const normalized = normalizeEmail(familyEmail);
  const listensByEmail = Boolean(emailVerified && normalized);
  let byParentUid: StudentProfile[] = [];
  let byFamilyEmail: StudentProfile[] = [];
  let parentLoaded = false;
  let emailLoaded = !listensByEmail;

  const emitMerged = () => {
    if (!parentLoaded || !emailLoaded) return;
    const rawCombined = [...byFamilyEmail, ...byParentUid];
    const { students, redundantHomeIds } = deduplicateFamilyStudents(rawCombined, userUid);
    if (redundantHomeIds.length > 0 && onRedundantHomeIds) {
      onRedundantHomeIds(redundantHomeIds);
    }
    onData(students);
  };

  const unsubParent = onSnapshot(
    query(collection(db, 'students'), where('parentUid', '==', userUid)),
    (snap) => {
      byParentUid = snap.docs.map((d) =>
        hydrateStudent(d.id, d.data() as Partial<StudentProfile>, '')
      );
      parentLoaded = true;
      emitMerged();
    },
    (err) => {
      parentLoaded = true;
      emitMerged();
      handleFirestoreError(err, OperationType.LIST, 'students');
    }
  );

  let unsubEmail: Unsubscribe | null = null;
  if (listensByEmail) {
    unsubEmail = onSnapshot(
      query(collection(db, 'students'), where('familyEmail', '==', normalized)),
      (snap) => {
        byFamilyEmail = snap.docs.map((d) =>
          hydrateStudent(d.id, d.data() as Partial<StudentProfile>, normalized)
        );
        emailLoaded = true;
        emitMerged();
      },
      (err) => {
        emailLoaded = true;
        emitMerged();
        handleFirestoreError(err, OperationType.LIST, 'students');
      }
    );
  }

  return () => {
    unsubParent();
    unsubEmail?.();
  };
}

export async function findExistingFamilyStudentsByEmail(
  familyEmail: string,
  emailVerified: boolean
): Promise<StudentProfile[]> {
  const normalized = normalizeEmail(familyEmail);
  if (!emailVerified || !normalized) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'students'), where('familyEmail', '==', normalized))
    );
    return snap.docs.map((d) =>
      hydrateStudent(d.id, d.data() as Partial<StudentProfile>, normalized)
    );
  } catch {
    return [];
  }
}

export function subscribeAttemptLogs(
  filterField: 'ownerId' | 'parentUid' | 'familyEmail',
  filterValue: string,
  onData: (logs: AttemptLog[]) => void
): Unsubscribe {
  const q = query(collection(db, 'attemptLogs'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: AttemptLog[] = snap.docs.map((d) => {
        const data = d.data() as Partial<AttemptLog>;
        return {
          ...(data as Omit<AttemptLog, 'id'>),
          id: d.id,
          parentUid: data.parentUid || '',
          familyEmail: data.familyEmail || '',
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'attemptLogs')
  );
}

export function subscribeReadingEntries(
  filterField: 'ownerId' | 'parentUid' | 'familyEmail',
  filterValue: string,
  onData: (entries: ReadingEntry[]) => void
): Unsubscribe {
  const q = query(collection(db, 'readingEntries'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: ReadingEntry[] = snap.docs.map((d) => {
        const data = d.data() as Partial<ReadingEntry>;
        return {
          ...(data as Omit<ReadingEntry, 'id'>),
          id: d.id,
          parentUid: data.parentUid || '',
          familyEmail: data.familyEmail || '',
        };
      });
      items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'readingEntries')
  );
}

export function subscribeFluencyRecords(
  filterField: 'ownerId' | 'parentUid' | 'familyEmail',
  filterValue: string,
  onData: (records: FluencyRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'fluencyRecords'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: FluencyRecord[] = snap.docs.map((d) => {
        const data = d.data() as Partial<FluencyRecord>;
        return {
          ...(data as Omit<FluencyRecord, 'id'>),
          id: d.id,
          parentUid: data.parentUid || '',
          familyEmail: data.familyEmail || '',
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'fluencyRecords')
  );
}

export async function createStudentInCloud(
  ownerId: string,
  input: {
    name: string;
    turma: string;
    turno?: SchoolShift;
    gradeYear?: GradeYear;
    enrollmentStatus?: EnrollmentStatus;
    classCodeUsed?: string;
    phase: LiteracyPhase;
    createdByRole: StudentCreatorRole;
    parentUid?: string;
    familyEmail?: string;
    inclusiveSettings?: InclusiveSettings;
    seedFrom?: StudentProfile;
  }
): Promise<string> {
  const now = new Date().toISOString();
  const cleanTurma = input.turma.trim().slice(0, 40) || '1º Ano A';
  const resolvedGradeYear: GradeYear =
    input.gradeYear || input.seedFrom?.gradeYear || inferGradeYearFromTurma(cleanTurma);
  const resolvedEnrollmentStatus: EnrollmentStatus =
    input.enrollmentStatus || (input.createdByRole === 'teacher' ? 'approved' : 'none');

  const totalStarsEarned = input.seedFrom
    ? Math.max(0, Math.min(100000, Math.floor(input.seedFrom.totalStarsEarned)))
    : 5;
  const stars = input.seedFrom
    ? Math.max(0, Math.min(totalStarsEarned, Math.floor(input.seedFrom.stars)))
    : 5;
  const payload: Record<string, unknown> = {
    ownerId,
    parentUid: input.createdByRole === 'parent' ? input.parentUid || ownerId : '',
    createdByRole: input.createdByRole,
    familyEmail: normalizeEmail(input.familyEmail),
    name: input.name.trim().slice(0, 60),
    turma: cleanTurma,
    turno: (input.turno || '') as SchoolShift,
    gradeYear: resolvedGradeYear,
    enrollmentStatus: resolvedEnrollmentStatus,
    phase: input.phase,
    stars,
    totalStarsEarned,
    avatarId: input.seedFrom?.avatarId || 'avatar_coruja',
    ownedItems: Array.from(
      new Set([
        input.seedFrom?.avatarId || 'avatar_coruja',
        ...(input.seedFrom?.ownedItems || ['avatar_coruja']),
      ])
    ).slice(0, 18),
    badges: Array.from(new Set(input.seedFrom?.badges || [])).slice(0, 6),
    worldStars: input.seedFrom?.worldStars || {
      floresta: 0,
      ilha: 0,
      reino: 0,
      trem: 0,
      vila: 0,
      castelo: 0,
    },
    difficultyLevel: input.seedFrom?.difficultyLevel || 1,
    inclusiveSettings: input.inclusiveSettings ||
      input.seedFrom?.inclusiveSettings || {
        uppercaseOnly: false,
        slowSpeech: false,
        highContrast: false,
        autoRead: true,
      },
    createdAt: now,
    updatedAt: now,
  };
  if (input.classCodeUsed) {
    payload.classCodeUsed = input.classCodeUsed.trim().toUpperCase().slice(0, 16);
  }
  if (resolvedEnrollmentStatus === 'approved') {
    payload.enrollmentReviewedAt = now;
  }

  try {
    const ref = await addDoc(collection(db, 'students'), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'students');
  }
}

export async function transferStudentClassInCloud(
  studentId: string,
  input: { turma: string; turno: SchoolShift; gradeYear: GradeYear }
): Promise<void> {
  const now = new Date().toISOString();
  await updateStudentInCloud(studentId, {
    turma: input.turma.trim().slice(0, 40) || `${input.gradeYear}º Ano A`,
    turno: input.turno,
    gradeYear: input.gradeYear,
    gradeLevel: input.gradeYear,
    enrollmentStatus: 'approved',
    enrollmentReviewedAt: now,
  });
}

export async function removeStudentEnrollmentInCloud(studentId: string): Promise<void> {
  const now = new Date().toISOString();
  await updateStudentInCloud(studentId, {
    enrollmentStatus: 'removed',
    enrollmentReviewedAt: now,
  });
}

export async function reactivateStudentEnrollmentInCloud(
  studentId: string,
  gradeYear?: GradeYear
): Promise<void> {
  const now = new Date().toISOString();
  const patch: Partial<Omit<StudentProfile, 'id' | 'ownerId' | 'parentUid' | 'createdByRole' | 'createdAt'>> = {
    enrollmentStatus: 'approved',
    enrollmentReviewedAt: now,
  };
  if (gradeYear) {
    patch.gradeYear = gradeYear;
    patch.gradeLevel = gradeYear;
  }
  await updateStudentInCloud(studentId, patch);
}

export async function updateStudentInCloud(
  studentId: string,
  updates: Partial<Omit<StudentProfile, 'id' | 'ownerId' | 'parentUid' | 'createdByRole' | 'createdAt'>>
): Promise<void> {
  const ref = doc(db, 'students', studentId);
  const cleanUpdates: Record<string, unknown> = { ...updates };
  if (typeof cleanUpdates.familyEmail === 'string') {
    cleanUpdates.familyEmail = normalizeEmail(cleanUpdates.familyEmail);
  }
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existing = snap.data() as Record<string, unknown>;
      if (!('parentUid' in existing) && !('parentUid' in cleanUpdates)) cleanUpdates.parentUid = '';
      if (!('createdByRole' in existing) && !('createdByRole' in cleanUpdates)) cleanUpdates.createdByRole = 'teacher';
      if (!('turno' in existing) && !('turno' in cleanUpdates)) cleanUpdates.turno = '';
      if (!('familyEmail' in existing) && !('familyEmail' in cleanUpdates)) cleanUpdates.familyEmail = '';
    }
    await updateDoc(ref, {
      ...cleanUpdates,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `students/${studentId}`);
  }
}

export async function updateStudentFamilyEmailInCloud(
  ownerId: string,
  studentId: string,
  nextFamilyEmail: string
): Promise<void> {
  const normalized = normalizeEmail(nextFamilyEmail);
  const now = new Date().toISOString();

  // 1. Commit /students/{studentId} first so rules checking ownsStudentWithFamily() see the new familyEmail
  await updateStudentInCloud(studentId, { familyEmail: normalized });

  // 2. Cascade familyEmail sync across all teacher-owned child records for this student
  const childCollections: Array<{ name: string; includeUpdatedAt: boolean; hasParentUid: boolean }> = [
    { name: 'attemptLogs', includeUpdatedAt: false, hasParentUid: true },
    { name: 'readingEntries', includeUpdatedAt: true, hasParentUid: true },
    { name: 'sondagens', includeUpdatedAt: true, hasParentUid: false },
    { name: 'fluencyRecords', includeUpdatedAt: true, hasParentUid: true },
    { name: 'fluencyTimedTests', includeUpdatedAt: false, hasParentUid: false },
    { name: 'diagnosticSessions', includeUpdatedAt: true, hasParentUid: false },
  ];

  const pendingRefs: Array<{ ref: ReturnType<typeof doc>; payload: Record<string, string> }> = [];
  for (const col of childCollections) {
    try {
      const snap = await getDocs(
        query(collection(db, col.name), where('ownerId', '==', ownerId))
      );
      snap.docs.forEach((d) => {
        const data = d.data() as Record<string, unknown>;
        if (data.studentId === studentId && (data.familyEmail || '') !== normalized) {
          const payload: Record<string, string> = col.includeUpdatedAt
            ? { familyEmail: normalized, updatedAt: now }
            : { familyEmail: normalized };
          if (col.hasParentUid && !('parentUid' in data)) {
            payload.parentUid = '';
          }
          pendingRefs.push({
            ref: d.ref,
            payload,
          });
        }
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, col.name);
    }
  }

  for (let i = 0; i < pendingRefs.length; i += 5) {
    const batch = writeBatch(db);
    pendingRefs.slice(i, i + 5).forEach((item) => {
      batch.update(item.ref, item.payload);
    });
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `students/${studentId}/familyEmailCascade`);
    }
  }
}

export async function deleteStudentInCloud(
  ownerId: string,
  studentId: string,
  createdByRole: StudentCreatorRole = 'teacher'
): Promise<void> {
  const childCollections =
    createdByRole === 'teacher'
      ? ([
          'attemptLogs',
          'readingEntries',
          'sondagens',
          'fluencyRecords',
          'fluencyTimedTests',
          'diagnosticSessions',
        ] as const)
      : ([
          'attemptLogs',
          'readingEntries',
          'fluencyRecords',
          'fluencyTimedTests',
          'diagnosticSessions',
        ] as const);
  const queryField = createdByRole === 'teacher' ? 'ownerId' : 'parentUid';
  const pendingDeletes: ReturnType<typeof doc>[] = [];

  for (const colName of childCollections) {
    try {
      const snap = await getDocs(
        query(collection(db, colName), where(queryField, '==', ownerId))
      );
      snap.docs.forEach((d) => {
        if (d.data().studentId === studentId) {
          pendingDeletes.push(d.ref);
        }
      });
    } catch {
      // Best-effort cleanup of optional child records; never block removing the student itself
    }
  }

  for (let i = 0; i < pendingDeletes.length; i += 5) {
    const batch = writeBatch(db);
    pendingDeletes.slice(i, i + 5).forEach((ref) => batch.delete(ref));
    try {
      await batch.commit();
    } catch {
      // Best-effort child cleanup; continue deleting the student document
    }
  }

  try {
    await deleteDoc(doc(db, 'students', studentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `students/${studentId}`);
  }
}

export async function recordAttemptLogInCloud(
  ownerId: string,
  input: {
    parentUid: string;
    familyEmail: string;
    studentId: string;
    studentName: string;
    territory: TerritoryId;
    bnccCode: string;
    score: number;
    totalQuestions: number;
    starsEarned: number;
    difficulty: 1 | 2 | 3;
    missedTopics: string[];
  }
): Promise<void> {
  const payload = {
    ownerId,
    parentUid: input.parentUid,
    familyEmail: normalizeEmail(input.familyEmail),
    studentId: input.studentId.slice(0, 80),
    studentName: input.studentName.slice(0, 60),
    territory: input.territory,
    bnccCode: input.bnccCode.slice(0, 20),
    score: Math.max(0, Math.min(20, Math.floor(input.score))),
    totalQuestions: Math.max(1, Math.min(20, Math.floor(input.totalQuestions))),
    starsEarned: Math.max(0, Math.min(100, Math.floor(input.starsEarned))),
    difficulty: input.difficulty,
    missedTopics: input.missedTopics.slice(0, 10),
    createdAt: new Date().toISOString(),
  };

  try {
    await addDoc(collection(db, 'attemptLogs'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'attemptLogs');
  }
}

export async function saveReadingEntryInCloud(
  ownerId: string,
  input: {
    parentUid: string;
    familyEmail: string;
    studentId: string;
    dateKey: string;
    completedWords: string[];
    starsAwarded: number;
  }
): Promise<void> {
  const docId = `${ownerId}_${input.studentId}_${input.dateKey}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  const words = Array.from(new Set(input.completedWords)).slice(0, 10);
  const payload = {
    ownerId,
    parentUid: input.parentUid,
    familyEmail: normalizeEmail(input.familyEmail),
    studentId: input.studentId.slice(0, 80),
    dateKey: input.dateKey,
    completedWords: words,
    completedCount: words.length,
    starsAwarded: Math.max(0, Math.min(50, Math.floor(input.starsAwarded))),
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'readingEntries', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `readingEntries/${docId}`);
  }
}

export async function createFluencyRecordInCloud(
  ownerId: string,
  input: {
    parentUid: string;
    familyEmail: string;
    studentId: string;
    studentName: string;
    notebookTitle: string;
    promptText: string;
    mimeType: string;
    audioDataUrl: string;
  }
): Promise<void> {
  if (input.audioDataUrl.length > 350000) {
    throw new Error('Áudio muito longo. Grave uma leitura de até 12 segundos.');
  }
  const now = new Date().toISOString();
  const payload = {
    ownerId,
    parentUid: input.parentUid,
    familyEmail: normalizeEmail(input.familyEmail),
    studentId: input.studentId.slice(0, 80),
    studentName: input.studentName.trim().slice(0, 60),
    notebookTitle: input.notebookTitle.trim().slice(0, 80),
    promptText: input.promptText.trim().slice(0, 160),
    mimeType: input.mimeType.slice(0, 60),
    audioDataUrl: input.audioDataUrl,
    fluencyLevel: 'pendente' as FluencyLevel,
    wordsCorrect: 0,
    teacherFeedback: '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await addDoc(collection(db, 'fluencyRecords'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'fluencyRecords');
  }
}

export async function reviewFluencyRecordInCloud(
  recordId: string,
  input: {
    fluencyLevel: FluencyLevel;
    wordsCorrect: number;
    teacherFeedback: string;
  }
): Promise<void> {
  const ref = doc(db, 'fluencyRecords', recordId);
  try {
    const snap = await getDoc(ref);
    const payload: Record<string, unknown> = {
      fluencyLevel: input.fluencyLevel,
      wordsCorrect: Math.max(0, Math.min(10, Math.floor(input.wordsCorrect))),
      teacherFeedback: input.teacherFeedback.trim().slice(0, 300),
      updatedAt: new Date().toISOString(),
    };
    if (snap.exists()) {
      const existing = snap.data() as Record<string, unknown>;
      if (!('parentUid' in existing)) {
        payload.parentUid = '';
      }
      if (!('familyEmail' in existing)) {
        payload.familyEmail = '';
      }
    }
    await updateDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `fluencyRecords/${recordId}`);
  }
}

export async function deleteFluencyRecordInCloud(recordId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'fluencyRecords', recordId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `fluencyRecords/${recordId}`);
  }
}

// ============================================================================
// Teste de Fluência Leitora Cronometrado (Meta 60 PPM — Etapa 3)
// ============================================================================

export function subscribeFluencyTimedTests(
  filterField: 'ownerId' | 'parentUid' | 'familyEmail',
  filterValue: string,
  onData: (tests: FluencyTimedTest[]) => void
): Unsubscribe {
  const q = query(collection(db, 'fluencyTimedTests'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: FluencyTimedTest[] = snap.docs.map((d) => {
        const data = d.data() as Partial<FluencyTimedTest>;
        return {
          ...(data as Omit<FluencyTimedTest, 'id'>),
          id: d.id,
          parentUid: data.parentUid || '',
          familyEmail: data.familyEmail || '',
          difficultWords: Array.isArray(data.difficultWords) ? data.difficultWords : [],
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'fluencyTimedTests')
  );
}

export async function createFluencyTimedTestInCloud(
  ownerId: string,
  input: {
    parentUid: string;
    familyEmail: string;
    studentId: string;
    studentName: string;
    bankId: string;
    bankName: string;
    category: ReadingBankCategory;
    letterStyle: 'bastao' | 'imprensa' | 'cursiva';
    durationSeconds: number;
    wordsCorrect: number;
    wordsWithDifficulty: number;
    ppm: number;
    accuracyPercent: number;
    difficultWords: string[];
  }
): Promise<void> {
  const safeDuration = Math.max(1, Math.min(60, Math.round(input.durationSeconds)));
  const safeCorrect = Math.max(0, Math.min(300, Math.round(input.wordsCorrect)));
  const safeDifficulty = Math.max(0, Math.min(300, Math.round(input.wordsWithDifficulty)));
  const safePpm = Math.max(0, Math.min(300, Math.round(input.ppm)));
  const safeAccuracy = Math.max(0, Math.min(100, Math.round(input.accuracyPercent)));
  const safeDifficultWords = Array.from(
    new Set(
      input.difficultWords
        .map((w) => w.trim().slice(0, 60))
        .filter((w) => w.length >= 1)
    )
  ).slice(0, 10);

  const payload = {
    ownerId,
    parentUid: input.parentUid,
    familyEmail: normalizeEmail(input.familyEmail),
    studentId: input.studentId.slice(0, 80),
    studentName: input.studentName.trim().slice(0, 60),
    bankId: input.bankId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80) || 'bank',
    bankName: input.bankName.trim().slice(0, 100) || 'Banco de Leitura',
    category: input.category,
    letterStyle: input.letterStyle,
    durationSeconds: safeDuration,
    wordsCorrect: safeCorrect,
    wordsWithDifficulty: safeDifficulty,
    ppm: safePpm,
    accuracyPercent: safeAccuracy,
    goalMet: safePpm >= 60,
    difficultWords: safeDifficultWords,
    createdAt: new Date().toISOString(),
  };

  try {
    await addDoc(collection(db, 'fluencyTimedTests'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'fluencyTimedTests');
  }
}

export async function deleteFluencyTimedTestInCloud(testId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'fluencyTimedTests', testId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `fluencyTimedTests/${testId}`);
  }
}


export async function batchCreateStudentsInCloud(
  ownerId: string,
  input: {
    rawNames: string;
    turma: string;
    turno?: SchoolShift;
    gradeYear?: GradeYear;
    phase: LiteracyPhase;
  }
): Promise<string[]> {
  const names = input.rawNames
    .split(/\r?\n|,|;/)
    .map((n) => n.replace(/^\d+[.)\-\s]+/, '').trim().slice(0, 60))
    .filter((n) => n.length >= 2)
    .slice(0, 40);

  const createdIds: string[] = [];
  for (const name of names) {
    const id = await createStudentInCloud(ownerId, {
      name,
      turma: input.turma.trim().slice(0, 40) || '1º Ano A',
      turno: input.turno || '',
      gradeYear: input.gradeYear,
      enrollmentStatus: 'approved',
      phase: input.phase,
      createdByRole: 'teacher',
      parentUid: '',
      familyEmail: '',
    });
    createdIds.push(id);
  }
  return createdIds;
}

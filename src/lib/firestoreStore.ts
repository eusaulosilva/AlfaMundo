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
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AccountRole,
  AttemptLog,
  AuthorizedTeacher,
  BimesterNumber,
  DiagnosticHypothesis,
  DiagnosticSurvey,
  FluencyLevel,
  FluencyRecord,
  InclusiveSettings,
  LiteracyPhase,
  ReadingEntry,
  StudentProfile,
  TerritoryId,
  UserAccountProfile,
  VoiceClip,
} from '../types/alfamundo';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'saulo.oliveira209939@gmail.com';

export function normalizeEmail(email: string | null | undefined): string {
  return (email || '').trim().toLowerCase().slice(0, 254);
}

export async function checkIsTeacherAuthorized(email: string | null | undefined): Promise<boolean> {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  if (normalized === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'authorizedTeachers', normalized));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureUserAccountProfile(input: {
  uid: string;
  email: string;
  emailVerified?: boolean;
  displayName: string;
  desiredRole: AccountRole;
}): Promise<{ profile: UserAccountProfile; teacherDenied: boolean }> {
  const isVerified = input.emailVerified !== false;
  const normalizedEmail = isVerified ? normalizeEmail(input.email) : '';
  const ref = doc(db, 'userProfiles', input.uid);
  const now = new Date().toISOString();

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `userProfiles/${input.uid}`);
  }

  const canBeTeacher = isVerified && (await checkIsTeacherAuthorized(normalizedEmail));
  const requestedTeacher = input.desiredRole === 'teacher';
  const teacherDenied = requestedTeacher && !canBeTeacher;

  if (existingSnap.exists()) {
    const existing = existingSnap.data() as UserAccountProfile;

    // Downgrade previously authorized teacher profile if authorization was revoked
    if (existing.accountRole === 'teacher' && !canBeTeacher) {
      try {
        await updateDoc(ref, {
          accountRole: 'student',
          linkedStudentId: '',
          linkedTeacherId: '',
          updatedAt: now,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `userProfiles/${input.uid}`);
      }
      return {
        profile: {
          ...existing,
          accountRole: 'student',
          linkedStudentId: '',
          linkedTeacherId: '',
          updatedAt: now,
        },
        teacherDenied,
      };
    }

    // Upgrade existing student profile to teacher ONLY if authorized and requesting teacher login
    if (requestedTeacher && canBeTeacher && existing.accountRole !== 'teacher') {
      try {
        await updateDoc(ref, {
          accountRole: 'teacher',
          linkedStudentId: '',
          linkedTeacherId: '',
          updatedAt: now,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `userProfiles/${input.uid}`);
      }
      return {
        profile: {
          ...existing,
          accountRole: 'teacher',
          linkedStudentId: '',
          linkedTeacherId: '',
          updatedAt: now,
        },
        teacherDenied: false,
      };
    }

    return { profile: existing, teacherDenied };
  }

  const resolvedRole: AccountRole = requestedTeacher && canBeTeacher ? 'teacher' : 'student';
  const profile: UserAccountProfile = {
    uid: input.uid,
    email: normalizedEmail,
    displayName: input.displayName.trim().slice(0, 80) || 'Usuário AlfaMundo',
    accountRole: resolvedRole,
    linkedStudentId: '',
    linkedTeacherId: '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(ref, profile);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `userProfiles/${input.uid}`);
  }

  return { profile, teacherDenied };
}

export async function linkStudentAccountToTeacher(
  uid: string,
  linkedStudentId: string,
  linkedTeacherId: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'userProfiles', uid), {
      linkedStudentId: linkedStudentId.slice(0, 80),
      linkedTeacherId: linkedTeacherId.slice(0, 128),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `userProfiles/${uid}`);
  }
}

export function subscribeAuthorizedTeachers(
  onData: (teachers: AuthorizedTeacher[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'authorizedTeachers'),
    (snap) => {
      const items = snap.docs.map((d) => d.data() as AuthorizedTeacher);
      items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'authorizedTeachers')
  );
}

export async function addAuthorizedTeacherInCloud(input: {
  email: string;
  name: string;
  school: string;
  addedBy: string;
}): Promise<void> {
  const email = normalizeEmail(input.email);
  if (!email) throw new Error('Informe um e-mail Google válido.');
  const ref = doc(db, 'authorizedTeachers', email);
  const cleanName = input.name.trim().slice(0, 80) || 'Professora';
  const cleanSchool = input.school.trim().slice(0, 100) || 'Escola Municipal';

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        name: cleanName,
        school: cleanSchool,
      });
    } else {
      const payload: AuthorizedTeacher = {
        email,
        name: cleanName,
        school: cleanSchool,
        addedBy: normalizeEmail(input.addedBy),
        createdAt: new Date().toISOString(),
      };
      await setDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `authorizedTeachers/${email}`);
  }
}

export async function removeAuthorizedTeacherInCloud(email: string): Promise<void> {
  const normalized = normalizeEmail(email);
  try {
    await deleteDoc(doc(db, 'authorizedTeachers', normalized));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `authorizedTeachers/${normalized}`);
  }
}

// Teacher-scoped subscriptions (by ownerId)
export function subscribeTeacherStudents(
  ownerId: string,
  onData: (students: StudentProfile[]) => void
): Unsubscribe {
  const q = query(collection(db, 'students'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: StudentProfile[] = snap.docs.map((d) => {
        const data = d.data() as Omit<StudentProfile, 'id'>;
        return {
          ...data,
          id: d.id,
          familyEmail: data.familyEmail || '',
        };
      });
      items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'students')
  );
}

// Student/Family-scoped subscriptions (strictly by familyEmail — covers both teacher-linked & home profiles)
export function subscribeFamilyStudents(
  userUid: string,
  familyEmail: string,
  onData: (students: StudentProfile[]) => void
): Unsubscribe {
  const normalized = normalizeEmail(familyEmail);
  if (!normalized) {
    onData([]);
    return () => {};
  }

  return onSnapshot(
    query(collection(db, 'students'), where('familyEmail', '==', normalized)),
    (snap) => {
      const items: StudentProfile[] = snap.docs.map((d) => {
        const data = d.data() as Omit<StudentProfile, 'id'>;
        return {
          ...data,
          id: d.id,
          familyEmail: data.familyEmail || normalized,
        };
      });
      // Prioritize teacher-linked school profiles ahead of self-owned home profiles
      items.sort((a, b) => {
        const aLinked = a.ownerId !== userUid ? 0 : 1;
        const bLinked = b.ownerId !== userUid ? 0 : 1;
        if (aLinked !== bLinked) return aLinked - bLinked;
        return a.name.localeCompare(b.name, 'pt-BR');
      });
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'students')
  );
}

export function subscribeAttemptLogs(
  filterField: 'ownerId' | 'familyEmail',
  filterValue: string,
  onData: (logs: AttemptLog[]) => void
): Unsubscribe {
  const q = query(collection(db, 'attemptLogs'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: AttemptLog[] = snap.docs.map((d) => {
        const data = d.data() as Omit<AttemptLog, 'id'>;
        return {
          ...data,
          id: d.id,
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
  filterField: 'ownerId' | 'familyEmail',
  filterValue: string,
  onData: (entries: ReadingEntry[]) => void
): Unsubscribe {
  const q = query(collection(db, 'readingEntries'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: ReadingEntry[] = snap.docs.map((d) => {
        const data = d.data() as Omit<ReadingEntry, 'id'>;
        return {
          ...data,
          id: d.id,
          familyEmail: data.familyEmail || '',
        };
      });
      items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'readingEntries')
  );
}

export function subscribeVoiceClips(
  ownerId: string,
  onData: (clips: Record<string, VoiceClip>) => void,
  onPermissionDenied?: () => void
): Unsubscribe {
  const q = query(collection(db, 'voiceClips'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, VoiceClip> = {};
      snap.docs.forEach((d) => {
        const clip = { id: d.id, ...(d.data() as Omit<VoiceClip, 'id'>) };
        map[clip.promptKey] = clip;
      });
      onData(map);
    },
    (err) => {
      if (onPermissionDenied && err?.code === 'permission-denied') {
        onPermissionDenied();
        return;
      }
      handleFirestoreError(err, OperationType.LIST, 'voiceClips');
    }
  );
}

export function subscribeDiagnosticSurveys(
  filterField: 'ownerId' | 'familyEmail',
  filterValue: string,
  onData: (surveys: DiagnosticSurvey[]) => void
): Unsubscribe {
  const q = query(collection(db, 'sondagens'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: DiagnosticSurvey[] = snap.docs.map((d) => {
        const data = d.data() as Omit<DiagnosticSurvey, 'id'>;
        return {
          ...data,
          id: d.id,
          familyEmail: data.familyEmail || '',
        };
      });
      items.sort((a, b) => a.bimester - b.bimester);
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'sondagens')
  );
}

export function subscribeFluencyRecords(
  filterField: 'ownerId' | 'familyEmail',
  filterValue: string,
  onData: (records: FluencyRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'fluencyRecords'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: FluencyRecord[] = snap.docs.map((d) => {
        const data = d.data() as Omit<FluencyRecord, 'id'>;
        return {
          ...data,
          id: d.id,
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
    phase: LiteracyPhase;
    familyEmail?: string;
    inclusiveSettings?: InclusiveSettings;
    seedFrom?: StudentProfile;
  }
): Promise<string> {
  const now = new Date().toISOString();
  const totalStarsEarned = input.seedFrom
    ? Math.max(0, Math.min(100000, Math.floor(input.seedFrom.totalStarsEarned)))
    : 5;
  const stars = input.seedFrom
    ? Math.max(0, Math.min(totalStarsEarned, Math.floor(input.seedFrom.stars)))
    : 5;
  const payload = {
    ownerId,
    familyEmail: normalizeEmail(input.familyEmail),
    name: input.name.trim().slice(0, 60),
    turma: input.turma.trim().slice(0, 40) || '1º Ano A',
    phase: input.phase,
    stars,
    totalStarsEarned,
    avatarId: input.seedFrom?.avatarId || 'avatar_coruja',
    ownedItems: input.seedFrom?.ownedItems?.slice(0, 10) || ['avatar_coruja'],
    badges: input.seedFrom?.badges?.slice(0, 6) || [],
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

  try {
    const ref = await addDoc(collection(db, 'students'), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'students');
  }
}

export async function updateStudentInCloud(
  studentId: string,
  updates: Partial<Omit<StudentProfile, 'id' | 'ownerId' | 'createdAt'>>
): Promise<void> {
  const cleanUpdates = { ...updates };
  if (typeof cleanUpdates.familyEmail === 'string') {
    cleanUpdates.familyEmail = normalizeEmail(cleanUpdates.familyEmail);
  }
  try {
    await updateDoc(doc(db, 'students', studentId), {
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
  const childCollections: Array<{ name: string; includeUpdatedAt: boolean }> = [
    { name: 'attemptLogs', includeUpdatedAt: false },
    { name: 'readingEntries', includeUpdatedAt: true },
    { name: 'sondagens', includeUpdatedAt: true },
    { name: 'fluencyRecords', includeUpdatedAt: true },
  ];

  const pendingRefs: Array<{ ref: ReturnType<typeof doc>; payload: Record<string, string> }> = [];
  for (const col of childCollections) {
    try {
      const snap = await getDocs(
        query(collection(db, col.name), where('ownerId', '==', ownerId))
      );
      snap.docs.forEach((d) => {
        const data = d.data();
        if (data.studentId === studentId && (data.familyEmail || '') !== normalized) {
          pendingRefs.push({
            ref: d.ref,
            payload: col.includeUpdatedAt
              ? { familyEmail: normalized, updatedAt: now }
              : { familyEmail: normalized },
          });
        }
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, col.name);
    }
  }

  for (let i = 0; i < pendingRefs.length; i += 400) {
    const batch = writeBatch(db);
    pendingRefs.slice(i, i + 400).forEach((item) => {
      batch.update(item.ref, item.payload);
    });
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `students/${studentId}/familyEmailCascade`);
    }
  }
}

export async function deleteStudentInCloud(ownerId: string, studentId: string): Promise<void> {
  const childCollections = ['attemptLogs', 'readingEntries', 'sondagens', 'fluencyRecords'] as const;
  const pendingDeletes: ReturnType<typeof doc>[] = [];

  for (const colName of childCollections) {
    try {
      const snap = await getDocs(
        query(collection(db, colName), where('ownerId', '==', ownerId))
      );
      snap.docs.forEach((d) => {
        if (d.data().studentId === studentId) {
          pendingDeletes.push(d.ref);
        }
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  }

  for (let i = 0; i < pendingDeletes.length; i += 400) {
    const batch = writeBatch(db);
    pendingDeletes.slice(i, i + 400).forEach((ref) => batch.delete(ref));
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `students/${studentId}/childCascade`);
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

export async function saveVoiceClipInCloud(
  ownerId: string,
  input: {
    promptKey: string;
    label: string;
    mimeType: string;
    audioDataUrl: string;
    recordedBy: string;
  }
): Promise<void> {
  if (input.audioDataUrl.length > 350000) {
    throw new Error('Gravação muito longa. Grave áudios curtos de até 10 segundos.');
  }
  const safeKey = input.promptKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
  const docId = `${ownerId}_${safeKey}`;
  const payload = {
    ownerId,
    promptKey: safeKey,
    label: input.label.trim().slice(0, 100),
    mimeType: input.mimeType.slice(0, 60),
    audioDataUrl: input.audioDataUrl,
    recordedBy: input.recordedBy.trim().slice(0, 80) || 'Professora Kátia',
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'voiceClips', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `voiceClips/${docId}`);
  }
}

export async function deleteVoiceClipInCloud(clipId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'voiceClips', clipId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `voiceClips/${clipId}`);
  }
}

export async function saveDiagnosticSurveyInCloud(
  ownerId: string,
  input: {
    familyEmail: string;
    studentId: string;
    studentName: string;
    bimester: BimesterNumber;
    hypothesis: DiagnosticHypothesis;
    semanticField: string;
    wordsWritten: {
      polissilaba: string;
      trissilaba: string;
      dissilaba: string;
      monossilaba: string;
    };
    sentenceWritten: string;
    notes: string;
  }
): Promise<void> {
  const docId = `${ownerId}_${input.studentId}_b${input.bimester}`;
  const payload = {
    ownerId,
    familyEmail: normalizeEmail(input.familyEmail),
    studentId: input.studentId.slice(0, 80),
    studentName: input.studentName.trim().slice(0, 60),
    bimester: input.bimester,
    hypothesis: input.hypothesis,
    semanticField: input.semanticField.trim().slice(0, 60) || 'Animais',
    wordsWritten: {
      polissilaba: input.wordsWritten.polissilaba.trim().slice(0, 40),
      trissilaba: input.wordsWritten.trissilaba.trim().slice(0, 40),
      dissilaba: input.wordsWritten.dissilaba.trim().slice(0, 40),
      monossilaba: input.wordsWritten.monossilaba.trim().slice(0, 40),
    },
    sentenceWritten: input.sentenceWritten.trim().slice(0, 120),
    notes: input.notes.trim().slice(0, 500),
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'sondagens', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `sondagens/${docId}`);
  }
}

export async function createFluencyRecordInCloud(
  ownerId: string,
  input: {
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
  try {
    await updateDoc(doc(db, 'fluencyRecords', recordId), {
      fluencyLevel: input.fluencyLevel,
      wordsCorrect: Math.max(0, Math.min(10, Math.floor(input.wordsCorrect))),
      teacherFeedback: input.teacherFeedback.trim().slice(0, 300),
      updatedAt: new Date().toISOString(),
    });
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

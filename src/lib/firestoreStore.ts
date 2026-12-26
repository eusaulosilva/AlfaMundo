import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AttemptLog,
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
  VoiceClip,
} from '../types/alfamundo';

export function subscribeStudents(
  ownerId: string,
  onData: (students: StudentProfile[]) => void
): Unsubscribe {
  const q = query(collection(db, 'students'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: StudentProfile[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<StudentProfile, 'id'>),
      }));
      items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'students')
  );
}

export function subscribeAttemptLogs(
  ownerId: string,
  onData: (logs: AttemptLog[]) => void
): Unsubscribe {
  const q = query(collection(db, 'attemptLogs'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: AttemptLog[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AttemptLog, 'id'>),
      }));
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'attemptLogs')
  );
}

export function subscribeReadingEntries(
  ownerId: string,
  onData: (entries: ReadingEntry[]) => void
): Unsubscribe {
  const q = query(collection(db, 'readingEntries'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: ReadingEntry[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ReadingEntry, 'id'>),
      }));
      items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'readingEntries')
  );
}

export function subscribeVoiceClips(
  ownerId: string,
  onData: (clips: Record<string, VoiceClip>) => void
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
    (err) => handleFirestoreError(err, OperationType.LIST, 'voiceClips')
  );
}

export function subscribeDiagnosticSurveys(
  ownerId: string,
  onData: (surveys: DiagnosticSurvey[]) => void
): Unsubscribe {
  const q = query(collection(db, 'sondagens'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: DiagnosticSurvey[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DiagnosticSurvey, 'id'>),
      }));
      items.sort((a, b) => a.bimester - b.bimester);
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'sondagens')
  );
}

export function subscribeFluencyRecords(
  ownerId: string,
  onData: (records: FluencyRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'fluencyRecords'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: FluencyRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<FluencyRecord, 'id'>),
      }));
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
    inclusiveSettings?: InclusiveSettings;
    seedFrom?: StudentProfile;
  }
): Promise<string> {
  const now = new Date().toISOString();
  const payload = {
    ownerId,
    name: input.name.trim().slice(0, 60),
    turma: input.turma.trim().slice(0, 40) || '1º Ano A',
    phase: input.phase,
    stars: input.seedFrom ? Math.max(0, Math.min(100000, Math.floor(input.seedFrom.stars))) : 5,
    totalStarsEarned: input.seedFrom
      ? Math.max(0, Math.min(100000, Math.floor(input.seedFrom.totalStarsEarned)))
      : 5,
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
  try {
    await updateDoc(doc(db, 'students', studentId), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `students/${studentId}`);
  }
}

export async function deleteStudentInCloud(studentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'students', studentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `students/${studentId}`);
  }
}

export async function recordAttemptLogInCloud(
  ownerId: string,
  input: {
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

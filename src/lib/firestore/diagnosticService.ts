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
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import type {
  BimesterNumber,
  DiagnosticHypothesis,
  DiagnosticSession,
  DiagnosticSurvey,
  DiagnosticValidationStatus,
} from "../../types/alfamundo";
import { normalizeEmail } from "./shared";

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

// ============================================================================
// Módulo de Diagnóstico da Fase de Alfabetização — Sondagem Interativa BNCC (Etapa 4)
// ============================================================================

export function subscribeDiagnosticSessions(
  filterField: 'ownerId' | 'parentUid' | 'familyEmail',
  filterValue: string,
  onData: (sessions: DiagnosticSession[]) => void
): Unsubscribe {
  const q = query(collection(db, 'diagnosticSessions'), where(filterField, '==', filterValue));
  return onSnapshot(
    q,
    (snap) => {
      const items: DiagnosticSession[] = snap.docs.map((d) => {
        const data = d.data() as Partial<DiagnosticSession>;
        return {
          ...(data as Omit<DiagnosticSession, 'id'>),
          id: d.id,
          parentUid: data.parentUid || '',
          familyEmail: data.familyEmail || '',
          bnccCodes: Array.isArray(data.bnccCodes) ? data.bnccCodes : ['EF01LP02', 'EF01LP05'],
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'diagnosticSessions')
  );
}

export async function createDiagnosticSessionInCloud(
  ownerId: string,
  input: {
    parentUid: string;
    familyEmail: string;
    studentId: string;
    studentName: string;
    bimester: BimesterNumber;
    semanticField: string;
    targetWords: {
      polissilaba: string;
      trissilaba: string;
      dissilaba: string;
      monossilaba: string;
    };
    targetSentence: string;
    wordsWritten: {
      polissilaba: string;
      trissilaba: string;
      dissilaba: string;
      monossilaba: string;
    };
    sentenceWritten: string;
    suggestedHypothesis: DiagnosticHypothesis;
    suggestedReason: string;
    validatedHypothesis?: DiagnosticHypothesis;
    validationStatus?: DiagnosticValidationStatus;
    teacherNotes?: string;
  }
): Promise<void> {
  const now = new Date().toISOString();
  const payload = {
    ownerId,
    parentUid: input.parentUid,
    familyEmail: normalizeEmail(input.familyEmail),
    studentId: input.studentId.slice(0, 80),
    studentName: input.studentName.trim().slice(0, 60),
    bimester: input.bimester,
    semanticField: input.semanticField.trim().slice(0, 60) || 'Animais',
    targetWords: {
      polissilaba: input.targetWords.polissilaba.trim().slice(0, 40),
      trissilaba: input.targetWords.trissilaba.trim().slice(0, 40),
      dissilaba: input.targetWords.dissilaba.trim().slice(0, 40),
      monossilaba: input.targetWords.monossilaba.trim().slice(0, 40),
    },
    targetSentence: input.targetSentence.trim().slice(0, 120),
    wordsWritten: {
      polissilaba: input.wordsWritten.polissilaba.trim().slice(0, 40),
      trissilaba: input.wordsWritten.trissilaba.trim().slice(0, 40),
      dissilaba: input.wordsWritten.dissilaba.trim().slice(0, 40),
      monossilaba: input.wordsWritten.monossilaba.trim().slice(0, 40),
    },
    sentenceWritten: input.sentenceWritten.trim().slice(0, 120),
    suggestedHypothesis: input.suggestedHypothesis,
    suggestedReason: input.suggestedReason.trim().slice(0, 300),
    validatedHypothesis: input.validatedHypothesis || input.suggestedHypothesis,
    validationStatus: input.validationStatus || ('pendente' as DiagnosticValidationStatus),
    teacherNotes: (input.teacherNotes || '').trim().slice(0, 500),
    bnccCodes: ['EF01LP02', 'EF01LP05', 'EF01LP06', 'EF01LP07', 'EF01LP08'],
    createdAt: now,
    updatedAt: now,
  };

  try {
    await addDoc(collection(db, 'diagnosticSessions'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'diagnosticSessions');
  }
}

export async function validateDiagnosticSessionInCloud(
  sessionId: string,
  input: {
    validatedHypothesis: DiagnosticHypothesis;
    teacherNotes: string;
    validationStatus?: DiagnosticValidationStatus;
  }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'diagnosticSessions', sessionId), {
      validatedHypothesis: input.validatedHypothesis,
      validationStatus: input.validationStatus || 'validado',
      teacherNotes: input.teacherNotes.trim().slice(0, 500),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `diagnosticSessions/${sessionId}`);
  }
}

export async function deleteDiagnosticSessionInCloud(sessionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'diagnosticSessions', sessionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `diagnosticSessions/${sessionId}`);
  }
}

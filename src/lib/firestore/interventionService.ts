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
import { db } from '../firebase';
import type {
  GradeYear,
  LearningIndicatorId,
  PedagogicalIntervention,
} from '../../types/alfamundo';

/**
 * Assina em tempo real os registros privados de intervenções pedagógicas da professora.
 * Isolado estritamente por ownerId (nunca exposto a outras professoras, alunos ou colegas).
 */
export function subscribePedagogicalInterventions(
  teacherUid: string,
  onData: (items: PedagogicalIntervention[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const q = query(
    collection(db, 'pedagogicalInterventions'),
    where('ownerId', '==', teacherUid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<PedagogicalIntervention, 'id'>) }))
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
      onData(list);
    },
    (err) => {
      console.error('Erro ao assinar pedagogicalInterventions:', err);
      onError?.(err);
    }
  );
}

export async function createPedagogicalInterventionInCloud(
  teacherUid: string,
  input: {
    scope: 'aluno' | 'turma';
    studentId?: string;
    studentName?: string;
    turma: string;
    gradeYear: GradeYear;
    date: string;
    focusSkill: string;
    indicatorBefore?: LearningIndicatorId;
    notes: string;
  }
): Promise<PedagogicalIntervention> {
  const now = new Date().toISOString();
  const payload: Omit<PedagogicalIntervention, 'id'> = {
    ownerId: teacherUid,
    scope: input.scope,
    ...(input.studentId ? { studentId: input.studentId } : {}),
    ...(input.studentName ? { studentName: input.studentName.trim().slice(0, 60) } : {}),
    turma: input.turma.trim().slice(0, 40),
    gradeYear: input.gradeYear,
    date: input.date.trim().slice(0, 10),
    focusSkill: input.focusSkill.trim().slice(0, 120),
    ...(input.indicatorBefore ? { indicatorBefore: input.indicatorBefore } : {}),
    notes: input.notes.trim().slice(0, 1000),
    createdAt: now,
  };
  const ref = await addDoc(collection(db, 'pedagogicalInterventions'), payload);
  return { id: ref.id, ...payload };
}

export async function deletePedagogicalInterventionInCloud(interventionId: string): Promise<void> {
  await deleteDoc(doc(db, 'pedagogicalInterventions', interventionId));
}

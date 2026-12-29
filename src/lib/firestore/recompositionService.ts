import {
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
import { db } from '../firebase';
import { buildRecompositionAssignmentId } from '../recompositionEngine';
import type {
  MultiYearMission,
  RecompositionAssignment,
  StudentProfile,
} from '../../types/alfamundo';
import { normalizeEmail } from './shared';

/**
 * Assina em tempo real as atribuições privadas do Portal da Recomposição.
 * - Professora: vê apenas as atribuições das suas turmas (`ownerId == teacherUid`).
 * - Família verificada: vê apenas as atribuições do(s) próprio(s) filho(s) (`familyEmail`).
 */
export function subscribeRecompositionAssignments(
  filter: { ownerId?: string; familyEmail?: string },
  onData: (assignments: RecompositionAssignment[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const colRef = collection(db, 'recompositionAssignments');
  const q = filter.ownerId
    ? query(colRef, where('ownerId', '==', filter.ownerId))
    : query(colRef, where('familyEmail', '==', normalizeEmail(filter.familyEmail || '')));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RecompositionAssignment, 'id'>) }))
        .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));
      onData(list);
    },
    (err) => {
      console.error('Erro ao assinar recompositionAssignments:', err);
      onError?.(err);
    }
  );
}

/**
 * Professora libera/valida uma missão pontual de ano anterior no Portal da Recomposição do aluno.
 * Usa ID determinístico `${student.id}__${mission.missionCode}` para validação estrita nas regras Firestore.
 */
export async function assignRecompositionMissionInCloud(
  teacherUid: string,
  student: StudentProfile,
  mission: MultiYearMission,
  options: {
    reason: string;
    source: 'diagnostico_validado' | 'recomendacao_docente';
  }
): Promise<RecompositionAssignment> {
  const now = new Date().toISOString();
  const id = buildRecompositionAssignmentId(student.id, mission.missionCode);
  const payload: Omit<RecompositionAssignment, 'id'> = {
    ownerId: teacherUid,
    parentUid: student.parentUid || '',
    familyEmail: normalizeEmail(student.familyEmail || ''),
    studentId: student.id,
    studentName: student.name,
    studentGradeYear: student.gradeYear || 1,
    missionCode: mission.missionCode,
    targetGradeYear: mission.gradeYear,
    phaseNumber: mission.phaseNumber,
    bimester: mission.bimester,
    missionTitle: mission.title,
    reason: options.reason.trim().slice(0, 300) || 'Atividade recomendada pela professora.',
    source: options.source,
    status: 'ativa',
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(db, 'recompositionAssignments', id), payload);
  return { id, ...payload };
}

/**
 * Marca uma atribuição do Portal da Recomposição como concluída (sem alterar o ano escolar nem retirar estrelas).
 */
export async function completeRecompositionAssignmentInCloud(
  studentId: string,
  missionCode: string
): Promise<void> {
  const id = buildRecompositionAssignmentId(studentId, missionCode);
  await updateDoc(doc(db, 'recompositionAssignments', id), {
    status: 'concluida',
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Remove uma atribuição do Portal da Recomposição (ação exclusiva da professora).
 */
export async function removeRecompositionAssignmentInCloud(assignmentId: string): Promise<void> {
  await deleteDoc(doc(db, 'recompositionAssignments', assignmentId));
}

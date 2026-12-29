import {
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
  type Unsubscribe,
} from "firebase/firestore";
import {
  buildDefaultReleasedMap,
  type TeacherReleaseSettingsDoc,
} from "../../data/activityCatalog";
import { isValidGradeYear } from "../../data/pedagogicalCatalog";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { findMatchingClassroomStudent } from "../studentDedupe";
import type {
  ClassCode,
  EnrollmentRequest,
  GradeYear,
  LiteracyPhase,
  SchoolShift,
  StudentCreatorRole,
  TerritoryId,
  VoiceClip,
} from "../../types/alfamundo";
import { linkStudentAccountToTeacher } from "./accountService";
import { inferGradeYearFromTurma, normalizeEmail } from "./shared";
import { findExistingFamilyStudentsByEmail } from "./studentService";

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

// =========================================================================
// ETAPA 3: Bimester Activity Release Controls (per Teacher + per Turma)
// =========================================================================

export function subscribeTeacherReleaseSettings(
  teacherOwnerId: string,
  onData: (docData: TeacherReleaseSettingsDoc | null) => void,
  onError?: () => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'bimesterReleases', teacherOwnerId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data() as Partial<TeacherReleaseSettingsDoc>;
      const defaultReleased = {
        ...buildDefaultReleasedMap(),
        ...(data.defaultConfig?.releasedActivities || {}),
      };
      onData({
        ownerId: teacherOwnerId,
        defaultConfig: {
          lockedVisibility:
            data.defaultConfig?.lockedVisibility === 'hidden' ? 'hidden' : 'locked_visible',
          releasedActivities: defaultReleased,
        },
        byTurma: data.byTurma && typeof data.byTurma === 'object' ? data.byTurma : {},
        weeklyMission:
          data.weeklyMission && typeof data.weeklyMission === 'object'
            ? data.weeklyMission
            : undefined,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
      });
    },
    () => {
      onData(null);
      onError?.();
    }
  );
}

export async function saveTeacherReleaseSettingsInCloud(
  settings: TeacherReleaseSettingsDoc
): Promise<void> {
  const normalizedByTurma: TeacherReleaseSettingsDoc['byTurma'] = {};
  const entries = Object.entries(settings.byTurma || {}).slice(0, 10);
  entries.forEach(([turmaName, cfg]) => {
    const cleanName = turmaName.trim().slice(0, 40);
    if (!cleanName) return;
    normalizedByTurma[cleanName] = {
      lockedVisibility: cfg.lockedVisibility === 'hidden' ? 'hidden' : 'locked_visible',
      releasedActivities: {
        ...buildDefaultReleasedMap(),
        ...(cfg.releasedActivities || {}),
      },
    };
  });

  const nowIso = new Date().toISOString();
  const payload: TeacherReleaseSettingsDoc = {
    ownerId: settings.ownerId,
    defaultConfig: {
      lockedVisibility:
        settings.defaultConfig.lockedVisibility === 'hidden' ? 'hidden' : 'locked_visible',
      releasedActivities: {
        ...buildDefaultReleasedMap(),
        ...(settings.defaultConfig.releasedActivities || {}),
      },
    },
    byTurma: normalizedByTurma,
    updatedAt: nowIso,
  };

  if (settings.weeklyMission) {
    const m = settings.weeklyMission;
    const cleanTitle = (m.title || 'Missão da Semana').trim().slice(0, 80) || 'Missão da Semana';
    const cleanDue = /^\d{4}-\d{2}-\d{2}$/.test(m.dueDate || '') ? m.dueDate : '';
    payload.weeklyMission = {
      active: Boolean(m.active),
      title: cleanTitle,
      territory: m.territory,
      note: (m.note || '').trim().slice(0, 200),
      dueDate: cleanDue,
      updatedAt: nowIso,
    };
  }

  try {
    await setDoc(doc(db, 'bimesterReleases', settings.ownerId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `bimesterReleases/${settings.ownerId}`);
  }
}

// =========================================================================
// Códigos de Turma Multi-Ano (/classCodes/{code}) e Solicitações de Matrícula (/enrollmentRequests/{id})
// =========================================================================

const CLASS_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function normalizeClassCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 16);
}

export function generateClassCodeString(turma: string, gradeYear?: GradeYear): string {
  const resolvedYear: GradeYear = gradeYear || inferGradeYearFromTurma(turma);
  const letterMatch = turma
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .match(/\b([A-Z])\b$/);
  const sectionLetter = letterMatch ? letterMatch[1] : 'A';
  let suffix = '';
  const randomBytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < 4; i += 1) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  for (let i = 0; i < 4; i += 1) {
    suffix += CLASS_CODE_ALPHABET[randomBytes[i] % CLASS_CODE_ALPHABET.length];
  }
  return `AM-${resolvedYear}${sectionLetter}-${suffix}`;
}

export function subscribeTeacherClassCodes(
  ownerId: string,
  onData: (codes: ClassCode[]) => void
): Unsubscribe {
  const q = query(collection(db, 'classCodes'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: ClassCode[] = snap.docs.map((d) => {
        const raw = d.data() as Omit<ClassCode, 'code'>;
        const gradeYear: GradeYear = isValidGradeYear(raw.gradeYear)
          ? raw.gradeYear
          : inferGradeYearFromTurma(raw.turma);
        return {
          ...raw,
          code: d.id,
          gradeYear,
          schoolYear: typeof raw.schoolYear === 'number' ? raw.schoolYear : new Date().getFullYear(),
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'classCodes')
  );
}

export async function createClassCodeInCloud(
  ownerId: string,
  input: {
    teacherName: string;
    turma: string;
    turno: SchoolShift;
    gradeYear?: GradeYear;
    schoolYear?: number;
  }
): Promise<string> {
  const now = new Date().toISOString();
  const cleanTurma = input.turma.trim().slice(0, 40) || '1º Ano A';
  const gradeYear: GradeYear = input.gradeYear || inferGradeYearFromTurma(cleanTurma);
  const schoolYear =
    typeof input.schoolYear === 'number' && input.schoolYear >= 2024 && input.schoolYear <= 2035
      ? Math.floor(input.schoolYear)
      : new Date().getFullYear();
  const code = generateClassCodeString(cleanTurma, gradeYear);
  const payload: ClassCode = {
    code,
    ownerId,
    teacherName: input.teacherName.trim().slice(0, 80) || 'Professora Kátia Valeria Rocha',
    turma: cleanTurma,
    turno: input.turno || '',
    gradeYear,
    schoolYear,
    active: true,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, 'classCodes', code), payload);
    return code;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `classCodes/${code}`);
  }
}

export async function regenerateClassCodeInCloud(
  ownerId: string,
  previousCode: ClassCode
): Promise<string> {
  const nextCode = await createClassCodeInCloud(ownerId, {
    teacherName: previousCode.teacherName,
    turma: previousCode.turma,
    turno: previousCode.turno,
    gradeYear: previousCode.gradeYear || inferGradeYearFromTurma(previousCode.turma),
    schoolYear: previousCode.schoolYear || new Date().getFullYear(),
  });
  if (previousCode.active) {
    await toggleClassCodeActiveInCloud(previousCode.code, false);
  }
  return nextCode;
}

export async function toggleClassCodeActiveInCloud(code: string, active: boolean): Promise<void> {
  const normalized = normalizeClassCode(code);
  try {
    await updateDoc(doc(db, 'classCodes', normalized), {
      active,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `classCodes/${normalized}`);
  }
}

export async function updateClassCodeTeacherNameInCloud(
  code: string,
  teacherName: string
): Promise<void> {
  const normalized = normalizeClassCode(code);
  const cleanName = teacherName.trim().slice(0, 80) || 'Professora Kátia Valeria Rocha';
  try {
    await updateDoc(doc(db, 'classCodes', normalized), {
      teacherName: cleanName,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `classCodes/${normalized}`);
  }
}

export async function deleteClassCodeInCloud(code: string): Promise<void> {
  const normalized = normalizeClassCode(code);
  try {
    await deleteDoc(doc(db, 'classCodes', normalized));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `classCodes/${normalized}`);
  }
}

export function subscribeTeacherEnrollmentRequests(
  teacherOwnerId: string,
  onData: (requests: EnrollmentRequest[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'enrollmentRequests'),
    where('teacherOwnerId', '==', teacherOwnerId)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: EnrollmentRequest[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<EnrollmentRequest, 'id'>),
        id: d.id,
      }));
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'enrollmentRequests')
  );
}

export function subscribeParentEnrollmentRequests(
  parentUid: string,
  onData: (requests: EnrollmentRequest[]) => void
): Unsubscribe {
  const q = query(collection(db, 'enrollmentRequests'), where('parentUid', '==', parentUid));
  return onSnapshot(
    q,
    (snap) => {
      const items: EnrollmentRequest[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<EnrollmentRequest, 'id'>),
        id: d.id,
      }));
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'enrollmentRequests')
  );
}

export interface RequestClassEnrollmentResult {
  status: 'pending' | 'approved';
  requestId?: string;
  studentId?: string;
  teacherName: string;
  turma: string;
  gradeYear: GradeYear;
  teacherOwnerId: string;
}

/**
 * Solicita entrada do estudante em uma turma via Código de Turma.
 * Regra estrita: toda nova solicitação nasce como 'pending' e mantém o conteúdo BLOQUEADO
 * até aprovação explícita da professora no Painel Docente.
 * (Se a professora já pré-cadastrou este aluno com o mesmo e-mail verificado e status 'approved', vincula imediatamente.)
 */
export async function requestClassEnrollmentByCodeInCloud(input: {
  parentUid: string;
  parentName: string;
  parentEmail: string;
  emailVerified: boolean;
  childName: string;
  rawCode: string;
}): Promise<RequestClassEnrollmentResult> {
  if (!input.emailVerified || !normalizeEmail(input.parentEmail)) {
    throw new Error(
      'Verifique seu e-mail antes de solicitar entrada em uma turma escolar (contas Google já entram verificadas).'
    );
  }
  const code = normalizeClassCode(input.rawCode);
  if (code.length < 6) {
    throw new Error('Digite o código completo informado pela professora (ex.: AM-1A-7X4K).');
  }
  const cleanChildName = input.childName.trim().slice(0, 60);
  if (cleanChildName.length < 2) {
    throw new Error('Informe o nome completo do estudante para solicitar a matrícula.');
  }

  let codeSnap;
  try {
    codeSnap = await getDoc(doc(db, 'classCodes', code));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `classCodes/${code}`);
  }

  if (!codeSnap.exists()) {
    throw new Error('Código da turma não encontrado. Confira com a professora e tente novamente.');
  }
  const classData = codeSnap.data() as ClassCode;
  if (!classData.active) {
    throw new Error('Este código da turma foi pausado pela professora.');
  }
  if (classData.ownerId === input.parentUid) {
    throw new Error('Você é a professora responsável por este código.');
  }

  const gradeYear: GradeYear = isValidGradeYear(classData.gradeYear) ? classData.gradeYear : 1;
  const schoolYear =
    typeof classData.schoolYear === 'number' ? classData.schoolYear : new Date().getFullYear();

  const normalizedEmail = normalizeEmail(input.parentEmail);
  const existingForEmail = await findExistingFamilyStudentsByEmail(
    normalizedEmail,
    input.emailVerified
  );
  const existingTeacherMatch = findMatchingClassroomStudent(
    existingForEmail,
    cleanChildName,
    classData.ownerId
  );

  // Se o professor já fez o vínculo direto (status approved), apenas conectamos a conta do responsável
  if (existingTeacherMatch && existingTeacherMatch.enrollmentStatus === 'approved') {
    await linkStudentAccountToTeacher(
      input.parentUid,
      existingTeacherMatch.id,
      classData.ownerId
    );
    return {
      status: 'approved',
      studentId: existingTeacherMatch.id,
      teacherName: classData.teacherName,
      turma: existingTeacherMatch.turma || classData.turma,
      gradeYear: existingTeacherMatch.gradeYear || gradeYear,
      teacherOwnerId: classData.ownerId,
    };
  }

  const requestId = `req_${code}_${input.parentUid}`.slice(0, 80);
  const now = new Date().toISOString();
  const payload: Omit<EnrollmentRequest, 'id'> = {
    classCode: code,
    teacherOwnerId: classData.ownerId,
    teacherName: classData.teacherName,
    turma: classData.turma,
    turno: (classData.turno || '') as SchoolShift,
    gradeYear,
    schoolYear,
    parentUid: input.parentUid,
    parentName: input.parentName.trim().slice(0, 80) || 'Responsável',
    parentEmail: normalizedEmail,
    studentName: cleanChildName,
    status: 'pending',
    approvedStudentId: '',
    teacherNote: '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, 'enrollmentRequests', requestId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `enrollmentRequests/${requestId}`);
  }

  return {
    status: 'pending',
    requestId,
    teacherName: classData.teacherName,
    turma: classData.turma,
    gradeYear,
    teacherOwnerId: classData.ownerId,
  };
}

/**
 * Aprova uma solicitação pendente no Painel da Professora:
 * cria ou reativa o registro do estudante na turma com enrollmentStatus = 'approved'
 * e libera acesso exclusivo ao ano escolar da turma.
 */
export async function approveEnrollmentRequestInCloud(
  request: EnrollmentRequest,
  teacherUid: string
): Promise<string> {
  const now = new Date().toISOString();
  const normalizedEmail = normalizeEmail(request.parentEmail);

  // Verifica se a professora já tem um aluno com o mesmo nome/email nesta conta
  let existingStudentId: string | null = null;
  try {
    const snap = await getDocs(
      query(collection(db, 'students'), where('ownerId', '==', teacherUid))
    );
    const match = snap.docs.find((d) => {
      const data = d.data() as Record<string, unknown>;
      const sameEmail = normalizeEmail(String(data.familyEmail || '')) === normalizedEmail;
      const sameName =
        String(data.name || '')
          .trim()
          .toLowerCase() === request.studentName.trim().toLowerCase();
      return sameEmail && sameName;
    });
    if (match) {
      existingStudentId = match.id;
    }
  } catch {
    // Segue para criação determinística
  }

  const studentId =
    existingStudentId || `join_${request.classCode}_${request.parentUid}`.slice(0, 80);
  const studentRef = doc(db, 'students', studentId);

  if (existingStudentId) {
    try {
      await updateDoc(studentRef, {
        familyEmail: normalizedEmail,
        turma: request.turma,
        turno: request.turno || '',
        gradeYear: request.gradeYear,
        enrollmentStatus: 'approved',
        classCodeUsed: request.classCode,
        enrollmentReviewedAt: now,
        updatedAt: now,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `students/${studentId}`);
    }
  } else {
    const studentPayload = {
      ownerId: teacherUid,
      parentUid: '',
      createdByRole: 'teacher' as StudentCreatorRole,
      familyEmail: normalizedEmail,
      name: request.studentName.trim().slice(0, 60),
      turma: request.turma,
      turno: (request.turno || '') as SchoolShift,
      gradeYear: request.gradeYear,
      enrollmentStatus: 'approved' as const,
      classCodeUsed: request.classCode,
      enrollmentReviewedAt: now,
      phase: (request.gradeYear === 1 ? 'silabico' : 'alfabetico') as LiteracyPhase,
      stars: 5,
      totalStarsEarned: 5,
      avatarId: 'avatar_coruja',
      ownedItems: ['avatar_coruja'],
      badges: [] as TerritoryId[],
      worldStars: {
        floresta: 0,
        ilha: 0,
        reino: 0,
        trem: 0,
        vila: 0,
        castelo: 0,
      },
      difficultyLevel: 1 as const,
      inclusiveSettings: {
        uppercaseOnly: false,
        slowSpeech: false,
        highContrast: false,
        autoRead: true,
      },
      createdAt: now,
      updatedAt: now,
    };

    try {
      await setDoc(studentRef, studentPayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `students/${studentId}`);
    }
  }

  try {
    await updateDoc(doc(db, 'enrollmentRequests', request.id), {
      status: 'approved',
      approvedStudentId: studentId,
      updatedAt: now,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `enrollmentRequests/${request.id}`);
  }

  return studentId;
}

export async function rejectEnrollmentRequestInCloud(
  requestId: string,
  teacherNote = ''
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enrollmentRequests', requestId), {
      status: 'rejected',
      teacherNote: teacherNote.trim().slice(0, 200),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `enrollmentRequests/${requestId}`);
  }
}

export async function cancelEnrollmentRequestInCloud(requestId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enrollmentRequests', requestId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `enrollmentRequests/${requestId}`);
  }
}

/**
 * Compatibilidade retroativa: redireciona chamadas antigas para o novo fluxo com aprovação docente.
 */
export async function joinClassByCodeInCloud(input: {
  parentUid: string;
  parentName?: string;
  parentEmail: string;
  emailVerified: boolean;
  childName: string;
  rawCode: string;
}): Promise<RequestClassEnrollmentResult> {
  return requestClassEnrollmentByCodeInCloud({
    parentUid: input.parentUid,
    parentName: input.parentName || 'Responsável',
    parentEmail: input.parentEmail,
    emailVerified: input.emailVerified,
    childName: input.childName,
    rawCode: input.rawCode,
  });
}

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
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
import {
  assertClassCodeRateLimit,
  EnrollmentError,
  logEnrollmentError,
  recordClassCodeFailure,
  resetClassCodeRateLimit,
  stripUndefinedDeep,
} from "../enrollmentErrors";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { findMatchingClassroomStudent } from "../studentDedupe";
import type {
  ClassCode,
  EnrollmentRequest,
  EnrollmentSource,
  GradeYear,
  LiteracyPhase,
  PreEnrollment,
  SchoolShift,
  StudentCreatorRole,
  TerritoryId,
  VoiceClip,
} from "../../types/alfamundo";
import { linkStudentAccountToTeacher } from "./accountService";
import { buildClassId, inferGradeYearFromTurma, normalizeEmail } from "./shared";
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

function slugifyChildSuffix(name: string): string {
  const clean = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 12);
  return clean || 'aluno';
}

function buildApprovedStudentPayload(params: {
  ownerId: string;
  familyEmail: string;
  studentName: string;
  turma: string;
  turno: SchoolShift;
  gradeYear: GradeYear;
  classCodeUsed?: string;
  enrollmentSource: EnrollmentSource;
  approvedBy: string;
  now: string;
}) {
  const cleanName = params.studentName.trim().slice(0, 60);
  const cleanTurma = params.turma.trim().slice(0, 40) || `${params.gradeYear}º Ano A`;
  const classId = buildClassId(cleanTurma, params.gradeYear, params.classCodeUsed || '');
  const payload: Record<string, unknown> = {
    ownerId: params.ownerId,
    parentUid: '',
    createdByRole: 'teacher' as StudentCreatorRole,
    familyEmail: normalizeEmail(params.familyEmail),
    name: cleanName,
    studentName: cleanName,
    turma: cleanTurma,
    classId,
    turno: (params.turno || '') as SchoolShift,
    gradeYear: params.gradeYear,
    gradeLevel: params.gradeYear,
    enrollmentStatus: 'approved' as const,
    enrollmentSource: params.enrollmentSource,
    enrollmentReviewedAt: params.now,
    approvedAt: params.now,
    approvedBy: params.approvedBy.slice(0, 128),
    phase: (params.gradeYear === 1 ? 'silabico' : 'alfabetico') as LiteracyPhase,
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
    createdAt: params.now,
    updatedAt: params.now,
  };
  if (params.classCodeUsed) {
    payload.classCodeUsed = params.classCodeUsed.trim().toUpperCase().slice(0, 16);
  }
  return stripUndefinedDeep(payload);
}

async function writeEnrollmentAuditLog(params: {
  teacherOwnerId: string;
  actorUid: string;
  action: 'redeem_class_code' | 'approve_legacy_request' | 'pre_enroll_email' | 'consume_pre_enrollment';
  studentId: string;
  classCode: string;
  gradeYear: GradeYear;
}): Promise<void> {
  try {
    await addDoc(
      collection(db, 'enrollmentAuditLogs'),
      stripUndefinedDeep({
        ownerId: params.teacherOwnerId,
        actorUid: params.actorUid,
        action: params.action,
        studentId: params.studentId.slice(0, 80),
        classCode: params.classCode.slice(0, 16),
        gradeYear: params.gradeYear,
        createdAt: new Date().toISOString(),
      })
    );
  } catch {
    // Auditoria complementar não deve bloquear o fluxo principal já efetivado
  }
}

/**
 * Caminho 1 — Matrícula direta imediata por Código da Turma.
 * Valida o código ativo, garante proteção contra tentativas abusivas e duplicações
 * (preservando múltiplos irmãos na mesma conta), efetiva a matrícula imediatamente
 * com enrollmentStatus = 'approved' e vincula o estudante exclusivamente ao ano da turma.
 */
export async function requestClassEnrollmentByCodeInCloud(input: {
  parentUid: string;
  parentName: string;
  parentEmail: string;
  emailVerified: boolean;
  childName: string;
  rawCode: string;
}): Promise<RequestClassEnrollmentResult> {
  const normalizedEmail = normalizeEmail(input.parentEmail);
  if (!input.emailVerified || !normalizedEmail) {
    throw new EnrollmentError(
      'unverified_email',
      'Confirme seu e-mail antes de entrar na turma (contas Google já entram verificadas).',
      'redeemClassCode'
    );
  }

  assertClassCodeRateLimit();

  const code = normalizeClassCode(input.rawCode);
  if (code.length < 6 || code.length > 16 || !/^[A-Z0-9-]{6,16}$/.test(code)) {
    recordClassCodeFailure();
    throw new EnrollmentError(
      'invalid_code',
      'Código da turma inválido. Digite o código completo informado pela professora (ex.: AM-2A-7X4K).',
      'redeemClassCode'
    );
  }

  const cleanChildName = input.childName.trim().slice(0, 60);
  if (cleanChildName.length < 2) {
    throw new EnrollmentError(
      'validation_error',
      'Informe o nome completo do estudante (pelo menos 2 letras) para entrar na turma.',
      'redeemClassCode'
    );
  }

  let codeSnap;
  try {
    codeSnap = await getDoc(doc(db, 'classCodes', code));
  } catch (err) {
    logEnrollmentError('redeemClassCode:getCode', err);
    handleFirestoreError(err, OperationType.GET, `classCodes/${code}`);
  }

  if (!codeSnap.exists()) {
    recordClassCodeFailure();
    throw new EnrollmentError(
      'invalid_code',
      'Código da turma não encontrado. Confira as letras e números com a professora e tente novamente.',
      'redeemClassCode'
    );
  }

  const classData = codeSnap.data() as ClassCode;
  if (!classData.active) {
    recordClassCodeFailure();
    throw new EnrollmentError(
      'paused_code',
      'Este código da turma está pausado ou inativo no momento. Peça um código ativo à professora.',
      'redeemClassCode'
    );
  }
  if (classData.ownerId === input.parentUid) {
    throw new EnrollmentError(
      'validation_error',
      'Você é a professora responsável por este código. Use uma conta de Estudante/Pais para testar a entrada.',
      'redeemClassCode'
    );
  }

  const gradeYear: GradeYear = isValidGradeYear(classData.gradeYear)
    ? classData.gradeYear
    : inferGradeYearFromTurma(classData.turma);

  const existingForEmail = await findExistingFamilyStudentsByEmail(
    normalizedEmail,
    input.emailVerified
  );
  const existingTeacherMatch = findMatchingClassroomStudent(
    existingForEmail,
    cleanChildName,
    classData.ownerId
  );

  if (existingTeacherMatch && existingTeacherMatch.enrollmentStatus === 'approved') {
    resetClassCodeRateLimit();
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

  // Suporta múltiplos filhos (irmãos) sob o mesmo responsável sem sobrescrever vínculos:
  // usa ID determinístico baseado no código + UID + slug do nome da criança.
  const childSlug = slugifyChildSuffix(cleanChildName);
  const studentId = `join_${code}_${input.parentUid}_${childSlug}`.slice(0, 80);
  const studentRef = doc(db, 'students', studentId);
  const now = new Date().toISOString();

  const studentPayload = buildApprovedStudentPayload({
    ownerId: classData.ownerId,
    familyEmail: normalizedEmail,
    studentName: cleanChildName,
    turma: classData.turma,
    turno: (classData.turno || '') as SchoolShift,
    gradeYear,
    classCodeUsed: code,
    enrollmentSource: 'class_code',
    approvedBy: 'class_code_auto',
    now,
  });

  try {
    await runTransaction(db, async (tx) => {
      const freshCodeSnap = await tx.get(doc(db, 'classCodes', code));
      if (!freshCodeSnap.exists()) {
        throw new EnrollmentError(
          'invalid_code',
          'Código da turma não encontrado. Confira com a professora.',
          'redeemClassCode'
        );
      }
      const freshCode = freshCodeSnap.data() as ClassCode;
      if (!freshCode.active) {
        throw new EnrollmentError(
          'paused_code',
          'Este código da turma foi pausado pela professora.',
          'redeemClassCode'
        );
      }

      const existingSnap = await tx.get(studentRef);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Record<string, unknown>;
        if (existingData.enrollmentStatus === 'approved') {
          return;
        }
        throw new EnrollmentError(
          'duplicate_enrollment',
          'Este estudante já possui um vínculo anterior nesta turma. Peça à professora para reativá-lo na aba Turma.',
          'redeemClassCode'
        );
      }

      tx.set(studentRef, studentPayload);
    });
  } catch (err) {
    if (err instanceof EnrollmentError) {
      logEnrollmentError('redeemClassCode:tx', err);
      throw err;
    }
    logEnrollmentError('redeemClassCode:tx', err);
    handleFirestoreError(err, OperationType.CREATE, `students/${studentId}`);
  }

  resetClassCodeRateLimit();

  try {
    await linkStudentAccountToTeacher(input.parentUid, studentId, classData.ownerId);
  } catch (err) {
    logEnrollmentError('redeemClassCode:linkProfile', err);
  }

  void writeEnrollmentAuditLog({
    teacherOwnerId: classData.ownerId,
    actorUid: input.parentUid,
    action: 'redeem_class_code',
    studentId,
    classCode: code,
    gradeYear,
  });

  return {
    status: 'approved',
    studentId,
    teacherName: classData.teacherName,
    turma: classData.turma,
    gradeYear,
    teacherOwnerId: classData.ownerId,
  };
}

/**
 * Matrículas legadas (status 'pending'):
 * Aprova atomicamente uma solicitação pendente no Painel da Professora usando runTransaction.
 * Corrige o erro de sobrescrita de createdAt em documentos já existentes e garante consistência
 * entre /students/{studentId} e /enrollmentRequests/{request.id}.
 */
export async function approveEnrollmentRequestInCloud(
  request: EnrollmentRequest,
  teacherUid: string
): Promise<string> {
  const now = new Date().toISOString();
  const normalizedEmail = normalizeEmail(request.parentEmail);
  const resolvedGrade: GradeYear = isValidGradeYear(request.gradeYear)
    ? request.gradeYear
    : inferGradeYearFromTurma(request.turma);
  const cleanName = request.studentName.trim().slice(0, 60);
  const cleanTurma = request.turma.trim().slice(0, 40) || `${resolvedGrade}º Ano A`;
  const classId = buildClassId(cleanTurma, resolvedGrade, request.classCode);

  let existingStudentId: string | null = null;
  try {
    const snap = await getDocs(
      query(collection(db, 'students'), where('ownerId', '==', teacherUid))
    );
    const match = snap.docs.find((d) => {
      const data = d.data() as Record<string, unknown>;
      if (data.createdByRole === 'parent') return false;
      const sameEmail = normalizeEmail(String(data.familyEmail || '')) === normalizedEmail;
      const sameName =
        String(data.studentName || data.name || '')
          .trim()
          .toLowerCase() === cleanName.toLowerCase();
      return sameEmail && sameName;
    });
    if (match) {
      existingStudentId = match.id;
    }
  } catch (err) {
    logEnrollmentError('approveLegacyRequest:searchExisting', err);
  }

  const studentId =
    existingStudentId || `join_${request.classCode}_${request.parentUid}`.slice(0, 80);
  const studentRef = doc(db, 'students', studentId);
  const requestRef = doc(db, 'enrollmentRequests', request.id);

  try {
    await runTransaction(db, async (tx) => {
      const reqSnap = await tx.get(requestRef);
      if (!reqSnap.exists()) {
        throw new EnrollmentError(
          'not_found',
          'Esta solicitação de matrícula não foi encontrada. Atualize a página para sincronizar a fila.',
          'approveLegacyRequest'
        );
      }
      const reqData = reqSnap.data() as Record<string, unknown>;
      if (reqData.teacherOwnerId !== teacherUid) {
        throw new EnrollmentError(
          'permission_denied',
          'Apenas a professora responsável por esta turma pode aprovar esta solicitação.',
          'approveLegacyRequest'
        );
      }

      const existingStudentSnap = await tx.get(studentRef);
      if (existingStudentSnap.exists()) {
        const existingData = existingStudentSnap.data() as Record<string, unknown>;
        if (existingData.ownerId !== teacherUid || existingData.createdByRole === 'parent') {
          throw new EnrollmentError(
            'permission_denied',
            'Já existe um perfil vinculado a outra conta com este identificador. Tente recarregar a turma.',
            'approveLegacyRequest'
          );
        }
        const patch: Record<string, unknown> = {
          familyEmail: normalizedEmail,
          name: cleanName,
          studentName: cleanName,
          turma: cleanTurma,
          classId,
          turno: (request.turno || '') as SchoolShift,
          gradeYear: resolvedGrade,
          gradeLevel: resolvedGrade,
          enrollmentStatus: 'approved',
          enrollmentSource: 'legacy_approval',
          classCodeUsed: request.classCode,
          enrollmentReviewedAt: now,
          approvedAt: now,
          approvedBy: teacherUid,
          updatedAt: now,
        };
        if (!('parentUid' in existingData)) patch.parentUid = '';
        if (!('createdByRole' in existingData)) patch.createdByRole = 'teacher';
        tx.update(studentRef, stripUndefinedDeep(patch));
      } else {
        const studentPayload = buildApprovedStudentPayload({
          ownerId: teacherUid,
          familyEmail: normalizedEmail,
          studentName: cleanName,
          turma: cleanTurma,
          turno: (request.turno || '') as SchoolShift,
          gradeYear: resolvedGrade,
          classCodeUsed: request.classCode,
          enrollmentSource: 'legacy_approval',
          approvedBy: teacherUid,
          now,
        });
        tx.set(studentRef, studentPayload);
      }

      tx.update(
        requestRef,
        stripUndefinedDeep({
          status: 'approved',
          approvedStudentId: studentId,
          updatedAt: now,
        })
      );
    });
  } catch (err) {
    if (err instanceof EnrollmentError) {
      logEnrollmentError('approveLegacyRequest:tx', err);
      throw err;
    }
    logEnrollmentError('approveLegacyRequest:tx', err);
    handleFirestoreError(err, OperationType.UPDATE, `enrollmentRequests/${request.id}`);
  }

  void writeEnrollmentAuditLog({
    teacherOwnerId: teacherUid,
    actorUid: teacherUid,
    action: 'approve_legacy_request',
    studentId,
    classCode: request.classCode,
    gradeYear: resolvedGrade,
  });

  return studentId;
}

export async function rejectEnrollmentRequestInCloud(
  requestId: string,
  teacherNote = ''
): Promise<void> {
  try {
    await updateDoc(
      doc(db, 'enrollmentRequests', requestId),
      stripUndefinedDeep({
        status: 'rejected',
        teacherNote: teacherNote.trim().slice(0, 200),
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (err) {
    logEnrollmentError('rejectLegacyRequest', err);
    handleFirestoreError(err, OperationType.UPDATE, `enrollmentRequests/${requestId}`);
  }
}

export async function cancelEnrollmentRequestInCloud(requestId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enrollmentRequests', requestId));
  } catch (err) {
    logEnrollmentError('cancelLegacyRequest', err);
    handleFirestoreError(err, OperationType.DELETE, `enrollmentRequests/${requestId}`);
  }
}

// ============================================================================
// Caminho 2 — Matrícula direta por e-mail / Pré-matrícula autorizada pela professora
// ============================================================================

export function subscribeTeacherPreEnrollments(
  teacherOwnerId: string,
  onData: (items: PreEnrollment[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'preEnrollments'),
    where('teacherOwnerId', '==', teacherOwnerId)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: PreEnrollment[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<PreEnrollment, 'id'>),
        id: d.id,
      }));
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'preEnrollments')
  );
}

export function subscribeFamilyPreEnrollments(
  familyEmail: string,
  emailVerified: boolean,
  onData: (items: PreEnrollment[]) => void
): Unsubscribe {
  const normalized = normalizeEmail(familyEmail);
  if (!emailVerified || !normalized) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'preEnrollments'), where('familyEmail', '==', normalized));
  return onSnapshot(
    q,
    (snap) => {
      const items: PreEnrollment[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<PreEnrollment, 'id'>),
        id: d.id,
      }));
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'preEnrollments')
  );
}

export async function createPreEnrollmentByEmailInCloud(
  teacherUid: string,
  input: {
    teacherName: string;
    familyEmail: string;
    studentName?: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    classCode?: string;
  }
): Promise<{ mode: 'direct_student' | 'pre_enrollment'; id: string }> {
  const normalizedEmail = normalizeEmail(input.familyEmail);
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(normalizedEmail)) {
    throw new EnrollmentError(
      'validation_error',
      'Informe um endereço de e-mail válido para autorizar o estudante.',
      'preEnrollByEmail'
    );
  }

  const cleanTurma = input.turma.trim().slice(0, 40) || `${input.gradeYear}º Ano A`;
  const cleanName = (input.studentName || '').trim().slice(0, 60);
  const cleanCode = normalizeClassCode(input.classCode || '').slice(0, 16);
  const classId = buildClassId(cleanTurma, input.gradeYear, cleanCode);
  const now = new Date().toISOString();

  // Caso 1: Professora informou o nome completo -> cria/atualiza diretamente o estudante aprovado
  if (cleanName.length >= 2) {
    const snap = await getDocs(
      query(collection(db, 'students'), where('ownerId', '==', teacherUid))
    );
    const existing = snap.docs.find((d) => {
      const data = d.data() as Record<string, unknown>;
      if (data.createdByRole === 'parent') return false;
      return (
        normalizeEmail(String(data.familyEmail || '')) === normalizedEmail &&
        String(data.studentName || data.name || '')
          .trim()
          .toLowerCase() === cleanName.toLowerCase()
      );
    });

    if (existing) {
      const existingData = existing.data() as Record<string, unknown>;
      const patch: Record<string, unknown> = {
        familyEmail: normalizedEmail,
        name: cleanName,
        studentName: cleanName,
        turma: cleanTurma,
        classId,
        turno: input.turno || '',
        gradeYear: input.gradeYear,
        gradeLevel: input.gradeYear,
        enrollmentStatus: 'approved',
        enrollmentSource: 'teacher_email',
        enrollmentReviewedAt: now,
        approvedAt: now,
        approvedBy: teacherUid,
        updatedAt: now,
      };
      if (!('parentUid' in existingData)) patch.parentUid = '';
      if (!('createdByRole' in existingData)) patch.createdByRole = 'teacher';
      if (cleanCode) patch.classCodeUsed = cleanCode;
      await updateDoc(doc(db, 'students', existing.id), stripUndefinedDeep(patch));
      return { mode: 'direct_student', id: existing.id };
    }

    const payload = buildApprovedStudentPayload({
      ownerId: teacherUid,
      familyEmail: normalizedEmail,
      studentName: cleanName,
      turma: cleanTurma,
      turno: input.turno || '',
      gradeYear: input.gradeYear,
      classCodeUsed: cleanCode || undefined,
      enrollmentSource: 'teacher_email',
      approvedBy: teacherUid,
      now,
    });
    const created = await addDoc(collection(db, 'students'), payload);
    void writeEnrollmentAuditLog({
      teacherOwnerId: teacherUid,
      actorUid: teacherUid,
      action: 'pre_enroll_email',
      studentId: created.id,
      classCode: cleanCode,
      gradeYear: input.gradeYear,
    });
    return { mode: 'direct_student', id: created.id };
  }

  // Caso 2: Sem nome informado -> cria pré-matrícula por e-mail em /preEnrollments
  const payload: Omit<PreEnrollment, 'id'> = {
    teacherOwnerId: teacherUid,
    teacherName: input.teacherName.trim().slice(0, 80) || 'Professora Kátia Valeria Rocha',
    classId,
    classCode: cleanCode,
    turma: cleanTurma,
    turno: (input.turno || '') as SchoolShift,
    gradeYear: input.gradeYear,
    gradeLevel: input.gradeYear,
    familyEmail: normalizedEmail,
    studentName: '',
    status: 'pending',
    consumedStudentId: '',
    consumedByUid: '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    const ref = await addDoc(collection(db, 'preEnrollments'), stripUndefinedDeep(payload));
    return { mode: 'pre_enrollment', id: ref.id };
  } catch (err) {
    logEnrollmentError('preEnrollByEmail:create', err);
    handleFirestoreError(err, OperationType.CREATE, 'preEnrollments');
  }
}

export async function consumePreEnrollmentInCloud(input: {
  preEnrollment: PreEnrollment;
  parentUid: string;
  parentEmail: string;
  emailVerified: boolean;
  childName: string;
}): Promise<RequestClassEnrollmentResult> {
  const normalizedEmail = normalizeEmail(input.parentEmail);
  if (!input.emailVerified || !normalizedEmail) {
    throw new EnrollmentError(
      'unverified_email',
      'Confirme seu e-mail para ativar a pré-matrícula autorizada pela professora.',
      'consumePreEnrollment'
    );
  }
  if (normalizedEmail !== normalizeEmail(input.preEnrollment.familyEmail)) {
    throw new EnrollmentError(
      'permission_denied',
      'Esta pré-matrícula pertence a outro endereço de e-mail.',
      'consumePreEnrollment'
    );
  }

  const cleanChildName = (input.childName || input.preEnrollment.studentName).trim().slice(0, 60);
  if (cleanChildName.length < 2) {
    throw new EnrollmentError(
      'validation_error',
      'Informe o nome completo do estudante (pelo menos 2 letras).',
      'consumePreEnrollment'
    );
  }

  const preRef = doc(db, 'preEnrollments', input.preEnrollment.id);
  const studentId = `pre_${input.preEnrollment.id}`.slice(0, 80);
  const studentRef = doc(db, 'students', studentId);
  const now = new Date().toISOString();
  const gradeYear: GradeYear = isValidGradeYear(input.preEnrollment.gradeYear)
    ? input.preEnrollment.gradeYear
    : inferGradeYearFromTurma(input.preEnrollment.turma);

  const studentPayload = buildApprovedStudentPayload({
    ownerId: input.preEnrollment.teacherOwnerId,
    familyEmail: normalizedEmail,
    studentName: cleanChildName,
    turma: input.preEnrollment.turma,
    turno: (input.preEnrollment.turno || '') as SchoolShift,
    gradeYear,
    classCodeUsed: input.preEnrollment.classCode || undefined,
    enrollmentSource: 'teacher_email',
    approvedBy: input.preEnrollment.teacherOwnerId,
    now,
  });

  try {
    await runTransaction(db, async (tx) => {
      const preSnap = await tx.get(preRef);
      if (!preSnap.exists()) {
        throw new EnrollmentError(
          'not_found',
          'Esta pré-matrícula não está mais disponível. Fale com a professora.',
          'consumePreEnrollment'
        );
      }
      const preData = preSnap.data() as PreEnrollment;
      if (preData.status !== 'pending') {
        throw new EnrollmentError(
          'duplicate_enrollment',
          'Esta pré-matrícula já foi ativada anteriormente.',
          'consumePreEnrollment'
        );
      }

      const existingStudent = await tx.get(studentRef);
      if (!existingStudent.exists()) {
        tx.set(studentRef, studentPayload);
      }

      tx.update(
        preRef,
        stripUndefinedDeep({
          status: 'consumed',
          studentName: cleanChildName,
          consumedStudentId: studentId,
          consumedByUid: input.parentUid,
          updatedAt: now,
        })
      );
    });
  } catch (err) {
    if (err instanceof EnrollmentError) {
      logEnrollmentError('consumePreEnrollment:tx', err);
      throw err;
    }
    logEnrollmentError('consumePreEnrollment:tx', err);
    handleFirestoreError(err, OperationType.WRITE, `preEnrollments/${input.preEnrollment.id}`);
  }

  try {
    await linkStudentAccountToTeacher(
      input.parentUid,
      studentId,
      input.preEnrollment.teacherOwnerId
    );
  } catch (err) {
    logEnrollmentError('consumePreEnrollment:linkProfile', err);
  }

  void writeEnrollmentAuditLog({
    teacherOwnerId: input.preEnrollment.teacherOwnerId,
    actorUid: input.parentUid,
    action: 'consume_pre_enrollment',
    studentId,
    classCode: input.preEnrollment.classCode || '',
    gradeYear,
  });

  return {
    status: 'approved',
    studentId,
    teacherName: input.preEnrollment.teacherName,
    turma: input.preEnrollment.turma,
    gradeYear,
    teacherOwnerId: input.preEnrollment.teacherOwnerId,
  };
}

export async function revokePreEnrollmentInCloud(preEnrollmentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'preEnrollments', preEnrollmentId));
  } catch (err) {
    logEnrollmentError('revokePreEnrollment', err);
    handleFirestoreError(err, OperationType.DELETE, `preEnrollments/${preEnrollmentId}`);
  }
}

/**
 * Compatibilidade retroativa: redireciona chamadas antigas para a matrícula direta por código.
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

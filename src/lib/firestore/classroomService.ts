import {
  collection,
  deleteDoc,
  doc,
  getDoc,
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
import { db, handleFirestoreError, OperationType } from "../firebase";
import { findMatchingClassroomStudent } from "../studentDedupe";
import type {
  ClassCode,
  LiteracyPhase,
  SchoolShift,
  StudentCreatorRole,
  TerritoryId,
  VoiceClip,
} from "../../types/alfamundo";
import { linkStudentAccountToTeacher } from "./accountService";
import { normalizeEmail } from "./shared";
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
// Vínculo Rápido por Código da Turma (/classCodes/{code})
// =========================================================================

const CLASS_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function normalizeClassCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 16);
}

export function generateClassCodeString(turma: string): string {
  const prefixRaw = turma
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 5);
  const prefix = prefixRaw.length >= 2 ? prefixRaw : 'TURMA';
  let suffix = '';
  const randomBytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < 6; i += 1) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  for (let i = 0; i < 6; i += 1) {
    suffix += CLASS_CODE_ALPHABET[randomBytes[i] % CLASS_CODE_ALPHABET.length];
  }
  return `${prefix}-${suffix}`;
}

export function subscribeTeacherClassCodes(
  ownerId: string,
  onData: (codes: ClassCode[]) => void
): Unsubscribe {
  const q = query(collection(db, 'classCodes'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items: ClassCode[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<ClassCode, 'code'>),
        code: d.id,
      }));
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'classCodes')
  );
}

export async function createClassCodeInCloud(
  ownerId: string,
  input: { teacherName: string; turma: string; turno: SchoolShift }
): Promise<string> {
  const now = new Date().toISOString();
  const code = generateClassCodeString(input.turma);
  const payload: ClassCode = {
    code,
    ownerId,
    teacherName: input.teacherName.trim().slice(0, 80) || 'Professora',
    turma: input.turma.trim().slice(0, 40) || '1º Ano A',
    turno: input.turno || '',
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

export async function joinClassByCodeInCloud(input: {
  parentUid: string;
  parentEmail: string;
  emailVerified: boolean;
  childName: string;
  rawCode: string;
}): Promise<{ studentId: string; teacherName: string; turma: string; teacherOwnerId: string }> {
  if (!input.emailVerified || !normalizeEmail(input.parentEmail)) {
    throw new Error(
      'Verifique seu e-mail antes de entrar em uma turma escolar (contas Google já entram verificadas).'
    );
  }
  const code = normalizeClassCode(input.rawCode);
  if (code.length < 6) {
    throw new Error('Digite o código completo informado pela professora (ex.: 1ANOA-7X9K2M).');
  }
  const cleanChildName = input.childName.trim().slice(0, 60);
  if (cleanChildName.length < 2) {
    throw new Error('Informe o nome completo da criança para vincular à turma.');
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

  if (existingTeacherMatch) {
    await linkStudentAccountToTeacher(
      input.parentUid,
      existingTeacherMatch.id,
      classData.ownerId
    );
    return {
      studentId: existingTeacherMatch.id,
      teacherName: classData.teacherName,
      turma: existingTeacherMatch.turma || classData.turma,
      teacherOwnerId: classData.ownerId,
    };
  }

  const studentId = `join_${code}_${input.parentUid}`.slice(0, 80);
  const studentRef = doc(db, 'students', studentId);
  const now = new Date().toISOString();

  let alreadyExists = false;
  try {
    const existingSnap = await getDoc(studentRef);
    alreadyExists = existingSnap.exists();
  } catch {
    alreadyExists = false;
  }

  if (!alreadyExists) {
    const studentPayload = {
      ownerId: classData.ownerId,
      parentUid: '',
      createdByRole: 'teacher' as StudentCreatorRole,
      familyEmail: normalizedEmail,
      name: cleanChildName,
      turma: classData.turma,
      turno: (classData.turno || '') as SchoolShift,
      phase: 'silabico' as LiteracyPhase,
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

  await linkStudentAccountToTeacher(input.parentUid, studentId, classData.ownerId);

  return {
    studentId,
    teacherName: classData.teacherName,
    turma: classData.turma,
    teacherOwnerId: classData.ownerId,
  };
}

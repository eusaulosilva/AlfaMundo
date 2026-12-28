import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  buildDefaultReleasedMap,
  type TeacherReleaseSettingsDoc,
} from '../data/activityCatalog';
import { BNCC_SKILLS_1ANO_SEED } from '../data/bnccCatalog';
import { READING_BANKS_SEED } from '../data/readingBanksSeed';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  deduplicateFamilyStudents,
  findMatchingClassroomStudent,
} from './studentDedupe';
import { MONTHLY_PLAN_CODE, TRIAL_DURATION_DAYS } from './subscription';
import type {
  AccountRole,
  AttemptLog,
  AuthorizedTeacher,
  BimesterNumber,
  BnccSkill,
  ClassCode,
  DiagnosticHypothesis,
  DiagnosticSession,
  DiagnosticSurvey,
  DiagnosticValidationStatus,
  FluencyLevel,
  FluencyRecord,
  FluencyTimedTest,
  InclusiveSettings,
  LiteracyPhase,
  PedagogicalPlan,
  PedagogicalPlanAttachment,
  PedagogicalPlanScope,
  PedagogicalPlanStatus,
  ReadingBank,
  ReadingBankCategory,
  ReadingBankItem,
  ReadingEntry,
  SchoolShift,
  SharedParentAttachment,
  SharedParentPlan,
  StudentCreatorRole,
  StudentProfile,
  TerritoryId,
  UserAccountProfile,
  VoiceClip,
} from '../types/alfamundo';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'saulo.oliveira209939@gmail.com';

export function normalizeEmail(email: string | null | undefined): string {
  return (email || '').trim().toLowerCase().slice(0, 254);
}

function toIsoString(val: unknown, fallbackIso: string): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate?: unknown }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string' && val.length >= 20) {
    return val;
  }
  return fallbackIso;
}

function makeSevenDayTrialEndTimestamp(): Timestamp {
  return Timestamp.fromMillis(Date.now() + TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000);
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

function hydrateProfileDefaults(raw: Record<string, unknown>, fallbackNow: string): UserAccountProfile {
  const role: AccountRole = raw.accountRole === 'teacher' ? 'teacher' : 'student';
  const createdIso = toIsoString(raw.createdAt, fallbackNow);
  const trialStartIso = toIsoString(raw.trialStartedAt, createdIso);
  const parsedStart = Date.parse(trialStartIso);
  const trialEndIso = Number.isFinite(parsedStart)
    ? new Date(parsedStart + TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000).toISOString()
    : toIsoString(raw.trialEndsAt, fallbackNow);
  const status = raw.subscriptionStatus;
  const validStatus =
    status === 'trialing' || status === 'active' || status === 'expired' || status === 'canceled'
      ? status
      : role === 'teacher'
        ? 'active'
        : 'trialing';

  return {
    uid: typeof raw.uid === 'string' ? raw.uid : '',
    email: typeof raw.email === 'string' ? normalizeEmail(raw.email) : '',
    displayName: typeof raw.displayName === 'string' && raw.displayName ? raw.displayName : 'Usuário AlfaMundo',
    accountRole: role,
    linkedStudentId: typeof raw.linkedStudentId === 'string' ? raw.linkedStudentId : '',
    linkedTeacherId: typeof raw.linkedTeacherId === 'string' ? raw.linkedTeacherId : '',
    trialStartedAt: trialStartIso,
    trialEndsAt: trialEndIso,
    subscriptionStatus: validStatus,
    subscriptionPlan:
      typeof raw.subscriptionPlan === 'string' && raw.subscriptionPlan
        ? raw.subscriptionPlan
        : role === 'teacher'
          ? 'docente_isento'
          : MONTHLY_PLAN_CODE,
    childOnboardingDone:
      typeof raw.childOnboardingDone === 'boolean'
        ? raw.childOnboardingDone
        : role === 'teacher',
    createdAt: createdIso,
    updatedAt: toIsoString(raw.updatedAt, fallbackNow),
  };
}

export async function ensureUserAccountProfile(input: {
  uid: string;
  email: string;
  emailVerified?: boolean;
  displayName: string;
  desiredRole: AccountRole;
  initialOnboardingDone?: boolean;
}): Promise<{ profile: UserAccountProfile; teacherDenied: boolean }> {
  const isVerified = input.emailVerified === true;
  const verifiedNormalizedEmail = isVerified ? normalizeEmail(input.email) : '';
  const ref = doc(db, 'userProfiles', input.uid);
  const now = new Date().toISOString();

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `userProfiles/${input.uid}`);
  }

  const canBeTeacher = isVerified && (await checkIsTeacherAuthorized(verifiedNormalizedEmail));
  const requestedTeacher = input.desiredRole === 'teacher';
  const teacherDenied = requestedTeacher && !canBeTeacher;

  if (existingSnap.exists()) {
    const rawExisting = existingSnap.data() as Record<string, unknown>;
    const existing = hydrateProfileDefaults(rawExisting, now);
    const needsLegacyBackfill =
      !('trialStartedAt' in rawExisting) &&
      !('trialEndsAt' in rawExisting) &&
      !('subscriptionStatus' in rawExisting) &&
      !('subscriptionPlan' in rawExisting);

    const needsEmailBackfill =
      (rawExisting.email === '' || !('email' in rawExisting)) &&
      isVerified &&
      verifiedNormalizedEmail !== '';

    // Downgrade previously authorized teacher profile if authorization was revoked (also revokes docente_isento entitlement)
    if (existing.accountRole === 'teacher' && !canBeTeacher) {
      const trialEndTs = makeSevenDayTrialEndTimestamp();
      const downgradeWrite: Record<string, unknown> = {
        accountRole: 'student',
        linkedStudentId: '',
        linkedTeacherId: '',
        subscriptionStatus: 'expired',
        subscriptionPlan: MONTHLY_PLAN_CODE,
        updatedAt: now,
      };
      if (needsEmailBackfill) {
        downgradeWrite.email = verifiedNormalizedEmail;
      }
      if (needsLegacyBackfill) {
        downgradeWrite.trialStartedAt = serverTimestamp();
        downgradeWrite.trialEndsAt = trialEndTs;
        downgradeWrite.childOnboardingDone = existing.childOnboardingDone;
      }
      try {
        await updateDoc(ref, downgradeWrite);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `userProfiles/${input.uid}`);
      }
      return {
        profile: {
          ...existing,
          email: needsEmailBackfill ? verifiedNormalizedEmail : existing.email,
          accountRole: 'student',
          linkedStudentId: '',
          linkedTeacherId: '',
          subscriptionStatus: 'expired',
          subscriptionPlan: MONTHLY_PLAN_CODE,
          updatedAt: now,
        },
        teacherDenied,
      };
    }

    // Upgrade existing student profile to teacher ONLY if authorized and requesting teacher login
    if (requestedTeacher && canBeTeacher && existing.accountRole !== 'teacher') {
      const trialEndTs = makeSevenDayTrialEndTimestamp();
      const upgradeWrite: Record<string, unknown> = {
        accountRole: 'teacher',
        linkedStudentId: '',
        linkedTeacherId: '',
        subscriptionStatus: 'active',
        subscriptionPlan: 'docente_isento',
        childOnboardingDone: true,
        updatedAt: now,
      };
      if (needsEmailBackfill) {
        upgradeWrite.email = verifiedNormalizedEmail;
      }
      if (needsLegacyBackfill) {
        upgradeWrite.trialStartedAt = serverTimestamp();
        upgradeWrite.trialEndsAt = trialEndTs;
      }
      try {
        await updateDoc(ref, upgradeWrite);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `userProfiles/${input.uid}`);
      }
      return {
        profile: {
          ...existing,
          email: needsEmailBackfill ? verifiedNormalizedEmail : existing.email,
          accountRole: 'teacher',
          linkedStudentId: '',
          linkedTeacherId: '',
          subscriptionStatus: 'active',
          subscriptionPlan: 'docente_isento',
          childOnboardingDone: true,
          updatedAt: now,
        },
        teacherDenied: false,
      };
    }

    if (needsLegacyBackfill || needsEmailBackfill) {
      const trialEndTs = makeSevenDayTrialEndTimestamp();
      const backfillStatus = existing.accountRole === 'teacher' && canBeTeacher ? 'active' : 'trialing';
      const backfillPlan =
        existing.accountRole === 'teacher' && canBeTeacher ? 'docente_isento' : MONTHLY_PLAN_CODE;
      const patch: Record<string, unknown> = {
        updatedAt: now,
      };
      if (needsEmailBackfill) {
        patch.email = verifiedNormalizedEmail;
      }
      if (!('linkedStudentId' in rawExisting)) {
        patch.linkedStudentId = existing.linkedStudentId;
      }
      if (!('linkedTeacherId' in rawExisting)) {
        patch.linkedTeacherId = existing.linkedTeacherId;
      }
      if (needsLegacyBackfill) {
        patch.trialStartedAt = serverTimestamp();
        patch.trialEndsAt = trialEndTs;
        patch.subscriptionStatus = backfillStatus;
        patch.subscriptionPlan = backfillPlan;
        patch.childOnboardingDone = existing.childOnboardingDone;
      }
      try {
        await updateDoc(ref, patch);
        return {
          profile: {
            ...existing,
            email: needsEmailBackfill ? verifiedNormalizedEmail : existing.email,
            trialStartedAt: needsLegacyBackfill ? now : existing.trialStartedAt,
            trialEndsAt: needsLegacyBackfill ? trialEndTs.toDate().toISOString() : existing.trialEndsAt,
            subscriptionStatus: needsLegacyBackfill ? backfillStatus : existing.subscriptionStatus,
            subscriptionPlan: needsLegacyBackfill ? backfillPlan : existing.subscriptionPlan,
            updatedAt: now,
          },
          teacherDenied,
        };
      } catch {
        // Retry once clearing any stale linkedStudentId/linkedTeacherId that might fail isValidLinkedTeacherBinding
        if ((needsLegacyBackfill || needsEmailBackfill) && (existing.linkedStudentId || existing.linkedTeacherId)) {
          try {
            await updateDoc(ref, {
              ...patch,
              linkedStudentId: '',
              linkedTeacherId: '',
            });
            return {
              profile: {
                ...existing,
                email: needsEmailBackfill ? verifiedNormalizedEmail : existing.email,
                linkedStudentId: '',
                linkedTeacherId: '',
                trialStartedAt: needsLegacyBackfill ? now : existing.trialStartedAt,
                trialEndsAt: needsLegacyBackfill ? trialEndTs.toDate().toISOString() : existing.trialEndsAt,
                subscriptionStatus: needsLegacyBackfill ? backfillStatus : existing.subscriptionStatus,
                subscriptionPlan: needsLegacyBackfill ? backfillPlan : existing.subscriptionPlan,
                updatedAt: now,
              },
              teacherDenied,
            };
          } catch {
            // Non-blocking fallback for legacy documents
          }
        }
      }
    }

    return { profile: existing, teacherDenied };
  }

  const resolvedRole: AccountRole = requestedTeacher && canBeTeacher ? 'teacher' : 'student';
  const trialEndTs = makeSevenDayTrialEndTimestamp();
  const writePayload = {
    uid: input.uid,
    email: verifiedNormalizedEmail,
    displayName: input.displayName.trim().slice(0, 80) || 'Usuário AlfaMundo',
    accountRole: resolvedRole,
    linkedStudentId: '',
    linkedTeacherId: '',
    trialStartedAt: serverTimestamp(),
    trialEndsAt: trialEndTs,
    subscriptionStatus: resolvedRole === 'teacher' ? 'active' : 'trialing',
    subscriptionPlan: resolvedRole === 'teacher' ? 'docente_isento' : MONTHLY_PLAN_CODE,
    childOnboardingDone:
      resolvedRole === 'teacher' ? true : Boolean(input.initialOnboardingDone),
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(ref, writePayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `userProfiles/${input.uid}`);
  }

  const profile: UserAccountProfile = {
    uid: input.uid,
    email: verifiedNormalizedEmail,
    displayName: writePayload.displayName,
    accountRole: resolvedRole,
    linkedStudentId: '',
    linkedTeacherId: '',
    trialStartedAt: now,
    trialEndsAt: trialEndTs.toDate().toISOString(),
    subscriptionStatus: resolvedRole === 'teacher' ? 'active' : 'trialing',
    subscriptionPlan: writePayload.subscriptionPlan,
    childOnboardingDone: writePayload.childOnboardingDone,
    createdAt: now,
    updatedAt: now,
  };

  return { profile, teacherDenied };
}

export async function completeChildOnboardingInCloud(uid: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'userProfiles', uid), {
      childOnboardingDone: true,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `userProfiles/${uid}`);
  }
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

// ============================================================================
// Seeds Idempotentes: Catálogo BNCC 1º Ano & Bancos de Leitura (7 categorias)
// ============================================================================

export async function ensureSystemSeedsInCloud(): Promise<{
  bnccSeeded: number;
  banksSeeded: number;
}> {
  let bnccSeeded = 0;
  let banksSeeded = 0;

  try {
    const existingBncc = await getDocs(collection(db, 'bnccSkills'));
    const existingCodes = new Set(existingBncc.docs.map((d) => d.id));
    const missingSkills = BNCC_SKILLS_1ANO_SEED.filter((s) => !existingCodes.has(s.code));

    if (missingSkills.length > 0) {
      const batch = writeBatch(db);
      missingSkills.forEach((skill) => {
        batch.set(doc(db, 'bnccSkills', skill.code), skill);
      });
      await batch.commit();
      bnccSeeded = missingSkills.length;
    }
  } catch {
    // Fallback local permanece ativo mesmo se o seed não rodar
  }

  try {
    const existingBanks = await getDocs(
      query(collection(db, 'readingBanks'), where('ownerId', '==', 'system'))
    );
    const existingById = new Map(
      existingBanks.docs.map((d) => [d.id, d.data() as ReadingBank])
    );
    const missingBanks = READING_BANKS_SEED.filter((b) => !existingById.has(b.id));
    const outdatedBanks = READING_BANKS_SEED.filter((b) => {
      const current = existingById.get(b.id);
      return current && (!Array.isArray(current.items) || current.items.length !== b.items.length);
    });

    for (const bank of missingBanks) {
      try {
        await setDoc(doc(db, 'readingBanks', bank.id), bank);
        banksSeeded += 1;
      } catch {
        // Continua sem bloquear os demais bancos
      }
    }
    for (const bank of outdatedBanks) {
      try {
        await updateDoc(doc(db, 'readingBanks', bank.id), {
          name: bank.name,
          bnccCodes: bank.bnccCodes,
          items: bank.items,
          updatedAt: bank.updatedAt,
        });
        banksSeeded += 1;
      } catch {
        // Continua sem bloquear os demais bancos
      }
    }
  } catch {
    // Fallback local permanece ativo mesmo se o seed não rodar
  }

  return { bnccSeeded, banksSeeded };
}

export function subscribeBnccSkills(onData: (skills: BnccSkill[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'bnccSkills'),
    (snap) => {
      if (snap.empty) {
        onData(BNCC_SKILLS_1ANO_SEED);
        return;
      }
      const items = snap.docs.map((d) => d.data() as BnccSkill);
      items.sort((a, b) => a.order - b.order);
      onData(items);
    },
    () => {
      onData(BNCC_SKILLS_1ANO_SEED);
    }
  );
}

export function subscribeReadingBanks(
  teacherOwnerId: string | null,
  onData: (banks: ReadingBank[]) => void
): Unsubscribe {
  const seedById = new Map(READING_BANKS_SEED.map((b) => [b.id, b]));
  let systemBanks: ReadingBank[] = READING_BANKS_SEED;
  let teacherBanks: ReadingBank[] = [];

  const emitMerged = () => {
    const map = new Map<string, ReadingBank>();
    systemBanks.forEach((b) => map.set(b.id, b));
    teacherBanks.forEach((b) => map.set(b.id, b));
    const merged = Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR')
    );
    onData(merged);
  };

  const unsubSystem = onSnapshot(
    query(collection(db, 'readingBanks'), where('ownerId', '==', 'system')),
    (snap) => {
      if (snap.empty) {
        systemBanks = READING_BANKS_SEED;
      } else {
        const cloudById = new Map<string, ReadingBank>();
        snap.docs.forEach((d) => {
          const cloudBank = { ...(d.data() as Omit<ReadingBank, 'id'>), id: d.id };
          const localSeed = seedById.get(d.id);
          if (localSeed && cloudBank.items.length !== localSeed.items.length) {
            cloudById.set(d.id, { ...cloudBank, items: localSeed.items, name: localSeed.name });
          } else {
            cloudById.set(d.id, cloudBank);
          }
        });
        READING_BANKS_SEED.forEach((seed) => {
          if (!cloudById.has(seed.id)) cloudById.set(seed.id, seed);
        });
        systemBanks = Array.from(cloudById.values());
      }
      emitMerged();
    },
    () => {
      systemBanks = READING_BANKS_SEED;
      emitMerged();
    }
  );

  let unsubTeacher: Unsubscribe | null = null;
  if (teacherOwnerId) {
    unsubTeacher = onSnapshot(
      query(collection(db, 'readingBanks'), where('ownerId', '==', teacherOwnerId)),
      (snap) => {
        teacherBanks = snap.docs.map((d) => ({
          ...(d.data() as Omit<ReadingBank, 'id'>),
          id: d.id,
        }));
        emitMerged();
      },
      () => {
        teacherBanks = [];
        emitMerged();
      }
    );
  }

  return () => {
    unsubSystem();
    unsubTeacher?.();
  };
}

const OFFICIAL_BNCC_SET = new Set(BNCC_SKILLS_1ANO_SEED.map((s) => s.code));

function sanitizeSafeKey(raw: string, fallbackPrefix: string, idx: number): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 48);
  return cleaned || `${fallbackPrefix}_${idx + 1}`;
}

function sanitizeReadingBankItems(items: ReadingBankItem[]): ReadingBankItem[] {
  return items
    .map((item, idx) => {
      const text = item.text.trim().slice(0, 300);
      if (!text) return null;
      const safeId = sanitizeSafeKey(item.id || `item_${idx + 1}`, 'item', idx);
      const safePromptKey = sanitizeSafeKey(
        item.promptKey || `bank_item_${safeId}`,
        'bank_item',
        idx
      );
      const clean: ReadingBankItem = {
        id: safeId,
        text,
        promptKey: safePromptKey,
      };
      if (item.syllables && item.syllables.trim()) {
        clean.syllables = item.syllables.trim().slice(0, 80);
      }
      if (item.genre && item.genre.trim()) {
        clean.genre = item.genre.trim().slice(0, 40);
      }
      return clean;
    })
    .filter((x): x is ReadingBankItem => x !== null)
    .slice(0, 10);
}

function sanitizeBnccCodes(codes: string[]): string[] {
  const valid = Array.from(new Set(codes.filter((c) => OFFICIAL_BNCC_SET.has(c)))).slice(0, 17);
  return valid.length > 0 ? valid : ['EF12LP01'];
}

export async function createReadingBankInCloud(
  ownerId: string,
  input: {
    name: string;
    category: ReadingBankCategory;
    bnccCodes: string[];
    items: ReadingBankItem[];
    active?: boolean;
  }
): Promise<string> {
  const cleanItems = sanitizeReadingBankItems(input.items);
  if (cleanItems.length === 0) {
    throw new Error('Adicione pelo menos 1 palavra, frase ou texto ao banco.');
  }
  const cleanName = input.name.trim().slice(0, 100);
  if (cleanName.length < 2) {
    throw new Error('Informe um nome com pelo menos 2 caracteres para o banco.');
  }

  const now = new Date().toISOString();
  const bankId = `bank_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const payload: ReadingBank = {
    id: bankId,
    ownerId,
    isSystemSeed: false,
    name: cleanName,
    category: input.category,
    bnccCodes: sanitizeBnccCodes(input.bnccCodes),
    items: cleanItems,
    active: input.active !== false,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, 'readingBanks', bankId), payload);
    return bankId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `readingBanks/${bankId}`);
  }
}

export async function updateReadingBankInCloud(
  bankId: string,
  input: {
    name: string;
    category: ReadingBankCategory;
    bnccCodes: string[];
    items: ReadingBankItem[];
    active: boolean;
  }
): Promise<void> {
  const cleanItems = sanitizeReadingBankItems(input.items);
  if (cleanItems.length === 0) {
    throw new Error('O banco precisa ter pelo menos 1 item.');
  }
  const cleanName = input.name.trim().slice(0, 100);
  if (cleanName.length < 2) {
    throw new Error('Informe um nome com pelo menos 2 caracteres.');
  }

  try {
    await updateDoc(doc(db, 'readingBanks', bankId), {
      name: cleanName,
      category: input.category,
      bnccCodes: sanitizeBnccCodes(input.bnccCodes),
      items: cleanItems,
      active: Boolean(input.active),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `readingBanks/${bankId}`);
  }
}

export async function toggleReadingBankActiveInCloud(
  bankId: string,
  active: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'readingBanks', bankId), {
      active: Boolean(active),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `readingBanks/${bankId}`);
  }
}

export async function deleteReadingBankInCloud(bankId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'readingBanks', bankId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `readingBanks/${bankId}`);
  }
}

// ============================================================================
// Equipe Docente Autorizada
// ============================================================================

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

// ============================================================================
// Estudantes & Registros Pedagógicos
// ============================================================================

function hydrateStudent(id: string, raw: Partial<StudentProfile>, fallbackEmail = ''): StudentProfile {
  return {
    ...(raw as Omit<StudentProfile, 'id'>),
    id,
    parentUid: raw.parentUid || '',
    createdByRole: raw.createdByRole || (raw.parentUid ? 'parent' : 'teacher'),
    familyEmail: raw.familyEmail || fallbackEmail,
    turno: raw.turno || '',
  };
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
    phase: LiteracyPhase;
    createdByRole: StudentCreatorRole;
    parentUid?: string;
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
    parentUid: input.createdByRole === 'parent' ? input.parentUid || ownerId : '',
    createdByRole: input.createdByRole,
    familyEmail: normalizeEmail(input.familyEmail),
    name: input.name.trim().slice(0, 60),
    turma: input.turma.trim().slice(0, 40) || '1º Ano A',
    turno: (input.turno || '') as SchoolShift,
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

  try {
    const ref = await addDoc(collection(db, 'students'), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'students');
  }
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
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  }

  for (let i = 0; i < pendingDeletes.length; i += 5) {
    const batch = writeBatch(db);
    pendingDeletes.slice(i, i + 5).forEach((ref) => batch.delete(ref));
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

function sanitizeDateInput(raw: string): string {
  const trimmed = raw.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : '';
}

function sanitizeLinkedBankIds(ids: string[]): string[] {
  return Array.from(
    new Set(
      ids
        .map((id) => id.trim())
        .filter((id) => /^[a-zA-Z0-9_-]{1,80}$/.test(id))
    )
  ).slice(0, 12);
}

export function subscribePedagogicalPlans(
  ownerId: string,
  onData: (plans: PedagogicalPlan[]) => void
): Unsubscribe {
  const q = query(collection(db, 'pedagogicalPlans'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const list: PedagogicalPlan[] = snap.docs.map((d) => {
        const data = d.data() as Omit<PedagogicalPlan, 'id'>;
        return {
          ...data,
          id: d.id,
          bnccCodes: Array.isArray(data.bnccCodes) ? data.bnccCodes : [],
          linkedBankIds: Array.isArray(data.linkedBankIds) ? data.linkedBankIds : [],
          visibleToParents: Boolean(data.visibleToParents),
          familyGuidance: typeof data.familyGuidance === 'string' ? data.familyGuidance : '',
        };
      });
      list.sort((a, b) => {
        if (a.bimester !== b.bimester) return a.bimester - b.bimester;
        if (a.startDate && b.startDate && a.startDate !== b.startDate) {
          return a.startDate.localeCompare(b.startDate);
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      });
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'pedagogicalPlans')
  );
}

export interface PedagogicalPlanInput {
  scope: PedagogicalPlanScope;
  title: string;
  bimester: 0 | BimesterNumber;
  periodLabel: string;
  startDate: string;
  endDate: string;
  bnccCodes: string[];
  objectives: string;
  activities: string;
  linkedBankIds: string[];
  resourcesNotes: string;
  notes: string;
  visibleToParents?: boolean;
  familyGuidance?: string;
  status: PedagogicalPlanStatus;
}

async function syncSharedParentPlanMirror(
  planId: string,
  ownerId: string,
  payload: {
    scope: PedagogicalPlanScope;
    title: string;
    bimester: 0 | BimesterNumber;
    periodLabel: string;
    startDate: string;
    endDate: string;
    bnccCodes: string[];
    objectives: string;
    visibleToParents: boolean;
    familyGuidance: string;
    status: PedagogicalPlanStatus;
    updatedAt: string;
  }
): Promise<void> {
  const sharedRef = doc(db, 'sharedParentPlans', planId);
  if (payload.visibleToParents && payload.scope !== 'anual' && payload.bimester >= 1) {
    // Strictly sanitized projection: NEVER includes private `notes` or internal teacher remarks
    await setDoc(sharedRef, {
      ownerId,
      scope: payload.scope,
      title: payload.title,
      bimester: payload.bimester,
      periodLabel: payload.periodLabel,
      startDate: payload.startDate,
      endDate: payload.endDate,
      bnccCodes: payload.bnccCodes,
      objectives: payload.objectives,
      familyGuidance: payload.familyGuidance,
      status: payload.status,
      updatedAt: payload.updatedAt,
    });
  } else {
    try {
      await deleteDoc(sharedRef);
    } catch {
      // Ignore if mirror didn't exist
    }
  }
}

export async function createPedagogicalPlanInCloud(
  ownerId: string,
  input: PedagogicalPlanInput
): Promise<string> {
  const now = new Date().toISOString();
  const safeStart = sanitizeDateInput(input.startDate);
  const safeEndRaw = sanitizeDateInput(input.endDate);
  const safeEnd = safeStart && safeEndRaw && safeStart > safeEndRaw ? safeStart : safeEndRaw;
  const normalizedBimester: 0 | BimesterNumber =
    input.scope === 'anual' ? 0 : input.bimester === 0 ? 1 : input.bimester;
  const visibleToParents = input.scope !== 'anual' && Boolean(input.visibleToParents);
  const familyGuidance = input.scope !== 'anual' ? (input.familyGuidance || '').trim().slice(0, 800) : '';

  const payload = {
    ownerId,
    scope: input.scope,
    title: input.title.trim().slice(0, 120) || 'Plano Pedagógico 1º Ano',
    bimester: normalizedBimester,
    periodLabel: input.periodLabel.trim().slice(0, 60) || 'Período Letivo',
    startDate: safeStart,
    endDate: safeEnd,
    bnccCodes: sanitizeBnccCodes(input.bnccCodes),
    objectives: input.objectives.trim().slice(0, 1000),
    activities: input.activities.trim().slice(0, 1200),
    linkedBankIds: sanitizeLinkedBankIds(input.linkedBankIds),
    resourcesNotes: input.resourcesNotes.trim().slice(0, 500),
    notes: input.notes.trim().slice(0, 800),
    visibleToParents,
    familyGuidance,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const ref = await addDoc(collection(db, 'pedagogicalPlans'), payload);
    await syncSharedParentPlanMirror(ref.id, ownerId, payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'pedagogicalPlans');
  }
}

export async function updatePedagogicalPlanInCloud(
  ownerId: string,
  planId: string,
  input: PedagogicalPlanInput
): Promise<void> {
  const now = new Date().toISOString();
  const safeStart = sanitizeDateInput(input.startDate);
  const safeEndRaw = sanitizeDateInput(input.endDate);
  const safeEnd = safeStart && safeEndRaw && safeStart > safeEndRaw ? safeStart : safeEndRaw;
  const normalizedBimester: 0 | BimesterNumber =
    input.scope === 'anual' ? 0 : input.bimester === 0 ? 1 : input.bimester;
  const visibleToParents = input.scope !== 'anual' && Boolean(input.visibleToParents);
  const familyGuidance = input.scope !== 'anual' ? (input.familyGuidance || '').trim().slice(0, 800) : '';

  const payload = {
    scope: input.scope,
    title: input.title.trim().slice(0, 120) || 'Plano Pedagógico 1º Ano',
    bimester: normalizedBimester,
    periodLabel: input.periodLabel.trim().slice(0, 60) || 'Período Letivo',
    startDate: safeStart,
    endDate: safeEnd,
    bnccCodes: sanitizeBnccCodes(input.bnccCodes),
    objectives: input.objectives.trim().slice(0, 1000),
    activities: input.activities.trim().slice(0, 1200),
    linkedBankIds: sanitizeLinkedBankIds(input.linkedBankIds),
    resourcesNotes: input.resourcesNotes.trim().slice(0, 500),
    notes: input.notes.trim().slice(0, 800),
    visibleToParents,
    familyGuidance,
    status: input.status,
    updatedAt: now,
  };

  try {
    await updateDoc(doc(db, 'pedagogicalPlans', planId), payload);
    await syncSharedParentPlanMirror(planId, ownerId, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `pedagogicalPlans/${planId}`);
  }
}

export async function deletePedagogicalPlanInCloud(planId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'pedagogicalPlans', planId));
    try {
      await deleteDoc(doc(db, 'sharedParentPlans', planId));
    } catch {
      // Ignore if mirror didn't exist
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `pedagogicalPlans/${planId}`);
  }
}

// =========================================================================
// ETAPA 1 & 2: Plan Attachments (chunked up to 5 MB) & Sanitized Parent Sharing
// =========================================================================

export function subscribePlanAttachments(
  ownerId: string,
  onData: (attachments: PedagogicalPlanAttachment[]) => void
): Unsubscribe {
  const q = query(collection(db, 'pedagogicalPlanAttachments'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const list: PedagogicalPlanAttachment[] = snap.docs.map((d) => {
        const data = d.data() as Omit<PedagogicalPlanAttachment, 'id'>;
        return {
          ...data,
          id: d.id,
          bnccCodes: Array.isArray(data.bnccCodes) ? data.bnccCodes : [],
          visibleToParents: Boolean(data.visibleToParents),
          familyGuidance: typeof data.familyGuidance === 'string' ? data.familyGuidance : '',
        };
      });
      list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'pedagogicalPlanAttachments')
  );
}

export function subscribeSharedParentPlans(
  teacherOwnerId: string,
  onData: (plans: SharedParentPlan[]) => void,
  onError?: () => void
): Unsubscribe {
  const q = query(collection(db, 'sharedParentPlans'), where('ownerId', '==', teacherOwnerId));
  return onSnapshot(
    q,
    (snap) => {
      const list: SharedParentPlan[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<SharedParentPlan, 'id'>),
        id: d.id,
      }));
      list.sort((a, b) => {
        if (a.bimester !== b.bimester) return a.bimester - b.bimester;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
      onData(list);
    },
    () => {
      onData([]);
      onError?.();
    }
  );
}

export function subscribeSharedParentAttachments(
  teacherOwnerId: string,
  onData: (attachments: SharedParentAttachment[]) => void,
  onError?: () => void
): Unsubscribe {
  const q = query(
    collection(db, 'sharedParentAttachments'),
    where('ownerId', '==', teacherOwnerId)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: SharedParentAttachment[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<SharedParentAttachment, 'id'>),
        id: d.id,
      }));
      list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(list);
    },
    () => {
      onData([]);
      onError?.();
    }
  );
}

const MAX_CHUNK_OPS_PER_BATCH = 5;

async function writeChunksBatch(
  collectionName: 'pedagogicalPlanFileChunks' | 'sharedParentFileChunks',
  ownerId: string,
  attachmentId: string,
  chunks: string[],
  previousChunkCount: number,
  now: string
): Promise<void> {
  const ops: Array<
    | { kind: 'set'; idx: number; data: string }
    | { kind: 'delete'; idx: number }
  > = [];
  chunks.forEach((data, idx) => {
    ops.push({ kind: 'set', idx, data });
  });
  for (let i = chunks.length; i < previousChunkCount; i += 1) {
    ops.push({ kind: 'delete', idx: i });
  }
  for (let start = 0; start < ops.length; start += MAX_CHUNK_OPS_PER_BATCH) {
    const batch = writeBatch(db);
    ops.slice(start, start + MAX_CHUNK_OPS_PER_BATCH).forEach((op) => {
      const chunkRef = doc(db, collectionName, `${attachmentId}_${op.idx}`);
      if (op.kind === 'set') {
        batch.set(chunkRef, {
          ownerId,
          attachmentId,
          chunkIndex: op.idx,
          data: op.data,
          createdAt: now,
        });
      } else {
        batch.delete(chunkRef);
      }
    });
    await batch.commit();
  }
}

async function deleteChunksBatch(
  collectionName: 'pedagogicalPlanFileChunks' | 'sharedParentFileChunks',
  attachmentId: string,
  chunkCount: number
): Promise<void> {
  if (chunkCount <= 0) return;
  for (let start = 0; start < chunkCount; start += MAX_CHUNK_OPS_PER_BATCH) {
    const batch = writeBatch(db);
    const end = Math.min(chunkCount, start + MAX_CHUNK_OPS_PER_BATCH);
    for (let i = start; i < end; i += 1) {
      batch.delete(doc(db, collectionName, `${attachmentId}_${i}`));
    }
    await batch.commit();
  }
}

export async function loadPlanAttachmentChunksFromCloud(
  collectionName: 'pedagogicalPlanFileChunks' | 'sharedParentFileChunks',
  attachmentId: string,
  expectedChunks: number
): Promise<string[]> {
  const results: string[] = [];
  for (let i = 0; i < expectedChunks; i += 1) {
    const snap = await getDoc(doc(db, collectionName, `${attachmentId}_${i}`));
    if (!snap.exists()) {
      throw new Error('Parte do arquivo não foi encontrada no armazenamento.');
    }
    const data = snap.data() as { data?: string };
    results.push(typeof data.data === 'string' ? data.data : '');
  }
  return results;
}

export async function createPlanAttachmentInCloud(
  ownerId: string,
  input: {
    planId: string;
    scope: PedagogicalPlanScope;
    schoolYear: number;
    bimester: 0 | BimesterNumber;
    weekLabel: string;
    turma: string;
    title: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    chunks: string[];
    bnccCodes: string[];
    internalNotes: string;
    visibleToParents: boolean;
    familyGuidance: string;
  }
): Promise<string> {
  const now = new Date().toISOString();
  const normalizedBimester: 0 | BimesterNumber =
    input.scope === 'anual' ? 0 : input.bimester === 0 ? 1 : input.bimester;
  const visibleToParents = input.scope !== 'anual' && Boolean(input.visibleToParents);
  const familyGuidance = input.scope !== 'anual' ? input.familyGuidance.trim().slice(0, 800) : '';
  const cleanBncc = Array.from(
    new Set(input.bnccCodes.filter((c) => OFFICIAL_BNCC_SET.has(c)))
  ).slice(0, 17);

  const metaPayload = {
    ownerId,
    planId: input.planId.trim().slice(0, 80),
    scope: input.scope,
    schoolYear: Math.max(2024, Math.min(2035, Math.floor(input.schoolYear))),
    bimester: normalizedBimester,
    weekLabel: input.scope === 'semanal' ? input.weekLabel.trim().slice(0, 60) : '',
    turma: input.turma.trim().slice(0, 40) || '1º Ano A',
    title: input.title.trim().slice(0, 120) || 'Documento Pedagógico',
    fileName: input.fileName.trim().slice(0, 140) || 'documento.pdf',
    mimeType: input.mimeType,
    sizeBytes: Math.max(1, Math.min(5 * 1024 * 1024, Math.floor(input.sizeBytes))),
    chunkCount: input.chunks.length,
    bnccCodes: cleanBncc,
    internalNotes: input.internalNotes.trim().slice(0, 800),
    visibleToParents,
    familyGuidance,
    version: 1,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const ref = await addDoc(collection(db, 'pedagogicalPlanAttachments'), metaPayload);
    await writeChunksBatch('pedagogicalPlanFileChunks', ownerId, ref.id, input.chunks, 0, now);

    if (visibleToParents && input.scope !== 'anual' && normalizedBimester >= 1) {
      await setDoc(doc(db, 'sharedParentAttachments', ref.id), {
        ownerId,
        planId: metaPayload.planId,
        scope: input.scope,
        schoolYear: metaPayload.schoolYear,
        bimester: normalizedBimester,
        weekLabel: metaPayload.weekLabel,
        turma: metaPayload.turma,
        title: metaPayload.title,
        fileName: metaPayload.fileName,
        mimeType: metaPayload.mimeType,
        sizeBytes: metaPayload.sizeBytes,
        chunkCount: metaPayload.chunkCount,
        bnccCodes: metaPayload.bnccCodes,
        familyGuidance: metaPayload.familyGuidance,
        version: 1,
        updatedAt: now,
      });
      await writeChunksBatch('sharedParentFileChunks', ownerId, ref.id, input.chunks, 0, now);
    }

    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'pedagogicalPlanAttachments');
  }
}

export async function replacePlanAttachmentFileInCloud(
  ownerId: string,
  attachment: PedagogicalPlanAttachment,
  input: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    chunks: string[];
  }
): Promise<void> {
  const now = new Date().toISOString();
  const nextVersion = Math.min(100, (attachment.version || 1) + 1);
  const safeFileName = input.fileName.trim().slice(0, 140) || attachment.fileName;
  const safeSize = Math.max(1, Math.min(5 * 1024 * 1024, Math.floor(input.sizeBytes)));

  try {
    await writeChunksBatch(
      'pedagogicalPlanFileChunks',
      ownerId,
      attachment.id,
      input.chunks,
      attachment.chunkCount,
      now
    );
    await updateDoc(doc(db, 'pedagogicalPlanAttachments', attachment.id), {
      fileName: safeFileName,
      mimeType: input.mimeType,
      sizeBytes: safeSize,
      chunkCount: input.chunks.length,
      version: nextVersion,
      updatedAt: now,
    });

    if (attachment.visibleToParents && attachment.scope !== 'anual' && attachment.bimester >= 1) {
      await writeChunksBatch(
        'sharedParentFileChunks',
        ownerId,
        attachment.id,
        input.chunks,
        attachment.chunkCount,
        now
      );
      await setDoc(doc(db, 'sharedParentAttachments', attachment.id), {
        ownerId,
        planId: attachment.planId,
        scope: attachment.scope,
        schoolYear: attachment.schoolYear,
        bimester: attachment.bimester,
        weekLabel: attachment.weekLabel,
        turma: attachment.turma,
        title: attachment.title,
        fileName: safeFileName,
        mimeType: input.mimeType,
        sizeBytes: safeSize,
        chunkCount: input.chunks.length,
        bnccCodes: attachment.bnccCodes,
        familyGuidance: attachment.familyGuidance || '',
        version: nextVersion,
        updatedAt: now,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `pedagogicalPlanAttachments/${attachment.id}`);
  }
}

export async function updatePlanAttachmentSharingInCloud(
  ownerId: string,
  attachment: PedagogicalPlanAttachment,
  input: { visibleToParents: boolean; familyGuidance: string }
): Promise<void> {
  const now = new Date().toISOString();
  const visible = attachment.scope !== 'anual' && Boolean(input.visibleToParents);
  const guidance = attachment.scope !== 'anual' ? input.familyGuidance.trim().slice(0, 800) : '';

  try {
    await updateDoc(doc(db, 'pedagogicalPlanAttachments', attachment.id), {
      visibleToParents: visible,
      familyGuidance: guidance,
      updatedAt: now,
    });

    if (visible && attachment.scope !== 'anual' && attachment.bimester >= 1) {
      const chunks = await loadPlanAttachmentChunksFromCloud(
        'pedagogicalPlanFileChunks',
        attachment.id,
        attachment.chunkCount
      );
      await writeChunksBatch('sharedParentFileChunks', ownerId, attachment.id, chunks, 0, now);
      await setDoc(doc(db, 'sharedParentAttachments', attachment.id), {
        ownerId,
        planId: attachment.planId,
        scope: attachment.scope,
        schoolYear: attachment.schoolYear,
        bimester: attachment.bimester,
        weekLabel: attachment.weekLabel,
        turma: attachment.turma,
        title: attachment.title,
        fileName: attachment.fileName,
        mimeType: attachment.mimeType,
        sizeBytes: attachment.sizeBytes,
        chunkCount: attachment.chunkCount,
        bnccCodes: attachment.bnccCodes,
        familyGuidance: guidance,
        version: attachment.version,
        updatedAt: now,
      });
    } else {
      try {
        await deleteDoc(doc(db, 'sharedParentAttachments', attachment.id));
      } catch {
        // Ignore if not shared previously
      }
      try {
        await deleteChunksBatch('sharedParentFileChunks', attachment.id, attachment.chunkCount);
      } catch {
        // Ignore
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `pedagogicalPlanAttachments/${attachment.id}`);
  }
}

export async function deletePlanAttachmentInCloud(
  attachment: PedagogicalPlanAttachment
): Promise<void> {
  try {
    await deleteChunksBatch('pedagogicalPlanFileChunks', attachment.id, attachment.chunkCount);
    await deleteDoc(doc(db, 'pedagogicalPlanAttachments', attachment.id));
    try {
      await deleteChunksBatch('sharedParentFileChunks', attachment.id, attachment.chunkCount);
      await deleteDoc(doc(db, 'sharedParentAttachments', attachment.id));
    } catch {
      // Ignore if not mirrored
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `pedagogicalPlanAttachments/${attachment.id}`);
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

export async function batchCreateStudentsInCloud(
  ownerId: string,
  input: {
    rawNames: string;
    turma: string;
    turno?: SchoolShift;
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
      phase: input.phase,
      createdByRole: 'teacher',
      parentUid: '',
      familyEmail: '',
    });
    createdIds.push(id);
  }
  return createdIds;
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


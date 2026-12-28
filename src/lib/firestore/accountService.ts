import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { MONTHLY_PLAN_CODE, TRIAL_DURATION_DAYS } from "../subscription";
import type {
  AccountRole,
  AuthorizedTeacher,
  UserAccountProfile,
} from "../../types/alfamundo";
import { BOOTSTRAPPED_ADMIN_EMAIL, normalizeEmail, toIsoString } from "./shared";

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

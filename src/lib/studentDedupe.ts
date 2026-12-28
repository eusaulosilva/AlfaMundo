import type { StudentProfile } from '../types/alfamundo';

/**
 * Normalizes a child's name for accent-, case-, and whitespace-insensitive comparison.
 */
export function normalizeStudentName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function isUnusedHomeProfile(student: StudentProfile, userUid: string): boolean {
  return (
    student.ownerId === userUid &&
    student.parentUid === userUid &&
    student.createdByRole === 'parent' &&
    student.totalStarsEarned <= 5 &&
    student.badges.length === 0
  );
}

/**
 * Picks the canonical winning profile between two records representing the same child:
 * 1. Teacher-linked classroom profile always beats parent-only home profile.
 * 2. Higher totalStarsEarned beats lower (never hide earned progress).
 * 3. Direct teacher-created record beats class-code `join_...` record when tied.
 * 4. Earlier createdAt wins as deterministic tie-breaker.
 */
function compareStudentPriority(a: StudentProfile, b: StudentProfile, userUid: string): number {
  const aLinked = a.ownerId !== userUid ? 0 : 1;
  const bLinked = b.ownerId !== userUid ? 0 : 1;
  if (aLinked !== bLinked) return aLinked - bLinked;

  if (a.totalStarsEarned !== b.totalStarsEarned) {
    return b.totalStarsEarned - a.totalStarsEarned;
  }

  const aJoin = a.id.startsWith('join_') ? 1 : 0;
  const bJoin = b.id.startsWith('join_') ? 1 : 0;
  if (aJoin !== bJoin) return aJoin - bJoin;

  return (a.createdAt || '').localeCompare(b.createdAt || '');
}

export interface DeduplicatedFamilyStudents {
  students: StudentProfile[];
  /** Unused parent-owned home duplicates safe to delete automatically in Firestore. */
  redundantHomeIds: string[];
}

/**
 * Deduplicates redundant student profiles returned for a family account:
 * - Collapses same-name duplicates (teacher classroom profile vs parent home profile,
 *   or manual teacher profile vs class-code `join_...` profile).
 * - Collapses an unused single-word/prefix parent home profile (e.g. "João") when
 *   there is an unambiguous teacher-linked classroom profile ("João da Silva").
 * - Always preserves genuine siblings with distinct names (e.g. "João" and "Maria",
 *   or twins "João Pedro" and "João Lucas").
 */
export function deduplicateFamilyStudents(
  rawStudents: StudentProfile[],
  userUid: string
): DeduplicatedFamilyStudents {
  const byId = new Map<string, StudentProfile>();
  rawStudents.forEach((s) => {
    if (!byId.has(s.id)) byId.set(s.id, s);
  });
  const unique = Array.from(byId.values());
  if (unique.length <= 1) {
    return { students: unique, redundantHomeIds: [] };
  }

  const redundantHomeIds = new Set<string>();
  const byNormName = new Map<string, StudentProfile[]>();

  unique.forEach((student) => {
    const key = normalizeStudentName(student.name) || `__id_${student.id}`;
    const list = byNormName.get(key) || [];
    list.push(student);
    byNormName.set(key, list);
  });

  const winners: StudentProfile[] = [];
  byNormName.forEach((group) => {
    const sorted = [...group].sort((a, b) => compareStudentPriority(a, b, userUid));
    const winner = sorted[0];
    winners.push(winner);

    const hasTeacherWinner = winner.ownerId !== userUid;
    for (let i = 1; i < sorted.length; i += 1) {
      const loser = sorted[i];
      if (isUnusedHomeProfile(loser, userUid) && (hasTeacherWinner || loser.ownerId === userUid)) {
        redundantHomeIds.add(loser.id);
      }
    }
  });

  // Second pass: collapse an unused short-name home profile (e.g. "João") when there is
  // exactly ONE teacher-linked classroom student starting with that exact prefix ("João da Silva")
  const teacherWinners = winners.filter((s) => s.ownerId !== userUid);
  const finalStudents = winners.filter((student) => {
    if (!isUnusedHomeProfile(student, userUid) || teacherWinners.length === 0) {
      return true;
    }
    const homeNorm = normalizeStudentName(student.name);
    if (!homeNorm) return true;

    const prefixMatches = teacherWinners.filter((t) => {
      const tNorm = normalizeStudentName(t.name);
      return tNorm.startsWith(`${homeNorm} `) || homeNorm.startsWith(`${tNorm} `);
    });

    if (prefixMatches.length === 1) {
      redundantHomeIds.add(student.id);
      return false;
    }
    return true;
  });

  finalStudents.sort((a, b) => {
    const aLinked = a.ownerId !== userUid ? 0 : 1;
    const bLinked = b.ownerId !== userUid ? 0 : 1;
    if (aLinked !== bLinked) return aLinked - bLinked;
    return a.name.localeCompare(b.name, 'pt-BR');
  });

  return {
    students: finalStudents,
    redundantHomeIds: Array.from(redundantHomeIds),
  };
}

/**
 * Finds an existing teacher-linked student matching the child's name (exact normalized match
 * or unambiguous word-prefix match) so signup/onboarding/class-code join never creates a duplicate.
 */
export function findMatchingClassroomStudent(
  students: StudentProfile[],
  childName: string,
  teacherOwnerId?: string
): StudentProfile | undefined {
  const candidates = teacherOwnerId
    ? students.filter((s) => s.ownerId === teacherOwnerId)
    : students;
  if (candidates.length === 0) return undefined;

  const targetNorm = normalizeStudentName(childName);
  if (!targetNorm) return candidates[0];

  const exact = candidates.filter((s) => normalizeStudentName(s.name) === targetNorm);
  if (exact.length > 0) {
    return exact.sort((a, b) => {
      const aJoin = a.id.startsWith('join_') ? 1 : 0;
      const bJoin = b.id.startsWith('join_') ? 1 : 0;
      if (aJoin !== bJoin) return aJoin - bJoin;
      return b.totalStarsEarned - a.totalStarsEarned;
    })[0];
  }

  const prefixMatches = candidates.filter((s) => {
    const sNorm = normalizeStudentName(s.name);
    return sNorm.startsWith(`${targetNorm} `) || targetNorm.startsWith(`${sNorm} `);
  });
  if (prefixMatches.length === 1) {
    return prefixMatches[0];
  }

  return undefined;
}

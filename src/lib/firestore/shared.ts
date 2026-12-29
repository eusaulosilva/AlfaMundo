import { BNCC_SKILLS_1ANO_SEED } from "../../data/bnccCatalog";
import { CATALOGO_BNCC, isValidGradeYear } from "../../data/pedagogicalCatalog";
import type { EnrollmentStatus, GradeYear, StudentProfile } from "../../types/alfamundo";

export const BOOTSTRAPPED_ADMIN_EMAIL = "saulo.oliveira209939@gmail.com";

export function normalizeEmail(email: string | null | undefined): string {
  return (email || "").trim().toLowerCase();
}

export function toIsoString(val: unknown, fallbackIso: string): string {
  if (typeof val === "string" && val.length > 0) return val;
  if (val && typeof val === "object" && "toDate" in val && typeof (val as { toDate: () => Date }).toDate === "function") {
    try {
      return (val as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return fallbackIso;
    }
  }
  return fallbackIso;
}

export const OFFICIAL_BNCC_SET = new Set([
  ...BNCC_SKILLS_1ANO_SEED.map((s) => s.code),
  ...CATALOGO_BNCC.map((s) => s.codigo),
]);

export function sanitizeBnccCodes(codes: string[]): string[] {
  const valid = Array.from(new Set(codes.filter((c) => OFFICIAL_BNCC_SET.has(c)))).slice(0, 17);
  return valid.length > 0 ? valid : ["EF12LP01"];
}

export function inferGradeYearFromTurma(turma: string | undefined): GradeYear {
  if (!turma) return 1;
  const match = /(?:^|\s)([1-5])\s*[º°oO]/.exec(turma) || /^([1-5])/.exec(turma.trim());
  if (match) {
    const num = Number(match[1]);
    if (isValidGradeYear(num)) return num;
  }
  return 1;
}

const VALID_ENROLLMENT_STATUSES: ReadonlySet<EnrollmentStatus> = new Set([
  "none",
  "pending",
  "approved",
  "rejected",
  "removed",
]);

export function hydrateStudent(
  id: string,
  raw: Partial<StudentProfile>,
  fallbackEmail = ""
): StudentProfile {
  const createdByRole = raw.createdByRole || (raw.parentUid ? "parent" : "teacher");
  const gradeYear: GradeYear = isValidGradeYear(raw.gradeYear)
    ? raw.gradeYear
    : inferGradeYearFromTurma(raw.turma);
  // Alunos legados criados por professor (sem o campo enrollmentStatus) são automaticamente
  // tratados como 'approved' no 1º ano (ou ano inferido da turma), garantindo zero perda de acesso.
  const enrollmentStatus: EnrollmentStatus =
    raw.enrollmentStatus && VALID_ENROLLMENT_STATUSES.has(raw.enrollmentStatus)
      ? raw.enrollmentStatus
      : createdByRole === "teacher"
        ? "approved"
        : "none";

  return {
    ...(raw as Omit<StudentProfile, "id">),
    id,
    parentUid: raw.parentUid || "",
    createdByRole,
    familyEmail: raw.familyEmail || fallbackEmail,
    turno: raw.turno || "",
    gradeYear,
    enrollmentStatus,
  };
}

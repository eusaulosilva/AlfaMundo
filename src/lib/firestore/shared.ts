import { BNCC_SKILLS_1ANO_SEED } from "../../data/bnccCatalog";
import type { StudentProfile } from "../../types/alfamundo";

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

export const OFFICIAL_BNCC_SET = new Set(BNCC_SKILLS_1ANO_SEED.map((s) => s.code));

export function sanitizeBnccCodes(codes: string[]): string[] {
  const valid = Array.from(new Set(codes.filter((c) => OFFICIAL_BNCC_SET.has(c)))).slice(0, 17);
  return valid.length > 0 ? valid : ["EF12LP01"];
}

export function hydrateStudent(
  id: string,
  raw: Partial<StudentProfile>,
  fallbackEmail = ""
): StudentProfile {
  return {
    ...(raw as Omit<StudentProfile, "id">),
    id,
    parentUid: raw.parentUid || "",
    createdByRole: raw.createdByRole || (raw.parentUid ? "parent" : "teacher"),
    familyEmail: raw.familyEmail || fallbackEmail,
    turno: raw.turno || "",
  };
}

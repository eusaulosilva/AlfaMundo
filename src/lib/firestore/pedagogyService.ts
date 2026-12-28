import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { BNCC_SKILLS_1ANO_SEED } from "../../data/bnccCatalog";
import { READING_BANKS_SEED } from "../../data/readingBanksSeed";
import { db, handleFirestoreError, OperationType } from "../firebase";
import type {
  BnccSkill,
  ReadingBank,
  ReadingBankCategory,
  ReadingBankItem,
} from "../../types/alfamundo";
import { sanitizeBnccCodes } from "./shared";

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

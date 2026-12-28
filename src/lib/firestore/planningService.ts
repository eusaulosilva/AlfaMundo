import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import type {
  BimesterNumber,
  PedagogicalPlan,
  PedagogicalPlanAttachment,
  PedagogicalPlanScope,
  PedagogicalPlanStatus,
  SharedParentAttachment,
  SharedParentPlan,
} from "../../types/alfamundo";
import { OFFICIAL_BNCC_SET, sanitizeBnccCodes } from "./shared";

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

export const MAX_PLAN_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB
export const PLAN_CHUNK_BASE64_SIZE = 480_000; // ~480 KB per Firestore chunk (< 1 MB doc limit)
export const MAX_PLAN_CHUNK_COUNT = 15;

export const ALLOWED_PLAN_FILE_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export type AllowedPlanMimeType = (typeof ALLOWED_PLAN_FILE_MIMES)[number];

const EXTENSION_TO_MIME: Record<string, AllowedPlanMimeType> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

export const PLAN_FILE_ACCEPT_ATTR =
  '.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,image/png,image/jpeg,image/webp';

export function resolveAllowedPlanMime(file: File): AllowedPlanMimeType | null {
  const mime = (file.type || '').toLowerCase().trim();
  if ((ALLOWED_PLAN_FILE_MIMES as readonly string[]).includes(mime)) {
    return mime as AllowedPlanMimeType;
  }
  const lowerName = file.name.toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  if (dotIdx >= 0) {
    const ext = lowerName.slice(dotIdx);
    if (EXTENSION_TO_MIME[ext]) {
      return EXTENSION_TO_MIME[ext];
    }
  }
  return null;
}

export function validatePlanFile(
  file: File
): { ok: true; mimeType: AllowedPlanMimeType } | { ok: false; error: string } {
  if (!file || file.size <= 0) {
    return { ok: false, error: 'O arquivo selecionado está vazio.' };
  }
  if (file.size > MAX_PLAN_ATTACHMENT_BYTES) {
    return {
      ok: false,
      error: `Arquivo muito grande (${formatFileSize(file.size)}). O tamanho máximo permitido é 5 MB.`,
    };
  }
  const mimeType = resolveAllowedPlanMime(file);
  if (!mimeType) {
    return {
      ok: false,
      error:
        'Formato não suportado. Envie arquivos PDF, Word (.doc/.docx), Excel (.xls/.xlsx) ou imagens (.png, .jpg, .webp).',
    };
  }
  return { ok: true, mimeType };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isPreviewablePlanMime(mimeType: string): 'pdf' | 'image' | null {
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType.startsWith('image/')) return 'image';
  return null;
}

export function getPlanFileBadge(mimeType: string): { label: string; emoji: string; color: string } {
  if (mimeType === 'application/pdf') {
    return { label: 'PDF', emoji: '📄', color: 'bg-rose-100 text-rose-900 border-rose-200' };
  }
  if (mimeType.includes('word')) {
    return { label: 'Word', emoji: '📝', color: 'bg-sky-100 text-sky-900 border-sky-200' };
  }
  if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) {
    return { label: 'Excel', emoji: '📊', color: 'bg-emerald-100 text-emerald-900 border-emerald-200' };
  }
  if (mimeType.startsWith('image/')) {
    return { label: 'Imagem', emoji: '🖼️', color: 'bg-amber-100 text-amber-950 border-amber-200' };
  }
  return { label: 'Arquivo', emoji: '📎', color: 'bg-slate-100 text-slate-800 border-slate-200' };
}

export async function encodeFileToBase64Chunks(file: File): Promise<string[]> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const sliceLen = 0x8000;
  for (let i = 0; i < bytes.length; i += sliceLen) {
    binary += String.fromCharCode(...bytes.subarray(i, i + sliceLen));
  }
  const base64 = btoa(binary);
  const chunks: string[] = [];
  for (let offset = 0; offset < base64.length; offset += PLAN_CHUNK_BASE64_SIZE) {
    chunks.push(base64.slice(offset, offset + PLAN_CHUNK_BASE64_SIZE));
  }
  if (chunks.length === 0 || chunks.length > MAX_PLAN_CHUNK_COUNT) {
    throw new Error('Arquivo excede o limite de armazenamento suportado (máx. 5 MB).');
  }
  return chunks;
}

export function decodeBase64ChunksToBlob(chunks: string[], mimeType: string): Blob {
  const base64 = chunks.join('');
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'application/octet-stream' });
}

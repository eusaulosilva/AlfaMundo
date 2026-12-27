import { useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  FileUp,
  Globe2,
  Lock,
  Paperclip,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  decodeBase64ChunksToBlob,
  encodeFileToBase64Chunks,
  formatFileSize,
  getPlanFileBadge,
  isPreviewablePlanMime,
  PLAN_FILE_ACCEPT_ATTR,
  validatePlanFile,
} from '../lib/planAttachmentCodec';
import { formatFriendlyError } from '../lib/literacyFormat';
import type {
  BimesterNumber,
  BnccSkill,
  PedagogicalPlanAttachment,
  PedagogicalPlanScope,
} from '../types/alfamundo';

export interface PlanAttachmentUploadPayload {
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

interface PlanAttachmentsManagerProps {
  activeScope: PedagogicalPlanScope;
  bnccSkills: BnccSkill[];
  attachments: PedagogicalPlanAttachment[];
  availableTurmas: string[];
  onUploadAttachment: (payload: PlanAttachmentUploadPayload) => Promise<void>;
  onReplaceAttachmentFile: (
    attachment: PedagogicalPlanAttachment,
    input: { fileName: string; mimeType: string; sizeBytes: number; chunks: string[] }
  ) => Promise<void>;
  onUpdateAttachmentSharing: (
    attachment: PedagogicalPlanAttachment,
    input: { visibleToParents: boolean; familyGuidance: string }
  ) => Promise<void>;
  onDeleteAttachment: (attachment: PedagogicalPlanAttachment) => Promise<void>;
  onLoadAttachmentChunks: (attachmentId: string, expectedChunks: number) => Promise<string[]>;
}

export function PlanAttachmentsManager({
  activeScope,
  bnccSkills,
  attachments,
  availableTurmas,
  onUploadAttachment,
  onReplaceAttachmentFile,
  onUpdateAttachmentSharing,
  onDeleteAttachment,
  onLoadAttachmentChunks,
}: PlanAttachmentsManagerProps) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [schoolYear, setSchoolYear] = useState<number>(new Date().getFullYear());
  const [bimester, setBimester] = useState<BimesterNumber>(1);
  const [weekLabel, setWeekLabel] = useState('');
  const [turma, setTurma] = useState<string>(availableTurmas[0] || '1º Ano A');
  const [bnccCodes, setBnccCodes] = useState<string[]>(['EF01LP01', 'EF01LP05']);
  const [internalNotes, setInternalNotes] = useState('');
  const [visibleToParents, setVisibleToParents] = useState(false);
  const [familyGuidance, setFamilyGuidance] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [sharingEditId, setSharingEditId] = useState<string | null>(null);
  const [sharingGuidanceDraft, setSharingGuidanceDraft] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Preview modal state
  const [previewData, setPreviewData] = useState<{
    attachment: PedagogicalPlanAttachment;
    objectUrl: string;
    kind: 'pdf' | 'image';
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const replacingTargetRef = useRef<PedagogicalPlanAttachment | null>(null);

  const scopeAttachments = useMemo(
    () => attachments.filter((a) => a.scope === activeScope),
    [attachments, activeScope]
  );

  const scopeLabel =
    activeScope === 'anual'
      ? 'Planejamento Anual'
      : activeScope === 'bimestral'
        ? 'Planejamento Bimestral'
        : 'Planejamento Semanal';

  const canShareWithParents = activeScope === 'bimestral' || activeScope === 'semanal';

  const closePreview = () => {
    if (previewData?.objectUrl) {
      URL.revokeObjectURL(previewData.objectUrl);
    }
    setPreviewData(null);
  };

  const handleFilePick = (file: File | null) => {
    setErrorMsg(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const validation = validatePlanFile(file);
    if (!validation.ok) {
      setErrorMsg(validation.error);
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!title.trim()) {
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      setTitle(cleanName.slice(0, 120));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);

    if (!selectedFile) {
      setErrorMsg('Selecione um arquivo (.pdf, .doc, .docx, .xls, .xlsx ou imagem) antes de enviar.');
      return;
    }
    const validation = validatePlanFile(selectedFile);
    if (!validation.ok) {
      setErrorMsg(validation.error);
      return;
    }
    if (title.trim().length < 2) {
      setErrorMsg('Informe um título com pelo menos 2 caracteres.');
      return;
    }

    setUploading(true);
    try {
      const chunks = await encodeFileToBase64Chunks(selectedFile);
      await onUploadAttachment({
        planId: '',
        scope: activeScope,
        schoolYear: Math.max(2024, Math.min(2035, Math.floor(schoolYear || new Date().getFullYear()))),
        bimester: activeScope === 'anual' ? 0 : bimester,
        weekLabel: activeScope === 'semanal' ? weekLabel.trim().slice(0, 60) : '',
        turma: turma.trim().slice(0, 40) || '1º Ano A',
        title: title.trim().slice(0, 120),
        fileName: selectedFile.name.slice(0, 140),
        mimeType: validation.mimeType,
        sizeBytes: selectedFile.size,
        chunks,
        bnccCodes,
        internalNotes: internalNotes.trim().slice(0, 800),
        visibleToParents: canShareWithParents ? visibleToParents : false,
        familyGuidance: canShareWithParents ? familyGuidance.trim().slice(0, 800) : '',
      });

      setTitle('');
      setWeekLabel('');
      setInternalNotes('');
      setVisibleToParents(false);
      setFamilyGuidance('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setUploadOpen(false);
      setNotice('Arquivo salvo com sucesso no planejamento!');
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível enviar o arquivo agora. Verifique o tamanho (máx. 5 MB) e tente novamente.'
        )
      );
    } finally {
      setUploading(false);
    }
  };

  const handleTriggerReplace = (att: PedagogicalPlanAttachment) => {
    replacingTargetRef.current = att;
    if (replaceInputRef.current) {
      replaceInputRef.current.value = '';
      replaceInputRef.current.click();
    }
  };

  const handleReplaceFileChosen = async (file: File | null) => {
    const target = replacingTargetRef.current;
    replacingTargetRef.current = null;
    if (!file || !target) return;

    setErrorMsg(null);
    setNotice(null);
    const validation = validatePlanFile(file);
    if (!validation.ok) {
      setErrorMsg(validation.error);
      return;
    }

    setBusyId(target.id);
    try {
      const chunks = await encodeFileToBase64Chunks(file);
      await onReplaceAttachmentFile(target, {
        fileName: file.name.slice(0, 140),
        mimeType: validation.mimeType,
        sizeBytes: file.size,
        chunks,
      });
      setNotice(`Arquivo "${target.title}" atualizado para a versão v${target.version + 1}!`);
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível substituir o arquivo.'
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const handlePreview = async (att: PedagogicalPlanAttachment) => {
    const kind = isPreviewablePlanMime(att.mimeType);
    if (!kind) return;
    setBusyId(att.id);
    setErrorMsg(null);
    try {
      const chunks = await onLoadAttachmentChunks(att.id, att.chunkCount);
      const blob = decodeBase64ChunksToBlob(chunks, att.mimeType);
      const objectUrl = URL.createObjectURL(blob);
      setPreviewData({ attachment: att, objectUrl, kind });
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível abrir a pré-visualização deste arquivo.'
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDownload = async (att: PedagogicalPlanAttachment) => {
    setBusyId(att.id);
    setErrorMsg(null);
    try {
      const chunks = await onLoadAttachmentChunks(att.id, att.chunkCount);
      const blob = decodeBase64ChunksToBlob(chunks, att.mimeType);
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = att.fileName || `${att.title}.bin`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15_000);
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível baixar este arquivo.'
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleParentShare = async (
    att: PedagogicalPlanAttachment,
    nextVisible: boolean,
    guidance?: string
  ) => {
    setBusyId(att.id);
    setErrorMsg(null);
    try {
      await onUpdateAttachmentSharing(att, {
        visibleToParents: nextVisible,
        familyGuidance: guidance !== undefined ? guidance : att.familyGuidance,
      });
      setSharingEditId(null);
      setNotice(
        nextVisible
          ? `"${att.title}" agora está compartilhado na Área dos Pais (somente leitura).`
          : `"${att.title}" foi definido como privado (visível apenas para a professora).`
      );
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível atualizar o compartilhamento deste arquivo.'
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      {/* Hidden file input for "Substituir versão" */}
      <input
        ref={replaceInputRef}
        type="file"
        accept={PLAN_FILE_ACCEPT_ATTR}
        className="hidden"
        onChange={(e) => void handleReplaceFileChosen(e.target.files?.[0] || null)}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h4 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 sm:text-lg">
            <Paperclip className="h-5 w-5 text-indigo-600" />
            Documentos e Arquivos — {scopeLabel} ({scopeAttachments.length})
          </h4>
          <p className="mt-0.5 text-xs font-semibold text-slate-600">
            Suba seu arquivo pronto em <strong>PDF, Word, Excel ou imagem</strong> (até 5 MB) com
            pré-visualização, download e controle de versão.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setUploadOpen((v) => !v);
            setErrorMsg(null);
          }}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-2xl border-2 border-indigo-300 bg-indigo-50 px-4 py-2 text-xs font-extrabold text-indigo-950 transition hover:bg-indigo-100"
        >
          <Upload className="h-4 w-4" />
          {uploadOpen ? 'Fechar envio' : `Anexar arquivo (${scopeLabel})`}
        </button>
      </div>

      {notice && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-extrabold text-emerald-950">
          <span>✅ {notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded-lg px-2 py-0.5 hover:bg-emerald-100"
          >
            Fechar
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-2 overflow-hidden rounded-2xl border-2 border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-900"
        >
          <span className="min-w-0 break-words">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="shrink-0 rounded-lg px-2 py-0.5 hover:bg-rose-100"
          >
            Fechar
          </button>
        </div>
      )}

      {uploadOpen && (
        <form
          onSubmit={(e) => void handleUploadSubmit(e)}
          className="mt-4 space-y-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-4"
        >
          {/* File Dropzone */}
          <div className="rounded-2xl border-2 border-dashed border-indigo-300 bg-white p-4 text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept={PLAN_FILE_ACCEPT_ATTR}
              onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
              className="hidden"
              id="plan-file-upload-input"
            />
            <label
              htmlFor="plan-file-upload-input"
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5"
            >
              <FileUp className="h-7 w-7 text-indigo-600" />
              <span className="text-xs font-extrabold text-slate-900 sm:text-sm">
                {selectedFile
                  ? `Arquivo selecionado: ${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                  : 'Toque aqui para escolher um arquivo (.pdf, .doc, .docx, .xls, .xlsx, .png, .jpg)'}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Tamanho máximo: 5 MB • Armazenamento seguro na nuvem
              </span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-slate-700">
                Título do Documento *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  activeScope === 'anual'
                    ? 'Ex.: Planejamento Anual 1º Ano — 2026'
                    : activeScope === 'bimestral'
                      ? 'Ex.: Cronograma 1º Bimestre — Língua Portuguesa'
                      : 'Ex.: Roteiro Semanal — Semana 04'
                }
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700">Ano Letivo</label>
              <input
                type="number"
                min={2024}
                max={2035}
                value={schoolYear}
                onChange={(e) => setSchoolYear(Number(e.target.value) || new Date().getFullYear())}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700">Turma</label>
              <input
                type="text"
                maxLength={40}
                value={turma}
                onChange={(e) => setTurma(e.target.value)}
                placeholder="1º Ano A"
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          {activeScope !== 'anual' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-extrabold text-slate-700">Bimestre</label>
                <select
                  value={bimester}
                  onChange={(e) => setBimester(Number(e.target.value) as BimesterNumber)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                >
                  <option value={1}>1º Bimestre</option>
                  <option value={2}>2º Bimestre</option>
                  <option value={3}>3º Bimestre</option>
                  <option value={4}>4º Bimestre</option>
                </select>
              </div>
              {activeScope === 'semanal' && (
                <div>
                  <label className="block text-xs font-extrabold text-slate-700">
                    Semana / Datas
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={weekLabel}
                    onChange={(e) => setWeekLabel(e.target.value)}
                    placeholder="Ex.: Semana 04 (10/03 a 14/03)"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                  />
                </div>
              )}
            </div>
          )}

          {/* Compact BNCC skill chips */}
          <div>
            <p className="text-xs font-extrabold text-slate-700">
              Habilidades BNCC relacionadas ({bnccCodes.length})
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {bnccSkills.map((sk) => {
                const selected = bnccCodes.includes(sk.code);
                return (
                  <button
                    key={sk.code}
                    type="button"
                    title={`${sk.code}: ${sk.description}`}
                    onClick={() =>
                      setBnccCodes((prev) =>
                        prev.includes(sk.code)
                          ? prev.filter((c) => c !== sk.code)
                          : [...prev, sk.code]
                      )
                    }
                    className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold transition ${
                      selected
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    {sk.code}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700">
              Observações internas da professora (nunca exibidas aos pais)
            </label>
            <textarea
              rows={2}
              maxLength={800}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Anotações pedagógicas internas, adaptações ou referências de sala..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            />
          </div>

          {/* Optional parent sharing toggle ONLY for Bimestral & Semanal */}
          {canShareWithParents && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-extrabold text-emerald-950">
                <input
                  type="checkbox"
                  checked={visibleToParents}
                  onChange={(e) => setVisibleToParents(e.target.checked)}
                  className="h-4 w-4 rounded border-emerald-400 text-emerald-600"
                />
                <span>Compartilhar este arquivo na Área dos Pais (somente leitura)</span>
              </label>
              {visibleToParents && (
                <div>
                  <label className="block text-[11px] font-extrabold text-emerald-900">
                    Orientações para a família (como apoiar em casa)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={800}
                    value={familyGuidance}
                    onChange={(e) => setFamilyGuidance(e.target.value)}
                    placeholder="Ex.: Leia junto com a criança 5 minutinhos por dia apontando cada palavra da esquerda para a direita."
                    className="mt-1 w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold"
                  />
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              {uploading ? 'Enviando arquivo...' : 'Enviar e Salvar Arquivo'}
            </button>
          </div>
        </form>
      )}

      {/* Attachments List */}
      {scopeAttachments.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center text-xs font-semibold text-slate-500">
          Nenhum arquivo anexado em <strong>{scopeLabel}</strong> ainda. Clique em{' '}
          <strong>"Anexar arquivo"</strong> para subir PDF, Word, Excel ou imagem.
        </div>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {scopeAttachments.map((att) => {
            const badge = getPlanFileBadge(att.mimeType);
            const previewKind = isPreviewablePlanMime(att.mimeType);
            const isBusy = busyId === att.id;

            return (
              <div
                key={att.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-extrabold ${badge.color}`}
                      >
                        {badge.emoji} {badge.label}
                      </span>
                      <span className="rounded-lg bg-white px-2 py-0.5 text-[10px] font-extrabold text-slate-700 shadow-2xs">
                        v{att.version} • {formatFileSize(att.sizeBytes)}
                      </span>
                      <span className="rounded-lg bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 shadow-2xs">
                        {att.schoolYear} • {att.turma}
                      </span>
                      {att.bimester > 0 && (
                        <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          {att.bimester}º Bim
                        </span>
                      )}
                    </div>

                    {canShareWithParents && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          att.visibleToParents
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {att.visibleToParents ? (
                          <>
                            <Globe2 className="h-3 w-3" /> Visível aos pais
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> Privado
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <div>
                    <h5 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                      {att.title}
                    </h5>
                    <p className="truncate text-[11px] font-semibold text-slate-500">
                      {att.fileName}
                      {att.weekLabel ? ` • ${att.weekLabel}` : ''} • Enviado em{' '}
                      {new Date(att.updatedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>

                  {att.bnccCodes.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {att.bnccCodes.map((code) => (
                        <span
                          key={code}
                          className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-900"
                        >
                          {code}
                        </span>
                      ))}
                    </div>
                  )}

                  {att.internalNotes && (
                    <p className="rounded-xl bg-white px-3 py-2 text-[11px] font-semibold text-slate-600">
                      <strong className="text-slate-800">Nota interna:</strong> {att.internalNotes}
                    </p>
                  )}

                  {canShareWithParents && att.visibleToParents && att.familyGuidance && (
                    <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] font-semibold text-emerald-950">
                      <strong>Orientações p/ família:</strong> {att.familyGuidance}
                    </p>
                  )}

                  {/* Inline edit family guidance */}
                  {canShareWithParents && sharingEditId === att.id && (
                    <div className="space-y-2 rounded-xl border border-emerald-300 bg-white p-3">
                      <label className="block text-[11px] font-extrabold text-emerald-950">
                        Orientações para a família (aparece na Área dos Pais)
                      </label>
                      <textarea
                        rows={2}
                        maxLength={800}
                        value={sharingGuidanceDraft}
                        onChange={(e) => setSharingGuidanceDraft(e.target.value)}
                        placeholder="Dicas simples para os pais apoiarem a criança em casa..."
                        className="w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSharingEditId(null)}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleToggleParentShare(att, true, sharingGuidanceDraft)
                          }
                          className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                        >
                          Salvar e Compartilhar
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-200/80 pt-3">
                  {previewKind && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handlePreview(att)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Visualizar
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDownload(att)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1 text-[11px] font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Baixar
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTriggerReplace(att)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1 text-[11px] font-extrabold text-slate-700 hover:bg-amber-50 hover:text-amber-900 disabled:opacity-60"
                    title="Substituir por uma nova versão do arquivo"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Substituir
                  </button>

                  {canShareWithParents && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        if (att.visibleToParents) {
                          void handleToggleParentShare(att, false);
                        } else {
                          setSharingGuidanceDraft(att.familyGuidance || '');
                          setSharingEditId(att.id);
                        }
                      }}
                      className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl border px-3 py-1 text-[11px] font-extrabold transition ${
                        att.visibleToParents
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-900'
                      }`}
                    >
                      {att.visibleToParents ? (
                        <>
                          <Lock className="h-3.5 w-3.5" /> Tornar privado
                        </>
                      ) : (
                        <>
                          <Globe2 className="h-3.5 w-3.5" /> Compartilhar c/ pais
                        </>
                      )}
                    </button>
                  )}

                  {confirmDeleteId === att.id ? (
                    <div className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-2 py-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          setBusyId(att.id);
                          try {
                            await onDeleteAttachment(att);
                            setConfirmDeleteId(null);
                            setNotice('Arquivo removido do planejamento e do armazenamento.');
                          } catch (err) {
                            setErrorMsg(
                              formatFriendlyError(
                                err instanceof Error ? err.message : '',
                                'Erro ao excluir arquivo.'
                              )
                            );
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="rounded-lg bg-rose-600 px-2 py-0.5 text-[11px] font-extrabold text-white"
                      >
                        Excluir
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg px-2 py-0.5 text-[11px] font-bold text-slate-600"
                      >
                        Não
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(att.id)}
                      className="ml-auto min-h-[34px] rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Excluir arquivo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inline PDF / Image Preview Modal */}
      {previewData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Pré-visualização: ${previewData.attachment.title}`}
        >
          <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <h5 className="truncate font-display text-base font-bold text-slate-900">
                  {previewData.attachment.title}
                </h5>
                <p className="truncate text-[11px] font-semibold text-slate-500">
                  {previewData.attachment.fileName} • v{previewData.attachment.version}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewData.objectUrl}
                  download={previewData.attachment.fileName}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-indigo-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar
                </a>
                <button
                  type="button"
                  onClick={closePreview}
                  className="rounded-xl border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-100"
                  aria-label="Fechar pré-visualização"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-3 sm:p-4">
              {previewData.kind === 'pdf' ? (
                <iframe
                  src={previewData.objectUrl}
                  title={previewData.attachment.title}
                  className="h-[72dvh] w-full rounded-2xl border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={previewData.objectUrl}
                  alt={previewData.attachment.title}
                  className="mx-auto max-h-[72dvh] rounded-2xl object-contain shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

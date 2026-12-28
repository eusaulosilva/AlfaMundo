import { useEffect, useState } from 'react';
import { Check, Copy, Edit3, KeyRound, Pause, Play, Plus, Share2, Trash2 } from 'lucide-react';
import { formatFriendlyError } from '../lib/literacyFormat';
import type { ClassCode, SchoolShift } from '../types/alfamundo';

interface ClassCodeManagerProps {
  classCodes: ClassCode[];
  turmaSuggestions: string[];
  teacherName: string;
  onCreateCode: (input: { teacherName: string; turma: string; turno: SchoolShift }) => Promise<string>;
  onUpdateTeacherName?: (code: string, teacherName: string) => Promise<void>;
  onToggleActive: (code: string, active: boolean) => Promise<void>;
  onDeleteCode: (code: string) => Promise<void>;
}

/**
 * Gerador e gestor de Códigos da Turma no Painel da Professora.
 * Permite aos pais vincular o filho à turma em 1 toque sem risco de erro de digitação de e-mail.
 */
export function ClassCodeManager({
  classCodes,
  turmaSuggestions,
  teacherName,
  onCreateCode,
  onUpdateTeacherName,
  onToggleActive,
  onDeleteCode,
}: ClassCodeManagerProps) {
  const [turma, setTurma] = useState(turmaSuggestions[0] || '1º Ano A');
  const [turno, setTurno] = useState<SchoolShift>('Manhã');
  const [teacherLabel, setTeacherLabel] = useState(teacherName || 'Professora Kátia Valeria Rocha');
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editingTeacherName, setEditingTeacherName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (teacherName) {
      setTeacherLabel(teacherName);
    }
  }, [teacherName]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turma.trim()) return;
    setBusy(true);
    setNotice(null);
    try {
      const resolvedLabel = teacherLabel.trim() || teacherName || 'Professora Kátia Valeria Rocha';
      const code = await onCreateCode({
        teacherName: resolvedLabel,
        turma: turma.trim(),
        turno,
      });
      setNotice({
        type: 'ok',
        text: `Código ${code} gerado para ${turma.trim()} (${resolvedLabel})! Compartilhe com as famílias.`,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível gerar o código da turma.'),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTeacherEdit = async (code: string) => {
    if (!onUpdateTeacherName || !editingTeacherName.trim()) return;
    setSavingEdit(true);
    setNotice(null);
    try {
      await onUpdateTeacherName(code, editingTeacherName.trim());
      setEditingCode(null);
      setNotice({
        type: 'ok',
        text: `Nome da professora atualizado no código ${code} para "${editingTeacherName.trim()}"!`,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível atualizar o nome da professora.'),
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const copyText = async (text: string, kind: 'code' | 'invite', id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === 'code') {
        setCopiedCode(id);
        window.setTimeout(() => setCopiedCode(null), 2000);
      } else {
        setCopiedInvite(id);
        window.setTimeout(() => setCopiedInvite(null), 2500);
      }
    } catch {
      setNotice({ type: 'ok', text: `Copie manualmente: ${text}` });
    }
  };

  const buildParentInvite = (c: ClassCode) => {
    const appUrl =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://alfamundo.cloud.run';
    return `Olá, família! 🦉✨ Para acompanhar a alfabetização da turma ${c.turma}${
      c.turno ? ` (${c.turno})` : ''
    } com ${c.teacherName || teacherName} no AlfaMundo, acesse ${appUrl}, entre na Área do Estudante & Pais e informe o Código da Turma: ${c.code}`;
  };

  return (
    <section className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/70 p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-extrabold text-indigo-900">
            <KeyRound className="h-3.5 w-3.5" />
            Vínculo Rápido por Código da Turma
          </span>
          <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
            Códigos de Convite para as Famílias
          </h3>
          <p className="text-xs font-semibold text-slate-600">
            Os pais digitam o código na Área dos Pais e o aluno já entra vinculado à sua turma, com
            acesso às suas gravações de voz, bimestres liberados e acompanhamentos compartilhados.
          </p>
        </div>
      </div>

      {notice && (
        <div
          role={notice.type === 'err' ? 'alert' : 'status'}
          className={`mt-3 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${
            notice.type === 'err'
              ? 'border-rose-300 bg-rose-50 text-rose-900'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900'
          }`}
        >
          {notice.text}
        </div>
      )}

      <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-extrabold text-slate-700">Turma</label>
          <input
            type="text"
            value={turma}
            onChange={(e) => setTurma(e.target.value)}
            maxLength={40}
            required
            placeholder="Ex.: 1º Ano A"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-extrabold text-slate-700">
            Nome da Professora (exibido aos pais)
          </label>
          <input
            type="text"
            value={teacherLabel}
            onChange={(e) => setTeacherLabel(e.target.value)}
            maxLength={80}
            required
            placeholder="Ex.: Professora Kátia Valeria Rocha"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-extrabold text-slate-700">Turno</label>
          <select
            value={turno}
            onChange={(e) => setTurno(e.target.value as SchoolShift)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
          >
            <option value="Manhã">Manhã</option>
            <option value="Tarde">Tarde</option>
            <option value="Integral">Integral</option>
            <option value="">Não informado</option>
          </select>
        </div>
        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{busy ? 'Gerando...' : 'Gerar'}</span>
          </button>
        </div>
      </form>

      {classCodes.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-indigo-200 bg-white/80 px-4 py-4 text-center text-xs font-semibold text-slate-500">
          Nenhum código gerado ainda. Crie um código acima para enviar no grupo de pais da turma.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {classCodes.map((c) => (
            <div
              key={c.code}
              className={`rounded-2xl border-2 p-3.5 transition ${
                c.active
                  ? 'border-indigo-200 bg-white'
                  : 'border-slate-200 bg-slate-50/90 opacity-80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-base font-black tracking-wider text-indigo-900">
                    {c.code}
                  </span>
                  <p className="text-[11px] font-bold text-slate-600">
                    {c.turma}
                    {c.turno ? ` • ${c.turno}` : ''}
                  </p>
                  <p className="text-[11px] font-semibold text-indigo-800">
                    👩‍🏫 {c.teacherName || teacherName}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    c.active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {c.active ? 'Ativo' : 'Pausado'}
                </span>
              </div>

              {editingCode === c.code && onUpdateTeacherName && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-2">
                  <input
                    type="text"
                    value={editingTeacherName}
                    onChange={(e) => setEditingTeacherName(e.target.value)}
                    maxLength={80}
                    placeholder="Nome da Professora"
                    className="min-w-0 flex-1 rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900"
                  />
                  <button
                    type="button"
                    disabled={savingEdit}
                    onClick={() => void handleSaveTeacherEdit(c.code)}
                    className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {savingEdit ? 'Salvando...' : 'Salvar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCode(null)}
                    className="rounded-lg bg-white px-2 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => void copyText(c.code, 'code', c.code)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-extrabold text-indigo-900 hover:bg-indigo-100"
                >
                  {copiedCode === c.code ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedCode === c.code ? 'Copiado!' : 'Copiar Código'}
                </button>
                <button
                  type="button"
                  onClick={() => void copyText(buildParentInvite(c), 'invite', c.code)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-900 hover:bg-emerald-100"
                >
                  {copiedInvite === c.code ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                  {copiedInvite === c.code ? 'Convite copiado!' : 'Copiar convite WhatsApp'}
                </button>
                {onUpdateTeacherName && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCode(c.code);
                      setEditingTeacherName(
                        c.teacherName && c.teacherName !== 'Saulo Silva'
                          ? c.teacherName
                          : teacherName || 'Professora Kátia Valeria Rocha'
                      );
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-900 hover:bg-amber-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Editar profª
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void onToggleActive(c.code, !c.active)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-slate-700 hover:bg-slate-100"
                >
                  {c.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {c.active ? 'Pausar' : 'Reativar'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Remover o código ${c.code} da turma ${c.turma}?`)) {
                      void onDeleteCode(c.code);
                    }
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-extrabold text-rose-800 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

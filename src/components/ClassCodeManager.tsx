import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  KeyRound,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
} from 'lucide-react';
import { ALL_GRADE_YEARS } from '../data/pedagogicalCatalog';
import { formatFriendlyError } from '../lib/literacyFormat';
import type { ClassCode, GradeYear, SchoolShift } from '../types/alfamundo';

interface ClassCodeManagerProps {
  classCodes: ClassCode[];
  turmaSuggestions: string[];
  teacherName: string;
  onCreateCode: (input: {
    teacherName: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    schoolYear: number;
  }) => Promise<string>;
  onRegenerateCode?: (code: ClassCode) => Promise<string>;
  onUpdateTeacherName?: (code: string, teacherName: string) => Promise<void>;
  onToggleActive: (code: string, active: boolean) => Promise<void>;
  onDeleteCode: (code: string) => Promise<void>;
}

/**
 * Gerador e gestor de Códigos da Turma (1º ao 5º ano) no Painel da Professora.
 * Os pais digitam o código na Área dos Pais para solicitar matrícula, que entra como
 * pendente até a aprovação docente.
 */
export function ClassCodeManager({
  classCodes,
  turmaSuggestions,
  teacherName,
  onCreateCode,
  onRegenerateCode,
  onUpdateTeacherName,
  onToggleActive,
  onDeleteCode,
}: ClassCodeManagerProps) {
  const currentYear = new Date().getFullYear();
  const [gradeYear, setGradeYear] = useState<GradeYear>(1);
  const [schoolYear, setSchoolYear] = useState<number>(currentYear);
  const [turma, setTurma] = useState(turmaSuggestions[0] || '1º Ano A');
  const [turno, setTurno] = useState<SchoolShift>('Manhã');
  const [teacherLabel, setTeacherLabel] = useState(teacherName || 'Professora Kátia Valeria Rocha');
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editingTeacherName, setEditingTeacherName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [regeneratingCode, setRegeneratingCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (teacherName) {
      setTeacherLabel(teacherName);
    }
  }, [teacherName]);

  const handleGradeChange = (nextGrade: GradeYear) => {
    setGradeYear(nextGrade);
    // Se o nome da turma segue o padrão "Xº Ano ...", atualiza automaticamente o ano no prefixo
    if (/^[1-5]º Ano/i.test(turma.trim())) {
      setTurma(turma.trim().replace(/^[1-5]º Ano/i, `${nextGrade}º Ano`));
    } else if (!turma.trim()) {
      setTurma(`${nextGrade}º Ano A`);
    }
  };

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
        gradeYear,
        schoolYear,
      });
      setNotice({
        type: 'ok',
        text: `Código ${code} gerado para ${turma.trim()} (${gradeYear}º ano • ${schoolYear})! Compartilhe com as famílias e aprove as solicitações na fila abaixo.`,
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

  const handleRegenerate = async (c: ClassCode) => {
    if (!onRegenerateCode) return;
    if (
      !window.confirm(
        `Gerar um novo código para ${c.turma} (${c.gradeYear || 1}º ano)? O código anterior (${c.code}) será pausado para novas solicitações.`
      )
    ) {
      return;
    }
    setRegeneratingCode(c.code);
    setNotice(null);
    try {
      const newCode = await onRegenerateCode(c);
      setNotice({
        type: 'ok',
        text: `Novo código ${newCode} gerado para ${c.turma}! O código anterior (${c.code}) foi pausado.`,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível regenerar o código da turma.'),
      });
    } finally {
      setRegeneratingCode(null);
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
    return `Olá, família! 🦉✨ Para solicitar a matrícula na turma ${c.turma} (${c.gradeYear || 1}º ano${
      c.turno ? ` • ${c.turno}` : ''
    }) com ${c.teacherName || teacherName} no AlfaMundo, acesse ${appUrl}, entre na Área do Estudante & Pais e informe o Código da Turma: ${c.code}`;
  };

  return (
    <section className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/70 p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-extrabold text-indigo-900">
            <KeyRound className="h-3.5 w-3.5" />
            Cadastro de Turmas (1º ao 5º ano) & Códigos de Convite
          </span>
          <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
            Códigos de Convite com Aprovação Docente
          </h3>
          <p className="text-xs font-semibold text-slate-600">
            Crie turmas do 1º ao 5º ano e compartilhe o código. As famílias enviam a solicitação,
            mas o conteúdo só é liberado após sua aprovação no painel (exclusivamente para o ano
            escolar da turma).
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
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-extrabold text-slate-700">
            Ano Escolar
          </label>
          <select
            value={gradeYear}
            onChange={(e) => handleGradeChange(Number(e.target.value) as GradeYear)}
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-extrabold text-indigo-900"
          >
            {ALL_GRADE_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}º Ano
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <label className="mb-1 block text-[11px] font-extrabold text-slate-700">Turma</label>
          <input
            type="text"
            value={turma}
            onChange={(e) => setTurma(e.target.value)}
            maxLength={40}
            required
            placeholder={`Ex.: ${gradeYear}º Ano A`}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="mb-1 block text-[11px] font-extrabold text-slate-700">
            Nome da Professora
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
          <label className="mb-1 block text-[11px] font-extrabold text-slate-700">Turno / Ano</label>
          <div className="flex gap-1.5">
            <select
              value={turno}
              onChange={(e) => setTurno(e.target.value as SchoolShift)}
              className="w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold text-slate-900"
            >
              <option value="Manhã">Manhã</option>
              <option value="Tarde">Tarde</option>
              <option value="Integral">Integral</option>
              <option value="">—</option>
            </select>
            <input
              type="number"
              min={2024}
              max={2035}
              value={schoolYear}
              onChange={(e) => setSchoolYear(Number(e.target.value) || currentYear)}
              aria-label="Ano letivo"
              className="w-16 rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold text-slate-900"
            />
          </div>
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
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-base font-black tracking-wider text-indigo-900">
                      {c.code}
                    </span>
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-900">
                      {c.gradeYear || 1}º ano
                    </span>
                    {c.schoolYear && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {c.schoolYear}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-600">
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
                  {copiedInvite === c.code ? 'Convite copiado!' : 'Convite WhatsApp'}
                </button>
                {onRegenerateCode && (
                  <button
                    type="button"
                    disabled={regeneratingCode === c.code}
                    onClick={() => void handleRegenerate(c)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-extrabold text-sky-900 hover:bg-sky-100 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${regeneratingCode === c.code ? 'animate-spin' : ''}`}
                    />
                    Regenerar
                  </button>
                )}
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


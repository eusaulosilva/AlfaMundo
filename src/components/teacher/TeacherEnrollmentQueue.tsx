import { useState } from 'react';
import { CheckCircle2, Clock, UserCheck, XCircle } from 'lucide-react';
import { formatFriendlyError } from '../../lib/literacyFormat';
import type { EnrollmentRequest } from '../../types/alfamundo';

interface TeacherEnrollmentQueueProps {
  requests: EnrollmentRequest[];
  onApprove: (request: EnrollmentRequest) => Promise<void>;
  onReject: (requestId: string, note?: string) => Promise<void>;
}

/**
 * Fila de solicitações de matrícula enviadas pelas famílias via Código de Turma.
 * Mantém todo estudante bloqueado até que a professora aprove explicitamente aqui.
 */
export function TeacherEnrollmentQueue({
  requests,
  onApprove,
  onReject,
}: TeacherEnrollmentQueueProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const pending = requests.filter((r) => r.status === 'pending');
  const reviewed = requests.filter((r) => r.status !== 'pending').slice(0, 6);

  const handleApprove = async (req: EnrollmentRequest) => {
    setBusyId(req.id);
    setNotice(null);
    try {
      await onApprove(req);
      setNotice({
        type: 'ok',
        text: `Matrícula de ${req.studentName} aprovada na turma ${req.turma} (${req.gradeYear}º ano)! Acesso liberado imediatamente.`,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível aprovar a matrícula agora.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (req: EnrollmentRequest) => {
    const note = window.prompt(
      `Recusar a solicitação de ${req.studentName} para ${req.turma}? Se desejar, informe uma orientação curta para a família (opcional):`,
      ''
    );
    if (note === null) return;
    setBusyId(req.id);
    setNotice(null);
    try {
      await onReject(req.id, note.trim());
      setNotice({
        type: 'ok',
        text: `Solicitação de ${req.studentName} recusada. O acesso permanece bloqueado.`,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível recusar a solicitação.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <section
      aria-label="Solicitações de Matrícula Pendentes"
      className={`rounded-3xl border-2 p-4 shadow-xs sm:p-5 ${
        pending.length > 0
          ? 'border-amber-300 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
              pending.length > 0
                ? 'bg-amber-200 text-amber-950'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Fila de Aprovação de Matrículas ({pending.length} pendente{pending.length === 1 ? '' : 's'})
          </span>
          <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
            Solicitações enviadas pelas famílias via Código de Turma
          </h3>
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

      {pending.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-500">
          Nenhuma solicitação pendente no momento. Quando um responsável digitar o Código da Turma,
          o pedido aparecerá aqui para sua aprovação.
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {pending.map((req) => (
            <div
              key={req.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-amber-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-sm font-extrabold text-slate-900">
                    {req.studentName}
                  </p>
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-extrabold text-indigo-800">
                    {req.gradeYear}º ano • {req.turma}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                    {req.classCode}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  Responsável: <strong className="text-slate-800">{req.parentName}</strong> (
                  {req.parentEmail}) • Solicitado em {formatDate(req.createdAt)}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === req.id}
                  onClick={() => void handleApprove(req)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
                >
                  <UserCheck className="h-4 w-4" />
                  {busyId === req.id ? 'Aprovando...' : 'Aprovar matrícula'}
                </button>
                <button
                  type="button"
                  disabled={busyId === req.id}
                  onClick={() => void handleReject(req)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  Recusar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {reviewed.length > 0 && (
        <details className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
          <summary className="cursor-pointer font-extrabold text-slate-700">
            Histórico recente de solicitações analisadas ({reviewed.length})
          </summary>
          <ul className="mt-2 space-y-1.5">
            {reviewed.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-1.5 text-[11px] font-semibold text-slate-600"
              >
                <span>
                  <strong className="text-slate-800">{r.studentName}</strong> — {r.turma} (
                  {r.gradeYear}º ano) • {r.parentName}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    r.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {r.status === 'approved' ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> Aprovada
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3" /> Recusada
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

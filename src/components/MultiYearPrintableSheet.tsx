import { Printer, Star } from 'lucide-react';
import {
  ALFAMUNDO_INSTITUTIONAL_TITLE,
  ALFAMUNDO_PEDAGOGICAL_AUTHOR,
  getBnccSummary,
  getGradeTrail,
  getSaebSummary,
  LEARNING_INDICATORS,
} from '../data/pedagogicalCatalog';
import { ACTIVITY_TYPE_LABELS } from '../lib/missionEngine';
import type { MultiYearMission, StudentProfile } from '../types/alfamundo';

interface MultiYearPrintableSheetProps {
  mission: MultiYearMission;
  student: StudentProfile;
  teacherName: string;
}

/**
 * Gerador oficial de Atividade Impressa em formato A4 (Item 10 — Etapa 8).
 * Inclui obrigatoriamente:
 * - Cabeçalho institucional (AlfaMundo + Autoria pedagógica: Professora Kátia Valeria Rocha);
 * - Código único compartilhado AM-[ANO]-F[FASE]-M[NUMERO], ano, fase, missão, aluno e turma;
 * - Código e descrição oficial das habilidades BNCC e descritores SAEB;
 * - Texto-base, enunciado e desafios formatados para legibilidade A4;
 * - Bloco de registro do professor com os 3 indicadores oficiais;
 * - Espaço reservado para estrelas e selos;
 * - Campos para data de realização e data de retomada.
 */
export function MultiYearPrintableSheet({
  mission,
  student,
  teacherName,
}: MultiYearPrintableSheetProps) {
  const trail = getGradeTrail(mission.gradeYear);
  const phase = trail.fases.find((f) => f.numero === mission.phaseNumber);
  const activityMeta = ACTIVITY_TYPE_LABELS[mission.activityType];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 print:hidden">
        <div>
          <p className="text-xs font-extrabold text-indigo-950">
            Folha A4 pronta para impressão / salvar em PDF — Código único:{' '}
            <span className="rounded bg-indigo-600 px-2 py-0.5 font-mono text-white">
              {mission.missionCode}
            </span>
          </p>
          <p className="text-[11px] font-semibold text-indigo-800">
            Após a realização no caderno impresso, use o código <strong>{mission.missionCode}</strong> no
            Painel do Professor para sincronizar o resultado sem exigir repetição digital.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Printer className="h-4 w-4" />
          Imprimir / Salvar PDF A4
        </button>
      </div>

      {/* Folha A4 formatada */}
      <article className="mx-auto w-full max-w-[210mm] rounded-2xl border-2 border-slate-300 bg-white p-6 text-slate-900 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
        {/* 1. Cabeçalho Institucional Obrigatório */}
        <header className="border-b-2 border-slate-800 pb-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-lg font-black tracking-tight text-slate-950">
                {ALFAMUNDO_INSTITUTIONAL_TITLE}
              </h1>
              <p className="text-xs font-bold text-slate-700">
                Autoria pedagógica: <strong>{ALFAMUNDO_PEDAGOGICAL_AUTHOR}</strong> • Professora:{' '}
                <strong>{teacherName}</strong>
              </p>
            </div>
            <div className="shrink-0 rounded-xl border-2 border-slate-900 bg-slate-50 px-3 py-1.5 text-right">
              <p className="text-[9px] font-extrabold tracking-wider text-slate-600 uppercase">
                Código Único da Missão
              </p>
              <p className="font-mono text-base font-black text-slate-950">
                {mission.missionCode}
              </p>
            </div>
          </div>

          {/* Identificação do Estudante e da Atividade */}
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-slate-300 bg-slate-50/70 p-2.5 text-xs sm:grid-cols-4">
            <div>
              <span className="font-bold text-slate-500">Estudante:</span>{' '}
              <strong className="text-slate-900">{student.name}</strong>
            </div>
            <div>
              <span className="font-bold text-slate-500">Turma:</span>{' '}
              <strong className="text-slate-900">{student.turma}</strong>
            </div>
            <div>
              <span className="font-bold text-slate-500">Ano / Bimestre:</span>{' '}
              <strong className="text-slate-900">
                {mission.gradeYear}º ano • {mission.bimester}º Bim.
              </strong>
            </div>
            <div>
              <span className="font-bold text-slate-500">Fase:</span>{' '}
              <strong className="text-slate-900">
                F{mission.phaseNumber} — {phase?.nome || 'Trilha Oficial'}
              </strong>
            </div>
          </div>
        </header>

        {/* 2. Título da Missão e Habilidades BNCC/SAEB */}
        <section className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-black text-slate-950">
              {mission.title}
            </h2>
            <span className="rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-800">
              {activityMeta.label}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-600">{mission.subtitle}</p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px]">
            <p className="font-extrabold text-slate-800">Habilidades BNCC trabalhadas:</p>
            <ul className="mt-1 space-y-0.5 text-slate-700">
              {mission.bnccCodes.map((code) => (
                <li key={code}>
                  <strong>{code}:</strong> {getBnccSummary(code)?.resumoPedagogico || 'Habilidade BNCC oficial'}
                </li>
              ))}
            </ul>
            {mission.saebCodes.length > 0 && (
              <>
                <p className="mt-2 font-extrabold text-slate-800">Descritores SAEB:</p>
                <ul className="mt-1 space-y-0.5 text-slate-700">
                  {mission.saebCodes.map((code) => (
                    <li key={code}>
                      <strong>{code}:</strong> {getSaebSummary(code)?.resumoPedagogico || 'Descritor SAEB oficial'}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        {/* 3. Texto-Base (quando aplicável) */}
        {mission.baseText && (
          <section className="mt-4 rounded-xl border-2 border-slate-300 bg-slate-50/40 p-3.5">
            <p className="text-[10px] font-extrabold tracking-wide text-slate-500 uppercase">
              Texto-base ({mission.baseText.genre})
            </p>
            <h3 className="font-display mt-0.5 text-sm font-black text-slate-950">
              {mission.baseText.title}
            </h3>
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed font-medium text-slate-800">
              {mission.baseText.body}
            </p>
          </section>
        )}

        {/* 4. Enunciados e Desafios */}
        <section className="mt-4 space-y-4">
          {mission.questions.map((q, idx) => (
            <div key={q.id} className="rounded-xl border border-slate-300 p-3.5 break-inside-avoid">
              <p className="text-xs leading-snug font-extrabold text-slate-950">
                {idx + 1}. {q.prompt}
              </p>

              {q.kind === 'multipla_escolha' && q.options && (
                <ul className="mt-2 space-y-1.5 text-xs font-medium text-slate-800">
                  {q.options.map((opt, optIdx) => (
                    <li key={opt} className="flex items-start gap-2">
                      <span className="mt-0.5 inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-slate-700" />
                      <span>
                        <strong>{String.fromCharCode(65 + optIdx)})</strong> {opt}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {q.kind === 'ditado' && (
                <div className="mt-3 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-600">
                    Escreva na linha abaixo a palavra/frase ditada pela professora:
                  </p>
                  <div className="h-8 border-b-2 border-dashed border-slate-400" />
                </div>
              )}

              {q.kind === 'ordenacao' && q.orderTokens && (
                <div className="mt-2 space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {q.orderTokens.map((tok, i) => (
                      <span
                        key={`${tok}-${i}`}
                        className="rounded-lg border border-slate-400 bg-slate-50 px-2 py-0.5 text-xs font-bold"
                      >
                        {tok}
                      </span>
                    ))}
                  </div>
                  <div className="h-8 border-b-2 border-dashed border-slate-400" />
                </div>
              )}

              {q.kind === 'fluencia_leitura' && q.readingPassage && (
                <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="whitespace-pre-line text-xs leading-relaxed font-medium text-slate-900">
                    {q.readingPassage}
                  </p>
                  <p className="mt-2 text-[10px] font-bold text-slate-600">
                    Registro de fluência (professora): Tempo: _____s | Precisão: _____% | Expressividade: ( ) Em des. ( ) Adequada ( ) Expressiva
                  </p>
                </div>
              )}

              {q.kind === 'producao_guiada' && (
                <div className="mt-2 space-y-2">
                  {q.writingChecklist && (
                    <div className="rounded-lg bg-slate-50 p-2 text-[10px] text-slate-700">
                      <p className="font-extrabold">Roteiro de revisão:</p>
                      <ul className="mt-1 space-y-0.5">
                        {q.writingChecklist.map((item) => (
                          <li key={item}>☐ {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="space-y-4 pt-2">
                    {[1, 2, 3, 4, 5, 6].map((line) => (
                      <div key={line} className="border-b border-slate-400" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* 5. Bloco de Registro do Professor + Espaço de Estrelas/Selos + Datas */}
        <footer className="mt-5 grid gap-3 rounded-xl border-2 border-slate-800 p-3.5 sm:grid-cols-3 break-inside-avoid">
          <div className="sm:col-span-2">
            <p className="text-[11px] font-black tracking-wide text-slate-900 uppercase">
              Registro Pedagógico do Professor ({mission.missionCode})
            </p>
            <div className="mt-2 space-y-1.5 text-xs font-bold text-slate-800">
              {LEARNING_INDICATORS.map((ind) => (
                <div key={ind.id} className="flex items-center gap-2">
                  <span className="inline-block h-4 w-4 rounded border-2 border-slate-800" />
                  <span>{ind.rotulo}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[11px] font-bold text-slate-700">
              <div>Data de realização: ____/____/______</div>
              <div>Data de retomada: ____/____/______</div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-500 bg-amber-50/40 p-3 text-center">
            <p className="text-[10px] font-black tracking-wide text-amber-900 uppercase">
              Estrelas &amp; Selos da Lumi
            </p>
            <div className="mt-2 flex items-center justify-center gap-1.5 text-amber-500">
              <Star className="h-6 w-6" />
              <Star className="h-6 w-6" />
              <Star className="h-6 w-6" />
            </div>
            <p className="mt-2 text-[10px] font-semibold text-slate-600">
              Espaço reservado para carimbo ou adesivo
            </p>
          </div>
        </footer>
      </article>
    </div>
  );
}

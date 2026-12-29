import { useState } from 'react';
import {
  AudioLines,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  PenTool,
  Play,
  ShoppingBag,
  Sparkles,
  Sun,
  Tag,
  Timer,
  Volume2,
} from 'lucide-react';
import {
  ALFAMUNDO_CATALOG_VERSION,
  ALFAMUNDO_INSTITUTIONAL_TITLE,
  ALFAMUNDO_PEDAGOGICAL_AUTHOR,
  getBnccSummary,
  getGradeTrail,
  getLumiPersona,
  getSaebSummary,
} from '../data/pedagogicalCatalog';
import { ACTIVITY_TYPE_LABELS, getMissionsForGrade, getMissionsForPhase } from '../lib/missionEngine';
import { speakAsTeacher } from '../lib/speech';
import type {
  BimesterNumber,
  GradeYear,
  MissionAttemptRecord,
  MultiYearMission,
  StudentProfile,
} from '../types/alfamundo';

interface GradeTrailOverviewProps {
  gradeYear: GradeYear;
  student: StudentProfile;
  isTeacherOrAdmin: boolean;
  missionAttempts?: MissionAttemptRecord[];
  dailyChallengeDone?: boolean;
  onStartMission?: (mission: MultiYearMission) => void;
  onOpenDailyChallenge?: () => void;
  onOpenPhonics?: () => void;
  onOpenTracing?: () => void;
  onOpenCaderno?: () => void;
  onOpenTimedFluency?: () => void;
  onOpenDiagnostic?: () => void;
  onOpenMercadinho?: () => void;
}

/**
 * Painel da Trilha Oficial para os anos 2º ao 5º:
 * apresenta a Mascote Lumi adaptativa, atalhos responsivos para TODOS os modos do site
 * (Desafio Diário, Caderno de Leitura, Ortografia/Sons, Fluência, Ditado Mágico, Caligrafia e Mercadinho),
 * o foco de fluência e as 12 fases oficiais com 2+ missões jogáveis por fase.
 */
export function GradeTrailOverview({
  gradeYear,
  student,
  isTeacherOrAdmin,
  missionAttempts = [],
  dailyChallengeDone = false,
  onStartMission,
  onOpenDailyChallenge,
  onOpenPhonics,
  onOpenTracing,
  onOpenCaderno,
  onOpenTimedFluency,
  onOpenDiagnostic,
  onOpenMercadinho,
}: GradeTrailOverviewProps) {
  const [bimesterFilter, setBimesterFilter] = useState<BimesterNumber | null>(null);
  const trail = getGradeTrail(gradeYear);
  const persona = getLumiPersona(gradeYear);
  const firstName = student.name ? student.name.split(' ')[0] : undefined;
  const greetingText = persona.greeting(isTeacherOrAdmin ? undefined : firstName);
  const totalGradeMissions = getMissionsForGrade(gradeYear).length;
  const completedMissionCodes = new Set(
    missionAttempts
      .filter((a) => a.studentId === student.id && a.gradeYear === gradeYear)
      .map((a) => a.missionCode)
  );

  const visiblePhases = bimesterFilter
    ? trail.fases.filter((f) => f.bimestreSugerido === bimesterFilter)
    : trail.fases;

  const quickModes = [
    onOpenDailyChallenge
      ? {
          id: 'daily',
          label: dailyChallengeDone ? 'Desafio Diário ✓' : 'Desafio Diário',
          sub: '3 questões rápidas do dia',
          icon: Sun,
          classes: dailyChallengeDone
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
            : 'border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100',
          onClick: onOpenDailyChallenge,
        }
      : null,
    onOpenCaderno
      ? {
          id: 'caderno',
          label: 'Caderno de Leitura',
          sub: '40 palavras-chave + voz',
          icon: BookOpen,
          classes: 'border-emerald-200 bg-white text-emerald-950 hover:border-emerald-400 hover:bg-emerald-50/70',
          onClick: onOpenCaderno,
        }
      : null,
    onOpenPhonics
      ? {
          id: 'fonico',
          label: 'Sons & Ortografia',
          sub: '24 cartões com áudio',
          icon: AudioLines,
          classes: 'border-teal-200 bg-white text-teal-950 hover:border-teal-400 hover:bg-teal-50/70',
          onClick: onOpenPhonics,
        }
      : null,
    onOpenTimedFluency
      ? {
          id: 'fluencia',
          label: 'Fluência Leitora',
          sub: 'Textos e frases expressivas',
          icon: Timer,
          classes: 'border-violet-200 bg-white text-violet-950 hover:border-violet-400 hover:bg-violet-50/70',
          onClick: onOpenTimedFluency,
        }
      : null,
    onOpenDiagnostic
      ? {
          id: 'diagnostico',
          label: 'Ditado Mágico',
          sub: 'Sondagem bimestral',
          icon: ClipboardCheck,
          classes: 'border-indigo-200 bg-white text-indigo-950 hover:border-indigo-400 hover:bg-indigo-50/70',
          onClick: onOpenDiagnostic,
        }
      : null,
    onOpenTracing
      ? {
          id: 'tracado',
          label: 'Caligrafia Cursiva',
          sub: '10 palavras guiadas',
          icon: PenTool,
          classes: 'border-sky-200 bg-white text-sky-950 hover:border-sky-400 hover:bg-sky-50/70',
          onClick: onOpenTracing,
        }
      : null,
    onOpenMercadinho
      ? {
          id: 'mercadinho',
          label: 'Mercadinho & Álbum',
          sub: `${student.stars} ⭐ disponíveis`,
          icon: ShoppingBag,
          classes: 'border-rose-200 bg-white text-rose-950 hover:border-rose-400 hover:bg-rose-50/70',
          onClick: onOpenMercadinho,
        }
      : null,
  ].filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <div className="space-y-4">
      {/* Banner da Mascote Lumi Adaptativa */}
      <section
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${persona.gradientClass} p-4 text-white shadow-md sm:p-6`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <img
              src="/mascote-lumi.png"
              alt="Mascote Lumi do AlfaMundo"
              className="h-14 w-14 shrink-0 rounded-2xl border-2 border-white/40 bg-white/20 object-contain p-1 shadow-sm sm:h-20 sm:w-20"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-extrabold backdrop-blur-xs">
                  <Sparkles className="h-3 w-3" />
                  Lumi • {persona.badgeLabel}
                </span>
                <span className="rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-bold">
                  {persona.ageRange}
                </span>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-extrabold">
                  {completedMissionCodes.size}/{totalGradeMissions} missões
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-lg font-extrabold sm:text-2xl">
                {trail.titulo}
              </h2>
              <p className="mt-1 text-xs font-semibold text-white/95 sm:text-sm">{greetingText}</p>
              <p className="mt-1 text-[11px] font-medium text-white/85 sm:text-xs">{persona.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void speakAsTeacher(greetingText, { slow: student.inclusiveSettings?.slowSpeech })}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/20 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-xs transition hover:bg-white/30 sm:w-auto"
          >
            <Volume2 className="h-4 w-4" />
            Ouvir a Lumi
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-black/15 p-3 text-xs font-semibold text-white/95">
          <span className="font-extrabold">Foco de fluência leitora ({gradeYear}º ano): </span>
          {trail.focoFluencia}
        </div>
      </section>

      {/* Atalhos Responsivos para Todos os Modos do Site (2º ao 5º Ano) */}
      {quickModes.length > 0 && (
        <section className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-extrabold text-slate-900 sm:text-base">
                🚀 Todos os Modos de Estudo — {gradeYear}º Ano
              </h3>
              <p className="text-[11px] font-semibold text-slate-500">
                Além das {totalGradeMissions} missões da trilha, explore leitura, ortografia, fluência, ditado e caligrafia do seu ano!
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {quickModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={mode.onClick}
                  className={`flex min-h-[64px] items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left transition active:scale-95 ${mode.classes}`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900/5">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-extrabold leading-tight">
                      {mode.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] font-semibold opacity-80">
                      {mode.sub}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Filtro por bimestre + informação do catálogo oficial */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-base font-extrabold text-slate-900 sm:text-lg">
              Trilha Pedagógica Oficial — {trail.fases.length} Fases • {totalGradeMissions} Missões ({gradeYear}º ano)
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Fonte única de verdade: Catálogo BNCC/SAEB/CNCA v{ALFAMUNDO_CATALOG_VERSION} • Padrão de missões{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-indigo-700">
                AM-{gradeYear}-F[FASE]-M[NUMERO]
              </code>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBimesterFilter(null)}
              className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                bimesterFilter === null
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Todos os bimestres
            </button>
            {([1, 2, 3, 4] as BimesterNumber[]).map((bim) => (
              <button
                key={bim}
                type="button"
                onClick={() => setBimesterFilter(bim)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  bimesterFilter === bim
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {bim}º Bim
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visiblePhases.map((phase) => {
            const phaseMissions = getMissionsForPhase(gradeYear, phase.numero);
            return (
              <article
                key={phase.codigoBase}
                className="flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-slate-50/60 p-4 transition hover:border-indigo-200 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-indigo-800">
                      <Tag className="h-3 w-3" />
                      {phase.codigoBase}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      <Calendar className="h-3 w-3" />
                      {phase.bimestreSugerido}º Bimestre
                    </span>
                  </div>

                  <h4 className="mt-2 font-display text-base font-extrabold text-slate-900">
                    Fase {phase.numero}: {phase.nome}
                  </h4>
                  <p className="mt-1 text-xs font-semibold text-slate-600">{phase.foco}</p>

                  {/* Habilidades BNCC */}
                  <div className="mt-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                      BNCC ({phase.habilidadesBNCC.length})
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {phase.habilidadesBNCC.map((code) => {
                        const info = getBnccSummary(code);
                        return (
                          <span
                            key={code}
                            title={info ? `${code} — ${info.resumoPedagogico}` : code}
                            className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800"
                          >
                            {code}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Descritores SAEB (2º e 5º ano) */}
                  {phase.descritoresSAEB.length > 0 && (
                    <div className="mt-2.5">
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                        SAEB ({phase.descritoresSAEB.length})
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {phase.descritoresSAEB.map((code) => {
                          const info = getSaebSummary(code);
                          const label = code.startsWith('AMREF-SAEB2-')
                            ? code.replace('AMREF-SAEB2-', 'Escrita: ')
                            : code;
                          return (
                            <span
                              key={code}
                              title={info ? `${code} — ${info.resumoPedagogico}` : code}
                              className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900"
                            >
                              {label}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Missões jogáveis registradas para esta fase */}
                  {phaseMissions.length > 0 && onStartMission && (
                    <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-2.5">
                      {phaseMissions.map((m) => {
                        const done = completedMissionCodes.has(m.missionCode);
                        const typeMeta = ACTIVITY_TYPE_LABELS[m.activityType];
                        return (
                          <button
                            key={m.missionCode}
                            type="button"
                            onClick={() => onStartMission(m)}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-extrabold transition ${
                              done
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                                : 'border-indigo-200 bg-white text-indigo-950 hover:border-indigo-400 hover:bg-indigo-50/70'
                            }`}
                          >
                            <span className="min-w-0 truncate">
                              {typeMeta.emoji} {m.title}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px]">
                              {done ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Play className="h-3.5 w-3.5 text-indigo-600" />
                              )}
                              {m.missionCode}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2.5 text-[11px] font-bold text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                    {phaseMissions.length > 0 ? (
                      <span>{phaseMissions.length} missão(ões) ativa(s)</span>
                    ) : (
                      <span>
                        Código base:{' '}
                        <code className="font-mono text-slate-700">{phase.exemploCodigoMissao}</code>
                      </span>
                    )}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs font-semibold text-indigo-900">
          <strong>{ALFAMUNDO_INSTITUTIONAL_TITLE}</strong> • Autoria pedagógica:{' '}
          <strong>{ALFAMUNDO_PEDAGOGICAL_AUTHOR}</strong>.
        </div>
      </section>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LockOpen,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  BIMESTER_ACTIVITY_CATALOG,
  buildDefaultReleasedMap,
  buildEmptyTeacherReleaseDoc,
  type TeacherReleaseSettingsDoc,
} from '../data/activityCatalog';
import { formatFriendlyError } from '../lib/literacyFormat';
import type { BimesterNumber, LockedActivityVisibility } from '../types/alfamundo';

interface BimesterReleaseManagerProps {
  ownerId: string;
  availableTurmas: string[];
  releaseDoc: TeacherReleaseSettingsDoc | null;
  onSaveReleaseDoc: (nextDoc: TeacherReleaseSettingsDoc) => Promise<void>;
}

const BIMESTER_TITLES: Record<BimesterNumber, { label: string; subtitle: string; color: string }> = {
  1: {
    label: '1º Bimestre',
    subtitle: 'Vogais, alfabeto, rimas, sílabas iniciais e 1ª sondagem',
    color: 'border-emerald-200 bg-emerald-50/60',
  },
  2: {
    label: '2º Bimestre',
    subtitle: 'Consoantes contínuas, sílabas canônicas, dissílabas e trissílabas',
    color: 'border-sky-200 bg-sky-50/60',
  },
  3: {
    label: '3º Bimestre',
    subtitle: 'Pares mínimos, espaçamento de frases, polissílabas e 3ª sondagem',
    color: 'border-amber-200 bg-amber-50/60',
  },
  4: {
    label: '4º Bimestre',
    subtitle: 'Pequenos textos BNCC, fluência 60 PPM e consolidação do 1º ano',
    color: 'border-violet-200 bg-violet-50/60',
  },
};

export function BimesterReleaseManager({
  ownerId,
  availableTurmas,
  releaseDoc,
  onSaveReleaseDoc,
}: BimesterReleaseManagerProps) {
  const [selectedTurma, setSelectedTurma] = useState<string>('__default__');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentDoc = useMemo(
    () => releaseDoc || buildEmptyTeacherReleaseDoc(ownerId),
    [releaseDoc, ownerId]
  );

  const activeConfig = useMemo(() => {
    if (selectedTurma === '__default__') {
      return currentDoc.defaultConfig;
    }
    return currentDoc.byTurma[selectedTurma] || currentDoc.defaultConfig;
  }, [currentDoc, selectedTurma]);

  const isUsingCustomTurma =
    selectedTurma !== '__default__' && Boolean(currentDoc.byTurma[selectedTurma]);

  const totalReleasedCount = useMemo(
    () =>
      BIMESTER_ACTIVITY_CATALOG.filter((act) => Boolean(activeConfig.releasedActivities[act.id]))
        .length,
    [activeConfig]
  );

  const commitConfigUpdate = async (
    nextConfig: {
      lockedVisibility: LockedActivityVisibility;
      releasedActivities: Record<string, boolean>;
    },
    successMessage: string
  ) => {
    setSaving(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const nextDoc: TeacherReleaseSettingsDoc = {
        ownerId,
        defaultConfig:
          selectedTurma === '__default__' ? nextConfig : currentDoc.defaultConfig,
        byTurma:
          selectedTurma === '__default__'
            ? currentDoc.byTurma
            : {
                ...currentDoc.byTurma,
                [selectedTurma]: nextConfig,
              },
        updatedAt: new Date().toISOString(),
      };
      await onSaveReleaseDoc(nextDoc);
      setNotice(successMessage);
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível salvar a liberação das atividades agora.'
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActivity = (activityId: string, activityTitle: string) => {
    const nextVal = !activeConfig.releasedActivities[activityId];
    const nextReleased = {
      ...buildDefaultReleasedMap(),
      ...activeConfig.releasedActivities,
      [activityId]: nextVal,
    };
    void commitConfigUpdate(
      {
        lockedVisibility: activeConfig.lockedVisibility,
        releasedActivities: nextReleased,
      },
      nextVal
        ? `"${activityTitle}" foi liberada para os alunos!`
        : `"${activityTitle}" foi bloqueada novamente.`
    );
  };

  const handleBatchBimester = (bimester: BimesterNumber, release: boolean) => {
    const nextReleased = {
      ...buildDefaultReleasedMap(),
      ...activeConfig.releasedActivities,
    };
    BIMESTER_ACTIVITY_CATALOG.filter((a) => a.bimester === bimester).forEach((a) => {
      nextReleased[a.id] = release;
    });
    void commitConfigUpdate(
      {
        lockedVisibility: activeConfig.lockedVisibility,
        releasedActivities: nextReleased,
      },
      release
        ? `Todo o ${bimester}º Bimestre foi liberado para os alunos!`
        : `Todas as atividades do ${bimester}º Bimestre foram bloqueadas.`
    );
  };

  const handleChangeVisibility = (lockedVisibility: LockedActivityVisibility) => {
    void commitConfigUpdate(
      {
        lockedVisibility,
        releasedActivities: {
          ...buildDefaultReleasedMap(),
          ...activeConfig.releasedActivities,
        },
      },
      lockedVisibility === 'locked_visible'
        ? 'Atividades bloqueadas agora aparecem com cadeado lúdico na Área da Criança.'
        : 'Atividades bloqueadas agora ficam ocultas até serem liberadas.'
    );
  };

  const handleResetTurmaToDefault = async () => {
    if (selectedTurma === '__default__' || !currentDoc.byTurma[selectedTurma]) return;
    setSaving(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const nextByTurma = { ...currentDoc.byTurma };
      delete nextByTurma[selectedTurma];
      await onSaveReleaseDoc({
        ownerId,
        defaultConfig: currentDoc.defaultConfig,
        byTurma: nextByTurma,
        updatedAt: new Date().toISOString(),
      });
      setNotice(`Turma ${selectedTurma} voltou a seguir o padrão geral da professora.`);
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível redefinir a configuração da turma.'
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Scope / Visibility Controls */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-950">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
              Controle Pedagógico por Bimestre • Validação Ativa no Banco
            </span>
            <h3 className="mt-2 font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Liberação de Atividades por Bimestre ({totalReleasedCount}/
              {BIMESTER_ACTIVITY_CATALOG.length} liberadas)
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-600 sm:text-sm">
              Todas as atividades da turma começam <strong>bloqueadas por padrão</strong>. Libere o
              bimestre inteiro ou cada atividade individualmente conforme o ritmo da sala!
            </p>
          </div>
        </div>

        {/* Turma Selector + Locked Activity Visibility Switch */}
        <div className="mt-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-extrabold text-slate-800">
              Aplicar configuração para:
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <select
                value={selectedTurma}
                onChange={(e) => setSelectedTurma(e.target.value)}
                className="min-h-[40px] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              >
                <option value="__default__">🏫 Padrão Geral (todas as turmas)</option>
                {availableTurmas.map((t) => (
                  <option key={t} value={t}>
                    👧 Turma específica: {t}
                    {currentDoc.byTurma[t] ? ' (personalizada)' : ''}
                  </option>
                ))}
              </select>
              {isUsingCustomTurma && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleResetTurmaToDefault()}
                  className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-extrabold text-slate-700 hover:bg-slate-100"
                >
                  Usar padrão geral
                </button>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold text-slate-800">
              Como exibir atividades bloqueadas para a criança:
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleChangeVisibility('locked_visible')}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition ${
                  activeConfig.lockedVisibility === 'locked_visible'
                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Eye className="h-4 w-4" />
                Visíveis c/ cadeado
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleChangeVisibility('hidden')}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition ${
                  activeConfig.lockedVisibility === 'hidden'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                <EyeOff className="h-4 w-4" />
                Ocultas p/ criança
              </button>
            </div>
          </div>
        </div>

        {notice && (
          <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-extrabold text-emerald-950">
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
            className="mt-4 flex items-start justify-between gap-2 overflow-hidden rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-900"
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
      </section>

      {/* 4 Bimester Cards with Batch Release + Individual Activity Toggles */}
      <div className="grid gap-5 lg:grid-cols-2">
        {([1, 2, 3, 4] as BimesterNumber[]).map((bim) => {
          const meta = BIMESTER_TITLES[bim];
          const items = BIMESTER_ACTIVITY_CATALOG.filter((a) => a.bimester === bim);
          const releasedInBim = items.filter((a) =>
            Boolean(activeConfig.releasedActivities[a.id])
          ).length;
          const allOpen = releasedInBim === items.length;
          const allClosed = releasedInBim === 0;

          return (
            <section
              key={bim}
              className={`rounded-3xl border-2 p-5 shadow-xs ${meta.color}`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-display text-lg font-bold text-slate-900">
                      {meta.label}
                    </h4>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        allOpen
                          ? 'bg-emerald-600 text-white'
                          : releasedInBim > 0
                            ? 'bg-amber-200 text-amber-950'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {releasedInBim}/{items.length} liberadas
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">{meta.subtitle}</p>
                </div>

                <div className="flex flex-wrap gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={saving || allOpen}
                    onClick={() => handleBatchBimester(bim, true)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-2xs hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Unlock className="h-3.5 w-3.5" />
                    Liberar bimestre
                  </button>
                  <button
                    type="button"
                    disabled={saving || allClosed}
                    onClick={() => handleBatchBimester(bim, false)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-extrabold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Bloquear tudo
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {items.map((act) => {
                  const isOpen = Boolean(activeConfig.releasedActivities[act.id]);
                  return (
                    <div
                      key={act.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border-2 bg-white p-3.5 transition ${
                        isOpen ? 'border-emerald-300' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="text-2xl leading-none">{act.emoji}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-slate-900 sm:text-sm">
                            {act.title}
                          </p>
                          <p className="text-[11px] font-semibold text-slate-500">
                            {act.subtitle}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {act.bnccCodes.map((c) => (
                              <span
                                key={c}
                                className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-800"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleToggleActivity(act.id, act.title)}
                        className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                          isOpen
                            ? 'bg-emerald-100 text-emerald-950 hover:bg-emerald-200'
                            : 'bg-slate-100 text-slate-700 hover:bg-amber-100 hover:text-amber-950'
                        }`}
                      >
                        {isOpen ? (
                          <>
                            <LockOpen className="h-3.5 w-3.5 text-emerald-700" />
                            <span>Liberada</span>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5 text-slate-500" />
                            <span>Bloqueada</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

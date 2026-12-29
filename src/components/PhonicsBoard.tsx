import { useEffect, useState } from 'react';
import { AudioLines, CheckCircle2, Play, Sparkles, Volume2 } from 'lucide-react';
import {
  getCoursePlanForGrade,
  getPhonicsCardsForGrade,
} from '../data/multiYearActivities';
import {
  formatLiteracyText,
  getLetterStyleClass,
  type LetterStyle,
} from '../lib/literacyFormat';
import { playFriendlyClick, speakAsTeacher } from '../lib/speech';
import type {
  BimesterNumber,
  GradeYear,
  StudentProfile,
  TerritoryId,
  VoiceClip,
} from '../types/alfamundo';
import { LetterStyleBar } from './LetterStyleBar';

interface PhonicsBoardProps {
  student: StudentProfile;
  gradeYear?: GradeYear;
  voiceClips: Record<string, VoiceClip>;
  letterStyle: LetterStyle;
  onChangeLetterStyle: (style: LetterStyle) => void;
  onPracticeTerritory: (territory: TerritoryId, bimester: BimesterNumber) => void;
  onOpenGradeTrail?: () => void;
}

export function PhonicsBoard({
  student,
  gradeYear = 1,
  voiceClips,
  letterStyle,
  onChangeLetterStyle,
  onPracticeTerritory,
  onOpenGradeTrail,
}: PhonicsBoardProps) {
  const [selectedBimester, setSelectedBimester] = useState<BimesterNumber>(1);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedBimester(1);
    setActiveCardId(null);
  }, [gradeYear]);

  const coursePlan = getCoursePlanForGrade(gradeYear);
  const allCards = getPhonicsCardsForGrade(gradeYear);
  const plan = coursePlan.find((p) => p.bimester === selectedBimester) || coursePlan[0];
  const cards = allCards.filter((c) => c.block === selectedBimester);
  const letterClass = getLetterStyleClass(letterStyle);

  const recommendedTerritory: TerritoryId =
    selectedBimester === 1
      ? 'floresta'
      : selectedBimester === 2
        ? 'ilha'
        : selectedBimester === 3
          ? 'reino'
          : 'castelo';

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-[2rem] border-2 border-teal-300 bg-gradient-to-br from-teal-50 via-white to-amber-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-900">
              <AudioLines className="h-3.5 w-3.5" />
              {gradeYear === 1
                ? 'Método Fônico • 1º Ano (BNCC)'
                : `Ortografia, Sons & Linguagem • ${gradeYear}º Ano (BNCC)`}
            </span>
            <h2 className={`text-2xl font-bold text-slate-900 sm:text-3xl ${letterClass}`}>
              {formatLiteracyText(
                gradeYear === 1
                  ? 'Quadro dos Sons das Letras'
                  : `Laboratório de Sons, Ortografia e Linguagem (${gradeYear}º Ano)`,
                letterStyle
              )}
            </h2>
            <p className="max-w-2xl text-sm font-bold text-slate-600">
              {gradeYear === 1 ? (
                <>
                  Toque em qualquer cartão para ouvir o <strong>som da letra</strong> e fazer a
                  boquinha junto!
                </>
              ) : (
                <>
                  Toque em qualquer cartão para ouvir a explicação da <strong>Lumi</strong>,
                  revisar exemplos do {gradeYear}º ano e consolidar ortografia, gramática e leitura!
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              if (gradeYear === 1) {
                onPracticeTerritory(recommendedTerritory, selectedBimester);
              } else if (onOpenGradeTrail) {
                onOpenGradeTrail();
              } else {
                onPracticeTerritory(recommendedTerritory, selectedBimester);
              }
            }}
            className="btn-playful inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-teal-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-teal-700 sm:w-auto"
          >
            <Play className="h-5 w-5 fill-white" />
            <span>
              {gradeYear === 1
                ? `Jogar Missão do ${selectedBimester}º Bimestre`
                : `Ir para Trilha do ${gradeYear}º Ano`}
            </span>
          </button>
        </div>

        {/* Responsive Bimester Tabs: 2 cols on mobile, 4 cols on tablet/desktop */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {coursePlan.map((b) => {
            const active = b.bimester === selectedBimester;
            return (
              <button
                key={b.bimester}
                type="button"
                onClick={() => {
                  playFriendlyClick();
                  setSelectedBimester(b.bimester);
                }}
                className={`min-h-[60px] rounded-2xl border-2 px-3.5 py-2.5 text-left transition active:scale-95 ${
                  active
                    ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                    : 'border-teal-100 bg-white text-slate-800 hover:border-teal-300'
                }`}
              >
                <p
                  className={`text-[10px] font-extrabold uppercase sm:text-[11px] ${
                    active ? 'text-teal-100' : 'text-teal-700'
                  }`}
                >
                  {b.label} • {b.cncaCycle}
                </p>
                <p className="mt-0.5 font-display text-xs font-bold leading-snug sm:text-sm">
                  {b.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Pedagogical Summary Strip */}
        <div className="mt-4 rounded-2xl border border-teal-200/80 bg-white/95 p-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-extrabold text-amber-950">
              BNCC: {plan.bnccCodes.join(', ')}
            </span>
            <span className="rounded-lg bg-sky-100 px-2.5 py-1 font-extrabold text-sky-950">
              {gradeYear === 1 ? 'SAEB/CNCA' : 'Referência'}: {plan.saebDescriptors.join(' • ')}
            </span>
          </div>
          <p className="mt-2 font-bold text-slate-700">
            Sequência fônica:{' '}
            <span className="font-semibold text-slate-600">{plan.phonicSequence}</span>
          </p>
        </div>
      </section>

      <LetterStyleBar letterStyle={letterStyle} onChangeLetterStyle={onChangeLetterStyle} compact />

      {/* Phoneme Cards Grid: 1 col phone, 2 cols tablet, 3 cols desktop */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const hasTeacherVoice = Boolean(voiceClips[card.promptKey]);
          const isActive = activeCardId === card.id;

          return (
            <div
              key={card.id}
              className={`flex flex-col justify-between rounded-3xl border-2 bg-white p-5 shadow-xs transition ${
                isActive
                  ? 'border-teal-500 bg-teal-50/40 ring-4 ring-teal-200'
                  : 'border-slate-200 hover:border-teal-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                    <div
                      className={`flex min-h-16 min-w-16 max-w-full shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-100 to-sky-100 px-3 text-center font-bold text-teal-950 shadow-inner ${
                        gradeYear === 1 && card.grapheme.length <= 4
                          ? 'text-3xl'
                          : 'text-sm sm:text-base'
                      } ${letterClass}`}
                    >
                      {formatLiteracyText(card.grapheme, letterStyle)}
                    </div>
                    <div className="min-w-[130px] flex-1">
                      <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-700">
                        {gradeYear === 1 ? `Som ${card.phonemeNotation}` : card.phonemeNotation}
                      </span>
                      <p className={`am-safe-text mt-1 text-lg font-bold text-slate-900 sm:text-xl ${letterClass}`}>
                        <span aria-hidden="true">{card.emoji}</span>{' '}
                        {formatLiteracyText(card.exampleWord, letterStyle)}
                      </p>
                      <p className={`am-safe-text text-xs font-extrabold text-sky-700 ${letterClass}`}>
                        {formatLiteracyText(card.exampleSyllables, letterStyle)}
                      </p>
                    </div>
                  </div>
                  {hasTeacherVoice && (
                    <span
                      title="Áudio gravado pela Professora"
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Voz Profª
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-2 rounded-2xl bg-amber-50/80 p-3.5 text-xs">
                  <p className="font-extrabold text-amber-950">{card.soundCue}</p>
                  <p className="font-semibold text-slate-700">
                    {gradeYear === 1 ? (
                      <>
                        👄 <strong>Boquinha:</strong> {card.articulationTip}
                      </>
                    ) : (
                      <>
                        💡 <strong>Dica da Lumi:</strong> {card.articulationTip}
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCardId(card.id);
                    speakAsTeacher(card.spokenSound, {
                      slow: student.inclusiveSettings.slowSpeech,
                      promptKey: card.promptKey,
                      voiceClips,
                      onEnd: () => setActiveCardId(null),
                    });
                  }}
                  className="btn-playful flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-4 py-3 text-sm font-extrabold text-white hover:bg-teal-700"
                >
                  <Volume2 className="h-5 w-5" />
                  <span>{gradeYear === 1 ? 'Ouvir Som' : 'Ouvir Explicação'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-950">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Dica para a Professora:</strong> no{' '}
          <strong>Painel do Educador → Voz &amp; Plano (1º–5º Ano)</strong>, você pode gravar o som
          puro de cada fonema com a sua própria voz — e quando ainda não houver gravação, o
          AlfaMundo usa automaticamente a voz natural em português.
        </p>
      </div>
    </div>
  );
}

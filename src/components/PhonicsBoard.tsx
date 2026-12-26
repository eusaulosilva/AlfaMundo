import { useState } from 'react';
import { AudioLines, CheckCircle2, Play, Sparkles, Volume2 } from 'lucide-react';
import { COURSE_PLAN_1ANO, PHONEME_CARDS } from '../data/curriculum';
import { speakAsTeacher } from '../lib/speech';
import type { BimesterNumber, StudentProfile, TerritoryId, VoiceClip } from '../types/alfamundo';

interface PhonicsBoardProps {
  student: StudentProfile;
  voiceClips: Record<string, VoiceClip>;
  onPracticeTerritory: (territory: TerritoryId, bimester: BimesterNumber) => void;
}

export function PhonicsBoard({
  student,
  voiceClips,
  onPracticeTerritory,
}: PhonicsBoardProps) {
  const [selectedBimester, setSelectedBimester] = useState<BimesterNumber>(1);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  const plan = COURSE_PLAN_1ANO.find((p) => p.bimester === selectedBimester) || COURSE_PLAN_1ANO[0];
  const cards = PHONEME_CARDS.filter((c) => c.block === selectedBimester);

  const recommendedTerritory: TerritoryId =
    selectedBimester === 1
      ? 'floresta'
      : selectedBimester === 2
        ? 'ilha'
        : selectedBimester === 3
          ? 'reino'
          : 'castelo';

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border-2 border-teal-200 bg-gradient-to-br from-teal-50 via-white to-amber-50 p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-900">
              <AudioLines className="h-3.5 w-3.5" />
              Método Fônico Sistemático • Plano de Curso 1º Ano
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Quadro dos Sons das Letras
            </h2>
            <p className="max-w-2xl text-sm font-semibold text-slate-600">
              No Método Fônico, ensinamos primeiro o <strong>som real (fonema)</strong> de cada
              letra — não apenas o nome dela — na ordem pedagógica do 1º ano. Toque em qualquer
              cartão para ouvir e praticar a boquinha!
            </p>
          </div>
          <button
            type="button"
            onClick={() => onPracticeTerritory(recommendedTerritory, selectedBimester)}
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-teal-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-teal-700"
          >
            <Play className="h-4 w-4 fill-white" />
            Praticar Missão do {selectedBimester}º Bimestre
          </button>
        </div>

        {/* Bimester Tabs */}
        <div className="mt-5 grid gap-2 sm:grid-cols-4">
          {COURSE_PLAN_1ANO.map((b) => {
            const active = b.bimester === selectedBimester;
            return (
              <button
                key={b.bimester}
                type="button"
                onClick={() => setSelectedBimester(b.bimester)}
                className={`rounded-2xl border-2 px-4 py-3 text-left transition ${
                  active
                    ? 'border-teal-500 bg-teal-600 text-white shadow-sm'
                    : 'border-teal-100 bg-white text-slate-800 hover:border-teal-300'
                }`}
              >
                <p className={`text-[11px] font-extrabold uppercase ${active ? 'text-teal-100' : 'text-teal-700'}`}>
                  {b.label} • {b.cncaCycle}
                </p>
                <p className="mt-0.5 font-display text-sm font-bold leading-snug">{b.title}</p>
              </button>
            );
          })}
        </div>

        {/* Bimester Pedagogical Metadata Banner */}
        <div className="mt-4 rounded-2xl border border-teal-200/80 bg-white/90 p-4 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-extrabold text-amber-950">
              BNCC: {plan.bnccCodes.join(', ')}
            </span>
            <span className="rounded-lg bg-sky-100 px-2.5 py-1 font-extrabold text-sky-950">
              SAEB/CNCA: {plan.saebDescriptors.join(' • ')}
            </span>
          </div>
          <p className="mt-2 font-bold text-slate-700">
            Sequência fônica: <span className="font-semibold text-slate-600">{plan.phonicSequence}</span>
          </p>
          <p className="mt-1 font-semibold text-slate-600">{plan.goal}</p>
        </div>
      </section>

      {/* Phoneme Cards Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const hasTeacherVoice = Boolean(voiceClips[card.promptKey]);
          const isActive = activeCardId === card.id;

          return (
            <div
              key={card.id}
              className={`flex flex-col justify-between rounded-3xl border-2 bg-white p-5 shadow-xs transition ${
                isActive ? 'border-teal-500 ring-2 ring-teal-200' : 'border-slate-200 hover:border-teal-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-16 min-w-16 items-center justify-center rounded-2xl bg-teal-50 px-3 font-display text-3xl font-bold text-teal-900 shadow-inner">
                      {card.grapheme}
                    </div>
                    <div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-extrabold text-slate-700">
                        Fonema {card.phonemeNotation}
                      </span>
                      <p className="mt-1 font-display text-lg font-bold text-slate-900">
                        {card.emoji} {card.exampleWord}
                      </p>
                      <p className="text-xs font-extrabold text-sky-700">{card.exampleSyllables}</p>
                    </div>
                  </div>
                  {hasTeacherVoice && (
                    <span
                      title="Áudio gravado pela Professora"
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Voz Profª
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-2 rounded-2xl bg-amber-50/70 p-3.5 text-xs">
                  <p className="font-extrabold text-amber-950">{card.soundCue}</p>
                  <p className="font-semibold text-slate-700">
                    👄 <strong>Como fazer a boquinha:</strong> {card.articulationTip}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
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
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-teal-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-teal-700 active:scale-95"
                >
                  <Volume2 className="h-4 w-4" />
                  Ouvir Som do Fonema
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-950">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Dica para a Professora Kátia:</strong> no <strong>Painel da Professora → Estúdio de Voz</strong>,
          você pode gravar o som puro de cada fonema (como <em>"ssss"</em>, <em>"ffff"</em>, <em>"vvvv"</em>) com a
          sua própria voz — isso deixa a consciência fonêmica ainda mais precisa do que a voz sintetizada!
        </p>
      </div>
    </div>
  );
}

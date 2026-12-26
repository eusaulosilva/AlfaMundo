import { Award, BookOpen, Play, Sparkles, Star, Volume2 } from 'lucide-react';
import { MARKET_ITEMS, TERRITORIES } from '../data/curriculum';
import { speakAsTeacher } from '../lib/speech';
import type { StudentProfile, TerritoryId, VoiceClip } from '../types/alfamundo';

interface WorldMapProps {
  student: StudentProfile;
  voiceClips: Record<string, VoiceClip>;
  onStartMission: (territory: TerritoryId) => void;
  onOpenCaderno: () => void;
  onOpenMercadinho: () => void;
}

export function WorldMap({
  student,
  voiceClips,
  onStartMission,
  onOpenCaderno,
  onOpenMercadinho,
}: WorldMapProps) {
  const avatar = MARKET_ITEMS.find((item) => item.id === student.avatarId) || MARKET_ITEMS[0];
  const levelLabel =
    student.difficultyLevel === 1
      ? 'Nível 1 • Descoberta'
      : student.difficultyLevel === 2
        ? 'Nível 2 • Construção'
        : 'Nível 3 • Leitor Fluente';

  return (
    <div className="space-y-6">
      {/* Hero banner with Professora Virtual greeting */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-100 via-orange-50 to-emerald-50 p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1 text-xs font-bold text-amber-800 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>Mundo das Letras • Trilha Adaptativa BNCC</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Olá, {student.name}! Vamos explorar hoje? {avatar.emoji}
            </h2>
            <p className="max-w-2xl text-sm font-semibold text-slate-700 sm:text-base">
              Escolha um território abaixo para cumprir missões sem pressa, ganhar estrelas e
              conquistar novas medalhas no AlfaMundo.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  speakAsTeacher(
                    `Olá, ${student.name}! Que alegria ver você no AlfaMundo! Escolha um território da trilha para começar sua missão de hoje.`,
                    {
                      slow: student.inclusiveSettings.slowSpeech,
                      promptKey: 'welcome',
                      voiceClips,
                    }
                  )
                }
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-95"
              >
                <Volume2 className="h-4 w-4" />
                Ouvir a Professora Virtual
              </button>
              <button
                type="button"
                onClick={() => onStartMission('ilha')}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-sky-300 bg-white px-4 py-2.5 text-sm font-bold text-sky-800 shadow-xs transition hover:bg-sky-50 active:scale-95"
              >
                <Play className="h-4 w-4 fill-sky-500 text-sky-500" />
                Testar Missão do Sapo 🐸
              </button>
            </div>
          </div>

          {/* Explorer quick summary card */}
          <div className="flex shrink-0 flex-row items-center gap-4 rounded-2xl border border-amber-200/80 bg-white/90 p-4 shadow-xs md:flex-col md:items-end">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-4xl shadow-inner animate-float-slow">
              {avatar.emoji}
            </div>
            <div className="space-y-1 md:text-right">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>{student.stars} estrelas</span>
              </div>
              <p className="text-xs font-bold text-slate-600">{levelLabel}</p>
              <p className="text-xs font-semibold text-emerald-700">
                {student.badges.length} / {TERRITORIES.length} medalhas
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Shortcuts: Caderno de Leitura & Mercadinho */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onOpenCaderno}
          className="group flex items-center justify-between rounded-2xl border-2 border-emerald-200 bg-white p-4 text-left shadow-xs transition hover:border-emerald-400 hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
              📓
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Caderno de Leitura Digital
              </h3>
              <p className="text-xs font-semibold text-slate-600">
                10 palavras diárias com áudio e registro das conquistas
              </p>
            </div>
          </div>
          <BookOpen className="h-5 w-5 text-emerald-600 transition group-hover:translate-x-0.5" />
        </button>

        <button
          type="button"
          onClick={onOpenMercadinho}
          className="group flex items-center justify-between rounded-2xl border-2 border-violet-200 bg-white p-4 text-left shadow-xs transition hover:border-violet-400 hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-2xl">
              🛍️
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Mercadinho das Letras
              </h3>
              <p className="text-xs font-semibold text-slate-600">
                Troque suas {student.stars} estrelas por avatares e adesivos
              </p>
            </div>
          </div>
          <Award className="h-5 w-5 text-violet-600 transition group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* The 6-territory illustrated learning path */}
      <section className="map-canvas rounded-3xl border-2 border-amber-200/80 bg-white/80 p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Trilha de Aprendizagem — 6 Territórios
            </h3>
            <p className="text-xs font-semibold text-slate-600 sm:text-sm">
              Sem cronômetro obrigatório: cada criança avança no seu ritmo.
            </p>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            Todos os territórios abertos para exploração
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TERRITORIES.map((territory) => {
            const earned = student.worldStars[territory.id] || 0;
            const hasBadge = student.badges.includes(territory.id);
            const starsDisplay = Math.min(3, Math.ceil(earned / 2));

            return (
              <div
                key={territory.id}
                className={`relative flex flex-col justify-between rounded-3xl border-2 ${territory.accentBorder} bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${territory.accentBg} text-2xl text-white shadow-sm`}
                        aria-hidden="true"
                      >
                        {territory.emoji}
                      </span>
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                          Fase {territory.order} • {territory.bnccCode}
                        </span>
                        <h4 className="font-display text-lg font-bold text-slate-900">
                          {territory.title}
                        </h4>
                      </div>
                    </div>
                    {hasBadge && (
                      <span
                        title={`Medalha conquistada: ${territory.badgeName}`}
                        className="rounded-full bg-amber-100 px-2 py-1 text-sm"
                      >
                        {territory.badgeEmoji}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-slate-700">{territory.subtitle}</p>
                  <p className="mt-1.5 text-xs text-slate-500">{territory.bnccDescription}</p>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <div className="flex items-center gap-1" aria-label={`${earned} estrelas conquistadas`}>
                      {[1, 2, 3].map((idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx <= starsDisplay
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-slate-600">{earned} pts</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakAsTeacher(
                          `${territory.title}. ${territory.subtitle}`,
                          { slow: student.inclusiveSettings.slowSpeech, voiceClips }
                        )
                      }
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      title="Ouvir descrição"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartMission(territory.id)}
                    className={`flex w-full items-center justify-center gap-2 rounded-2xl ${territory.accentBg} px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:brightness-95 active:scale-98`}
                  >
                    <Play className="h-4 w-4 fill-white" />
                    Jogar Missão
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

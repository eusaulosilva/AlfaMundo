import { Award, BookOpen, ShoppingBag, Sparkles, Star, X } from 'lucide-react';
import { MARKET_ITEMS, TERRITORIES } from '../data/curriculum';
import {
  ALFAMUNDO_INSTITUTIONAL_TITLE,
  ALFAMUNDO_PEDAGOGICAL_AUTHOR,
  getGradeTrail,
  getLearningIndicatorLabel,
  getLumiPersona,
} from '../data/pedagogicalCatalog';
import type {
  BimesterNumber,
  GradeYear,
  MissionAttemptRecord,
  StudentProfile,
} from '../types/alfamundo';

interface StudentPassportModalProps {
  student: StudentProfile;
  gradeYear: GradeYear;
  missionAttempts: MissionAttemptRecord[];
  onOpenMarket: () => void;
  onClose: () => void;
}

/**
 * Passaporte Digital do Estudante (1º ao 5º ano):
 * reúne identidade escolar, avatar, estrelas, selos de conquista por fase,
 * Álbum de Figurinhas Leitoras da Lumi e progresso por bimestre.
 */
export function StudentPassportModal({
  student,
  gradeYear,
  missionAttempts,
  onOpenMarket,
  onClose,
}: StudentPassportModalProps) {
  const persona = getLumiPersona(gradeYear);
  const trail = getGradeTrail(gradeYear);
  const avatar = MARKET_ITEMS.find((i) => i.id === student.avatarId) || MARKET_ITEMS[0];
  const stickers = MARKET_ITEMS.filter((i) => i.category === 'figurinha');
  const ownedStickers = stickers.filter((s) => student.ownedItems.includes(s.id));

  const studentAttempts = missionAttempts.filter(
    (a) => a.studentId === student.id && a.gradeYear === gradeYear
  );
  const completedPhases = new Set(studentAttempts.map((a) => a.phaseNumber));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Passaporte Digital do Estudante"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 border-indigo-200 bg-white shadow-2xl">
        {/* Cabeçalho do Passaporte */}
        <div className={`relative bg-gradient-to-br ${persona.gradientClass} p-5 text-white sm:p-6`}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Passaporte Digital"
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border-2 border-white/40 bg-white/20 text-4xl shadow-sm">
              {avatar.emoji}
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold">
                <Sparkles className="h-3.5 w-3.5" />
                Passaporte Digital do Estudante
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold">{student.name}</h2>
              <p className="text-xs font-bold text-white/95">
                {persona.fullTitle} • Turma {student.turma}
                {student.turno ? ` (${student.turno})` : ''}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/85">
                {ALFAMUNDO_INSTITUTIONAL_TITLE} • {ALFAMUNDO_PEDAGOGICAL_AUTHOR}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Resumo de recompensas */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-amber-800">Saldo Atual</p>
              <p className="mt-1 flex items-center justify-center gap-1 font-display text-xl font-extrabold text-amber-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                {student.stars}
              </p>
            </div>
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-indigo-800">Total Estrelas</p>
              <p className="mt-1 font-display text-xl font-extrabold text-indigo-900">
                {student.totalStarsEarned}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-emerald-800">Selos / Fases</p>
              <p className="mt-1 font-display text-xl font-extrabold text-emerald-800">
                {gradeYear === 1 ? student.badges.length : completedPhases.size}/
                {gradeYear === 1 ? TERRITORIES.length : trail.fases.length}
              </p>
            </div>
            <div className="rounded-2xl border border-pink-200 bg-pink-50 p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-pink-800">Álbum da Lumi</p>
              <p className="mt-1 font-display text-xl font-extrabold text-pink-800">
                {ownedStickers.length}/{stickers.length}
              </p>
            </div>
          </div>

          {/* Selos de Conquista */}
          <section>
            <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-slate-900">
              <Award className="h-4 w-4 text-amber-500" />
              Selos de Conquista — {gradeYear}º ano
            </h3>
            {gradeYear === 1 ? (
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TERRITORIES.map((t) => {
                  const earned = student.badges.includes(t.id);
                  return (
                    <div
                      key={t.id}
                      className={`rounded-2xl border-2 p-2.5 text-xs font-bold ${
                        earned
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                    >
                      <span className="text-lg">{earned ? t.badgeEmoji : '🔒'}</span>
                      <p className="mt-1 font-extrabold">{t.badgeName}</p>
                      <p className="text-[10px]">{t.title}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {trail.fases.map((fase) => {
                  const earned = completedPhases.has(fase.numero);
                  return (
                    <div
                      key={fase.codigoBase}
                      className={`rounded-2xl border-2 p-2.5 text-xs font-bold ${
                        earned
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-slate-50 text-slate-500'
                      }`}
                    >
                      <span className="font-mono text-[10px] font-extrabold">{fase.codigoBase}</span>
                      <p className="mt-0.5 font-extrabold">
                        {earned ? '🏅 ' : '▫️ '}
                        {fase.nome}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Progresso por Bimestre */}
          <section>
            <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-slate-900">
              <BookOpen className="h-4 w-4 text-indigo-500" />
              Missões Concluídas por Bimestre ({gradeYear}º ano)
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([1, 2, 3, 4] as BimesterNumber[]).map((bim) => {
                const count = studentAttempts.filter((a) => a.bimester === bim).length;
                return (
                  <div
                    key={bim}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center"
                  >
                    <p className="text-[11px] font-extrabold text-slate-600">{bim}º Bimestre</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-indigo-800">
                      {count} {count === 1 ? 'missão' : 'missões'}
                    </p>
                  </div>
                );
              })}
            </div>
            {studentAttempts.length > 0 && (
              <div className="mt-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-extrabold text-slate-700">Última missão registrada:</p>
                <p className="mt-0.5 text-xs font-semibold text-slate-600">
                  <code className="font-mono font-bold text-indigo-700">
                    {studentAttempts[0].missionCode}
                  </code>{' '}
                  • {getLearningIndicatorLabel(studentAttempts[0].indicatorId)} • ⭐ +
                  {studentAttempts[0].starsEarned}
                </p>
              </div>
            )}
          </section>

          {/* Álbum de Figurinhas Leitoras da Lumi */}
          <section className="rounded-2xl border-2 border-pink-100 bg-pink-50/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-extrabold text-pink-950">
                  Álbum de Figurinhas Leitoras da Lumi
                </h3>
                <p className="text-[11px] font-semibold text-pink-800">
                  Troque suas estrelas por avatares, adesivos e figurinhas no Mercadinho Pedagógico!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenMarket();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-pink-700"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Abrir Mercadinho
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {stickers.map((s) => {
                const has = student.ownedItems.includes(s.id);
                return (
                  <span
                    key={s.id}
                    title={has ? `${s.name}: ${s.curiosity || s.description}` : `${s.name} (bloqueada)`}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-extrabold ${
                      has
                        ? 'border-pink-300 bg-white text-pink-950 shadow-2xs'
                        : 'border-dashed border-pink-200 bg-pink-50 text-pink-400'
                    }`}
                  >
                    <span>{has ? s.emoji : '❔'}</span>
                    <span>{has ? s.name : '???'}</span>
                  </span>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

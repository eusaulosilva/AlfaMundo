import { useState } from "react";
import { Play, Send, Trash2 } from "lucide-react";
import { FLUENCY_LABELS } from "../../data/pedagogy";
import type { LetterStyle } from "../../lib/literacyFormat";
import type {
  FluencyLevel,
  FluencyRecord,
  FluencyTimedTest,
  ReadingBank,
  ReadingBankCategory,
  StudentProfile,
  VoiceClip,
} from "../../types/alfamundo";
import { TimedFluencyTest } from "../TimedFluencyTest";

export interface TeacherFluencyTabProps {
  currentUserUid?: string;
  activeStudent: StudentProfile;
  fluencyRecords: FluencyRecord[];
  fluencyTimedTests: FluencyTimedTest[];
  readingBanks: ReadingBank[];
  voiceClips: Record<string, VoiceClip>;
  letterStyle: LetterStyle;
  showReadingGuides: boolean;
  onChangeLetterStyle: (style: LetterStyle) => void;
  onToggleReadingGuides: () => void;
  onReviewFluency: (
    recordId: string,
    input: {
      fluencyLevel: FluencyLevel;
      wordsCorrect: number;
      teacherFeedback: string;
    }
  ) => Promise<void>;
  onDeleteFluency: (recordId: string) => Promise<void>;
  onSaveTimedFluencyTest: (result: {
    bankId: string;
    bankName: string;
    category: ReadingBankCategory;
    letterStyle: LetterStyle;
    durationSeconds: number;
    wordsCorrect: number;
    wordsWithDifficulty: number;
    ppm: number;
    accuracyPercent: number;
    difficultWords: string[];
  }) => Promise<void>;
  onDeleteTimedFluencyTest: (testId: string) => Promise<void>;
}

export function TeacherFluencyTab({
  currentUserUid,
  activeStudent,
  fluencyRecords,
  fluencyTimedTests,
  readingBanks,
  voiceClips,
  letterStyle,
  showReadingGuides,
  onChangeLetterStyle,
  onToggleReadingGuides,
  onReviewFluency,
  onDeleteFluency,
  onSaveTimedFluencyTest,
  onDeleteTimedFluencyTest,
}: TeacherFluencyTabProps) {
  // Fluency review drafts keyed by recordId
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { level: FluencyLevel; wordsCorrect: number; feedback: string }>
  >({});
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);

  const getReviewDraft = (rec: FluencyRecord) =>
    reviewDrafts[rec.id] || {
      level: rec.fluencyLevel === 'pendente' ? 'leitor_iniciante' : rec.fluencyLevel,
      wordsCorrect: rec.wordsCorrect || 5,
      feedback: rec.teacherFeedback || 'Parabéns pela sua leitura! Continue praticando com alegria!',
    };

  return (
    <div className="space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="font-display text-xl font-bold text-slate-900">
            Caixa de Fluência Leitora (Leituras Gravadas pelos Alunos)
          </h3>
          <p className="mt-1 text-xs font-semibold text-slate-600">
            Ouça as gravações feitas no Caderno de Leitura, classifique o nível de fluência
            (CNCA/PARC) e envie um recadinho carinhoso que aparece direto na Área da Família!
          </p>

          {fluencyRecords.length === 0 ? (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <p className="text-3xl">🎙️</p>
              <p className="mt-2 font-display text-base font-bold text-slate-800">
                Nenhuma leitura gravada ainda
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                Convide o aluno ou a família a abrir o <strong>Caderno de Leitura</strong> e clicar
                em <strong>"Gravar Minha Leitura"</strong> para o áudio chegar aqui!
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {fluencyRecords.map((rec) => {
                const draft = getReviewDraft(rec);
                return (
                  <div
                    key={rec.id}
                    className="rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-base font-bold text-slate-900">
                          {rec.studentName} •{' '}
                          <span className="text-sky-800">{rec.notebookTitle}</span>
                        </p>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {new Date(rec.createdAt).toLocaleString('pt-BR')} • Palavras:{' '}
                          <strong>{rec.promptText}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const audio = new Audio(rec.audioDataUrl);
                            void audio.play().catch(() => undefined);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sky-700"
                        >
                          <Play className="h-3.5 w-3.5 fill-white" />
                          Ouvir Leitura
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteFluency(rec.id)}
                          className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Excluir gravação"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <select
                        value={draft.level}
                        onChange={(e) =>
                          setReviewDrafts((prev) => ({
                            ...prev,
                            [rec.id]: { ...draft, level: e.target.value as FluencyLevel },
                          }))
                        }
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                      >
                        {Object.entries(FLUENCY_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={draft.wordsCorrect}
                        onChange={(e) =>
                          setReviewDrafts((prev) => ({
                            ...prev,
                            [rec.id]: { ...draft, wordsCorrect: Number(e.target.value) || 0 },
                          }))
                        }
                        placeholder="Palavras lidas (0-10)"
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                      />
                      <button
                        type="button"
                        disabled={savingReviewId === rec.id}
                        onClick={async () => {
                          setSavingReviewId(rec.id);
                          try {
                            await onReviewFluency(rec.id, {
                              fluencyLevel: draft.level,
                              wordsCorrect: draft.wordsCorrect,
                              teacherFeedback: draft.feedback,
                            });
                          } finally {
                            setSavingReviewId(null);
                          }
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {savingReviewId === rec.id ? 'Salvando...' : 'Salvar e Enviar Recado'}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={draft.feedback}
                      onChange={(e) =>
                        setReviewDrafts((prev) => ({
                          ...prev,
                          [rec.id]: { ...draft, feedback: e.target.value },
                        }))
                      }
                      maxLength={300}
                      placeholder="Escreva um recadinho carinhoso para o estudante e a família..."
                      className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>
        <div className="mt-6">
          <TimedFluencyTest
            student={activeStudent}
            readingBanks={readingBanks}
            voiceClips={voiceClips}
            timedTests={fluencyTimedTests}
            currentUserUid={currentUserUid}
            letterStyle={letterStyle}
            showReadingGuides={showReadingGuides}
            onChangeLetterStyle={onChangeLetterStyle}
            onToggleReadingGuides={onToggleReadingGuides}
            onSaveTimedTest={onSaveTimedFluencyTest}
            onDeleteTimedTest={onDeleteTimedFluencyTest}
          />
        </div>
    </div>
  );
}

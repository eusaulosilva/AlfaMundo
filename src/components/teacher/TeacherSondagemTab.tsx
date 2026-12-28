import { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { HYPOTHESIS_LABELS, SONDAGEM_TEMPLATES } from "../../data/pedagogy";
import type {
  BimesterNumber,
  DiagnosticHypothesis,
  DiagnosticSession,
  DiagnosticSurvey,
  LiteracyPhase,
  StudentProfile,
  VoiceClip,
} from "../../types/alfamundo";
import { TeacherDiagnosticReview } from "../TeacherDiagnosticReview";

export interface TeacherSondagemTabProps {
  currentUserUid?: string;
  activeStudent: StudentProfile;
  surveys: DiagnosticSurvey[];
  diagnosticSessions: DiagnosticSession[];
  voiceClips: Record<string, VoiceClip>;
  onSaveSurvey: (input: {
    studentId: string;
    studentName: string;
    bimester: BimesterNumber;
    hypothesis: DiagnosticHypothesis;
    semanticField: string;
    wordsWritten: {
      polissilaba: string;
      trissilaba: string;
      dissilaba: string;
      monossilaba: string;
    };
    sentenceWritten: string;
    notes: string;
  }) => Promise<void>;
  onSaveDiagnosticSession: (input: {
    bimester: BimesterNumber;
    semanticField: string;
    targetWords: {
      polissilaba: string;
      trissilaba: string;
      dissilaba: string;
      monossilaba: string;
    };
    targetSentence: string;
    wordsWritten: {
      polissilaba: string;
      trissilaba: string;
      dissilaba: string;
      monossilaba: string;
    };
    sentenceWritten: string;
    suggestedHypothesis: DiagnosticHypothesis;
    suggestedReason: string;
  }) => Promise<void>;
  onValidateDiagnosticSession: (
    sessionId: string,
    input: {
      validatedHypothesis: DiagnosticHypothesis;
      teacherNotes: string;
      syncStudentId?: string;
      syncPhase?: LiteracyPhase;
    }
  ) => Promise<void>;
  onDeleteDiagnosticSession: (sessionId: string) => Promise<void>;
}

export function TeacherSondagemTab({
  currentUserUid,
  activeStudent,
  surveys,
  diagnosticSessions,
  voiceClips,
  onSaveSurvey,
  onSaveDiagnosticSession,
  onValidateDiagnosticSession,
  onDeleteDiagnosticSession,
}: TeacherSondagemTabProps) {
  // Sondagem Bimestral form state
  const [surveyBimester, setSurveyBimester] = useState<BimesterNumber>(1);
  const [surveyHypothesis, setSurveyHypothesis] = useState<DiagnosticHypothesis>('silabico_com_valor');
  const [semanticField, setSemanticField] = useState('Animais');
  const [wPoli, setWPoli] = useState('');
  const [wTri, setWTri] = useState('');
  const [wDi, setWDi] = useState('');
  const [wMono, setWMono] = useState('');
  const [sentenceWritten, setSentenceWritten] = useState('');
  const [surveyNotes, setSurveyNotes] = useState('');
  const [savingSurvey, setSavingSurvey] = useState(false);
  const [surveyNotice, setSurveyNotice] = useState<string | null>(null);

  const studentSurveys = surveys.filter((s) => s.studentId === activeStudent.id);
  const bimesterTemplate =
    SONDAGEM_TEMPLATES.find((t) => t.bimester === surveyBimester) || SONDAGEM_TEMPLATES[0];

  // Hydrate sondagem form when changing activeStudent or surveyBimester
  useEffect(() => {
    const existing = surveys.find(
      (s) => s.studentId === activeStudent.id && s.bimester === surveyBimester
    );
    if (existing) {
      setSurveyHypothesis(existing.hypothesis);
      setSemanticField(existing.semanticField);
      setWPoli(existing.wordsWritten.polissilaba);
      setWTri(existing.wordsWritten.trissilaba);
      setWDi(existing.wordsWritten.dissilaba);
      setWMono(existing.wordsWritten.monossilaba);
      setSentenceWritten(existing.sentenceWritten);
      setSurveyNotes(existing.notes);
    } else {
      const tpl = SONDAGEM_TEMPLATES.find((t) => t.bimester === surveyBimester) || SONDAGEM_TEMPLATES[0];
      setSemanticField(tpl.semanticField);
      setWPoli('');
      setWTri('');
      setWDi('');
      setWMono('');
      setSentenceWritten('');
      setSurveyNotes('');
    }
    setSurveyNotice(null);
  }, [activeStudent.id, surveyBimester, surveys]);

  const handleSaveSurveySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSurvey(true);
    setSurveyNotice(null);
    try {
      await onSaveSurvey({
        studentId: activeStudent.id,
        studentName: activeStudent.name,
        bimester: surveyBimester,
        hypothesis: surveyHypothesis,
        semanticField,
        wordsWritten: {
          polissilaba: wPoli,
          trissilaba: wTri,
          dissilaba: wDi,
          monossilaba: wMono,
        },
        sentenceWritten,
        notes: surveyNotes,
      });
      setSurveyNotice(`Sondagem do ${surveyBimester}º Bimestre salva para ${activeStudent.name}!`);
    } finally {
      setSavingSurvey(false);
    }
  };

  return (
        <div className="space-y-6">
          <TeacherDiagnosticReview
            activeStudent={activeStudent}
            sessions={diagnosticSessions}
            voiceClips={voiceClips}
            currentUserUid={currentUserUid}
            onSaveSession={onSaveDiagnosticSession}
            onValidateSession={onValidateDiagnosticSession}
            onDeleteSession={onDeleteDiagnosticSession}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Registro Manual Bimestral (Papel/Caderno) — {activeStudent.name}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600">
                    Para sondagens feitas no papel em sala: digite as 4 palavras (polissílaba → monossílaba) + 1 frase.
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {([1, 2, 3, 4] as BimesterNumber[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setSurveyBimester(b)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      surveyBimester === b
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {b}º Bim
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs">
              <p className="font-extrabold text-sky-950">
                Sugestão de ditado ({surveyBimester}º Bimestre • Campo: {bimesterTemplate.semanticField}):
              </p>
              <p className="mt-1 font-bold text-slate-700">
                1) {bimesterTemplate.polissilaba} • 2) {bimesterTemplate.trissilaba} • 3){' '}
                {bimesterTemplate.dissilaba} • 4) {bimesterTemplate.monossilaba} | Frase:{' '}
                <em>"{bimesterTemplate.sentence}"</em>
              </p>
            </div>

            <form onSubmit={(e) => void handleSaveSurveySubmit(e)} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700">
                    Hipótese de Escrita Identificada
                  </label>
                  <select
                    value={surveyHypothesis}
                    onChange={(e) => setSurveyHypothesis(e.target.value as DiagnosticHypothesis)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                  >
                    {Object.entries(HYPOTHESIS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700">
                    Campo Semântico Utilizado
                  </label>
                  <input
                    type="text"
                    value={semanticField}
                    onChange={(e) => setSemanticField(e.target.value)}
                    maxLength={60}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600">
                    Polissílaba (ex.: {bimesterTemplate.polissilaba}) — Como o aluno escreveu:
                  </label>
                  <input
                    type="text"
                    value={wPoli}
                    onChange={(e) => setWPoli(e.target.value)}
                    placeholder="Ex.: EFTE ou ELEFANTE"
                    maxLength={40}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600">
                    Trissílaba (ex.: {bimesterTemplate.trissilaba}) — Como escreveu:
                  </label>
                  <input
                    type="text"
                    value={wTri}
                    onChange={(e) => setWTri(e.target.value)}
                    placeholder="Ex.: MAKO ou MACACO"
                    maxLength={40}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600">
                    Dissílaba (ex.: {bimesterTemplate.dissilaba}) — Como escreveu:
                  </label>
                  <input
                    type="text"
                    value={wDi}
                    onChange={(e) => setWDi(e.target.value)}
                    placeholder="Ex.: AO ou SAPO"
                    maxLength={40}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600">
                    Monossílaba (ex.: {bimesterTemplate.monossilaba}) — Como escreveu:
                  </label>
                  <input
                    type="text"
                    value={wMono}
                    onChange={(e) => setWMono(e.target.value)}
                    placeholder="Ex.: A ou RÃ"
                    maxLength={40}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Frase escrita pelo estudante
                </label>
                <input
                  type="text"
                  value={sentenceWritten}
                  onChange={(e) => setSentenceWritten(e.target.value)}
                  placeholder={`Ex.: ${bimesterTemplate.sentence}`}
                  maxLength={120}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Observações pedagógicas (aparece também de forma carinhosa no Boletim e Família)
                </label>
                <textarea
                  rows={3}
                  value={surveyNotes}
                  onChange={(e) => setSurveyNotes(e.target.value)}
                  placeholder="Ex.: Já reconhece todas as vogais e consoantes contínuas (F, V, S, M). Vamos fortalecer pares P/B no próximo mês."
                  maxLength={500}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
              </div>

              {surveyNotice && (
                <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-900">
                  ✅ {surveyNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={savingSurvey}
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-amber-600 disabled:opacity-60"
              >
                <ClipboardCheck className="h-4 w-4" />
                {savingSurvey
                  ? 'Salvando Sondagem...'
                  : `Salvar Sondagem do ${surveyBimester}º Bimestre`}
              </button>
            </form>
          </section>

          {/* Timeline of Evolution (1st -> 4th Bimester) */}
          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Linha do Tempo — {activeStudent.name}
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Evolução das hipóteses de escrita ao longo do 1º ano:
            </p>
            <div className="mt-4 space-y-3">
              {([1, 2, 3, 4] as BimesterNumber[]).map((b) => {
                const found = studentSurveys.find((s) => s.bimester === b);
                return (
                  <div
                    key={b}
                    className={`rounded-2xl border-2 p-3.5 text-xs ${
                      found
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : 'border-dashed border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-800">{b}º Bimestre</span>
                      <span className="text-[10px] font-bold text-slate-500">
                        {found ? new Date(found.updatedAt).toLocaleDateString('pt-BR') : 'Sem registro'}
                      </span>
                    </div>
                    {found ? (
                      <>
                        <p className="mt-1 font-display text-sm font-bold text-emerald-900">
                          {HYPOTHESIS_LABELS[found.hypothesis]}
                        </p>
                        {found.sentenceWritten && (
                          <p className="mt-1 text-[11px] font-semibold text-slate-700">
                            Frase: "{found.sentenceWritten}"
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="mt-1 text-[11px] text-slate-400">
                        Clique em "{b}º Bim" ao lado para registrar.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
          </div>
        </div>
  );
}

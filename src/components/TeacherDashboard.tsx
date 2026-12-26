import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  Headphones,
  Mic,
  Play,
  Plus,
  Printer,
  Send,
  Square,
  Trash2,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import {
  COURSE_PLAN_1ANO,
  generatePedagogicalInterventions,
  PHASE_LABELS,
  ROADMAP_2027,
  TEACHER_VOICE_PROMPTS,
  TERRITORIES,
  TERRITORY_MAP,
} from '../data/curriculum';
import {
  buildProductiveGroups,
  computeStudentDescriptorMastery,
  FLUENCY_LABELS,
  HYPOTHESIS_LABELS,
  SAEB_DESCRIPTORS_1ANO,
  SONDAGEM_TEMPLATES,
  type DescriptorMastery,
} from '../data/pedagogy';
import { speakAsTeacher } from '../lib/speech';
import type {
  AttemptLog,
  BimesterNumber,
  DiagnosticHypothesis,
  DiagnosticSurvey,
  FluencyLevel,
  FluencyRecord,
  LiteracyPhase,
  ReadingEntry,
  StudentProfile,
  VoiceClip,
} from '../types/alfamundo';

interface TeacherDashboardProps {
  isSignedIn: boolean;
  teacherName: string;
  students: StudentProfile[];
  activeStudent: StudentProfile;
  attemptLogs: AttemptLog[];
  readingEntries: ReadingEntry[];
  surveys: DiagnosticSurvey[];
  fluencyRecords: FluencyRecord[];
  voiceClips: Record<string, VoiceClip>;
  onSelectStudent: (studentId: string) => void;
  onCreateStudent: (input: { name: string; turma: string; phase: LiteracyPhase }) => Promise<void>;
  onUpdatePhase: (studentId: string, phase: LiteracyPhase) => Promise<void>;
  onDeleteStudent: (studentId: string) => Promise<void>;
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
  onReviewFluency: (
    recordId: string,
    input: { fluencyLevel: FluencyLevel; wordsCorrect: number; teacherFeedback: string }
  ) => Promise<void>;
  onDeleteFluency: (recordId: string) => Promise<void>;
  onSaveVoiceClip: (input: {
    promptKey: string;
    label: string;
    mimeType: string;
    audioDataUrl: string;
    recordedBy: string;
  }) => Promise<void>;
  onDeleteVoiceClip: (clipId: string) => Promise<void>;
  onOpenPrintables: (preset?: 'boletim' | 'silabas') => void;
  onRequireSignIn: () => Promise<void>;
}

type TabId = 'turma' | 'saeb' | 'sondagem' | 'fluencia' | 'voz';

const MASTERY_STYLE: Record<DescriptorMastery, { bg: string; label: string; dot: string }> = {
  consolidado: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-300', label: 'Consolidado', dot: '🟢' },
  desenvolvimento: { bg: 'bg-amber-100 text-amber-950 border-amber-300', label: 'Em Desenv.', dot: '🟡' },
  atencao: { bg: 'bg-rose-100 text-rose-900 border-rose-300', label: 'Intervenção', dot: '🔴' },
  pendente: { bg: 'bg-slate-100 text-slate-500 border-slate-200', label: 'Pendente', dot: '⚪' },
};

export function TeacherDashboard({
  isSignedIn,
  teacherName,
  students,
  activeStudent,
  attemptLogs,
  readingEntries,
  surveys,
  fluencyRecords,
  voiceClips,
  onSelectStudent,
  onCreateStudent,
  onUpdatePhase,
  onDeleteStudent,
  onSaveSurvey,
  onReviewFluency,
  onDeleteFluency,
  onSaveVoiceClip,
  onDeleteVoiceClip,
  onOpenPrintables,
  onRequireSignIn,
}: TeacherDashboardProps) {
  const [tab, setTab] = useState<TabId>('turma');
  const [turmaFilter, setTurmaFilter] = useState<string>('todas');
  const [newName, setNewName] = useState('');
  const [newTurma, setNewTurma] = useState('1º Ano A');
  const [newPhase, setNewPhase] = useState<LiteracyPhase>('silabico');
  const [creating, setCreating] = useState(false);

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

  // Fluency review drafts keyed by recordId
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { level: FluencyLevel; wordsCorrect: number; feedback: string }>
  >({});
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);

  // Voice studio recorder state
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const roster = students.length > 0 ? students : [activeStudent];
  const uniqueTurmas = Array.from(new Set(roster.map((s) => s.turma)));
  const filteredRoster =
    turmaFilter === 'todas' ? roster : roster.filter((s) => s.turma === turmaFilter);

  const studentLogs = attemptLogs.filter((l) => l.studentId === activeStudent.id);
  const studentReadingCount = readingEntries
    .filter((e) => e.studentId === activeStudent.id)
    .reduce((acc, e) => acc + e.completedCount, 0);
  const studentSurveys = surveys.filter((s) => s.studentId === activeStudent.id);
  const pendingFluencyCount = fluencyRecords.filter((r) => r.fluencyLevel === 'pendente').length;
  const interventions = generatePedagogicalInterventions(activeStudent, attemptLogs);
  const productiveGroups = buildProductiveGroups(filteredRoster, attemptLogs, surveys);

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

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await onCreateStudent({ name: newName.trim(), turma: newTurma.trim(), phase: newPhase });
      setNewName('');
    } finally {
      setCreating(false);
    }
  };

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

  const startRecording = async (promptKey: string, label: string) => {
    if (!isSignedIn) {
      await onRequireSignIn();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceStatus('Seu navegador não suporta gravação de áudio direta pelo microfone.');
      return;
    }

    try {
      setVoiceStatus('Gravando... fale o som do fonema ou palavra com clareza (até 10 segundos).');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 24000 });
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl || dataUrl.length > 350000) {
            setVoiceStatus('Áudio muito longo. Tente gravar uma frase curta de até 10 segundos.');
            return;
          }
          try {
            await onSaveVoiceClip({
              promptKey,
              label,
              mimeType,
              audioDataUrl: dataUrl,
              recordedBy: teacherName || 'Professora Kátia Valeria Rocha',
            });
            setVoiceStatus(`Voz salva com sucesso para "${label}"!`);
          } catch (err) {
            setVoiceStatus(err instanceof Error ? err.message : 'Erro ao salvar gravação.');
          }
        };
        reader.readAsDataURL(blob);
      };

      recorderRef.current = recorder;
      setRecordingKey(promptKey);
      recorder.start();

      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setRecordingKey(null);
        }
      }, 10000);
    } catch {
      setVoiceStatus('Não foi possível acessar o microfone. Verifique a permissão do navegador.');
      setRecordingKey(null);
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    setRecordingKey(null);
  };

  const getReviewDraft = (rec: FluencyRecord) =>
    reviewDrafts[rec.id] || {
      level: rec.fluencyLevel === 'pendente' ? 'leitor_iniciante' : rec.fluencyLevel,
      wordsCorrect: rec.wordsCorrect || 5,
      feedback: rec.teacherFeedback || 'Parabéns pela sua leitura! Continue praticando com alegria!',
    };

  return (
    <div className="space-y-6">
      {/* Executive Educator Header */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              <GraduationCap className="h-3.5 w-3.5" />
              Área do Educador • Professora Kátia Valeria Rocha • 1º Ano EF
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Gestão Pedagógica BNCC & SAEB / CNCA
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Acompanhe o domínio dos 11 descritores, registre sondagens bimestrais, ouça a fluência
              leitora dos alunos e emita o boletim pedagógico A4.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenPrintables('boletim')}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-amber-600"
            >
              <Printer className="h-4 w-4" />
              Boletim Individual A4
            </button>
            <button
              type="button"
              onClick={() => onOpenPrintables('silabas')}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              Fichas Impressas
            </button>
          </div>
        </div>

        {/* Executive KPI Summary Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold text-slate-500">Estudantes na Turma</p>
            <p className="font-display text-2xl font-bold text-slate-900">{roster.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5">
            <p className="text-[11px] font-bold text-emerald-800">Missões Registradas</p>
            <p className="font-display text-2xl font-bold text-emerald-900">{attemptLogs.length}</p>
          </div>
          <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5">
            <p className="text-[11px] font-bold text-sky-800">Sondagens Salvas</p>
            <p className="font-display text-2xl font-bold text-sky-900">{surveys.length}</p>
          </div>
          <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-3.5">
            <p className="text-[11px] font-bold text-rose-800">Leituras p/ Ouvir</p>
            <p className="font-display text-2xl font-bold text-rose-900">{pendingFluencyCount}</p>
          </div>
        </div>

        {/* 5 Clean Educator Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {[
            { id: 'turma', label: 'Turma & Intervenções', icon: BarChart3 },
            { id: 'saeb', label: 'Mapa SAEB/CNCA (H01–H11)', icon: FileSpreadsheet },
            { id: 'sondagem', label: `Sondagem Bimestral (${studentSurveys.length}/4)`, icon: ClipboardCheck },
            {
              id: 'fluencia',
              label: `Fluência Leitora${pendingFluencyCount > 0 ? ` (${pendingFluencyCount})` : ''}`,
              icon: Headphones,
            },
            { id: 'voz', label: `Voz & Plano 1º Ano`, icon: Mic },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as TabId)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  tab === item.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: TURMA & INTERVENÇÕES */}
      {tab === 'turma' && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left column: Student roster & create form */}
          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <UserPlus className="h-5 w-5 text-amber-600" />
                Cadastrar Estudante
              </h3>
              <form onSubmit={(e) => void handleAddStudent(e)} className="mt-3 space-y-3">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nome da criança (ex.: Maria Clara)"
                  maxLength={60}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold focus:border-amber-500 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newTurma}
                    onChange={(e) => setNewTurma(e.target.value)}
                    placeholder="Turma (1º Ano A)"
                    maxLength={40}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                  />
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value as LiteracyPhase)}
                    className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                  >
                    {Object.entries(PHASE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-amber-600 disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {creating
                    ? 'Salvando...'
                    : isSignedIn
                      ? 'Adicionar à Turma'
                      : 'Entrar com Google e Salvar'}
                </button>
              </form>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Turma ({filteredRoster.length})
                </h3>
                {uniqueTurmas.length > 1 && (
                  <select
                    value={turmaFilter}
                    onChange={(e) => setTurmaFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold"
                  >
                    <option value="todas">Todas as turmas</option>
                    {uniqueTurmas.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="mt-3 space-y-2">
                {filteredRoster.map((st) => {
                  const selected = st.id === activeStudent.id;
                  return (
                    <div
                      key={st.id}
                      className={`flex items-center justify-between rounded-2xl border-2 px-3.5 py-2.5 transition ${
                        selected
                          ? 'border-amber-400 bg-amber-50'
                          : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectStudent(st.id)}
                        className="flex-1 text-left"
                      >
                        <p className="text-sm font-extrabold text-slate-900">{st.name}</p>
                        <p className="text-[11px] font-bold text-slate-500">
                          {st.turma} • {PHASE_LABELS[st.phase]} • ⭐ {st.totalStarsEarned}
                        </p>
                      </button>
                      {isSignedIn && students.length > 1 && (
                        <button
                          type="button"
                          onClick={() => void onDeleteStudent(st.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Remover aluno"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 2 columns: Selected student deep analytics */}
          <div className="space-y-5 lg:col-span-2">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Fase de Alfabetização</p>
                <select
                  value={activeStudent.phase}
                  onChange={(e) =>
                    void onUpdatePhase(activeStudent.id, e.target.value as LiteracyPhase)
                  }
                  className="mt-1.5 w-full rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-sm font-extrabold text-amber-950"
                >
                  {Object.entries(PHASE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Missões Concluídas</p>
                <p className="mt-1 font-display text-3xl font-bold text-sky-700">
                  {studentLogs.length}
                </p>
                <p className="text-[11px] font-semibold text-slate-500">
                  Nível adaptativo: {activeStudent.difficultyLevel}/3
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Caderno de Leitura</p>
                <p className="mt-1 font-display text-3xl font-bold text-emerald-700">
                  {studentReadingCount}
                </p>
                <p className="text-[11px] font-semibold text-slate-500">palavras registradas</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Desempenho por Território — {activeStudent.name}
              </h3>
              <div className="mt-4 space-y-3">
                {TERRITORIES.map((t) => {
                  const pts = activeStudent.worldStars[t.id] || 0;
                  const pct = Math.min(100, pts * 12);
                  return (
                    <div key={t.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-800">
                          {t.emoji} {t.title}{' '}
                          <span className="font-semibold text-slate-400">
                            ({t.bnccCode} • {t.saebDescriptors})
                          </span>
                        </span>
                        <span className="text-slate-600">{pts} estrelas</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${t.accentBg}`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Plano de Intervenção Pedagógica — {activeStudent.name}
              </h3>
              <p className="text-xs font-semibold text-slate-600">
                Sugestões práticas conectando jogo digital, intervenção oral/concreta e ficha impressa.
              </p>
              <div className="mt-3 space-y-2.5">
                {interventions.map((item, idx) => (
                  <div
                    key={`${item.territory}-${idx}`}
                    className="rounded-2xl border border-white bg-white p-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-slate-900">{item.title}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          item.level === 'reforco'
                            ? 'bg-rose-100 text-rose-800'
                            : item.level === 'atencao'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.bnccCode}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-600">
                      {item.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {studentLogs.length > 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Histórico Recente de Missões
                </h3>
                <div className="mt-3 divide-y divide-slate-100">
                  {studentLogs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-slate-800">
                          {TERRITORY_MAP[log.territory].emoji} {TERRITORY_MAP[log.territory].title}
                        </p>
                        <p className="font-semibold text-slate-500">
                          {new Date(log.createdAt).toLocaleDateString('pt-BR')} • {log.bnccCode}
                          {log.missedTopics.length > 0
                            ? ` • Reforçar: ${log.missedTopics.join(', ')}`
                            : ''}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 font-extrabold text-emerald-800">
                        {log.score}/{log.totalQuestions} de 1ª (+{log.starsEarned} ⭐)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MAPA DE CALOR SAEB/CNCA (H01-H11) & REAGRUPAMENTO PRODUTIVO */}
      {tab === 'saeb' && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Mapa de Domínio por Descritor SAEB / CNCA (1º Ano)
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Acompanhamento contínuo dos 11 descritores essenciais (`H01` a `H11`) para preparar
                  toda a turma ao ciclo de alfabetização.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-extrabold">
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-900">🟢 Consolidado</span>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-950">🟡 Em Desenv.</span>
                <span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-900">🔴 Intervenção</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">⚪ Pendente</span>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-slate-200 bg-slate-50">
                    <th className="px-3 py-2.5 font-extrabold text-slate-800">Estudante</th>
                    {SAEB_DESCRIPTORS_1ANO.map((d) => (
                      <th
                        key={d.code}
                        title={`${d.code} (${d.bncc}): ${d.description}`}
                        className="px-2 py-2.5 text-center font-extrabold text-slate-700"
                      >
                        <span className="block">{d.code}</span>
                        <span className="block text-[9px] font-semibold text-slate-400">
                          {d.bimester}ºB
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRoster.map((st) => {
                    const mastery = computeStudentDescriptorMastery(st, attemptLogs, surveys);
                    return (
                      <tr key={st.id} className="hover:bg-amber-50/40">
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => onSelectStudent(st.id)}
                            className="text-left font-extrabold text-slate-900 hover:text-amber-700"
                          >
                            {st.name}
                            <span className="block text-[10px] font-semibold text-slate-400">
                              {st.turma} • {PHASE_LABELS[st.phase]}
                            </span>
                          </button>
                        </td>
                        {SAEB_DESCRIPTORS_1ANO.map((d) => {
                          const status = mastery[d.code];
                          const style = MASTERY_STYLE[status];
                          return (
                            <td key={d.code} className="px-1.5 py-2 text-center">
                              <span
                                title={`${st.name} • ${d.code} (${d.shortTitle}): ${style.label}`}
                                className={`inline-flex items-center justify-center rounded-lg border px-2 py-1 text-[11px] font-extrabold ${style.bg}`}
                              >
                                {style.dot}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Productive Grouping Suggestions */}
          <section className="rounded-3xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
              <Users className="h-5 w-5 text-amber-600" />
              Reagrupamento Produtivo Sugerido (Sala de Aula)
            </h3>
            <p className="text-xs font-semibold text-slate-600">
              Agrupamento automático dos estudantes por proximidade de aprendizagem para oficinas
              dirigidas em sala.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {productiveGroups.map((group) => (
                <div
                  key={group.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-white bg-white p-4 shadow-xs"
                >
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        group.tone === 'rose'
                          ? 'bg-rose-100 text-rose-800'
                          : group.tone === 'amber'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {group.focusDescriptors}
                    </span>
                    <h4 className="mt-2 font-display text-base font-bold text-slate-900">
                      {group.title}
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {group.students.length > 0 ? (
                        group.students.map((st) => (
                          <span
                            key={st.id}
                            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800"
                          >
                            {st.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs italic text-slate-400">
                          Nenhum estudante neste grupo no momento.
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs font-semibold text-slate-600">
                    🎯 <strong>Oficina sugerida:</strong> {group.activityIdea}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Legend of all 11 Descriptors */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Guia Rápido dos Descritores SAEB / CNCA (1º Ano)
            </h3>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SAEB_DESCRIPTORS_1ANO.map((d) => (
                <div key={d.code} className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">
                      {d.code} — {d.shortTitle}
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                      {d.bncc}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-slate-600">{d.description}</p>
                  <p className="mt-1 text-[11px] font-bold text-emerald-800">
                    Sala de aula: {d.classroomActivity}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: SONDAGEM DIAGNÓSTICA BIMESTRAL (EMÍLIA FERREIRO) */}
      {tab === 'sondagem' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Sondagem Diagnóstica — {activeStudent.name}
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Ditado das 4 palavras do mesmo campo semântico (polissílaba → monossílaba) + 1 frase.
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
      )}

      {/* TAB 4: FLUÊNCIA LEITORA (ÁUDIOS DOS ALUNOS) */}
      {tab === 'fluencia' && (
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
      )}

      {/* TAB 5: ESTÚDIO DE VOZ DA PROFESSORA & PLANO 1º ANO / CRONOGRAMA 2027 */}
      {tab === 'voz' && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="font-display text-xl font-bold text-slate-900">
              Estúdio de Voz — Fonemas Puros & Palavras ({Object.keys(voiceClips).length})
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              Grave os fonemas puros do Método Fônico (ex.: <em>"ssss"</em>, <em>"ffff"</em>,{' '}
              <em>"vvvv"</em>) com a voz real da Professora Kátia. Onde houver gravação salva, o
              Quadro Fônico e os jogos reproduzirão automaticamente sua voz!
            </p>

            {voiceStatus && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900">
                {voiceStatus}
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TEACHER_VOICE_PROMPTS.map((item) => {
                const savedClip = voiceClips[item.key];
                const isRecordingThis = recordingKey === item.key;

                return (
                  <div
                    key={item.key}
                    className="flex flex-col justify-between rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display text-sm font-bold text-slate-900">
                          {item.label}
                        </h4>
                        {savedClip ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            Gravada
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            Padrão
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] italic text-slate-600">"{item.sampleText}"</p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {isRecordingThis ? (
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-700"
                        >
                          <Square className="h-3.5 w-3.5 fill-white" />
                          Parar
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={recordingKey !== null}
                          onClick={() => void startRecording(item.key, item.label)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-600 disabled:opacity-50"
                        >
                          <Mic className="h-3.5 w-3.5" />
                          {savedClip ? 'Regravar' : 'Gravar'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          speakAsTeacher(item.sampleText, { promptKey: item.key, voiceClips })
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        {savedClip ? (
                          <Play className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                        Ouvir
                      </button>

                      {savedClip && (
                        <button
                          type="button"
                          onClick={() => void onDeleteVoiceClip(savedClip.id)}
                          className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Remover gravação"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Plano de Curso 1º Ano (4 Bimestres • Método Fônico)
              </h3>
              <div className="mt-3 space-y-2.5">
                {COURSE_PLAN_1ANO.map((b) => (
                  <div key={b.bimester} className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900">
                        {b.label} ({b.cncaCycle}) — {b.title}
                      </span>
                      <span className="rounded bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-900">
                        {b.saebDescriptors.join(', ')}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-teal-800">{b.phonicSequence}</p>
                    <p className="mt-0.5 font-semibold text-slate-600">{b.goal}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Cronograma 2027 — Projeto Autoral SME
              </h3>
              <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-amber-50 text-amber-950">
                    <tr>
                      <th className="px-3 py-2 font-extrabold">Etapa</th>
                      <th className="px-3 py-2 font-extrabold">Desenvolvimento</th>
                      <th className="px-3 py-2 font-extrabold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ROADMAP_2027.map((row) => (
                      <tr key={row.etapa}>
                        <td className="px-3 py-2 font-extrabold text-slate-800">{row.etapa}</td>
                        <td className="px-3 py-2 font-semibold text-slate-600">
                          {row.desenvolvimento}
                        </td>
                        <td className="px-3 py-2">
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

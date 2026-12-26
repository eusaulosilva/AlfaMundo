import { useRef, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Mic,
  Play,
  Plus,
  Printer,
  Square,
  Trash2,
  UserPlus,
  Volume2,
} from 'lucide-react';
import {
  generatePedagogicalInterventions,
  PHASE_LABELS,
  ROADMAP_2027,
  TEACHER_VOICE_PROMPTS,
  TERRITORIES,
  TERRITORY_MAP,
} from '../data/curriculum';
import { speakAsTeacher } from '../lib/speech';
import type {
  AttemptLog,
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
  voiceClips: Record<string, VoiceClip>;
  onSelectStudent: (studentId: string) => void;
  onCreateStudent: (input: { name: string; turma: string; phase: LiteracyPhase }) => Promise<void>;
  onUpdatePhase: (studentId: string, phase: LiteracyPhase) => Promise<void>;
  onDeleteStudent: (studentId: string) => Promise<void>;
  onSaveVoiceClip: (input: {
    promptKey: string;
    label: string;
    mimeType: string;
    audioDataUrl: string;
    recordedBy: string;
  }) => Promise<void>;
  onDeleteVoiceClip: (clipId: string) => Promise<void>;
  onOpenPrintables: () => void;
  onRequireSignIn: () => Promise<void>;
}

type TabId = 'acompanhamento' | 'voz' | 'cronograma';

export function TeacherDashboard({
  isSignedIn,
  teacherName,
  students,
  activeStudent,
  attemptLogs,
  readingEntries,
  voiceClips,
  onSelectStudent,
  onCreateStudent,
  onUpdatePhase,
  onDeleteStudent,
  onSaveVoiceClip,
  onDeleteVoiceClip,
  onOpenPrintables,
  onRequireSignIn,
}: TeacherDashboardProps) {
  const [tab, setTab] = useState<TabId>('acompanhamento');
  const [newName, setNewName] = useState('');
  const [newTurma, setNewTurma] = useState('1º Ano A');
  const [newPhase, setNewPhase] = useState<LiteracyPhase>('silabico');
  const [creating, setCreating] = useState(false);

  // Voice studio recorder state
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const studentLogs = attemptLogs.filter((l) => l.studentId === activeStudent.id);
  const studentReadingCount = readingEntries
    .filter((e) => e.studentId === activeStudent.id)
    .reduce((acc, e) => acc + e.completedCount, 0);
  const interventions = generatePedagogicalInterventions(activeStudent, attemptLogs);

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
      setVoiceStatus('Gravando... fale de forma clara e pausada (até 10 segundos).');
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
      recorder.onstop = async () => {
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
            setVoiceStatus(`Voz salva com sucesso para "${label}"! A Professora Virtual já vai usá-la.`);
          } catch (err) {
            setVoiceStatus(err instanceof Error ? err.message : 'Erro ao salvar gravação.');
          }
        };
        reader.readAsDataURL(blob);
      };

      recorderRef.current = recorder;
      setRecordingKey(promptKey);
      recorder.start();

      // Auto-stop after 10 seconds to keep clip compact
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              <GraduationCap className="h-3.5 w-3.5" />
              Painel Pedagógico • Professora Kátia Valeria Rocha
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Acompanhamento Individual & BNCC
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Gerencie sua turma, acompanhe dificuldades em tempo real, grave sua própria voz e
              imprima atividades complementares.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPrintables}
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-slate-800"
          >
            <Printer className="h-4 w-4" />
            Atividades Impressas (A4)
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setTab('acompanhamento')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === 'acompanhamento'
                ? 'bg-amber-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            Turma e Evolução
          </button>
          <button
            type="button"
            onClick={() => setTab('voz')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === 'voz'
                ? 'bg-amber-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Mic className="h-4 w-4" />
            Estúdio de Voz da Professora ({Object.keys(voiceClips).length})
          </button>
          <button
            type="button"
            onClick={() => setTab('cronograma')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === 'cronograma'
                ? 'bg-amber-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Calendar className="h-4 w-4" />
            Cronograma 2027 & Proposta BNCC
          </button>
        </div>
      </section>

      {/* TAB 1: STUDENTS & ANALYTICS */}
      {tab === 'acompanhamento' && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left column: Student roster & create form */}
          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <UserPlus className="h-5 w-5 text-amber-600" />
                Cadastrar Aluno(a)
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
                      : 'Entrar com Google e Salvar Aluno'}
                </button>
              </form>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Alunos Cadastrados ({students.length || 1})
              </h3>
              <div className="mt-3 space-y-2">
                {(students.length > 0 ? students : [activeStudent]).map((st) => {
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
            {/* KPI Row */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Hipótese de Escrita</p>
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
                  Nível adaptativo atual: {activeStudent.difficultyLevel}/3
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Caderno de Leitura</p>
                <p className="mt-1 font-display text-3xl font-bold text-emerald-700">
                  {studentReadingCount}
                </p>
                <p className="text-[11px] font-semibold text-slate-500">
                  palavras lidas e registradas
                </p>
              </div>
            </div>

            {/* Progress per Territory */}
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
                          <span className="font-semibold text-slate-400">({t.bnccCode})</span>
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

            {/* Pedagogical Interventions */}
            <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Sugestões de Intervenção Pedagógica
              </h3>
              <p className="text-xs font-semibold text-slate-600">
                Geradas automaticamente a partir das missões e dificuldades identificadas.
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

            {/* Recent Mission History */}
            {studentLogs.length > 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Histórico Recente de Missões
                </h3>
                <div className="mt-3 divide-y divide-slate-100">
                  {studentLogs.slice(0, 8).map((log) => (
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

      {/* TAB 2: VOICE RECORDING STUDIO */}
      {tab === 'voz' && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Estúdio de Voz — Professora Virtual
              </h3>
              <p className="text-sm font-semibold text-slate-600">
                Grave instruções e palavras com a voz real da Professora Kátia. Onde houver gravação
                salva, as crianças ouvirão sua voz; nas demais, a voz sintetizada em português entra
                automaticamente.
              </p>
            </div>
          </div>

          {voiceStatus && (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
              {voiceStatus}
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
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
                      <h4 className="font-display text-base font-bold text-slate-900">
                        {item.label}
                      </h4>
                      {savedClip ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" />
                          Voz gravada
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                          Voz padrão
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs italic text-slate-600">"{item.sampleText}"</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {isRecordingThis ? (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-rose-700"
                      >
                        <Square className="h-3.5 w-3.5 fill-white" />
                        Parar e Salvar
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={recordingKey !== null}
                        onClick={() => void startRecording(item.key, item.label)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-amber-600 disabled:opacity-50"
                      >
                        <Mic className="h-3.5 w-3.5" />
                        {savedClip ? 'Regravar Voz' : 'Gravar Voz'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        speakAsTeacher(item.sampleText, {
                          promptKey: item.key,
                          voiceClips,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      {savedClip ? <Play className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      Testar Áudio
                    </button>

                    {savedClip && (
                      <button
                        type="button"
                        onClick={() => void onDeleteVoiceClip(savedClip.id)}
                        className="ml-auto rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Remover gravação personalizada"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: ROADMAP 2027 & BNCC PROPOSAL */}
      {tab === 'cronograma' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="font-display text-xl font-bold text-slate-900">
              Cronograma de Desenvolvimento 2027
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Planejamento autoral para aplicação piloto, avaliação pedagógica e apresentação às
              escolas e Secretaria Municipal de Educação.
            </p>
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-amber-50 text-amber-950">
                  <tr>
                    <th className="px-3.5 py-2.5 font-extrabold">Etapa</th>
                    <th className="px-3.5 py-2.5 font-extrabold">Desenvolvimento</th>
                    <th className="px-3.5 py-2.5 font-extrabold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ROADMAP_2027.map((row) => (
                    <tr key={row.etapa}>
                      <td className="px-3.5 py-2.5 font-extrabold text-slate-800">{row.etapa}</td>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-600">
                        {row.desenvolvimento}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="font-display text-xl font-bold text-slate-900">
              Matriz Pedagógica BNCC — AlfaMundo
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Projeto pedagógico e tecnológico autoral da Professora Kátia Valeria Rocha, dialogando
              com mídias digitais como ferramenta de alfabetização inclusiva.
            </p>
            <div className="mt-4 space-y-2.5">
              {TERRITORIES.map((t) => (
                <div key={t.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-900">
                      {t.emoji} {t.title}
                    </span>
                    <span className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-700 shadow-2xs">
                      {t.bnccCode}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-600">{t.bnccDescription}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

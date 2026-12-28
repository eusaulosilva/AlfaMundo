import { useRef, useState } from "react";
import {
  CheckCircle2,
  Mic,
  Play,
  ShieldCheck,
  Square,
  Trash2,
  Upload,
  UserPlus,
  Volume2,
} from "lucide-react";
import {
  COURSE_PLAN_1ANO,
  PHONEME_CARDS,
  READING_NOTEBOOK_DAYS,
  ROADMAP_2027,
} from "../../data/curriculum";
import { DIAGNOSTIC_DICTATION_DECKS } from "../../lib/psychogenesisClassifier";
import { speakAsTeacher, stopSpeaking, type NeuralTtsStatus } from "../../lib/speech";
import type {
  AuthorizedTeacher,
  BimesterNumber,
  VoiceClip,
} from "../../types/alfamundo";

export interface TeacherVoiceStudioTabProps {
  isSignedIn: boolean;
  isAdmin: boolean;
  teacherName: string;
  neuralTtsStatus: NeuralTtsStatus;
  voiceClips: Record<string, VoiceClip>;
  authorizedTeachers: AuthorizedTeacher[];
  onAddAuthorizedTeacher: (input: { email: string; name: string; school: string }) => Promise<void>;
  onRemoveAuthorizedTeacher: (email: string) => Promise<void>;
  onSaveVoiceClip: (input: {
    promptKey: string;
    label: string;
    mimeType: string;
    audioDataUrl: string;
    recordedBy: string;
  }) => Promise<void>;
  onDeleteVoiceClip: (clipId: string) => Promise<void>;
  onRequireSignIn: () => Promise<void>;
}

export function TeacherVoiceStudioTab({
  isSignedIn,
  isAdmin,
  teacherName,
  neuralTtsStatus,
  voiceClips,
  authorizedTeachers,
  onAddAuthorizedTeacher,
  onRemoveAuthorizedTeacher,
  onSaveVoiceClip,
  onDeleteVoiceClip,
  onRequireSignIn,
}: TeacherVoiceStudioTabProps) {
  // Authorized teachers management (coordinator/admin only)
  const [authTeacherEmail, setAuthTeacherEmail] = useState('');
  const [authTeacherName, setAuthTeacherName] = useState('');
  const [authTeacherSchool, setAuthTeacherSchool] = useState('Escola Municipal');
  const [savingTeacher, setSavingTeacher] = useState(false);

  // Voice studio recorder & upload state
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [voiceCategory, setVoiceCategory] = useState<'fonemas' | 'caderno' | 'ditado' | 'gravados'>('fonemas');
  const [voiceNotebookBim, setVoiceNotebookBim] = useState<BimesterNumber>(1);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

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

  const handleAudioFileUpload = async (
    promptKey: string,
    label: string,
    file: File | undefined
  ) => {
    if (!file) return;
    if (!isSignedIn) {
      await onRequireSignIn();
      return;
    }

    if (file.size > 255 * 1024) {
      setVoiceStatus(
        'Arquivo muito grande (máximo 255 KB — cerca de 12 a 15 segundos de áudio). Envie um clipe curto do celular ou use o botão Gravar.'
      );
      return;
    }

    const rawMime = file.type && file.type.startsWith('audio/') ? file.type : 'audio/mpeg';
    setUploadingKey(promptKey);
    setVoiceStatus(`Enviando áudio para "${label}"...`);

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        let dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (dataUrl.startsWith('data:application/octet-stream;base64,')) {
          dataUrl = dataUrl.replace('data:application/octet-stream;', `data:${rawMime};`);
        }
        if (!dataUrl.startsWith('data:audio/') || dataUrl.length > 350000) {
          setVoiceStatus(
            'Formato de áudio inválido ou arquivo acima do limite. Use .mp3, .m4a, .ogg ou .wav curtos.'
          );
          return;
        }
        await onSaveVoiceClip({
          promptKey,
          label,
          mimeType: rawMime,
          audioDataUrl: dataUrl,
          recordedBy: teacherName || 'Professora Kátia Valeria Rocha',
        });
        setVoiceStatus(`Áudio enviado e salvo com sucesso para "${label}"!`);
      } catch (err) {
        setVoiceStatus(err instanceof Error ? err.message : 'Erro ao salvar arquivo de áudio.');
      } finally {
        setUploadingKey(null);
      }
    };
    reader.onerror = () => {
      setVoiceStatus('Não foi possível ler o arquivo selecionado.');
      setUploadingKey(null);
    };
    reader.readAsDataURL(file);
  };

  return (
        <div className="space-y-6">
          {/* Etapa 5: Discrete Voice / TTS Provider Observability Card */}
          <section className="rounded-3xl border border-sky-200 bg-sky-50/60 p-4 shadow-xs sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      neuralTtsStatus.neuralAvailable
                        ? 'bg-emerald-100 text-emerald-950'
                        : 'bg-white text-sky-900 shadow-2xs'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {neuralTtsStatus.neuralAvailable
                      ? `Voz Neural Ativa: ${neuralTtsStatus.provider.toUpperCase()} (${neuralTtsStatus.voice || 'pt-BR'})`
                      : 'Modo Fallback Inteligente: Voz Natural pt-BR do Navegador'}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 shadow-2xs">
                    Cache servidor: {neuralTtsStatus.cachedItems || 0} áudios
                    {typeof neuralTtsStatus.cacheHits === 'number'
                      ? ` (${neuralTtsStatus.cacheHits} hits)`
                      : ''}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Prioridade automática: <strong>1) Áudio gravado pela professora (sempre vence!)</strong> →{' '}
                  <strong>2) Voz Humana da IA Offline (Chirp3-HD • fluida e sem gasto de cota)</strong> →{' '}
                  <strong>3) Web Speech pt-BR natural</strong> (apenas para palavras novas inéditas).
                </p>
                {neuralTtsStatus.lastError && (
                  <p className="text-[11px] font-bold text-amber-900">
                    Último fallback automático registrado: {neuralTtsStatus.lastError}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakAsTeacher('BOLA, CASA, RÃ, MAÇÃ E SOL! Vamos ler juntinhos sem pressa.', {
                      slow: false,
                    })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-sky-700"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  Testar Pronúncia
                </button>
                <button
                  type="button"
                  onClick={() => stopSpeaking()}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                >
                  <Square className="h-3 w-3" />
                  Parar
                </button>
              </div>
            </div>
          </section>

          {isAdmin && (
            <section className="rounded-3xl border-2 border-slate-300 bg-white p-6 shadow-xs">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Equipe Docente — Professores Autorizados ({authorizedTeachers.length})
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">
                    Adicione aqui o e-mail Google da <strong>Professora Kátia Valeria Rocha</strong>{' '}
                    (e de outros professores da escola) para liberar o acesso ao{' '}
                    <strong>Login de Professor(a)</strong>. Contas fora desta lista entram apenas
                    como Estudante/Pais.
                  </p>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!authTeacherEmail.trim()) return;
                  setSavingTeacher(true);
                  try {
                    await onAddAuthorizedTeacher({
                      email: authTeacherEmail.trim(),
                      name: authTeacherName.trim() || 'Professora',
                      school: authTeacherSchool.trim() || 'Escola Municipal',
                    });
                    setAuthTeacherEmail('');
                    setAuthTeacherName('');
                  } finally {
                    setSavingTeacher(false);
                  }
                }}
                className="mt-4 grid gap-2.5 sm:grid-cols-4"
              >
                <input
                  type="email"
                  required
                  value={authTeacherEmail}
                  onChange={(e) => setAuthTeacherEmail(e.target.value)}
                  placeholder="E-mail Google da professora"
                  maxLength={254}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
                <input
                  type="text"
                  required
                  value={authTeacherName}
                  onChange={(e) => setAuthTeacherName(e.target.value)}
                  placeholder="Nome (ex.: Profª Kátia Rocha)"
                  maxLength={80}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={authTeacherSchool}
                  onChange={(e) => setAuthTeacherSchool(e.target.value)}
                  placeholder="Escola"
                  maxLength={100}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
                <button
                  type="submit"
                  disabled={savingTeacher}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" />
                  {savingTeacher ? 'Autorizando...' : 'Autorizar Professor(a)'}
                </button>
              </form>

              {authorizedTeachers.length > 0 && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {authorizedTeachers.map((t) => (
                    <div
                      key={t.email}
                      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-slate-900">{t.name}</p>
                        <p className="font-semibold text-slate-500">
                          {t.email} • {t.school}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onRemoveAuthorizedTeacher(t.email)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Revogar acesso docente"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            {(() => {
              const greetingPrompts = [
                {
                  key: 'welcome',
                  label: 'Boas-vindas do AlfaMundo',
                  tag: 'Saudação',
                  sampleText: 'Olá, explorador! Que alegria ver você no AlfaMundo hoje!',
                },
                {
                  key: 'praise_correct',
                  label: 'Elogio ao acertar',
                  tag: 'Incentivo',
                  sampleText: 'Muito bem! Você acertou e ganhou uma estrela!',
                },
              ];

              const phonemePrompts = PHONEME_CARDS.map((p) => ({
                key: p.promptKey,
                label: `Fonema ${p.grapheme} (${p.phonemeNotation}) — ${p.exampleWord}`,
                tag: `${p.block}º Bim`,
                sampleText: p.spokenSound,
              }));

              const allNotebookPrompts = READING_NOTEBOOK_DAYS.flatMap((day) =>
                day.words.map((w) => ({
                  key: w.promptKey,
                  bimester: day.bimester,
                  label: `${w.emoji} Palavra: ${w.word}`,
                  tag: `${day.bimester}º Bim • ${w.syllables.join('-')}`,
                  sampleText: `${w.word.toLowerCase()}. Em sílabas: ${w.syllables.join(', ')}. ${w.word.toLowerCase()}.`,
                }))
              );

              const allDiagnosticPrompts = DIAGNOSTIC_DICTATION_DECKS.flatMap((deck) => [
                ...deck.words.map((w) => ({
                  key: w.promptKey,
                  label: `${w.emoji} Ditado: ${w.word}`,
                  tag: `${deck.bimester}º Bim • ${deck.semanticField} • ${w.slotLabel}`,
                  sampleText: w.spokenPrompt,
                })),
                {
                  key: deck.sentence.promptKey,
                  label: `${deck.sentence.emoji} Frase: ${deck.sentence.text}`,
                  tag: `${deck.bimester}º Bim • ${deck.semanticField} • Frase`,
                  sampleText: deck.sentence.spokenPrompt,
                },
              ]);

              const allCombined = [
                ...greetingPrompts,
                ...phonemePrompts,
                ...allNotebookPrompts,
                ...allDiagnosticPrompts,
              ];
              const visiblePrompts =
                voiceCategory === 'fonemas'
                  ? [...greetingPrompts, ...phonemePrompts]
                  : voiceCategory === 'caderno'
                    ? allNotebookPrompts.filter((w) => w.bimester === voiceNotebookBim)
                    : voiceCategory === 'ditado'
                      ? allDiagnosticPrompts
                      : allCombined.filter((item) => Boolean(voiceClips[item.key]));

              return (
                <>
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-900">
                        Estúdio de Voz — Fonemas, Caderno & Ditado ({Object.keys(voiceClips).length} gravados)
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        <strong>Grave direto pelo microfone</strong> ou{' '}
                        <strong>envie um áudio gravado no celular/WhatsApp</strong> (.mp3, .m4a,
                        .ogg, .wav até 255 KB). Onde houver gravação, o AlfaMundo usa a voz real da
                        Professora Kátia!
                      </p>
                    </div>
                  </div>

                  {/* Category Tabs */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVoiceCategory('fonemas')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        voiceCategory === 'fonemas'
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      🗣️ Saudações & 20 Fonemas ({greetingPrompts.length + phonemePrompts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceCategory('caderno')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        voiceCategory === 'caderno'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      📓 Caderno de Leitura (40 Palavras)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceCategory('ditado')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        voiceCategory === 'ditado'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      ✏️ Ditado Diagnóstico ({allDiagnosticPrompts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceCategory('gravados')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        voiceCategory === 'gravados'
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      ✅ Já Gravados ({Object.keys(voiceClips).length})
                    </button>
                  </div>

                  {voiceCategory === 'caderno' && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {READING_NOTEBOOK_DAYS.map((day) => (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => setVoiceNotebookBim(day.bimester)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                            voiceNotebookBim === day.bimester
                              ? 'bg-emerald-100 text-emerald-950 ring-2 ring-emerald-400'
                              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {day.title}
                        </button>
                      ))}
                    </div>
                  )}

                  {voiceStatus && (
                    <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900">
                      {voiceStatus}
                    </div>
                  )}

                  {visiblePrompts.length === 0 ? (
                    <div className="mt-4 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs font-semibold text-slate-500">
                      Nenhum áudio gravado ainda. Escolha um fonema ou palavra nas abas acima para
                      gravar ou enviar!
                    </div>
                  ) : (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {visiblePrompts.map((item) => {
                        const savedClip = voiceClips[item.key];
                        const isRecordingThis = recordingKey === item.key;
                        const isUploadingThis = uploadingKey === item.key;

                        return (
                          <div
                            key={item.key}
                            className="flex flex-col justify-between rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-4"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-extrabold uppercase text-slate-400">
                                    {item.tag}
                                  </span>
                                  <h4 className="font-display text-sm font-bold text-slate-900">
                                    {item.label}
                                  </h4>
                                </div>
                                {savedClip ? (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Gravada
                                  </span>
                                ) : (
                                  <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                    Padrão
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-[11px] italic text-slate-600">
                                "{item.sampleText}"
                              </p>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              {isRecordingThis ? (
                                <button
                                  type="button"
                                  onClick={stopRecording}
                                  className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-rose-700"
                                >
                                  <Square className="h-3 w-3 fill-white" />
                                  Parar
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={recordingKey !== null || isUploadingThis}
                                  onClick={() => void startRecording(item.key, item.label)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-amber-600 disabled:opacity-50"
                                >
                                  <Mic className="h-3 w-3" />
                                  {savedClip ? 'Regravar' : 'Gravar'}
                                </button>
                              )}

                              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-[11px] font-extrabold text-sky-900 hover:bg-sky-100">
                                <Upload className="h-3 w-3" />
                                <span>{isUploadingThis ? 'Enviando...' : 'Enviar'}</span>
                                <input
                                  type="file"
                                  accept="audio/*,.mp3,.m4a,.ogg,.wav,.webm"
                                  disabled={recordingKey !== null || isUploadingThis}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = '';
                                    void handleAudioFileUpload(item.key, item.label, file);
                                  }}
                                  className="hidden"
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() =>
                                  speakAsTeacher(item.sampleText, {
                                    promptKey: item.key,
                                    voiceClips,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                              >
                                {savedClip ? (
                                  <Play className="h-3 w-3" />
                                ) : (
                                  <Volume2 className="h-3 w-3" />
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
                  )}
                </>
              );
            })()}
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
  );
}

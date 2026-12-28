import { useEffect, useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import {
  generatePedagogicalInterventions,
  PHASE_LABELS,
  READING_NOTEBOOK_DAYS,
  SENTENCE_QUESTIONS,
  TERRITORIES,
  WORD_BUILD_QUESTIONS,
} from '../data/curriculum';
import {
  computeStudentDescriptorMastery,
  FLUENCY_LABELS,
  HYPOTHESIS_LABELS,
  SAEB_DESCRIPTORS_1ANO,
} from '../data/pedagogy';
import type {
  AttemptLog,
  DiagnosticSurvey,
  FluencyRecord,
  ReadingEntry,
  StudentProfile,
} from '../types/alfamundo';

export const INITIAL_SYLLABLE_WORKSHEET: ReadonlyArray<{
  id: string;
  emoji: string;
  word: string;
  correctSyllable: string;
  options: [string, string, string];
}> = [
  { id: 'syl_sapo', emoji: '🐸', word: 'SAPO', correctSyllable: 'SA', options: ['SA', 'PA', 'MA'] },
  { id: 'syl_pato', emoji: '🦆', word: 'PATO', correctSyllable: 'PA', options: ['BA', 'PA', 'MA'] },
  { id: 'syl_bola', emoji: '⚽', word: 'BOLA', correctSyllable: 'BO', options: ['PO', 'BO', 'LO'] },
  { id: 'syl_foca', emoji: '🦭', word: 'FOCA', correctSyllable: 'FO', options: ['FO', 'VO', 'FA'] },
  { id: 'syl_banana', emoji: '🍌', word: 'BANANA', correctSyllable: 'BA', options: ['MA', 'BA', 'NA'] },
  { id: 'syl_mala', emoji: '🧳', word: 'MALA', correctSyllable: 'MA', options: ['MA', 'LA', 'PA'] },
  { id: 'syl_gato', emoji: '🐱', word: 'GATO', correctSyllable: 'GA', options: ['CA', 'TA', 'GA'] },
  { id: 'syl_casa', emoji: '🏠', word: 'CASA', correctSyllable: 'CA', options: ['CA', 'SA', 'VA'] },
];

export type SheetKind =
  | 'boletim'
  | 'silabas'
  | 'rimas'
  | 'pares'
  | 'palavras'
  | 'tesourinha'
  | 'frases'
  | 'generos'
  | 'caderno';

interface PrintableStudioProps {
  student: StudentProfile;
  attemptLogs: AttemptLog[];
  readingEntries: ReadingEntry[];
  surveys: DiagnosticSurvey[];
  fluencyRecords: FluencyRecord[];
  initialSheet?: SheetKind;
}

const MASTERY_TEXT = {
  consolidado: 'Consolidado',
  desenvolvimento: 'Em Desenvolvimento',
  atencao: 'Em Intervenção',
  pendente: 'Não avaliado',
} as const;

export function PrintableStudio({
  student,
  attemptLogs,
  readingEntries,
  surveys,
  fluencyRecords,
  initialSheet = 'boletim',
}: PrintableStudioProps) {
  const [sheetKind, setSheetKind] = useState<SheetKind>(initialSheet);
  const [schoolName, setSchoolName] = useState('Escola Municipal — Projeto AlfaMundo (1º Ano)');
  const [teacherLabel, setTeacherLabel] = useState('Professora Kátia Valeria Rocha');
  const [uppercaseSheet, setUppercaseSheet] = useState(true);
  const [notebookBimesterIdx, setNotebookBimesterIdx] = useState(0);

  useEffect(() => {
    setSheetKind(initialSheet);
  }, [initialSheet]);

  const todayBr = new Date().toLocaleDateString('pt-BR');
  const masteryMap = computeStudentDescriptorMastery(student, attemptLogs, surveys);
  const studentSurveys = surveys.filter((s) => s.studentId === student.id);
  const studentFluency = fluencyRecords.filter((f) => f.studentId === student.id);
  const latestFluency = studentFluency[0];
  const totalWordsRead = readingEntries
    .filter((e) => e.studentId === student.id)
    .reduce((acc, e) => acc + e.completedCount, 0);
  const interventions = generatePedagogicalInterventions(student, attemptLogs);

  const sheetOptions: { id: SheetKind; label: string }[] = [
    { id: 'boletim', label: '📑 Boletim BNCC/SAEB' },
    { id: 'silabas', label: '🧩 Sílabas (H06)' },
    { id: 'rimas', label: '🎵 Rimas (H05)' },
    { id: 'pares', label: '🗣️ Pares Mínimos' },
    { id: 'palavras', label: '🏰 Montar Palavras' },
    { id: 'tesourinha', label: '✂️ Tesourinha (H04)' },
    { id: 'frases', label: '🚂 Frases (H09)' },
    { id: 'generos', label: '📝 Bilhete & Convite' },
    { id: 'caderno', label: '📓 Caderno 10 Palavras' },
  ];

  const isReport = sheetKind === 'boletim';

  return (
    <div className="space-y-6">
      {/* Controls (hidden when printing) */}
      <section className="no-print rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900">
              <FileText className="h-3.5 w-3.5" />
              Etapa 3 • Boletim Pedagógico & Atividades Impressas (A4)
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
              Estúdio de Impressão — 1º Ano (A4 / PDF)
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Emita o <strong>Boletim Pedagógico Individual BNCC/SAEB</strong> para pais e
              Secretaria de Educação ou imprima fichas fônicas complementares para o caderno.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-slate-900 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-slate-800"
          >
            <Printer className="h-4 w-4" />
            Imprimir / Salvar PDF
          </button>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {sheetOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSheetKind(opt.id)}
              className={`rounded-2xl border-2 px-3 py-2.5 text-xs font-extrabold transition ${
                sheetKind === opt.id
                  ? 'border-sky-500 bg-sky-50 text-sky-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            placeholder="Nome da escola"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
          />
          <input
            type="text"
            value={teacherLabel}
            onChange={(e) => setTeacherLabel(e.target.value)}
            placeholder="Nome da professora"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
          />
          {sheetKind === 'caderno' ? (
            <select
              value={notebookBimesterIdx}
              onChange={(e) => setNotebookBimesterIdx(Number(e.target.value))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
            >
              {READING_NOTEBOOK_DAYS.map((day, idx) => (
                <option key={day.id} value={idx}>
                  {day.title}
                </option>
              ))}
            </select>
          ) : (
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={uppercaseSheet}
                onChange={(e) => setUppercaseSheet(e.target.checked)}
                className="h-4 w-4 accent-sky-600"
              />
              Usar LETRA BASTÃO nas fichas
            </label>
          )}
        </div>
      </section>

      {/* Printable A4 Sheet */}
      <article
        className={`print-only-sheet mx-auto max-w-[210mm] rounded-3xl border-2 border-slate-300 bg-white p-8 shadow-md ${
          !isReport && uppercaseSheet ? 'uppercase tracking-wide' : ''
        }`}
      >
        {/* Official School Header with AlfaMundo + Lumi Owl Logo */}
        <header className="border-b-2 border-slate-800 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo-alfamundo.png?v=3"
                alt="Logo Oficial AlfaMundo — Coruja Lumi"
                className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-2 ring-lime-300"
              />
              <div>
                <p className="text-xs font-extrabold text-slate-600">{schoolName}</p>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  {isReport
                    ? 'BOLETIM PEDAGÓGICO INDIVIDUAL — ALFAMUNDO (1º ANO)'
                    : 'ALFAMUNDO — ATIVIDADE COMPLEMENTAR (1º ANO)'}
                </h1>
                <p className="text-xs font-bold text-slate-700">{teacherLabel}</p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 px-3 py-1.5 text-right text-[11px] font-extrabold">
              <p>BNCC + SAEB / CNCA</p>
              <p>DATA: {todayBr}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 text-xs font-bold sm:grid-cols-3">
            <div className="border-b border-slate-400 pb-1">
              ESTUDANTE: <span className="text-slate-900">{student.name}</span>
            </div>
            <div className="border-b border-slate-400 pb-1">
              TURMA: <span className="text-slate-900">{student.turma}</span>
            </div>
            <div className="border-b border-slate-400 pb-1">
              FASE: <span className="text-slate-900">{PHASE_LABELS[student.phase]}</span>
            </div>
          </div>
        </header>

        <div className="mt-6 space-y-6">
          {/* 1. BOLETIM PEDAGÓGICO INDIVIDUAL BNCC/SAEB */}
          {sheetKind === 'boletim' && (
            <>
              <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-300 bg-slate-50 p-3 text-center text-xs">
                <div>
                  <p className="font-bold text-slate-500">Estrelas</p>
                  <p className="font-display text-lg font-bold">{student.totalStarsEarned}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-500">Medalhas</p>
                  <p className="font-display text-lg font-bold">
                    {student.badges.length}/{TERRITORIES.length}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-slate-500">Palavras Lidas</p>
                  <p className="font-display text-lg font-bold">{totalWordsRead}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-500">Fluência Leitora</p>
                  <p className="text-[11px] font-extrabold text-slate-800">
                    {latestFluency ? FLUENCY_LABELS[latestFluency.fluencyLevel] : 'Em avaliação'}
                  </p>
                </div>
              </div>

              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  1. Matriz de Domínio — Descritores SAEB / CNCA (1º Ano)
                </h2>
                <table className="mt-2 w-full border-collapse border border-slate-300 text-left text-[11px]">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="border border-slate-300 px-2 py-1.5 font-extrabold">Código</th>
                      <th className="border border-slate-300 px-2 py-1.5 font-extrabold">Habilidade / BNCC</th>
                      <th className="border border-slate-300 px-2 py-1.5 font-extrabold">Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAEB_DESCRIPTORS_1ANO.map((d) => (
                      <tr key={d.code}>
                        <td className="border border-slate-300 px-2 py-1 font-extrabold">
                          {d.code} ({d.bimester}ºB)
                        </td>
                        <td className="border border-slate-300 px-2 py-1">
                          <strong>{d.shortTitle}</strong> ({d.bncc}) — {d.description}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 font-bold">
                          {MASTERY_TEXT[masteryMap[d.code]]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  2. Evolução da Sondagem Diagnóstica Bimestral (Emília Ferreiro)
                </h2>
                <div className="mt-2 grid grid-cols-4 gap-2 text-[11px]">
                  {[1, 2, 3, 4].map((b) => {
                    const s = studentSurveys.find((item) => item.bimester === b);
                    return (
                      <div key={b} className="rounded-xl border border-slate-300 p-2.5">
                        <p className="font-extrabold">{b}º Bimestre</p>
                        <p className="mt-1 font-bold text-slate-800">
                          {s ? HYPOTHESIS_LABELS[s.hypothesis] : 'Não registrado'}
                        </p>
                        {s?.sentenceWritten && (
                          <p className="mt-1 text-[10px] text-slate-600">"{s.sentenceWritten}"</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  3. Recomendações Pedagógicas e Parceria com a Família
                </h2>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-700">
                  {interventions.slice(0, 3).map((item, i) => (
                    <li key={i}>
                      <strong>{item.title}:</strong> {item.recommendation}
                    </li>
                  ))}
                  {latestFluency?.teacherFeedback && (
                    <li>
                      <strong>Recado da Professora sobre a Leitura:</strong> "
                      {latestFluency.teacherFeedback}"
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-8 pt-6 text-center text-xs font-bold">
                <div className="border-t border-slate-700 pt-2">
                  {teacherLabel}
                  <span className="block text-[10px] font-normal text-slate-500">
                    Professora Regente — 1º Ano
                  </span>
                </div>
                <div className="border-t border-slate-700 pt-2">
                  Assinatura do(a) Responsável
                  <span className="block text-[10px] font-normal text-slate-500">
                    Ciente do acompanhamento pedagógico
                  </span>
                </div>
              </div>
            </>
          )}

          {/* 2. SÍLABAS (H06) — Somente sílabas iniciais reais correspondentes a cada figura */}
          {sheetKind === 'silabas' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  ILHA DAS SÍLABAS — CIRCULE A SÍLABA INICIAL E COPIE A PALAVRA (EF01LP06 • H06)
                </h2>
                <p className="text-xs text-slate-600">
                  FALE O SOM DE CADA FIGURA DEVAGAR, CIRCULE A SÍLABA INICIAL CERTA E ESCREVA A
                  PALAVRA NA LINHA.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                {INITIAL_SYLLABLE_WORKSHEET.map((item) => (
                  <div key={item.id} className="rounded-2xl border-2 border-slate-300 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-4xl" role="img" aria-label={item.word}>
                        {item.emoji}
                      </span>
                      <div className="flex gap-2">
                        {item.options.map((opt) => (
                          <span
                            key={opt}
                            className="flex h-10 min-w-10 items-center justify-center rounded-xl border-2 border-slate-800 px-2.5 font-display text-sm font-bold"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-3.5 border-b-2 border-dashed border-slate-500 pt-3.5 text-[10px] text-slate-400">
                      ESCREVA A PALAVRA:
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 3. RODA DAS RIMAS (H05) */}
          {sheetKind === 'rimas' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  RODA DAS RIMAS — LIGUE AS FIGURAS QUE TERMINAM COM O MESMO SOM (EF01LP08 • H05)
                </h2>
                <p className="text-xs text-slate-600">
                  FALE EM VOZ ALTA OS NOMES DA COLUNA DA ESQUERDA E LIGUE COM A PALAVRA QUE RIMA À
                  DIREITA.
                </p>
              </div>
              <div className="space-y-4">
                {[
                  { left: '🦆 PATO', right: '🌀 MOLA' },
                  { left: '⚽ BOLA', right: '🐱 GATO' },
                  { left: '🧳 MALA', right: '🏠 CASA' },
                  { left: '🪽 ASA', right: '🛋️ SALA' },
                  { left: '🐸 SAPO', right: '🧣 TRAPO' },
                ].map((pair, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-6 px-4">
                    <div className="flex w-48 items-center justify-between rounded-xl border-2 border-slate-700 px-4 py-3 font-display text-lg font-bold">
                      <span>{pair.left}</span>
                      <span>●</span>
                    </div>
                    <div className="flex-1 border-b border-dotted border-slate-300" />
                    <div className="flex w-48 items-center justify-between rounded-xl border-2 border-slate-700 px-4 py-3 font-display text-lg font-bold">
                      <span>●</span>
                      <span>{pair.right}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 4. PARES MÍNIMOS (MÉTODO FÔNICO — EF01LP09) */}
          {sheetKind === 'pares' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  OFICINA FÔNICA — PARES MÍNIMOS F/V, P/B E T/D (EF01LP09 • H07)
                </h2>
                <p className="text-xs text-slate-600">
                  COLOQUE A MÃO NA GARGANTA PARA SENTIR SE O SOM VIBRA! PINTE A PALAVRA CERTA PARA
                  CADA FIGURA.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { emoji: '🐄', a: 'FACA', b: 'VACA', cue: 'F (VENTO) × V (VIBRA)' },
                  { emoji: '🦆', a: 'PATO', b: 'BATO', cue: 'P (SUAVE) × B (FORTE)' },
                  { emoji: '🎲', a: 'TADO', b: 'DADO', cue: 'T (SUAVE) × D (VIBRA)' },
                  { emoji: '🦭', a: 'FOCA', b: 'VOCA', cue: 'F (VENTO) × V (VIBRA)' },
                  { emoji: '⚽', a: 'POLA', b: 'BOLA', cue: 'P (SUAVE) × B (FORTE)' },
                  { emoji: '🦔', a: 'TATU', b: 'DATU', cue: 'T (SUAVE) × D (VIBRA)' },
                ].map((item, idx) => (
                  <div key={idx} className="rounded-2xl border-2 border-slate-300 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-4xl">{item.emoji}</span>
                      <div className="flex gap-2">
                        <span className="rounded-xl border-2 border-slate-800 px-3 py-1.5 font-display text-base font-bold">
                          {item.a}
                        </span>
                        <span className="rounded-xl border-2 border-slate-800 px-3 py-1.5 font-display text-base font-bold">
                          {item.b}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-[10px] font-bold text-slate-500">PISTA: {item.cue}</p>
                    <div className="mt-3 border-b-2 border-dashed border-slate-500 pt-3" />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 5. MONTAR PALAVRAS */}
          {sheetKind === 'palavras' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  REINO DAS PALAVRAS — JUNTE AS SÍLABAS E FORME A PALAVRA (EF01LP08 • H07/H08)
                </h2>
                <p className="text-xs text-slate-600">
                  LEIA AS SÍLABAS EMBARALHADAS, DESCUBRA A PALAVRA E ESCREVA NO ESPAÇO AO LADO.
                </p>
              </div>
              <div className="space-y-4">
                {WORD_BUILD_QUESTIONS.slice(0, 5).map((q, idx) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border-2 border-slate-300 p-4"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-extrabold">{idx + 1}.</span>
                      <span className="text-4xl">{q.emoji}</span>
                      <div className="flex gap-2">
                        {[...q.syllables].reverse().map((syl, sIdx) => (
                          <span
                            key={sIdx}
                            className="rounded-xl border-2 border-slate-700 px-3 py-1.5 font-display text-lg font-bold"
                          >
                            {syl}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="w-48 border-b-2 border-slate-700 pt-5" />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 6. TESOURINHA DAS FRASES (H04) */}
          {sheetKind === 'tesourinha' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  TESOURINHA DAS FRASES — SEPARE AS PALAVRAS COM UM TRAÇO E COPIE (EF01LP12 • H04)
                </h2>
                <p className="text-xs text-slate-600">
                  AS PALAVRAS GRUDARAM! FAÇA UM RISCO ( | ) ONDE DEVE TER ESPAÇO E REESCREVA A FRASE
                  ABAIXO.
                </p>
              </div>
              <div className="space-y-5">
                {[
                  { emoji: '🐸', glued: 'OSAPOPULANOLAGO' },
                  { emoji: '⚽', glued: 'ABOLAROLANASALA' },
                  { emoji: '🐱', glued: 'OGATOBEBELEITE' },
                  { emoji: '🦆', glued: 'OPATONADABEM' },
                  { emoji: '📖', glued: 'ANALÊOLIVRO' },
                ].map((item, idx) => (
                  <div key={idx} className="rounded-2xl border-2 border-slate-300 p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.emoji}</span>
                      <p className="font-display text-2xl font-bold tracking-[0.2em]">
                        {item.glued}
                      </p>
                    </div>
                    <div className="mt-6 border-b-2 border-slate-700" />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 7. TREM DAS FRASES (H09) */}
          {sheetKind === 'frases' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  TREM DAS FRASES — ORGANIZE AS PALAVRAS E ESCREVA A FRASE (EF01LP12 • H09)
                </h2>
                <p className="text-xs text-slate-600">
                  COLOQUE OS VAGÕES NA ORDEM CORRETA, DEIXANDO ESPAÇO ENTRE AS PALAVRAS.
                </p>
              </div>
              <div className="space-y-5">
                {SENTENCE_QUESTIONS.slice(0, 4).map((q, idx) => (
                  <div key={q.id} className="rounded-2xl border-2 border-slate-300 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold">{idx + 1}. 🚂</span>
                      <span className="text-2xl">{q.emoji}</span>
                      {[...q.words].reverse().map((w, i) => (
                        <span
                          key={i}
                          className="rounded-lg border-2 border-slate-700 px-3 py-1 font-display text-sm font-bold"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                    <div className="mt-6 border-b-2 border-slate-700" />
                    <div className="mt-5 border-b border-dashed border-slate-400" />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 8. GÊNEROS TEXTUAIS: BILHETE & CONVITE (H10/H11) */}
          {sheetKind === 'generos' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  VILA DAS HISTÓRIAS — LEITURA DE BILHETE E CONVITE (EF01LP16 • H10 / H11)
                </h2>
                <p className="text-xs text-slate-600">
                  LEIA O TEXTO COM ATENÇÃO E MARQUE UM X NA RESPOSTA CORRETA.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-slate-700 bg-slate-50 p-5 text-sm font-bold">
                <p>QUERIDA TURMA DO 1º ANO,</p>
                <p className="mt-2">
                  AMANHÃ TRAGAM O CADERNO DE LEITURA PARA A NOSSA RODA DE HISTÓRIAS!
                </p>
                <p className="mt-2">UM ABRAÇO, PROFESSORA KÁTIA.</p>
              </div>

              <div className="space-y-4 text-xs font-bold">
                <div>
                  <p>1. ESTE TEXTO É UM:</p>
                  <p className="mt-1.5">( ) BILHETE &nbsp;&nbsp;&nbsp; ( ) RECEITA DE BOLO &nbsp;&nbsp;&nbsp; ( ) LISTA DE COMPRAS</p>
                </div>
                <div>
                  <p>2. QUEM ESCREVEU O BILHETE?</p>
                  <div className="mt-4 w-72 border-b-2 border-slate-700" />
                </div>
                <div>
                  <p>3. O QUE AS CRIANÇAS DEVEM LEVAR AMANHÃ?</p>
                  <div className="mt-4 w-72 border-b-2 border-slate-700" />
                </div>
                <div>
                  <p>4. DESENHE O SEU CADERNO DE LEITURA NO QUADRO ABAIXO:</p>
                  <div className="mt-2 h-28 rounded-2xl border-2 border-dashed border-slate-500" />
                </div>
              </div>
            </>
          )}

          {/* 9. CADERNO DE LEITURA 10 PALAVRAS */}
          {sheetKind === 'caderno' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  CADERNO DE LEITURA — {READING_NOTEBOOK_DAYS[notebookBimesterIdx].title} (EF01LP05)
                </h2>
                <p className="text-xs text-slate-600">
                  FOCO FÔNICO: {READING_NOTEBOOK_DAYS[notebookBimesterIdx].phonicFocus}. LEIA EM VOZ
                  ALTA, SEPARE AS SÍLABAS E PINTE A ESTRELA!
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {READING_NOTEBOOK_DAYS[notebookBimesterIdx].words.map((w, idx) => (
                  <div
                    key={w.word}
                    className="flex items-center justify-between rounded-xl border-2 border-slate-300 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{w.emoji}</span>
                      <div>
                        <p className="font-display text-lg font-bold">
                          {idx + 1}. {w.word}
                        </p>
                        <p className="text-xs text-slate-500">
                          SÍLABAS: {w.syllables.map(() => '_____').join(' - ')}
                        </p>
                      </div>
                    </div>
                    <span className="text-xl" aria-label="Estrela para colorir">
                      ☆
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <footer className="mt-8 flex items-center justify-between gap-3 border-t border-slate-300 pt-3 text-[10px] font-bold text-slate-500">
          <div className="flex items-center gap-2">
            <img
              src="/icon-192.png?v=3"
              alt="Logo AlfaMundo — Coruja Lumi"
              className="h-6 w-6 rounded-md object-cover"
            />
            <span>ALFAMUNDO • MASCOTE LUMI — PROJETO PEDAGÓGICO AUTORAL • 1º ANO EF</span>
          </div>
          <span>
            {isReport
              ? 'ALINHADO À BNCC, SAEB E CNCA (MEC)'
              : 'CONQUISTA DO DIA: ( ) ⭐ ( ) ⭐⭐ ( ) ⭐⭐⭐'}
          </span>
        </footer>
      </article>
    </div>
  );
}

import { useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import {
  READING_NOTEBOOK_DAYS,
  SENTENCE_QUESTIONS,
  SYLLABLE_QUESTIONS,
  WORD_BUILD_QUESTIONS,
} from '../data/curriculum';
import type { StudentProfile } from '../types/alfamundo';

interface PrintableStudioProps {
  student: StudentProfile;
}

type SheetKind = 'silabas' | 'palavras' | 'caderno' | 'frases';

export function PrintableStudio({ student }: PrintableStudioProps) {
  const [sheetKind, setSheetKind] = useState<SheetKind>('silabas');
  const [schoolName, setSchoolName] = useState('Escola Municipal — Projeto AlfaMundo');
  const [teacherLabel, setTeacherLabel] = useState('Professora Kátia Valeria Rocha');
  const [uppercaseSheet, setUppercaseSheet] = useState(true);

  const todayBr = new Date().toLocaleDateString('pt-BR');

  return (
    <div className="space-y-6">
      {/* Controls (hidden when printing) */}
      <section className="no-print rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900">
              <FileText className="h-3.5 w-3.5" />
              Integração Digital + Caderno Físico
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
              Atividades Impressas (Folha A4)
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Gere fichas complementares prontas para imprimir ou salvar em PDF e colar no caderno de
              leitura dos alunos.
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

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { id: 'silabas', label: '🧩 Ilha das Sílabas' },
            { id: 'palavras', label: '🏰 Montar Palavras' },
            { id: 'caderno', label: '📓 Caderno 10 Palavras' },
            { id: 'frases', label: '🚂 Trem das Frases' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSheetKind(opt.id as SheetKind)}
              className={`rounded-2xl border-2 px-4 py-2.5 text-xs font-extrabold transition ${
                sheetKind === opt.id
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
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
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={uppercaseSheet}
              onChange={(e) => setUppercaseSheet(e.target.checked)}
              className="h-4 w-4 accent-sky-600"
            />
            Usar LETRA BASTÃO (CAIXA ALTA)
          </label>
        </div>
      </section>

      {/* Printable A4 Sheet */}
      <article
        className={`print-only-sheet mx-auto max-w-[210mm] rounded-3xl border-2 border-slate-300 bg-white p-8 shadow-md ${
          uppercaseSheet ? 'uppercase tracking-wide' : ''
        }`}
      >
        {/* Official School Header */}
        <header className="border-b-2 border-slate-800 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold text-slate-600">{schoolName}</p>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                ALFAMUNDO — ATIVIDADE COMPLEMENTAR
              </h1>
              <p className="text-xs font-bold text-slate-700">{teacherLabel}</p>
            </div>
            <div className="rounded-xl border border-slate-800 px-3 py-1.5 text-right text-[11px] font-extrabold">
              <p>ALINHADO À BNCC</p>
              <p>DATA: {todayBr}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 text-xs font-bold sm:grid-cols-2">
            <div className="border-b border-slate-400 pb-1">
              ALUNO(A): <span className="text-slate-900">{student.name}</span>
            </div>
            <div className="border-b border-slate-400 pb-1">
              TURMA: <span className="text-slate-900">{student.turma}</span>
            </div>
          </div>
        </header>

        {/* Sheet Body by Kind */}
        <div className="mt-6 space-y-6">
          {sheetKind === 'silabas' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  1. ILHA DAS SÍLABAS — CIRCULE A SÍLABA INICIAL E COPIE A PALAVRA (EF01LP06)
                </h2>
                <p className="text-xs text-slate-600">
                  OBSERVE CADA FIGURA, CIRCULE A SÍLABA COM QUE ELA COMEÇA E ESCREVA A PALAVRA NA
                  LINHA.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {SYLLABLE_QUESTIONS.slice(0, 6).map((q) => (
                  <div
                    key={q.id}
                    className="rounded-2xl border-2 border-slate-300 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-4xl">{q.emoji}</span>
                      <div className="flex gap-2">
                        {q.options.map((opt) => (
                          <span
                            key={opt}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-800 font-display text-base font-bold"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 border-b-2 border-dashed border-slate-500 pt-4 text-[10px] text-slate-400">
                      ESCREVA A PALAVRA:
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {sheetKind === 'palavras' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  2. REINO DAS PALAVRAS — JUNTE AS SÍLABAS E FORME A PALAVRA (EF01LP08)
                </h2>
                <p className="text-xs text-slate-600">
                  LEIA AS SÍLABAS EMBARALHADAS, DESCUBRA A PALAVRA E ESCREVA NO ESPAÇO ABAIXO.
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

          {sheetKind === 'caderno' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  3. CADERNO DE LEITURA — 10 PALAVRAS DIÁRIAS (EF01LP05)
                </h2>
                <p className="text-xs text-slate-600">
                  LEIA EM VOZ ALTA COM UM ADULTO, SEPARE AS SÍLABAS E PINTE A ESTRELA QUANDO
                  CONSEGUIR!
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {READING_NOTEBOOK_DAYS[0].words.map((w, idx) => (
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

          {sheetKind === 'frases' && (
            <>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  4. TREM DAS FRASES — ORGANIZE AS PALAVRAS E ESCREVA A FRASE (EF01LP12)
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
        </div>

        <footer className="mt-8 flex items-center justify-between border-t border-slate-300 pt-3 text-[10px] font-bold text-slate-500">
          <span>ALFAMUNDO — UMA AVENTURA PELO UNIVERSO DA ALFABETIZAÇÃO</span>
          <span>CONQUISTA DO DIA: ( ) ⭐ ( ) ⭐⭐ ( ) ⭐⭐⭐</span>
        </footer>
      </article>
    </div>
  );
}

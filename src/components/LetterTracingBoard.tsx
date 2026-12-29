import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Palette,
  PenTool,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ALPHABET_TRACING_ITEMS } from '../data/alphabetTracing';
import { getTracingItemsForGrade } from '../data/multiYearActivities';
import { formatLiteracyText, getLetterStyleClass, type LetterStyle } from '../lib/literacyFormat';
import { playFriendlyClick, playGentleSound, speakAsTeacher } from '../lib/speech';
import type { GradeYear, StudentProfile, VoiceClip } from '../types/alfamundo';
import { ConfettiBurst } from './ConfettiBurst';

interface LetterTracingBoardProps {
  student: StudentProfile;
  gradeYear?: GradeYear;
  voiceClips: Record<string, VoiceClip>;
  letterStyle: LetterStyle;
  onExit: () => void;
}

const INK_COLORS = [
  { id: 'sky', label: 'Azul', hex: '#0284c7' },
  { id: 'amber', label: 'Laranja', hex: '#ea580c' },
  { id: 'emerald', label: 'Verde', hex: '#059669' },
  { id: 'violet', label: 'Roxo', hex: '#7c3aed' },
  { id: 'rose', label: 'Rosa', hex: '#e11d48' },
];

type TracingFontMode = 'bastao' | 'cursiva';

export function LetterTracingBoard({
  student,
  gradeYear = 1,
  voiceClips,
  letterStyle,
  onExit,
}: LetterTracingBoardProps) {
  const isMultiYearWordMode = gradeYear >= 2;
  const storageKey =
    gradeYear === 1
      ? `alfamundo_traced_${student.id}`
      : `alfamundo_traced_${student.id}_g${gradeYear}`;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [fontMode, setFontMode] = useState<TracingFontMode>(
    isMultiYearWordMode || letterStyle === 'cursiva' ? 'cursiva' : 'bastao'
  );
  const [inkHex, setInkHex] = useState(INK_COLORS[0].hex);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [practicedLetters, setPracticedLetters] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setSelectedIndex(0);
    if (gradeYear >= 2) {
      setFontMode('cursiva');
    }
    try {
      const raw = window.localStorage.getItem(storageKey);
      setPracticedLetters(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setPracticedLetters([]);
    }
  }, [gradeYear, storageKey]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const multiYearWords = gradeYear !== 1 ? getTracingItemsForGrade(gradeYear) : [];
  const totalItems = isMultiYearWordMode ? multiYearWords.length : ALPHABET_TRACING_ITEMS.length;
  const safeIndex = Math.min(selectedIndex, Math.max(0, totalItems - 1));

  const item1 = ALPHABET_TRACING_ITEMS[isMultiYearWordMode ? 0 : safeIndex];
  const itemMulti = isMultiYearWordMode ? multiYearWords[safeIndex] : null;
  const activeKey = itemMulti ? itemMulti.id : item1.letter;
  const displayGlyph = itemMulti
    ? fontMode === 'bastao'
      ? itemMulti.displayText
      : itemMulti.lowerText
    : fontMode === 'bastao'
      ? item1.letter
      : item1.lower;
  const isPracticed = practicedLetters.includes(activeKey);

  // Sync canvas logical size cleanly on resize / letter change
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
    setHasDrawn(false);
  }, [safeIndex, fontMode, gradeYear]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    if (!pt) return;
    drawingRef.current = true;
    lastPointRef.current = pt;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.fillStyle = inkHex;
      ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getPoint(e);
    const prev = lastPointRef.current;
    const ctx = canvasRef.current?.getContext('2d');
    if (!pt || !prev || !ctx) return;
    ctx.strokeStyle = inkHex;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleCompleteLetter = () => {
    playGentleSound('celebrate');
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 1800);
    if (!practicedLetters.includes(activeKey)) {
      const next = [...practicedLetters, activeKey];
      setPracticedLetters(next);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage restrictions
      }
    }
    const spokenDone = itemMulti
      ? `Muito bem! ${itemMulti.spokenPrompt}`
      : `Muito bem! ${item1.spokenPrompt}`;
    speakAsTeacher(spokenDone, {
      slow: student.inclusiveSettings.slowSpeech,
      voiceClips,
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <ConfettiBurst active={celebrating} calmMode={student.inclusiveSettings.highContrast} />

      {/* Header */}
      <section className="rounded-[2rem] border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              onExit();
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao Mapa</span>
          </button>

          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3.5 py-1.5 text-xs font-extrabold text-indigo-900">
            <PenTool className="h-3.5 w-3.5" />
            <span>
              {isMultiYearWordMode
                ? `${practicedLetters.length}/${totalItems} palavras praticadas • Caligrafia ${gradeYear}º Ano`
                : `${practicedLetters.length}/26 letras praticadas • BNCC EF01LP11`}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {isMultiYearWordMode
                ? `✍️ Oficina de Caligrafia — ${gradeYear}º Ano`
                : '✏️ Quadro de Traçado das Letras'}
            </h2>
            <p className="text-sm font-bold text-slate-600">
              {isMultiYearWordMode
                ? 'Pratique a escrita cursiva e legível de palavras-chave do seu ano escolar passando o dedo ou o mouse sobre o guia!'
                : 'Passe o dedo ou o mouse por cima da letra seguindo a direção de cima para baixo e da esquerda para a direita!'}
            </p>
          </div>

          <div className="inline-flex self-start rounded-2xl border-2 border-indigo-200 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => {
                playFriendlyClick();
                setFontMode('bastao');
              }}
              className={`min-h-[38px] rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                fontMode === 'bastao'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              ABC Bastão
            </button>
            <button
              type="button"
              onClick={() => {
                playFriendlyClick();
                setFontMode('cursiva');
              }}
              className={`min-h-[38px] rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                fontMode === 'cursiva'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              abc Cursiva
            </button>
          </div>
        </div>
      </section>

      {/* Main Tracing Stage */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_0.9fr]">
        <section className="rounded-[2rem] border-2 border-amber-300 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
                {itemMulti ? itemMulti.emoji : item1.emoji}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-700">
                  {itemMulti
                    ? `${itemMulti.focusTag} • ${fontMode === 'bastao' ? 'Letra Bastão' : 'Letra Cursiva'}`
                    : `${item1.isVowel ? 'Vogal' : 'Consoante'} • ${fontMode === 'bastao' ? 'Letra Bastão' : 'Letra Cursiva'}`}
                </p>
                <p className={`truncate text-lg font-bold text-slate-900 ${getLetterStyleClass(letterStyle)}`}>
                  {itemMulti
                    ? formatLiteracyText(itemMulti.displayText, letterStyle)
                    : formatLiteracyText(`${item1.letter} de ${item1.word}`, letterStyle)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const spoken = itemMulti
                  ? itemMulti.spokenPrompt
                  : `${item1.spokenPrompt} ${item1.word.toLowerCase()}.`;
                speakAsTeacher(spoken, {
                  slow: student.inclusiveSettings.slowSpeech,
                  promptKey: itemMulti?.promptKey,
                  voiceClips,
                });
              }}
              className="btn-playful inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-amber-600"
            >
              <Volume2 className="h-4 w-4" />
              <span>{isMultiYearWordMode ? 'Ouvir Palavra' : 'Ouvir Letra'}</span>
            </button>
          </div>

          {/* Direction & tip banner */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sky-50 px-3.5 py-2 text-xs font-extrabold text-sky-900">
            <span>
              ➡️{' '}
              {itemMulti
                ? itemMulti.strokeHint
                : fontMode === 'bastao'
                  ? item1.strokeHintBastao
                  : item1.strokeHintCursiva}
            </span>
            <span className="shrink-0 text-[11px] text-sky-700">↓ Cima → Baixo</span>
          </div>

          {/* Interactive Tracing Canvas with Lined Paper + Giant Guide Letter/Word */}
          <div className="relative h-72 w-full overflow-hidden rounded-3xl border-2 border-dashed border-indigo-300 bg-amber-50/40 select-none sm:h-80">
            {/* Literacy notebook horizontal guide lines */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/4 border-t border-dashed border-sky-200" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-sky-300/80" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-1/4 border-t-2 border-rose-200/80" />

            {/* Giant translucent guide glyph */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 flex items-center justify-center px-3 text-center leading-none text-indigo-300/55 select-none ${
                isMultiYearWordMode
                  ? fontMode === 'cursiva'
                    ? 'font-cursive text-6xl sm:text-7xl md:text-8xl'
                    : 'font-display text-4xl font-extrabold tracking-wide sm:text-5xl md:text-6xl'
                  : fontMode === 'cursiva'
                    ? 'font-cursive text-[12rem] sm:text-[13.5rem]'
                    : 'font-display text-[11.5rem] font-extrabold sm:text-[13rem]'
              }`}
              style={{
                WebkitTextStroke: isMultiYearWordMode
                  ? '1.5px rgba(99, 102, 241, 0.35)'
                  : '3px rgba(99, 102, 241, 0.35)',
              }}
            >
              {displayGlyph}
            </div>

            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              className="relative z-10 h-full w-full cursor-crosshair"
            />
          </div>

          {/* Ink palette & actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-slate-500" />
              {INK_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`Cor ${c.label}`}
                  onClick={() => setInkHex(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    inkHex === c.hex ? 'scale-110 border-slate-900 shadow-sm' : 'border-white'
                  }`}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
              >
                <Eraser className="h-4 w-4" />
                <span>Apagar</span>
              </button>

              <button
                type="button"
                disabled={!hasDrawn}
                onClick={handleCompleteLetter}
                className="btn-playful inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {isPracticed
                    ? 'Praticar de Novo!'
                    : isMultiYearWordMode
                      ? 'Concluir Palavra!'
                      : 'Terminei esta Letra!'}
                </span>
              </button>
            </div>
          </div>

          {/* Prev / Next item */}
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                playFriendlyClick();
                setSelectedIndex((i) => (i - 1 + totalItems) % totalItems);
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-200"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Anterior</span>
            </button>
            <span className="text-xs font-extrabold text-slate-500">
              {isMultiYearWordMode ? 'Palavra' : 'Letra'} {safeIndex + 1} de {totalItems}
            </span>
            <button
              type="button"
              onClick={() => {
                playFriendlyClick();
                setSelectedIndex((i) => (i + 1) % totalItems);
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-indigo-100 px-3 py-1.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-200"
            >
              <span>Próxima</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Selector Grid */}
        <section className="rounded-[2rem] border-2 border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <h3 className="font-display text-base font-bold text-slate-900">
            {isMultiYearWordMode
              ? `✍️ Palavras do ${gradeYear}º Ano para Caligrafia`
              : '🔤 Escolha uma letra do Alfabeto'}
          </h3>
          <p className="mt-0.5 text-xs font-bold text-slate-500">
            {isMultiYearWordMode
              ? 'Toque em qualquer palavra para treinar a cursiva • ✅ = concluída'
              : 'Vogais em destaque amarelo • ✅ = letra já treinada'}
          </p>

          {isMultiYearWordMode ? (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {multiYearWords.map((entry, idx) => {
                const active = idx === safeIndex;
                const done = practicedLetters.includes(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      playFriendlyClick();
                      setSelectedIndex(idx);
                      speakAsTeacher(entry.spokenPrompt, {
                        slow: student.inclusiveSettings.slowSpeech,
                        promptKey: entry.promptKey,
                        voiceClips,
                      });
                    }}
                    className={`relative flex min-h-[50px] items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-2 text-left transition active:scale-95 ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-indigo-50'
                    }`}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <span className="shrink-0 text-xl">{entry.emoji}</span>
                      <span
                        className={`am-safe-text font-bold ${
                          fontMode === 'cursiva' ? 'font-cursive text-2xl leading-none' : 'text-sm'
                        }`}
                      >
                        {fontMode === 'bastao' ? entry.displayText : entry.lowerText}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          active ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {entry.focusTag}
                      </span>
                      {done && (
                        <CheckCircle2
                          className={`h-4 w-4 ${active ? 'text-emerald-200' : 'text-emerald-600'}`}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-5">
              {ALPHABET_TRACING_ITEMS.map((entry, idx) => {
                const active = idx === safeIndex;
                const done = practicedLetters.includes(entry.letter);
                return (
                  <button
                    key={entry.letter}
                    type="button"
                    onClick={() => {
                      playFriendlyClick();
                      setSelectedIndex(idx);
                      speakAsTeacher(entry.spokenPrompt, {
                        slow: student.inclusiveSettings.slowSpeech,
                        voiceClips,
                      });
                    }}
                    className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-2xl border-2 text-lg font-extrabold transition active:scale-95 ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : entry.isVowel
                          ? 'border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <span className={fontMode === 'cursiva' ? 'font-cursive text-2xl leading-none' : ''}>
                      {fontMode === 'bastao' ? entry.letter : entry.lower}
                    </span>
                    {done && (
                      <CheckCircle2
                        className={`absolute -top-1 -right-1 h-4 w-4 rounded-full bg-white ${
                          active ? 'text-emerald-500' : 'text-emerald-600'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

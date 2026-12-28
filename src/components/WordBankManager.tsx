import { useRef, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Copy,
  Edit3,
  ListPlus,
  Mic,
  Plus,
  Search,
  Square,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { READING_BANK_CATEGORY_LABELS } from '../data/readingBanksSeed';
import { formatFriendlyError } from '../lib/literacyFormat';
import { speakAsTeacher } from '../lib/speech';
import type {
  BnccSkill,
  ReadingBank,
  ReadingBankCategory,
  ReadingBankItem,
  VoiceClip,
} from '../types/alfamundo';

const CATEGORIES: ReadingBankCategory[] = [
  'silabas_simples',
  'monossilabas',
  'dissilabas',
  'trissilabas',
  'polissilabas',
  'frases_curtas',
  'pequenos_textos',
];

const DEFAULT_BNCC_BY_CATEGORY: Record<ReadingBankCategory, string[]> = {
  silabas_simples: ['EF01LP05', 'EF01LP06', 'EF01LP08', 'EF12LP01'],
  monossilabas: ['EF01LP06', 'EF01LP07', 'EF12LP01'],
  dissilabas: ['EF01LP06', 'EF01LP08', 'EF01LP09', 'EF12LP01'],
  trissilabas: ['EF01LP06', 'EF01LP08', 'EF01LP13', 'EF12LP01'],
  polissilabas: ['EF01LP06', 'EF01LP08', 'EF12LP01'],
  frases_curtas: ['EF01LP01', 'EF01LP12', 'EF12LP01'],
  pequenos_textos: ['EF01LP01', 'EF01LP12', 'EF01LP16', 'EF12LP01'],
};

interface WordBankManagerProps {
  isAdmin: boolean;
  teacherName: string;
  bnccSkills: BnccSkill[];
  readingBanks: ReadingBank[];
  voiceClips: Record<string, VoiceClip>;
  onCreateBank: (input: {
    name: string;
    category: ReadingBankCategory;
    bnccCodes: string[];
    items: ReadingBankItem[];
    active: boolean;
  }) => Promise<void>;
  onUpdateBank: (
    bankId: string,
    input: {
      name: string;
      category: ReadingBankCategory;
      bnccCodes: string[];
      items: ReadingBankItem[];
      active: boolean;
    }
  ) => Promise<void>;
  onToggleBankActive: (bankId: string, active: boolean) => Promise<void>;
  onDeleteBank: (bankId: string) => Promise<void>;
  onSaveVoiceClip: (input: {
    promptKey: string;
    label: string;
    mimeType: string;
    audioDataUrl: string;
    recordedBy: string;
  }) => Promise<void>;
  onDeleteVoiceClip: (clipId: string) => Promise<void>;
}

function makeItemFromText(text: string, idx: number, syllables?: string): ReadingBankItem {
  const slug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 24);
  const stamp = `${Date.now().toString(36).slice(-4)}_${idx + 1}`;
  const id = `it_${slug || 'w'}_${stamp}`.slice(0, 50);
  const promptKey = `wb_${slug || 'w'}_${stamp}`.slice(0, 50);
  return {
    id,
    text: text.trim().slice(0, 300),
    promptKey,
    ...(syllables?.trim() ? { syllables: syllables.trim().slice(0, 80) } : {}),
  };
}

export function WordBankManager({
  isAdmin,
  teacherName,
  bnccSkills,
  readingBanks,
  voiceClips,
  onCreateBank,
  onUpdateBank,
  onToggleBankActive,
  onDeleteBank,
  onSaveVoiceClip,
  onDeleteVoiceClip,
}: WordBankManagerProps) {
  const [categoryFilter, setCategoryFilter] = useState<ReadingBankCategory | 'todas'>('todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedBankId, setExpandedBankId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Create / Edit Form State
  const [showForm, setShowForm] = useState(false);
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<ReadingBankCategory>('silabas_simples');
  const [formBnccCodes, setFormBnccCodes] = useState<string[]>(
    DEFAULT_BNCC_BY_CATEGORY.silabas_simples
  );
  const [formItems, setFormItems] = useState<ReadingBankItem[]>([]);
  const [formActive, setFormActive] = useState(true);
  const [singleText, setSingleText] = useState('');
  const [singleSyllables, setSingleSyllables] = useState('');
  const [batchText, setBatchText] = useState('');
  const [savingBank, setSavingBank] = useState(false);

  // Inline item voice recording state
  const [recordingPromptKey, setRecordingPromptKey] = useState<string | null>(null);
  const [uploadingPromptKey, setUploadingPromptKey] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const filteredBanks = readingBanks.filter((bank) => {
    if (categoryFilter !== 'todas' && bank.category !== categoryFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      const inName = bank.name.toLowerCase().includes(q);
      const inItems = bank.items.some((i) => i.text.toLowerCase().includes(q));
      const inBncc = bank.bnccCodes.some((c) => c.toLowerCase().includes(q));
      if (!inName && !inItems && !inBncc) return false;
    }
    return true;
  });

  const activeCount = readingBanks.filter((b) => b.active).length;

  const openCreateForm = () => {
    setEditingBankId(null);
    setFormName('');
    setFormCategory('silabas_simples');
    setFormBnccCodes(DEFAULT_BNCC_BY_CATEGORY.silabas_simples);
    setFormItems([]);
    setFormActive(true);
    setSingleText('');
    setSingleSyllables('');
    setBatchText('');
    setShowForm(true);
    setNotice(null);
  };

  const openEditForm = (bank: ReadingBank) => {
    setEditingBankId(bank.id);
    setFormName(bank.name);
    setFormCategory(bank.category);
    setFormBnccCodes(bank.bnccCodes.length > 0 ? [...bank.bnccCodes] : ['EF12LP01']);
    setFormItems(bank.items.map((i) => ({ ...i })));
    setFormActive(bank.active);
    setSingleText('');
    setSingleSyllables('');
    setBatchText('');
    setShowForm(true);
    setNotice(null);
  };

  const handleDuplicateSeed = (bank: ReadingBank) => {
    setEditingBankId(null);
    setFormName(`${bank.name} (Minha Turma)`);
    setFormCategory(bank.category);
    setFormBnccCodes([...bank.bnccCodes]);
    setFormItems(bank.items.map((item, idx) => makeItemFromText(item.text, idx, item.syllables)));
    setFormActive(true);
    setSingleText('');
    setSingleSyllables('');
    setBatchText('');
    setShowForm(true);
    setNotice({
      type: 'ok',
      text: 'Cópia pronta para personalização! Ajuste as palavras/frases e clique em Salvar Banco.',
    });
  };

  const toggleBnccCode = (code: string) => {
    setFormBnccCodes((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const handleAddSingleItem = () => {
    const trimmed = singleText.trim();
    if (!trimmed) return;
    if (formItems.length >= 10) {
      setNotice({
        type: 'err',
        text: 'Cada bloco suporta até 10 itens (você pode criar quantos blocos temáticos quiser!).',
      });
      return;
    }
    setFormItems((prev) => [...prev, makeItemFromText(trimmed, prev.length, singleSyllables)]);
    setSingleText('');
    setSingleSyllables('');
  };

  const handleAddBatchItems = () => {
    const raw = batchText.trim();
    if (!raw) return;
    const isSentenceOrText =
      formCategory === 'frases_curtas' || formCategory === 'pequenos_textos';
    const pieces = isSentenceOrText
      ? raw.split(/\r?\n+/)
      : raw.split(/[\r\n,;]+/);

    const cleaned = pieces.map((s) => s.trim()).filter(Boolean);
    if (cleaned.length === 0) return;

    const remaining = Math.max(0, 10 - formItems.length);
    if (remaining === 0) {
      setNotice({
        type: 'err',
        text: 'Este bloco já atingiu 10 itens (crie um novo bloco para adicionar mais!).',
      });
      return;
    }

    const toAdd = cleaned.slice(0, remaining).map((entry, idx) => {
      const [wordPart, sylPart] = entry.split('|').map((p) => p.trim());
      return makeItemFromText(wordPart || entry, formItems.length + idx, sylPart);
    });
    setFormItems((prev) => [...prev, ...toAdd]);
    setBatchText('');
    setNotice({
      type: 'ok',
      text: `${toAdd.length} ${toAdd.length === 1 ? 'item adicionado' : 'itens adicionados'} em lote!`,
    });
  };

  const handleSubmitBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (formName.trim().length < 2) {
      setNotice({ type: 'err', text: 'Informe um nome com pelo menos 2 caracteres.' });
      return;
    }
    if (formItems.length === 0) {
      setNotice({
        type: 'err',
        text: 'Adicione pelo menos 1 palavra, frase ou texto antes de salvar.',
      });
      return;
    }
    setSavingBank(true);
    try {
      if (editingBankId) {
        await onUpdateBank(editingBankId, {
          name: formName.trim(),
          category: formCategory,
          bnccCodes: formBnccCodes,
          items: formItems,
          active: formActive,
        });
        setNotice({ type: 'ok', text: `Banco "${formName.trim()}" atualizado com sucesso!` });
      } else {
        await onCreateBank({
          name: formName.trim(),
          category: formCategory,
          bnccCodes: formBnccCodes,
          items: formItems,
          active: formActive,
        });
        setNotice({
          type: 'ok',
          text: `Novo banco "${formName.trim()}" criado e já disponível para o Teste de Fluência!`,
        });
      }
      setShowForm(false);
      setEditingBankId(null);
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível salvar este banco agora.'),
      });
    } finally {
      setSavingBank(false);
    }
  };

  const startRecordingItemAudio = async (item: ReadingBankItem) => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNotice({ type: 'err', text: 'Este navegador não suporta gravação de áudio pelo microfone.' });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 20000 });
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
            setNotice({ type: 'err', text: 'Áudio muito longo. Grave até 10 segundos.' });
            return;
          }
          try {
            await onSaveVoiceClip({
              promptKey: item.promptKey,
              label: item.text.slice(0, 100),
              mimeType,
              audioDataUrl: dataUrl,
              recordedBy: teacherName || 'Professora',
            });
            setNotice({ type: 'ok', text: `Voz da professora salva para "${item.text.slice(0, 32)}"!` });
          } catch (err) {
            setNotice({
              type: 'err',
              text: formatFriendlyError(err, 'Erro ao salvar áudio gravado.'),
            });
          }
        };
        reader.readAsDataURL(blob);
      };

      recorderRef.current = recorder;
      setRecordingPromptKey(item.promptKey);
      recorder.start();

      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setRecordingPromptKey(null);
        }
      }, 10000);
    } catch {
      setNotice({ type: 'err', text: 'Permita o microfone no navegador para gravar sua voz.' });
      setRecordingPromptKey(null);
    }
  };

  const stopRecordingItemAudio = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    setRecordingPromptKey(null);
  };

  const handleUploadItemAudio = (item: ReadingBankItem, file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setNotice({ type: 'err', text: 'Envie apenas arquivos de áudio (MP3, WAV, OGG, M4A ou WEBM).' });
      return;
    }
    if (file.size > 250000) {
      setNotice({ type: 'err', text: 'Arquivo de áudio muito grande (limite de 250 KB).' });
      return;
    }
    setUploadingPromptKey(item.promptKey);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        await onSaveVoiceClip({
          promptKey: item.promptKey,
          label: item.text.slice(0, 100),
          mimeType: file.type || 'audio/mpeg',
          audioDataUrl: dataUrl,
          recordedBy: teacherName || 'Professora',
        });
        setNotice({ type: 'ok', text: `Áudio enviado para "${item.text.slice(0, 32)}"!` });
      } catch (err) {
        setNotice({ type: 'err', text: formatFriendlyError(err, 'Erro ao enviar arquivo de áudio.') });
      } finally {
        setUploadingPromptKey(null);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Header & CTA */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-950">
              <BookMarked className="h-3.5 w-3.5" />
              Gestão de Bancos de Palavras, Frases e Textos • BNCC 1º Ano
            </span>
            <h3 className="mt-2 font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Bancos de Leitura ({readingBanks.length} total • {activeCount} ativos)
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-600 sm:text-sm">
              Crie, edite, importe listas em lote, vincule habilidades da BNCC e grave áudios
              próprios. Todos os bancos <strong>ativos</strong> aparecem imediatamente no{' '}
              <strong>Teste de Fluência (60 PPM)</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-slate-800 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Novo Banco de Palavras</span>
          </button>
        </div>

        {notice && (
          <div
            role={notice.type === 'err' ? 'alert' : 'status'}
            className={`mt-4 flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs font-bold ${
              notice.type === 'err'
                ? 'border-rose-200 bg-rose-50 text-rose-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            <span className="min-w-0 break-words">{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="shrink-0 rounded-lg p-1 hover:bg-white/60"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Search & Category Filter */}
        <div className="mt-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar banco por nome, palavra ou código BNCC (ex.: EF01LP16)..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-xs font-semibold text-slate-800 focus:border-amber-500 focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('todas')}
              className={`min-h-[34px] rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                categoryFilter === 'todas'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Todas ({readingBanks.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = readingBanks.filter((b) => b.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[34px] rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    categoryFilter === cat
                      ? 'bg-amber-500 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-amber-50'
                  }`}
                >
                  {READING_BANK_CATEGORY_LABELS[cat].emoji}{' '}
                  {READING_BANK_CATEGORY_LABELS[cat].shortLabel} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Create / Edit Bank Form */}
      {showForm && (
        <section className="animate-pop-in rounded-3xl border-2 border-amber-300 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h4 className="font-display text-lg font-bold text-slate-900">
              {editingBankId ? '✏️ Editar Banco de Leitura' : '✨ Criar Novo Banco de Leitura'}
            </h4>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={(e) => void handleSubmitBank(e)} className="mt-4 space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-extrabold text-slate-700">Nome do Banco *</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex.: Palavras da Semana — Família do P e B"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-extrabold text-slate-700">Categoria BNCC *</span>
                <select
                  value={formCategory}
                  onChange={(e) => {
                    const nextCat = e.target.value as ReadingBankCategory;
                    setFormCategory(nextCat);
                    if (!editingBankId) {
                      setFormBnccCodes(DEFAULT_BNCC_BY_CATEGORY[nextCat]);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {READING_BANK_CATEGORY_LABELS[cat].emoji}{' '}
                      {READING_BANK_CATEGORY_LABELS[cat].label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* BNCC Multi-Select Picker */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-700">
                  Habilidades BNCC Relacionadas ({formBnccCodes.length} selecionadas)
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Toque para marcar ou desmarcar
                </span>
              </div>
              <div className="max-h-44 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {bnccSkills.map((skill) => {
                    const selected = formBnccCodes.includes(skill.code);
                    return (
                      <button
                        key={skill.code}
                        type="button"
                        onClick={() => toggleBnccCode(skill.code)}
                        className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                          selected
                            ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span className="font-extrabold">{skill.code}</span>
                        <span className="ml-1.5 font-semibold text-slate-600">
                          — {skill.knowledgeObject}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Add Items: Individual + Batch */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="text-xs font-extrabold text-slate-800">
                  1. Adicionar item individual
                </p>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={singleText}
                    onChange={(e) => setSingleText(e.target.value)}
                    placeholder={
                      formCategory === 'frases_curtas' || formCategory === 'pequenos_textos'
                        ? 'Digite a frase ou pequeno texto...'
                        : 'Digite a palavra (ex.: BOLA)'
                    }
                    maxLength={300}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={singleSyllables}
                      onChange={(e) => setSingleSyllables(e.target.value)}
                      placeholder="Sílabas (opcional, ex.: BO-LA)"
                      maxLength={80}
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={handleAddSingleItem}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-amber-600"
                    >
                      <Plus className="h-4 w-4" />
                      Adicionar
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-sky-200 bg-sky-50/60 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-sky-950">
                  <ListPlus className="h-4 w-4 text-sky-600" />
                  2. Importar em lote (quebra de linha ou vírgula)
                </p>
                <textarea
                  rows={3}
                  value={batchText}
                  onChange={(e) => setBatchText(e.target.value)}
                  placeholder={
                    formCategory === 'frases_curtas' || formCategory === 'pequenos_textos'
                      ? 'Cole 1 frase ou pequeno texto por linha...'
                      : 'Cole várias palavras separadas por linha ou vírgula.\nEx.: BOLA, CASA, PATO\nou BOLA | BO-LA'
                  }
                  className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={handleAddBatchItems}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sky-700"
                >
                  <ListPlus className="h-4 w-4" />
                  Adicionar Lista em Lote
                </button>
              </div>
            </div>

            {/* Live Items Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700">
                  Itens neste bloco ({formItems.length}/10)
                </span>
                {formItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFormItems([])}
                    className="text-[11px] font-bold text-rose-600 hover:underline"
                  >
                    Limpar todos
                  </button>
                )}
              </div>

              {formItems.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-xs font-semibold text-slate-500">
                  Nenhum item ainda. Use o campo individual ou cole uma lista em lote acima.
                </p>
              ) : (
                <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-3">
                  {formItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-extrabold text-slate-900">
                          {idx + 1}. {item.text}
                        </p>
                        {item.syllables && (
                          <p className="text-[10px] font-bold text-sky-700">{item.syllables}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setFormItems((prev) => prev.filter((x) => x.id !== item.id))
                        }
                        className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Remover item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-extrabold text-slate-700">
                <input
                  type="checkbox"
                  checked={formActive}
                  onChange={(e) => setFormActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-amber-500"
                />
                <span>Ativar imediatamente para o Teste de Fluência (60 PPM)</span>
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingBank}
                  className="min-h-[42px] rounded-xl bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60"
                >
                  {savingBank ? 'Salvando...' : editingBankId ? 'Salvar Alterações' : 'Criar Banco'}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* Reading Banks List */}
      <section className="space-y-3">
        {filteredBanks.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">
            Nenhum banco encontrado para este filtro.
          </div>
        ) : (
          filteredBanks.map((bank) => {
            const canEditDirectly = !bank.isSystemSeed || isAdmin;
            const isExpanded = expandedBankId === bank.id;
            const recordedCount = bank.items.filter((i) => Boolean(voiceClips[i.promptKey])).length;

            return (
              <div
                key={bank.id}
                className={`rounded-3xl border-2 bg-white p-4 shadow-xs transition sm:p-5 ${
                  bank.active ? 'border-slate-200' : 'border-slate-200 bg-slate-50/70 opacity-85'
                }`}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                        {READING_BANK_CATEGORY_LABELS[bank.category].emoji}{' '}
                        {READING_BANK_CATEGORY_LABELS[bank.category].label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          bank.isSystemSeed
                            ? 'bg-sky-100 text-sky-900'
                            : 'bg-violet-100 text-violet-900'
                        }`}
                      >
                        {bank.isSystemSeed ? 'Seed BNCC 1º Ano' : 'Personalizado'}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          bank.active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {bank.active ? 'Ativo no Teste 60 PPM' : 'Inativo'}
                      </span>
                    </div>

                    <h4 className="font-display text-lg font-bold text-slate-900">{bank.name}</h4>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-600">
                      <span>{bank.items.length} itens</span>
                      <span>•</span>
                      <span>
                        {recordedCount > 0
                          ? `🎙️ ${recordedCount} com voz da professora`
                          : '🗣️ Voz natural automática'}
                      </span>
                      {bank.bnccCodes.map((code) => (
                        <span
                          key={code}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-700"
                        >
                          {code}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedBankId(isExpanded ? null : bank.id)}
                      className="min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-slate-50"
                    >
                      {isExpanded ? 'Ocultar Itens & Voz' : 'Ver Itens & Gravar Voz'}
                    </button>

                    {canEditDirectly ? (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await onToggleBankActive(bank.id, !bank.active);
                              setNotice({
                                type: 'ok',
                                text: bank.active
                                  ? `"${bank.name}" desativado.`
                                  : `"${bank.name}" ativado para os alunos!`,
                              });
                            } catch (err) {
                              setNotice({
                                type: 'err',
                                text: formatFriendlyError(err, 'Erro ao atualizar status do banco.'),
                              });
                            }
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
                          title={bank.active ? 'Desativar banco' : 'Ativar banco'}
                        >
                          {bank.active ? (
                            <ToggleRight className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <ToggleLeft className="h-4 w-4 text-slate-400" />
                          )}
                          <span>{bank.active ? 'Ativo' : 'Inativo'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditForm(bank)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-950 hover:bg-amber-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Editar</span>
                        </button>

                        {!bank.isSystemSeed && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Excluir permanentemente o banco "${bank.name}"?`))
                                return;
                              try {
                                await onDeleteBank(bank.id);
                                setNotice({ type: 'ok', text: `Banco "${bank.name}" excluído.` });
                              } catch (err) {
                                setNotice({
                                  type: 'err',
                                  text: formatFriendlyError(err, 'Não foi possível excluir o banco.'),
                                });
                              }
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Excluir</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDuplicateSeed(bank)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-amber-600"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Duplicar para Editar</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Items & Per-Item Audio Recorder / Uploader */}
                {isExpanded && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="mb-3 text-xs font-bold text-slate-600">
                      Grave ou envie sua voz para itens específicos — os demais usam automaticamente
                      a <strong>Voz Natural pt-BR</strong>.
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                      {bank.items.map((item, idx) => {
                        const existingClip = voiceClips[item.promptKey];
                        const isRec = recordingPromptKey === item.promptKey;
                        const isUp = uploadingPromptKey === item.promptKey;

                        return (
                          <div
                            key={item.id}
                            className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-xs sm:flex-row sm:items-center"
                          >
                            <div className="min-w-0">
                              <p className="break-words font-extrabold text-slate-900">
                                {idx + 1}. {item.text}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                {item.syllables && (
                                  <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-900">
                                    {item.syllables}
                                  </span>
                                )}
                                {existingClip ? (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Voz gravada
                                  </span>
                                ) : (
                                  <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500">
                                    Voz natural auto
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  speakAsTeacher(item.text, {
                                    promptKey: item.promptKey,
                                    voiceClips,
                                  })
                                }
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-950 hover:bg-amber-200"
                                title="Ouvir item"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                                Ouvir
                              </button>

                              {isRec ? (
                                <button
                                  type="button"
                                  onClick={stopRecordingItemAudio}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1 text-[11px] font-extrabold text-white"
                                >
                                  <Square className="h-3 w-3 fill-white" />
                                  Parar
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => void startRecordingItemAudio(item)}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-slate-900 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-slate-800"
                                  title="Gravar com microfone"
                                >
                                  <Mic className="h-3.5 w-3.5" />
                                  Gravar
                                </button>
                              )}

                              <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-slate-700 hover:bg-slate-100">
                                <Upload className="h-3.5 w-3.5" />
                                <span>{isUp ? '...' : 'Subir'}</span>
                                <input
                                  type="file"
                                  accept="audio/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    handleUploadItemAudio(item, e.target.files?.[0] || null);
                                    e.target.value = '';
                                  }}
                                />
                              </label>

                              {existingClip && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (!window.confirm('Apagar o áudio gravado deste item?')) return;
                                    try {
                                      await onDeleteVoiceClip(existingClip.id);
                                      setNotice({
                                        type: 'ok',
                                        text: 'Áudio removido — item voltou para voz natural automática.',
                                      });
                                    } catch (err) {
                                      setNotice({
                                        type: 'err',
                                        text: formatFriendlyError(err, 'Erro ao remover áudio.'),
                                      });
                                    }
                                  }}
                                  className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-2 text-rose-700 hover:bg-rose-100"
                                  title="Apagar áudio gravado"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}

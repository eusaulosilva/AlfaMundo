import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookMarked,
  Calendar,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Filter,
  Globe2,
  Lock,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { READING_BANK_CATEGORY_LABELS } from '../data/readingBanksSeed';
import type { PedagogicalPlanInput } from '../lib/firestoreStore';
import { formatFriendlyError } from '../lib/literacyFormat';
import type {
  BimesterNumber,
  BnccSkill,
  PedagogicalPlan,
  PedagogicalPlanAttachment,
  PedagogicalPlanScope,
  PedagogicalPlanStatus,
  ReadingBank,
} from '../types/alfamundo';
import {
  PlanAttachmentsManager,
  type PlanAttachmentUploadPayload,
} from './PlanAttachmentsManager';

interface PedagogicalPlannerProps {
  bnccSkills: BnccSkill[];
  readingBanks: ReadingBank[];
  plans: PedagogicalPlan[];
  attachments: PedagogicalPlanAttachment[];
  availableTurmas: string[];
  onCreatePlan: (input: PedagogicalPlanInput) => Promise<void>;
  onUpdatePlan: (planId: string, input: PedagogicalPlanInput) => Promise<void>;
  onDeletePlan: (planId: string) => Promise<void>;
  onUploadAttachment: (payload: PlanAttachmentUploadPayload) => Promise<void>;
  onReplaceAttachmentFile: (
    attachment: PedagogicalPlanAttachment,
    input: { fileName: string; mimeType: string; sizeBytes: number; chunks: string[] }
  ) => Promise<void>;
  onUpdateAttachmentSharing: (
    attachment: PedagogicalPlanAttachment,
    input: { visibleToParents: boolean; familyGuidance: string }
  ) => Promise<void>;
  onDeleteAttachment: (attachment: PedagogicalPlanAttachment) => Promise<void>;
  onLoadAttachmentChunks: (attachmentId: string, expectedChunks: number) => Promise<string[]>;
}

const SCOPE_META: Record<
  PedagogicalPlanScope,
  { label: string; shortLabel: string; description: string; icon: typeof Calendar }
> = {
  anual: {
    label: 'Planejamento Anual',
    shortLabel: 'Anual',
    description: 'Visão macro do 1º Ano (metas de alfabetização, SEA e fluência leitora ao longo do ano).',
    icon: Calendar,
  },
  bimestral: {
    label: 'Planejamento Bimestral',
    shortLabel: 'Bimestral (1º–4º)',
    description: 'Organização pedagógica do 1º ao 4º bimestre com cobertura das habilidades BNCC.',
    icon: CalendarRange,
  },
  semanal: {
    label: 'Planejamento Semanal',
    shortLabel: 'Semanal',
    description: 'Rotina prática da semana com bancos de palavras, ditados, leitura em voz alta e atividades.',
    icon: CalendarDays,
  },
};

const STATUS_META: Record<
  PedagogicalPlanStatus,
  { label: string; badgeClass: string; dot: string }
> = {
  planejado: {
    label: 'Planejado',
    badgeClass: 'border-slate-300 bg-slate-100 text-slate-800',
    dot: '🗓️',
  },
  em_andamento: {
    label: 'Em andamento',
    badgeClass: 'border-amber-300 bg-amber-100 text-amber-950',
    dot: '⏳',
  },
  concluido: {
    label: 'Concluído',
    badgeClass: 'border-emerald-300 bg-emerald-100 text-emerald-950',
    dot: '✅',
  },
};

interface PlanStarterTemplate {
  id: string;
  label: string;
  scope: PedagogicalPlanScope;
  bimester: 0 | BimesterNumber;
  title: string;
  periodLabel: string;
  bnccCodes: string[];
  objectives: string;
  activities: string;
  preferredBankIds: string[];
  resourcesNotes: string;
  notes: string;
}

const STARTER_TEMPLATES: PlanStarterTemplate[] = [
  {
    id: 'tpl_anual_1ano',
    label: 'Plano Anual 1º Ano (Alfabetização BNCC)',
    scope: 'anual',
    bimester: 0,
    title: 'Plano Anual de Alfabetização — 1º Ano (SEA, Consciência Fonológica e Fluência)',
    periodLabel: 'Ano Letivo Completo (1º ao 4º Bimestre)',
    bnccCodes: [
      'EF01LP01', 'EF01LP02', 'EF01LP04', 'EF01LP05', 'EF01LP06', 'EF01LP07',
      'EF01LP08', 'EF01LP09', 'EF01LP10', 'EF01LP11', 'EF01LP12', 'EF01LP13',
      'EF01LP16', 'EF12LP01',
    ],
    objectives:
      'Garantir que todos os estudantes do 1º ano se apropriem do Sistema de Escrita Alfabética (SEA), desenvolvam consciência fonológica, reconheçam letra bastão/imprensa/cursiva e alcancem leitura inicial com fluência rumo a 60 PPM.',
    activities:
      '• 1º Bim: Vogais, alfabeto, rimas, segmentação silábica e sondagem diagnóstica inicial.\n• 2º Bim: Consoantes contínuas (F, V, S, Z, M, N, L) e sílabas canônicas CV.\n• 3º Bim: Oclusivas (P/B, T/D, C/G), escrita de frases com espaçamento e treino cronometrado.\n• 4º Bim: Sílabas complexas, parlendas/quadrinhas/pequenos textos e consolidação de 60 PPM.',
    preferredBankIds: ['seed_silabas_simples', 'seed_dissilabas', 'seed_frases_curtas', 'seed_pequenos_textos'],
    resourcesNotes: 'Quadro Fônico AlfaMundo, Caderno Digital, Ditado Mágico, Fichas A4 e alfabeto móvel.',
    notes: 'Reavaliar agrupamentos produtivos após cada sondagem diagnóstica bimestral.',
  },
  {
    id: 'tpl_bim1',
    label: '1º Bimestre — Alfabeto & Consciência Silábica',
    scope: 'bimestral',
    bimester: 1,
    title: '1º Bimestre: Protocolos de Leitura, Alfabeto e Sílabas Orais',
    periodLabel: '1º Bimestre (Fev a Abr)',
    bnccCodes: ['EF01LP01', 'EF01LP03', 'EF01LP04', 'EF01LP05', 'EF01LP06', 'EF01LP10', 'EF01LP11', 'EF01LP16'],
    objectives:
      'Distinguir letras de outros sinais gráficos, recitar e reconhecer o alfabeto em letra bastão, orientar a leitura da esquerda para a direita e segmentar palavras em sílabas oralmente.',
    activities:
      '• Chamada diária com crachás em letra bastão.\n• Roda de parlendas e cantigas com acompanhamento do dedo.\n• Jogos de contagem de sílabas com palmas e Ilha das Sílabas.\n• Aplicação do 1º Ditado Diagnóstico (tema Animais).',
    preferredBankIds: ['seed_monossilabas', 'seed_silabas_simples'],
    resourcesNotes: 'Crachás em caixa alta, cartaz do alfabeto, Quadro Fônico (Bloco 1).',
    notes: 'Dar atenção especial aos estudantes na hipótese pré-silábica com atividades de som inicial.',
  },
  {
    id: 'tpl_bim2',
    label: '2º Bimestre — Fonemas Contínuos & Sílabas CV',
    scope: 'bimestral',
    bimester: 2,
    title: '2º Bimestre: Relação Fonema-Grafema e Decodificação de Sílabas Simples',
    periodLabel: '2º Bimestre (Mai a Jul)',
    bnccCodes: ['EF01LP02', 'EF01LP05', 'EF01LP06', 'EF01LP07', 'EF01LP08', 'EF01LP09', 'EF01LP12', 'EF12LP01'],
    objectives:
      'Estabelecer correspondência fonema-grafema em sílabas canônicas (CV), comparar sílabas iniciais/mediais/finais e ler palavras dissílabas e trissílabas familiares.',
    activities:
      '• Treino articulatório de fonemas contínuos (F, V, S, M, N, L) com áudio da professora.\n• Montagem de palavras no Reino das Palavras e Caderno de Leitura.\n• 2º Ditado Diagnóstico (tema Brinquedos) e início do treino de fluência.',
    preferredBankIds: ['seed_silabas_simples', 'seed_dissilabas', 'seed_trissilabas'],
    resourcesNotes: 'Alfabeto móvel, espelhos para boquinhas fônicas, Caderno Digital.',
    notes: 'Incentivar gravações curtas de leitura em família pelo Caderno.',
  },
  {
    id: 'tpl_bim3',
    label: '3º Bimestre — Espaçamento, Frases & Fluência',
    scope: 'bimestral',
    bimester: 3,
    title: '3º Bimestre: Escrita de Frases, Espaçamento e Decodificação Fluente',
    periodLabel: '3º Bimestre (Ago a Out)',
    bnccCodes: ['EF01LP02', 'EF01LP07', 'EF01LP08', 'EF01LP09', 'EF01LP12', 'EF01LP13', 'EF01LP14', 'EF12LP01'],
    objectives:
      'Escrever frases curtas respeitando espaços em branco entre palavras, discriminar pares mínimos (P/B, T/D, C/G) e ampliar a velocidade e precisão leitora.',
    activities:
      '• Oficinas de fatiamento de frases (Trem das Frases).\n• Leitura cronometrada semanal (Teste de Fluência 60 PPM) com marcação de palavras difíceis.\n• 3º Ditado Diagnóstico (tema Alimentos).',
    preferredBankIds: ['seed_trissilabas', 'seed_polissilabas', 'seed_frases_curtas'],
    resourcesNotes: 'Banco de Frases Curtas, Cronômetro 60 PPM, Fichas Impressas A4.',
    notes: 'Alternar entre letra bastão e imprensa minúscula para transição gradual (EF01LP11).',
  },
  {
    id: 'tpl_bim4',
    label: '4º Bimestre — Pequenos Textos & Meta 60 PPM',
    scope: 'bimestral',
    bimester: 4,
    title: '4º Bimestre: Leitura de Pequenos Textos, Pontuação e Consolidação (60 PPM)',
    periodLabel: '4º Bimestre (Out a Dez)',
    bnccCodes: ['EF01LP02', 'EF01LP08', 'EF01LP11', 'EF01LP12', 'EF01LP14', 'EF01LP15', 'EF01LP16', 'EF12LP01'],
    objectives:
      'Ler e compreender quadrinhas, parlendas, bilhetes e mini-histórias com entonação adequada à pontuação e consolidar a fase alfabética com fluência próxima ou superior a 60 PPM.',
    activities:
      '• Sarau de leitura com parlendas e quadrinhas do banco de Pequenos Textos.\n• Produção coletiva e individual de bilhetes e listas.\n• 4º Ditado Diagnóstico (tema Natureza) e emissão do Boletim Individual A4.',
    preferredBankIds: ['seed_frases_curtas', 'seed_pequenos_textos'],
    resourcesNotes: 'Banco de Pequenos Textos, Boletim A4, Teste de Fluência 60 PPM.',
    notes: 'Celebrar o avanço individual de cada estudante com a família no encerramento do ano.',
  },
  {
    id: 'tpl_semanal',
    label: 'Semana Modelo — Família Silábica + Fluência',
    scope: 'semanal',
    bimester: 2,
    title: 'Semana: Consoantes Contínuas (M, P, B) + Leitura em Voz Alta',
    periodLabel: 'Semana 01 (Segunda a Sexta)',
    bnccCodes: ['EF01LP06', 'EF01LP07', 'EF01LP08', 'EF01LP12', 'EF12LP01'],
    objectives:
      'Associar os fonemas /m/, /p/ e /b/ às suas grafias, segmentar dissílabas e praticar leitura diária de 10 palavras com apoio sonoro.',
    activities:
      '• Seg: Roda de leitura de parlenda e apresentação do som no Quadro Fônico.\n• Ter: Montagem de palavras CV com alfabeto móvel.\n• Qua: Caderno de Leitura (10 palavras) + gravação de áudio.\n• Qui: Ditado ilustrado em duplas produtivas.\n• Sex: Desafio cronometrado de 1 minuto (Fluência 60 PPM).',
    preferredBankIds: ['seed_silabas_simples', 'seed_dissilabas'],
    resourcesNotes: 'Quadro Fônico, Banco Sílabas Simples, Caderno Digital.',
    notes: 'Anotar estudantes que trocam P por B para reforço na sexta-feira.',
  },
];

function formatDateBr(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function PedagogicalPlanner({
  bnccSkills,
  readingBanks,
  plans,
  attachments,
  availableTurmas,
  onCreatePlan,
  onUpdatePlan,
  onDeletePlan,
  onUploadAttachment,
  onReplaceAttachmentFile,
  onUpdateAttachmentSharing,
  onDeleteAttachment,
  onLoadAttachmentChunks,
}: PedagogicalPlannerProps) {
  const [activeScope, setActiveScope] = useState<PedagogicalPlanScope>('bimestral');
  const [bimesterFilter, setBimesterFilter] = useState<'todos' | BimesterNumber>('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | PedagogicalPlanStatus>('todos');
  const [bnccFilter, setBnccFilter] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [formScope, setFormScope] = useState<PedagogicalPlanScope>('bimestral');
  const [formBimester, setFormBimester] = useState<BimesterNumber>(1);
  const [formTitle, setFormTitle] = useState('');
  const [formPeriodLabel, setFormPeriodLabel] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formBnccCodes, setFormBnccCodes] = useState<string[]>(['EF01LP01', 'EF01LP05']);
  const [formObjectives, setFormObjectives] = useState('');
  const [formActivities, setFormActivities] = useState('');
  const [formLinkedBankIds, setFormLinkedBankIds] = useState<string[]>([]);
  const [formResourcesNotes, setFormResourcesNotes] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formVisibleToParents, setFormVisibleToParents] = useState(false);
  const [formFamilyGuidance, setFormFamilyGuidance] = useState('');
  const [formStatus, setFormStatus] = useState<PedagogicalPlanStatus>('planejado');
  const [bnccPickerSearch, setBnccPickerSearch] = useState('');

  const [saving, setSaving] = useState(false);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [expandedSkillCode, setExpandedSkillCode] = useState<string | null>(null);
  const [coverageOpen, setCoverageOpen] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [printingPlan, setPrintingPlan] = useState<PedagogicalPlan | null>(null);

  const skillByCode = useMemo(
    () => Object.fromEntries(bnccSkills.map((s) => [s.code, s])),
    [bnccSkills]
  );

  const bankById = useMemo(
    () => Object.fromEntries(readingBanks.map((b) => [b.id, b])),
    [readingBanks]
  );

  // BNCC coverage per bimester (1º to 4º)
  const bimesterCoverage = useMemo(() => {
    return ([1, 2, 3, 4] as BimesterNumber[]).map((bim) => {
      const targetSkills = bnccSkills.filter((s) => s.bimesters.includes(bim));
      const relevantPlans = plans.filter((p) => p.bimester === bim || p.scope === 'anual');
      const plannedCodes = new Set<string>();
      const completedCodes = new Set<string>();
      relevantPlans.forEach((p) => {
        p.bnccCodes.forEach((code) => {
          plannedCodes.add(code);
          if (p.status === 'concluido') {
            completedCodes.add(code);
          }
        });
      });
      const coveredCount = targetSkills.filter((s) => plannedCodes.has(s.code)).length;
      const completedCount = targetSkills.filter((s) => completedCodes.has(s.code)).length;
      const total = targetSkills.length;
      const pct = total > 0 ? Math.round((coveredCount / total) * 100) : 0;
      const completedPct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

      return {
        bimester: bim,
        targetSkills,
        plannedCodes,
        completedCodes,
        coveredCount,
        completedCount,
        total,
        pct,
        completedPct,
      };
    });
  }, [bnccSkills, plans]);

  const totalUniqueCoveredSkills = useMemo(() => {
    const all = new Set<string>();
    plans.forEach((p) => p.bnccCodes.forEach((c) => all.add(c)));
    return all.size;
  }, [plans]);

  const scopeCounts = useMemo(
    () => ({
      anual: plans.filter((p) => p.scope === 'anual').length,
      bimestral: plans.filter((p) => p.scope === 'bimestral').length,
      semanal: plans.filter((p) => p.scope === 'semanal').length,
    }),
    [plans]
  );

  const filteredPlans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return plans.filter((p) => {
      if (p.scope !== activeScope) return false;
      if (activeScope !== 'anual' && bimesterFilter !== 'todos' && p.bimester !== bimesterFilter) {
        return false;
      }
      if (statusFilter !== 'todos' && p.status !== statusFilter) return false;
      if (bnccFilter !== 'todas' && !p.bnccCodes.includes(bnccFilter)) return false;
      if (q) {
        const hay = `${p.title} ${p.periodLabel} ${p.objectives} ${p.activities} ${p.notes} ${p.bnccCodes.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [plans, activeScope, bimesterFilter, statusFilter, bnccFilter, searchQuery]);

  const pickerSkills = useMemo(() => {
    const q = bnccPickerSearch.trim().toLowerCase();
    if (!q) return bnccSkills;
    return bnccSkills.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.knowledgeObject.toLowerCase().includes(q) ||
        s.axis.toLowerCase().includes(q)
    );
  }, [bnccSkills, bnccPickerSearch]);

  const openNewForm = (scope: PedagogicalPlanScope = activeScope) => {
    setEditingPlanId(null);
    setFormScope(scope);
    const defaultBim: BimesterNumber = bimesterFilter === 'todos' ? 1 : bimesterFilter;
    setFormBimester(defaultBim);
    setFormTitle('');
    setFormPeriodLabel(
      scope === 'anual'
        ? `Ano Letivo ${new Date().getFullYear()}`
        : scope === 'bimestral'
          ? `${defaultBim}º Bimestre`
          : `Semana 01 • ${defaultBim}º Bimestre`
    );
    setFormStartDate('');
    setFormEndDate('');
    const bimDefaults =
      scope === 'anual'
        ? ['EF01LP01', 'EF01LP05', 'EF01LP08', 'EF12LP01']
        : bnccSkills.filter((s) => s.bimesters.includes(defaultBim)).slice(0, 4).map((s) => s.code);
    setFormBnccCodes(bimDefaults.length > 0 ? bimDefaults : ['EF01LP01']);
    setFormObjectives('');
    setFormActivities('');
    setFormLinkedBankIds([]);
    setFormResourcesNotes('');
    setFormNotes('');
    setFormVisibleToParents(false);
    setFormFamilyGuidance('');
    setFormStatus('planejado');
    setBnccPickerSearch('');
    setErrorMsg(null);
    setNotice(null);
    setFormOpen(true);
  };

  const openEditForm = (plan: PedagogicalPlan) => {
    setEditingPlanId(plan.id);
    setFormScope(plan.scope);
    setFormBimester(plan.bimester === 0 ? 1 : plan.bimester);
    setFormTitle(plan.title);
    setFormPeriodLabel(plan.periodLabel);
    setFormStartDate(plan.startDate);
    setFormEndDate(plan.endDate);
    setFormBnccCodes(plan.bnccCodes.length > 0 ? plan.bnccCodes : ['EF01LP01']);
    setFormObjectives(plan.objectives);
    setFormActivities(plan.activities);
    setFormLinkedBankIds(plan.linkedBankIds);
    setFormResourcesNotes(plan.resourcesNotes);
    setFormNotes(plan.notes);
    setFormVisibleToParents(Boolean(plan.visibleToParents) && plan.scope !== 'anual');
    setFormFamilyGuidance(plan.familyGuidance || '');
    setFormStatus(plan.status);
    setBnccPickerSearch('');
    setErrorMsg(null);
    setNotice(null);
    setFormOpen(true);
  };

  const applyTemplate = (tpl: PlanStarterTemplate) => {
    setEditingPlanId(null);
    setActiveScope(tpl.scope);
    setFormScope(tpl.scope);
    setFormBimester(tpl.bimester === 0 ? 1 : tpl.bimester);
    setFormTitle(tpl.title);
    setFormPeriodLabel(tpl.periodLabel);
    setFormStartDate('');
    setFormEndDate('');
    setFormBnccCodes(tpl.bnccCodes);
    setFormObjectives(tpl.objectives);
    setFormActivities(tpl.activities);
    setFormLinkedBankIds(tpl.preferredBankIds.filter((id) => Boolean(bankById[id])));
    setFormResourcesNotes(tpl.resourcesNotes);
    setFormNotes(tpl.notes);
    setFormVisibleToParents(false);
    setFormFamilyGuidance('');
    setFormStatus('planejado');
    setErrorMsg(null);
    setNotice(`Modelo "${tpl.label}" carregado! Personalize como preferir e clique em Salvar.`);
    setFormOpen(true);
  };

  const toggleFormBnccCode = (code: string) => {
    setFormBnccCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const toggleFormBankId = (bankId: string) => {
    setFormLinkedBankIds((prev) =>
      prev.includes(bankId)
        ? prev.filter((id) => id !== bankId)
        : prev.length >= 12
          ? prev
          : [...prev, bankId]
    );
  };

  const selectAllSkillsForFormBimester = () => {
    const target =
      formScope === 'anual'
        ? bnccSkills.map((s) => s.code)
        : bnccSkills.filter((s) => s.bimesters.includes(formBimester)).map((s) => s.code);
    setFormBnccCodes(target);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);

    if (formTitle.trim().length < 2) {
      setErrorMsg('Informe um título com pelo menos 2 caracteres para este planejamento.');
      return;
    }
    if (formPeriodLabel.trim().length < 1) {
      setErrorMsg('Informe o período (ex.: "1º Bimestre" ou "Semana 01").');
      return;
    }
    if (formBnccCodes.length === 0) {
      setErrorMsg('Selecione pelo menos uma habilidade BNCC do 1º ano.');
      return;
    }
    if (formStartDate && formEndDate && formStartDate > formEndDate) {
      setErrorMsg('A data inicial não pode ser posterior à data final.');
      return;
    }

    const canShare = formScope !== 'anual';
    const payload: PedagogicalPlanInput = {
      scope: formScope,
      title: formTitle.trim(),
      bimester: formScope === 'anual' ? 0 : formBimester,
      periodLabel: formPeriodLabel.trim(),
      startDate: formStartDate,
      endDate: formEndDate,
      bnccCodes: formBnccCodes,
      objectives: formObjectives.trim(),
      activities: formActivities.trim(),
      linkedBankIds: formLinkedBankIds,
      resourcesNotes: formResourcesNotes.trim(),
      notes: formNotes.trim(),
      visibleToParents: canShare ? formVisibleToParents : false,
      familyGuidance: canShare ? formFamilyGuidance.trim() : '',
      status: formStatus,
    };

    setSaving(true);
    try {
      if (editingPlanId) {
        await onUpdatePlan(editingPlanId, payload);
        setNotice('Planejamento atualizado com sucesso!');
      } else {
        await onCreatePlan(payload);
        setNotice('Novo planejamento salvo na nuvem!');
      }
      setActiveScope(formScope);
      setFormOpen(false);
      setEditingPlanId(null);
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível salvar o planejamento agora. Tente novamente.'
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleQuickUpdate = async (
    plan: PedagogicalPlan,
    patch: Partial<Pick<PedagogicalPlanInput, 'status' | 'visibleToParents'>>
  ) => {
    setBusyPlanId(plan.id);
    setErrorMsg(null);
    try {
      const nextVisible =
        plan.scope === 'anual'
          ? false
          : patch.visibleToParents !== undefined
            ? patch.visibleToParents
            : Boolean(plan.visibleToParents);
      await onUpdatePlan(plan.id, {
        scope: plan.scope,
        title: plan.title,
        bimester: plan.bimester,
        periodLabel: plan.periodLabel,
        startDate: plan.startDate,
        endDate: plan.endDate,
        bnccCodes: plan.bnccCodes,
        objectives: plan.objectives,
        activities: plan.activities,
        linkedBankIds: plan.linkedBankIds,
        resourcesNotes: plan.resourcesNotes,
        notes: plan.notes,
        visibleToParents: nextVisible,
        familyGuidance: plan.familyGuidance || '',
        status: patch.status || plan.status,
      });
      if (patch.visibleToParents !== undefined) {
        setNotice(
          nextVisible
            ? `"${plan.title}" agora aparece na Área dos Pais (sem observações internas).`
            : `"${plan.title}" foi definido como privado.`
        );
      }
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível atualizar o planejamento.'
        )
      );
    } finally {
      setBusyPlanId(null);
    }
  };

  const handleConfirmDelete = async (planId: string) => {
    setBusyPlanId(planId);
    setErrorMsg(null);
    try {
      await onDeletePlan(planId);
      setConfirmDeleteId(null);
      setNotice('Planejamento excluído.');
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível excluir o planejamento.'
        )
      );
    } finally {
      setBusyPlanId(null);
    }
  };

  const visibleTemplates = STARTER_TEMPLATES.filter((t) => t.scope === activeScope);

  return (
    <div className="space-y-6">
      {/* Header + Action */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-extrabold text-indigo-950">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Planejamento Pedagógico BNCC • 1º Ano (Língua Portuguesa)
            </span>
            <h3 className="mt-2 font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Planejamento Anual, Bimestral e Semanal
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-600 sm:text-sm">
              Organize objetivos, atividades, bancos de palavras e acompanhe a cobertura das{' '}
              <strong>{bnccSkills.length} habilidades oficiais da BNCC</strong> por bimestre.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openNewForm(activeScope)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-indigo-700 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Novo {SCOPE_META[activeScope].label}
          </button>
        </div>

        {/* BNCC Coverage Indicator by Bimester (1º to 4º) */}
        <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-indigo-950 sm:text-sm">
                📊 Cobertura das Habilidades BNCC por Bimestre ({totalUniqueCoveredSkills}/
                {bnccSkills.length} mapeadas no ano)
              </p>
              <p className="text-[11px] font-semibold text-indigo-900/80">
                Toque em um código BNCC abaixo para filtrar os planos ou ver a descrição completa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCoverageOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-[11px] font-extrabold text-indigo-900 shadow-2xs hover:bg-indigo-100"
            >
              {coverageOpen ? (
                <>
                  Recolher <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Expandir <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          {coverageOpen && (
            <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {bimesterCoverage.map((item) => (
                <div
                  key={item.bimester}
                  className="rounded-2xl border border-indigo-200/80 bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-slate-900">
                      {item.bimester}º Bimestre
                    </span>
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-extrabold text-indigo-900">
                      {item.coveredCount}/{item.total} ({item.pct}%)
                    </span>
                  </div>

                  {/* Dual progress bar: planned (indigo) + completed (emerald) */}
                  <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-indigo-300 transition-all duration-300"
                      style={{ width: `${item.pct}%` }}
                    />
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${item.completedPct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] font-bold text-slate-500">
                    ✅ {item.completedCount} concluídas • 🗓️ {item.coveredCount} planejadas
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {item.targetSkills.map((sk) => {
                      const isDone = item.completedCodes.has(sk.code);
                      const isPlanned = item.plannedCodes.has(sk.code);
                      return (
                        <button
                          key={sk.code}
                          type="button"
                          onClick={() =>
                            setExpandedSkillCode((prev) => (prev === sk.code ? null : sk.code))
                          }
                          title={`${sk.code}: ${sk.description}`}
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold transition ${
                            isDone
                              ? 'border-emerald-300 bg-emerald-100 text-emerald-950'
                              : isPlanned
                                ? 'border-indigo-300 bg-indigo-100 text-indigo-950'
                                : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-indigo-300'
                          }`}
                        >
                          {sk.code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {expandedSkillCode && skillByCode[expandedSkillCode] && (
            <div className="mt-3 flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-indigo-300 bg-white p-3.5 text-xs">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {skillByCode[expandedSkillCode].code}
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {skillByCode[expandedSkillCode].knowledgeObject}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    • {skillByCode[expandedSkillCode].axis}
                  </span>
                </div>
                <p className="font-semibold leading-relaxed text-slate-700">
                  {skillByCode[expandedSkillCode].description}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBnccFilter(expandedSkillCode)}
                  className="rounded-xl bg-indigo-50 px-3 py-1.5 text-[11px] font-extrabold text-indigo-900 hover:bg-indigo-100"
                >
                  Filtrar planos com {expandedSkillCode}
                </button>
                <button
                  type="button"
                  onClick={() => setExpandedSkillCode(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Fechar detalhe da habilidade"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3 Scope Sub-tabs: Anual / Bimestral / Semanal */}
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(['anual', 'bimestral', 'semanal'] as PedagogicalPlanScope[]).map((scope) => {
            const meta = SCOPE_META[scope];
            const Icon = meta.icon;
            const active = activeScope === scope;
            return (
              <button
                key={scope}
                type="button"
                onClick={() => setActiveScope(scope)}
                className={`flex min-h-[54px] items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-amber-400' : 'text-indigo-600'}`} />
                  <div>
                    <p className="text-xs font-extrabold sm:text-sm">{meta.label}</p>
                    <p
                      className={`text-[10px] font-semibold ${
                        active ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {scopeCounts[scope]} {scopeCounts[scope] === 1 ? 'plano' : 'planos'}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                    active ? 'bg-amber-400 text-slate-950' : 'bg-white text-slate-700'
                  }`}
                >
                  {scopeCounts[scope]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Starter templates quick strip */}
        {visibleTemplates.length > 0 && !formOpen && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-extrabold text-amber-950">
              ✨ Sugestões BNCC prontas (1 clique):
            </span>
            {visibleTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-[11px] font-extrabold text-amber-950 transition hover:bg-amber-100"
              >
                + {tpl.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Alerts */}
      {notice && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-extrabold text-emerald-950">
          <span>✅ {notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded-lg px-2 py-1 hover:bg-emerald-100"
          >
            Fechar
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start justify-between gap-2 overflow-hidden rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-900"
        >
          <span className="min-w-0 break-words">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="shrink-0 rounded-lg px-2 py-1 hover:bg-rose-100"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Create / Edit Form */}
      {formOpen && (
        <section className="rounded-3xl border-2 border-indigo-300 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h4 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                {editingPlanId ? 'Editar Planejamento Pedagógico' : 'Novo Planejamento Pedagógico'}
              </h4>
              <p className="text-xs font-semibold text-slate-500">
                Preencha os campos e vincule as habilidades BNCC e os bancos de palavras desejados.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingPlanId(null);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
              Cancelar
            </button>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
            {/* Row 1: Scope, Bimester, Status */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Tipo de Planejamento
                </label>
                <select
                  value={formScope}
                  onChange={(e) => setFormScope(e.target.value as PedagogicalPlanScope)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
                >
                  <option value="anual">Planejamento Anual</option>
                  <option value="bimestral">Planejamento Bimestral</option>
                  <option value="semanal">Planejamento Semanal</option>
                </select>
              </div>

              {formScope !== 'anual' ? (
                <div>
                  <label className="block text-xs font-extrabold text-slate-700">Bimestre</label>
                  <select
                    value={formBimester}
                    onChange={(e) => setFormBimester(Number(e.target.value) as BimesterNumber)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
                  >
                    <option value={1}>1º Bimestre</option>
                    <option value={2}>2º Bimestre</option>
                    <option value={3}>3º Bimestre</option>
                    <option value={4}>4º Bimestre</option>
                  </select>
                </div>
              ) : (
                <div className="flex items-end">
                  <div className="w-full rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-xs font-bold text-indigo-900">
                    Abrange o ano letivo inteiro (1º ao 4º bimestre)
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-extrabold text-slate-700">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as PedagogicalPlanStatus)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
                >
                  <option value="planejado">🗓️ Planejado</option>
                  <option value="em_andamento">⏳ Em andamento</option>
                  <option value="concluido">✅ Concluído</option>
                </select>
              </div>
            </div>

            {/* Row 2: Title & Period Label */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Título do Planejamento *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ex.: Consciência silábica e fonemas contínuos (F, V, S, M)"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Período / Referência *
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={formPeriodLabel}
                  onChange={(e) => setFormPeriodLabel(e.target.value)}
                  placeholder="Ex.: Semana 04 (10/03 a 14/03) ou 2º Bimestre"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Row 3: Optional Start & End Dates */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Data de Início (opcional)
                </label>
                <input
                  type="date"
                  value={formStartDate}
                  onChange={(e) => setFormStartDate(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Data de Término (opcional)
                </label>
                <input
                  type="date"
                  value={formEndDate}
                  onChange={(e) => setFormEndDate(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                />
              </div>
            </div>

            {/* Multi-select BNCC 1º Ano Picker (Code + Full Official Description) */}
            <div className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-indigo-950 sm:text-sm">
                    Habilidades BNCC do 1º Ano ({formBnccCodes.length} selecionadas) *
                  </p>
                  <p className="text-[11px] font-semibold text-slate-600">
                    Selecione uma ou mais habilidades do catálogo oficial pré-carregado.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={selectAllSkillsForFormBimester}
                    className="rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-indigo-900 shadow-2xs hover:bg-indigo-100"
                  >
                    Selecionar sugeridas do{' '}
                    {formScope === 'anual' ? 'ano' : `${formBimester}º bim`}
                  </button>
                  {formBnccCodes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormBnccCodes([])}
                      className="rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-slate-600 shadow-2xs hover:bg-slate-100"
                    >
                      Limpar
                    </button>
                  )}
                </div>
              </div>

              <div className="relative mt-3">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={bnccPickerSearch}
                  onChange={(e) => setBnccPickerSearch(e.target.value)}
                  placeholder="Buscar por código (ex.: EF01LP08) ou palavra-chave (sílabas, cursiva, parlendas)..."
                  className="w-full rounded-xl border border-indigo-200 bg-white py-2 pr-3 pl-9 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {pickerSkills.map((sk) => {
                  const selected = formBnccCodes.includes(sk.code);
                  return (
                    <label
                      key={sk.code}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border-2 p-2.5 text-left transition ${
                        selected
                          ? 'border-indigo-500 bg-white shadow-2xs'
                          : 'border-slate-200 bg-white/70 hover:border-indigo-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleFormBnccCode(sk.code)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="min-w-0 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-indigo-100 px-1.5 py-0.5 font-extrabold text-indigo-950">
                            {sk.code}
                          </span>
                          <span className="font-extrabold text-slate-900">{sk.knowledgeObject}</span>
                        </div>
                        <p className="mt-1 font-semibold leading-snug text-slate-600">
                          {sk.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Objectives & Activities */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Objetivos de Aprendizagem
                </label>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={formObjectives}
                  onChange={(e) => setFormObjectives(e.target.value)}
                  placeholder="O que os alunos deverão consolidar ao final deste período?"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Conteúdos e Atividades Previstas
                </label>
                <textarea
                  rows={4}
                  maxLength={1200}
                  value={formActivities}
                  onChange={(e) => setFormActivities(e.target.value)}
                  placeholder="Ex.: Roda de leitura, alfabeto móvel, Ilha das Sílabas, Ditado Mágico, treino 60 PPM..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Linked Word Banks Picker */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                <BookMarked className="h-4 w-4 text-emerald-600" />
                Bancos de Palavras / Textos Vinculados ({formLinkedBankIds.length}/12)
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                Vincule bancos já cadastrados no sistema para facilitar a aplicação nas aulas e no Teste de Fluência.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {readingBanks.map((bank) => {
                  const selected = formLinkedBankIds.includes(bank.id);
                  const catMeta = READING_BANK_CATEGORY_LABELS[bank.category];
                  return (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => toggleFormBankId(bank.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                        selected
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      <span>{catMeta?.emoji || '📚'}</span>
                      <span>{bank.name}</span>
                      <span className="text-[10px] font-bold opacity-70">
                        ({bank.items.length})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Additional Resources & Notes */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Outros Recursos Pedagógicos
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={formResourcesNotes}
                  onChange={(e) => setFormResourcesNotes(e.target.value)}
                  placeholder="Ex.: Alfabeto móvel, Fichas Impressas A4, cartaz de parlendas..."
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Observações Internas da Professora (nunca exibidas aos pais)
                </label>
                <input
                  type="text"
                  maxLength={800}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ex.: Ativar Voz Pausada e Letra Bastão para estudantes em transição..."
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-900"
                />
              </div>
            </div>

            {/* Etapa 2: Optional sharing on Parent Area (Semanal & Bimestral ONLY) */}
            {formScope !== 'anual' && (
              <div className="space-y-3 rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-4">
                <label className="flex cursor-pointer items-start gap-2.5 text-xs font-extrabold text-emerald-950">
                  <input
                    type="checkbox"
                    checked={formVisibleToParents}
                    onChange={(e) => setFormVisibleToParents(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>
                    Compartilhar na área dos pais (Acompanhamento Escolar — somente leitura)
                    <span className="mt-0.5 block text-[11px] font-semibold text-emerald-900/80">
                      Desativado por padrão. Suas observações internas nunca são enviadas ou exibidas
                      para as famílias.
                    </span>
                  </span>
                </label>

                <div>
                  <label className="block text-xs font-extrabold text-emerald-950">
                    Orientações para a família (opcional)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={800}
                    value={formFamilyGuidance}
                    onChange={(e) => setFormFamilyGuidance(e.target.value)}
                    placeholder="Ex.: Em casa, brinquem de encontrar palavras com a sílaba inicial da semana e leiam juntos 5 minutos por dia."
                    className="mt-1 w-full rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingPlanId(null);
                }}
                className="min-h-[42px] rounded-2xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                {saving
                  ? 'Salvando...'
                  : editingPlanId
                    ? 'Salvar Alterações'
                    : 'Salvar Planejamento'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Etapa 1: Upload & Gestão de Arquivos do Planejamento (Anual, Bimestral e Semanal) */}
      <PlanAttachmentsManager
        activeScope={activeScope}
        bnccSkills={bnccSkills}
        attachments={attachments}
        availableTurmas={availableTurmas}
        onUploadAttachment={onUploadAttachment}
        onReplaceAttachmentFile={onReplaceAttachmentFile}
        onUpdateAttachmentSharing={onUpdateAttachmentSharing}
        onDeleteAttachment={onDeleteAttachment}
        onLoadAttachmentChunks={onLoadAttachmentChunks}
      />

      {/* Filter Bar */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
            <Filter className="h-4 w-4 text-indigo-600" />
            <span>
              {SCOPE_META[activeScope].label} ({filteredPlans.length})
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
            {activeScope !== 'anual' && (
              <select
                value={bimesterFilter}
                onChange={(e) =>
                  setBimesterFilter(
                    e.target.value === 'todos' ? 'todos' : (Number(e.target.value) as BimesterNumber)
                  )
                }
                aria-label="Filtrar por bimestre"
                className="min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <option value="todos">Todos os bimestres</option>
                <option value={1}>1º Bimestre</option>
                <option value={2}>2º Bimestre</option>
                <option value={3}>3º Bimestre</option>
                <option value={4}>4º Bimestre</option>
              </select>
            )}

            <select
              value={bnccFilter}
              onChange={(e) => setBnccFilter(e.target.value)}
              aria-label="Filtrar por habilidade BNCC"
              className="min-h-[38px] max-w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 sm:max-w-56"
            >
              <option value="todas">Todas as habilidades BNCC</option>
              {bnccSkills.map((sk) => (
                <option key={sk.code} value={sk.code}>
                  {sk.code} — {sk.knowledgeObject}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'todos' | PedagogicalPlanStatus)}
              aria-label="Filtrar por status"
              className="min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
            >
              <option value="todos">Todos os status</option>
              <option value="planejado">🗓️ Planejado</option>
              <option value="em_andamento">⏳ Em andamento</option>
              <option value="concluido">✅ Concluído</option>
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar título ou tema..."
                className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-slate-900 lg:w-48"
              />
            </div>

            {(bimesterFilter !== 'todos' ||
              bnccFilter !== 'todas' ||
              statusFilter !== 'todos' ||
              searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setBimesterFilter('todos');
                  setBnccFilter('todas');
                  setStatusFilter('todos');
                  setSearchQuery('');
                }}
                className="min-h-[38px] rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-200"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>

        {/* Plans List */}
        {filteredPlans.length === 0 ? (
          <div className="mt-5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center">
            <p className="text-3xl">📋</p>
            <p className="mt-2 font-display text-base font-bold text-slate-800">
              Nenhum item em {SCOPE_META[activeScope].label} encontrado
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs font-semibold text-slate-500">
              {SCOPE_META[activeScope].description} Use o botão{' '}
              <strong>"Novo {SCOPE_META[activeScope].label}"</strong> ou carregue uma sugestão BNCC
              pronta acima.
            </p>
            <button
              type="button"
              onClick={() => openNewForm(activeScope)}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Criar primeiro planejamento
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {filteredPlans.map((plan) => {
              const statusMeta = STATUS_META[plan.status];
              const isBusy = busyPlanId === plan.id;
              const dateRange =
                plan.startDate && plan.endDate
                  ? `${formatDateBr(plan.startDate)} a ${formatDateBr(plan.endDate)}`
                  : plan.startDate
                    ? `A partir de ${formatDateBr(plan.startDate)}`
                    : plan.endDate
                      ? `Até ${formatDateBr(plan.endDate)}`
                      : '';

              return (
                <article
                  key={plan.id}
                  className="rounded-2xl border-2 border-slate-200 bg-slate-50/60 p-4 transition hover:border-indigo-200 sm:p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {plan.bimester > 0 && (
                          <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {plan.bimester}º Bimestre
                          </span>
                        )}
                        <span className="rounded-lg bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-slate-700 shadow-2xs">
                          {plan.periodLabel}
                        </span>
                        {dateRange && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 shadow-2xs">
                            <Clock className="h-3 w-3 text-indigo-500" />
                            {dateRange}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.dot} {statusMeta.label}
                        </span>
                        {plan.scope !== 'anual' && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                              plan.visibleToParents
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {plan.visibleToParents ? (
                              <>
                                <Globe2 className="h-3 w-3" /> Compartilhado c/ pais
                              </>
                            ) : (
                              <>
                                <Lock className="h-3 w-3" /> Privado
                              </>
                            )}
                          </span>
                        )}
                      </div>

                      <h4 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                        {plan.title}
                      </h4>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <select
                        value={plan.status}
                        disabled={isBusy}
                        onChange={(e) =>
                          void handleQuickUpdate(plan, {
                            status: e.target.value as PedagogicalPlanStatus,
                          })
                        }
                        aria-label="Alterar status do planejamento"
                        className="min-h-[34px] rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-slate-800"
                      >
                        <option value="planejado">🗓️ Planejado</option>
                        <option value="em_andamento">⏳ Em andamento</option>
                        <option value="concluido">✅ Concluído</option>
                      </select>
                      {plan.scope !== 'anual' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleQuickUpdate(plan, {
                              visibleToParents: !plan.visibleToParents,
                            })
                          }
                          className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition ${
                            plan.visibleToParents
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-900'
                          }`}
                          title={
                            plan.visibleToParents
                              ? 'Ocultar da Área dos Pais'
                              : 'Compartilhar na Área dos Pais'
                          }
                        >
                          {plan.visibleToParents ? (
                            <>
                              <Lock className="h-3.5 w-3.5" /> Privado
                            </>
                          ) : (
                            <>
                              <Globe2 className="h-3.5 w-3.5" /> Pais
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPrintingPlan(plan)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-extrabold text-indigo-900 hover:bg-indigo-100"
                        title="Imprimir ou salvar planejamento em PDF com logo oficial da Coruja Lumi"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        PDF
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openEditForm(plan)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1 text-[11px] font-extrabold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Editar
                      </button>

                      {confirmDeleteId === plan.id ? (
                        <div className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-2 py-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleConfirmDelete(plan.id)}
                            className="rounded-lg bg-rose-600 px-2 py-0.5 text-[11px] font-extrabold text-white hover:bg-rose-700"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-white"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(plan.id)}
                          className="min-h-[34px] rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Excluir planejamento"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* BNCC Codes Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {plan.bnccCodes.map((code) => {
                      const sk = skillByCode[code];
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() =>
                            setExpandedSkillCode((prev) => (prev === code ? null : code))
                          }
                          title={sk ? `${sk.code}: ${sk.description}` : code}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-extrabold text-indigo-950 hover:bg-indigo-100"
                        >
                          <span>{code}</span>
                          {sk && (
                            <span className="hidden font-semibold text-indigo-800/90 sm:inline">
                              • {sk.knowledgeObject}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Details Grid */}
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {plan.objectives && (
                      <div className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-700">
                          Objetivos de Aprendizagem
                        </p>
                        <p className="mt-1 whitespace-pre-line font-semibold leading-relaxed text-slate-700">
                          {plan.objectives}
                        </p>
                      </div>
                    )}

                    {plan.activities && (
                      <div className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                          Conteúdos & Atividades Previstas
                        </p>
                        <p className="mt-1 whitespace-pre-line font-semibold leading-relaxed text-slate-700">
                          {plan.activities}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Linked Banks + Family Guidance + Resources + Internal Notes */}
                  {(plan.linkedBankIds.length > 0 ||
                    plan.familyGuidance ||
                    plan.resourcesNotes ||
                    plan.notes) && (
                    <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-3 text-xs">
                      {plan.linkedBankIds.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-extrabold text-slate-600">
                            📚 Bancos vinculados:
                          </span>
                          {plan.linkedBankIds.map((bankId) => {
                            const bank = bankById[bankId];
                            const catEmoji = bank
                              ? READING_BANK_CATEGORY_LABELS[bank.category]?.emoji
                              : '📚';
                            return (
                              <span
                                key={bankId}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-900"
                              >
                                {catEmoji} {bank ? bank.name : bankId}
                              </span>
                            );
                          })}
                        </div>
                      )}
                      {plan.scope !== 'anual' && plan.familyGuidance && (
                        <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 font-semibold text-emerald-950">
                          <strong>Orientações p/ família:</strong> {plan.familyGuidance}
                        </p>
                      )}
                      {plan.resourcesNotes && (
                        <p className="font-semibold text-slate-700">
                          <strong className="text-slate-900">Recursos:</strong>{' '}
                          {plan.resourcesNotes}
                        </p>
                      )}
                      {plan.notes && (
                        <p className="font-semibold text-slate-600">
                          <strong className="text-slate-800">Observações internas:</strong>{' '}
                          {plan.notes}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {printingPlan &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Imprimir Planejamento — ${printingPlan.title}`}
            className="print-modal-sheet fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-xs print:static print:inset-auto print:bg-white print:p-0 sm:p-6"
          >
            <div className="mx-auto max-w-4xl rounded-3xl bg-white shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
              <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-3xl border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2">
                  <img
                    src="/icon-192.png?v=3"
                    alt="Logo AlfaMundo — Coruja Lumi"
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <span className="text-sm font-extrabold text-slate-900">
                    Planejamento Pedagógico BNCC (PDF / A4)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700"
                  >
                    <Printer className="h-4 w-4" />
                    Imprimir / Salvar em PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintingPlan(null)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                    Fechar
                  </button>
                </div>
              </div>

              <article className="space-y-5 p-5 text-slate-900 sm:p-8 print:p-4">
                <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-indigo-200 pb-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src="/logo-alfamundo.png?v=3"
                      alt="Logo Oficial AlfaMundo — Coruja Lumi"
                      className="h-20 w-20 shrink-0 rounded-2xl object-cover shadow-xs ring-2 ring-lime-300"
                    />
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                        AlfaMundo • Planejamento {SCOPE_META[printingPlan.scope].label} • 1º Ano BNCC
                      </p>
                      <h1 className="mt-1 font-display text-2xl font-bold text-slate-950">
                        {printingPlan.title}
                      </h1>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        {printingPlan.bimester > 0 ? `${printingPlan.bimester}º Bimestre • ` : ''}
                        {printingPlan.periodLabel}
                        {printingPlan.startDate && printingPlan.endDate
                          ? ` (${formatDateBr(printingPlan.startDate)} a ${formatDateBr(printingPlan.endDate)})`
                          : ''}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-right text-[11px] font-extrabold text-slate-700">
                    <p>Status: {STATUS_META[printingPlan.status].label}</p>
                    <p>Emitido em {new Date().toLocaleDateString('pt-BR')}</p>
                  </div>
                </header>

                {printingPlan.bnccCodes.length > 0 && (
                  <section className="space-y-2">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Habilidades BNCC (1º Ano — Língua Portuguesa)
                    </h2>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {printingPlan.bnccCodes.map((code) => {
                        const skill = skillByCode[code];
                        return (
                          <div
                            key={code}
                            className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-2.5 text-xs"
                          >
                            <span className="font-mono text-[11px] font-black text-indigo-900">
                              {code}
                            </span>
                            {skill && (
                              <>
                                <span className="ml-2 font-bold text-slate-800">
                                  {skill.knowledgeObject}
                                </span>
                                <p className="mt-1 text-[11px] text-slate-600">
                                  {skill.description}
                                </p>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {printingPlan.objectives && (
                  <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-xs">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-800">
                      Objetivos de Aprendizagem
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line font-semibold leading-relaxed text-slate-800">
                      {printingPlan.objectives}
                    </p>
                  </section>
                )}

                {printingPlan.activities && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
                      Conteúdos & Atividades Previstas
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line font-semibold leading-relaxed text-slate-800">
                      {printingPlan.activities}
                    </p>
                  </section>
                )}

                {printingPlan.familyGuidance && printingPlan.scope !== 'anual' && (
                  <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-900">
                      Orientações para a Família
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line font-semibold leading-relaxed text-emerald-950">
                      {printingPlan.familyGuidance}
                    </p>
                  </section>
                )}

                {(printingPlan.resourcesNotes || printingPlan.notes) && (
                  <section className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-xs">
                    {printingPlan.resourcesNotes && (
                      <p className="font-semibold text-slate-700">
                        <strong className="text-slate-900">Recursos & Materiais:</strong>{' '}
                        {printingPlan.resourcesNotes}
                      </p>
                    )}
                    {printingPlan.notes && (
                      <p className="font-semibold text-slate-700">
                        <strong className="text-slate-900">Observações Pedagógicas:</strong>{' '}
                        {printingPlan.notes}
                      </p>
                    )}
                  </section>
                )}

                <footer className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-3 text-[10px] font-bold text-slate-500">
                  <div className="flex items-center gap-2">
                    <img
                      src="/icon-192.png?v=3"
                      alt="Logo AlfaMundo — Coruja Lumi"
                      className="h-6 w-6 rounded-md object-cover"
                    />
                    <span>ALFAMUNDO • MASCOTE LUMI • PLANEJAMENTO PEDAGÓGICO 1º ANO BNCC</span>
                  </div>
                  <span>alfamundo.cloud.run</span>
                </footer>
              </article>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

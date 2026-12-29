import {
  Accessibility,
  BarChart3,
  BookMarked,
  CalendarRange,
  ClipboardCheck,
  Eye,
  FileSpreadsheet,
  Headphones,
  Heart,
  LockOpen,
  Mic,
  Printer,
  School,
  ShoppingBag,
} from "lucide-react";
import type { AppView, GradeYear, UserAreaMode } from "../../types/alfamundo";
import type { MobileDrawerItem } from "../MobileMoreDrawer";
import type { TeacherTabId } from "../TeacherDashboard";

export function getCurrentScreenTitle(
  view: AppView,
  teacherTab: TeacherTabId,
  familyTab: "resumo" | "acompanhamento",
  gradeYear: GradeYear = 1
): string {
  if (view === "professor") {
    switch (teacherTab) {
      case "planejamento":
        return "Planejamento BNCC";
      case "bimestres":
        return "Liberação Bimestral";
      case "bancos":
        return "Bancos de Palavras";
      case "fluencia":
        return "Fluência Leitora";
      case "sondagem":
        return "Diagnóstico BNCC";
      case "saeb":
        return "Mapa SAEB/CNCA";
      case "voz":
        return "Voz & Equipe";
      default:
        return "Painel Docente";
    }
  }
  switch (view) {
    case "impressas":
      return "Fichas A4";
    case "familia":
      return familyTab === "acompanhamento" ? "Acompanhamento Escolar" : "Área dos Pais";
    case "fonico":
      return gradeYear === 1 ? "Quadro Fônico" : `Ortografia ${gradeYear}º Ano`;
    case "tracado":
      return gradeYear === 1 ? "Traçado A–Z" : `Caligrafia ${gradeYear}º Ano`;
    case "caderno":
      return `Caderno ${gradeYear}º Ano`;
    case "fluencia":
      return gradeYear === 1 ? "Fluência 60 PPM" : `Fluência ${gradeYear}º Ano`;
    case "diagnostico":
      return `Ditado ${gradeYear}º Ano`;
    case "mercadinho":
      return "Mercadinho";
    case "missao":
      return "Missão em Andamento";
    default:
      return `Trilha do ${gradeYear}º Ano`;
  }
}

export interface MobileDrawerBuilderInput {
  isTeacherAccount: boolean;
  areaMode: UserAreaMode;
  view: AppView;
  teacherTab: TeacherTabId;
  familyTab: "resumo" | "acompanhamento";
  showInclusiveBar: boolean;
  plansAndAttachmentsCount: number;
  readingBanksCount: number;
  sharedParentItemsCount: number;
  studentStars: number;
  onOpenTeacherSection: (tab: TeacherTabId) => void;
  onOpenPrintables: () => void;
  onSwitchAreaMode: (mode: UserAreaMode) => void;
  onOpenParentView: (tab: "resumo" | "acompanhamento") => void;
  onSelectView: (view: AppView) => void;
  onToggleInclusiveBar: () => void;
}

export function buildMobileDrawerItems(input: MobileDrawerBuilderInput): MobileDrawerItem[] {
  if (input.isTeacherAccount && input.areaMode === "educador") {
    return [
      {
        id: "turma",
        label: "Turma & Intervenções",
        description: "Alunos, fases e agrupamentos",
        icon: BarChart3,
        active: input.view === "professor" && input.teacherTab === "turma",
        onSelect: () => input.onOpenTeacherSection("turma"),
      },
      {
        id: "planejamento",
        label: "Planejamento BNCC",
        description: "Anual, bimestral, semanal e arquivos",
        icon: CalendarRange,
        badge: String(input.plansAndAttachmentsCount),
        active: input.view === "professor" && input.teacherTab === "planejamento",
        onSelect: () => input.onOpenTeacherSection("planejamento"),
      },
      {
        id: "bimestres",
        label: "Liberação Bimestral",
        description: "Liberar ou bloquear fases por turma",
        icon: LockOpen,
        active: input.view === "professor" && input.teacherTab === "bimestres",
        onSelect: () => input.onOpenTeacherSection("bimestres"),
      },
      {
        id: "bancos",
        label: "Bancos de Palavras",
        description: "Criar e gerenciar listas de leitura",
        icon: BookMarked,
        badge: String(input.readingBanksCount),
        active: input.view === "professor" && input.teacherTab === "bancos",
        onSelect: () => input.onOpenTeacherSection("bancos"),
      },
      {
        id: "fluencia",
        label: "Fluência & 60 PPM",
        description: "Ouvir áudios e aplicar teste 60 PPM",
        icon: Headphones,
        active: input.view === "professor" && input.teacherTab === "fluencia",
        onSelect: () => input.onOpenTeacherSection("fluencia"),
      },
      {
        id: "sondagem",
        label: "Diagnóstico BNCC",
        description: "Validar ditados e evolução anual",
        icon: ClipboardCheck,
        active: input.view === "professor" && input.teacherTab === "sondagem",
        onSelect: () => input.onOpenTeacherSection("sondagem"),
      },
      {
        id: "saeb",
        label: "Mapa SAEB / CNCA",
        description: "Descritores H01–H11",
        icon: FileSpreadsheet,
        active: input.view === "professor" && input.teacherTab === "saeb",
        onSelect: () => input.onOpenTeacherSection("saeb"),
      },
      {
        id: "voz",
        label: "Estúdio de Voz & Equipe",
        description: "Gravar voz real e status TTS",
        icon: Mic,
        active: input.view === "professor" && input.teacherTab === "voz",
        onSelect: () => input.onOpenTeacherSection("voz"),
      },
      {
        id: "impressas",
        label: "Fichas Impressas A4",
        description: "Boletim e fichas para imprimir",
        icon: Printer,
        active: input.view === "impressas",
        onSelect: input.onOpenPrintables,
      },
      {
        id: "aluno_preview",
        label: "Visualizar como Aluno",
        description: "Testar trilha e atividades",
        icon: Eye,
        onSelect: () => input.onSwitchAreaMode("estudante"),
      },
    ];
  }

  return [
    {
      id: "resumo",
      label: "Conquistas & Plano",
      description: "Estrelas, recados e teste de 7 dias",
      icon: Heart,
      active: input.view === "familia" && input.familyTab === "resumo",
      onSelect: () => input.onOpenParentView("resumo"),
    },
    {
      id: "acompanhamento",
      label: "Acompanhamento Escolar",
      description: "Planejamento compartilhado pela profª",
      icon: School,
      badge:
        input.sharedParentItemsCount > 0 ? String(input.sharedParentItemsCount) : undefined,
      active: input.view === "familia" && input.familyTab === "acompanhamento",
      onSelect: () => input.onOpenParentView("acompanhamento"),
    },
    {
      id: "diagnostico_menu",
      label: "Ditado Mágico",
      description: "Sondagem ilustrada BNCC",
      icon: ClipboardCheck,
      active: input.view === "diagnostico",
      onSelect: () => input.onSelectView("diagnostico"),
    },
    {
      id: "mercadinho_menu",
      label: "Mercadinho de Estrelas",
      description: `${input.studentStars} ⭐ disponíveis`,
      icon: ShoppingBag,
      active: input.view === "mercadinho",
      onSelect: () => input.onSelectView("mercadinho"),
    },
    {
      id: "inclusao_menu",
      label: "Voz & Acessibilidade",
      description: "Letra bastão, voz pausada e modo calmo",
      icon: Accessibility,
      active: input.showInclusiveBar,
      onSelect: input.onToggleInclusiveBar,
    },
  ];
}

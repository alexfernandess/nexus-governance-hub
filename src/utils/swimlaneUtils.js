// src/utils/swimlaneUtils.js
// Configuração e utilitários das Raias Horizontais (Swimlanes)

export const SWIMLANES = [
  {
    id: 'framework',
    title: 'Desenvolvimento Framework',
    shortTitle: 'Framework',
    subtitle: 'HU-Brasil · Codificação & Evolução',
    icon: 'Code2',
    accentColor: '#3b82f6',
    headerBg: 'bg-blue-50 dark:bg-blue-950/20',
    headerBorder: 'border-blue-200 dark:border-blue-900/50',
    headerText: 'text-blue-700 dark:text-blue-400',
    headerSubtext: 'text-blue-500 dark:text-blue-500',
    badgeBg: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
    rowBorder: 'border-l-4 border-blue-400',
    dropzoneBg: 'bg-blue-50/40 dark:bg-blue-950/10',
    cardAccent: 'border-l-blue-400',
  },
  {
    id: 'aghu',
    title: 'Sustentação Comunidade AGHU',
    shortTitle: 'AGHU',
    subtitle: 'Fórum · Versões · Infraestrutura',
    icon: 'Network',
    accentColor: '#10b981',
    headerBg: 'bg-emerald-50 dark:bg-emerald-950/20',
    headerBorder: 'border-emerald-200 dark:border-emerald-900/50',
    headerText: 'text-emerald-700 dark:text-emerald-400',
    headerSubtext: 'text-emerald-500 dark:text-emerald-500',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
    rowBorder: 'border-l-4 border-emerald-400',
    dropzoneBg: 'bg-emerald-50/40 dark:bg-emerald-950/10',
    cardAccent: 'border-l-emerald-400',
  },
  {
    id: 'urgencias',
    title: 'Atendimento Estratégico & Urgências',
    shortTitle: 'Urgências',
    subtitle: 'WhatsApp · Incidentes · Escalações',
    icon: 'Zap',
    accentColor: '#f43f5e',
    headerBg: 'bg-rose-50 dark:bg-rose-950/20',
    headerBorder: 'border-rose-200 dark:border-rose-900/50',
    headerText: 'text-rose-700 dark:text-rose-400',
    headerSubtext: 'text-rose-500 dark:text-rose-500',
    badgeBg: 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300',
    rowBorder: 'border-l-4 border-rose-400',
    dropzoneBg: 'bg-rose-50/40 dark:bg-rose-950/10',
    cardAccent: 'border-l-rose-400',
  },
];

const URGENCIAS_TAGS = ['IA', 'Inovação', 'Urgência', 'Incidente', 'WhatsApp'];
const AGHU_PROJECTS = ['Comunidade AGHU', 'Geral'];

/**
 * Determina o ID da raia de um card.
 * Ordem de prioridade: Urgências > AGHU > Framework (padrão)
 */
export const getLaneId = (card, overrides = {}) => {
  if (overrides[card.id]) return overrides[card.id];

  const tags = card.tags || [];
  const project = card.project || '';

  if (URGENCIAS_TAGS.some(t => tags.includes(t))) return 'urgencias';
  if (AGHU_PROJECTS.includes(project)) return 'aghu';
  return 'framework';
};

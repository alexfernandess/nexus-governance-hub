// src/utils/boardConfig.js
// Fonte única de verdade para a estrutura de colunas do board

export const REGULAR_COLUMNS = [
  { id: 'backlog', title: 'BACKLOG', limit: 10, isWaiting: false },
  { id: 'todo', title: 'TO DO', limit: null, isWaiting: false },
  { id: 'analise', title: 'EM ANÁLISE', limit: 4, isWaiting: false },
  { id: 'desenvolvimento', title: 'EM DESENVOLVIMENTO', limit: 3, isWaiting: false },
  { id: 'homologacao', title: 'EM HOMOLOGAÇÃO', limit: 6, isWaiting: false },
  { id: 'concluido', title: 'CONCLUÍDO', limit: null, isWaiting: false },
];

/** Sub-colunas do grupo VERIFICAÇÃO (descontinuado, mantido apenas para referência se necessário) */
export const VERIFICACAO_COLUMNS = [];

/** Lista plana de todas as colunas (para DnD e iterações) */
export const DEFAULT_COLUMNS = [...REGULAR_COLUMNS];

/** Colunas exibidas no Board Principal (exclui Backlog, que vive na Sidebar) */
export const BOARD_COLUMNS = REGULAR_COLUMNS.filter(col => col.id !== 'backlog');

/** Mapa de status textual → ID de coluna (usado no parser da API) */
export const STATUS_TO_COL = {
  'BACKLOG': 'backlog',
  'TO DO': 'todo',
  'EM ANÁLISE': 'analise',
  'EM ANALISE': 'analise',
  'EM DESENVOLVIMENTO': 'desenvolvimento',
  'EM HOMOLOGAÇÃO': 'homologacao',
  'EM HOMOLOGACAO': 'homologacao',
  'AGUARDANDO HOMOLOGAÇÃO': 'homologacao',
  'AGUARDANDO HOMOLOGACAO': 'homologacao',
  'AG. HOMOLOGAÇÃO': 'homologacao',
  'VERIFICAÇÃO': 'homologacao',
  'CONCLUÍDO': 'concluido',
  'CONCLUIDO': 'concluido',
  'FINALIZADO': 'concluido',
};

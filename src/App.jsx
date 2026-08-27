// src/App.jsx

// Hooks: funções especiais que fazem alguma coisa por você.
import React, { useState, useEffect, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import PortfolioHub from './components/PortfolioHub';
import KanbanBoard from './components/KanbanBoard';
import SidePanel from './components/SidePanel';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AghuDashboard from './components/AghuDashboard';
import ContratosDashboard from './components/ContratosDashboard';
import SeiDashboard from './components/SeiDashboard';
import GestoresDashboard from './components/GestoresDashboard';
import LoginPage from './components/LoginPage';
import OnboardingTour from './components/OnboardingTour';
import AIAgentTrigger from './components/AIAgentTrigger';
import ChatCanvas from './components/ChatCanvas';
import { initialProjects, initialKanbanData } from './data/initialData';
import { Archive, Loader2, RefreshCw, X, Trash2, CheckSquare, AlertTriangle, LayoutGrid, BarChart2, Users, Shield, Star, Settings, Sparkles, ListTodo } from 'lucide-react';
import ErrorBoundary from './components/ErrorBoundary';
import AghuFeedbackModal from './components/AghuFeedbackModal';
import { DragDropContext } from '@hello-pangea/dnd';
import AIFullscreen from './components/AIFullscreen';
import ProjectModal from './components/ProjectModal';
import { priorityStyles } from './utils/theme.js';
import { useAuditTrail } from './utils/useAuditTrail';

// Hook de Governança e Regras de Negócio
import { useGovernanceState } from './hooks/useGovernanceState';

function App() {
  // Inicialização do Motor de Trilha de Auditoria (Audit Trail)
  const { logs, recordLog, getLatestLogForCard, fetchLogs } = useAuditTrail();

  // LOGIN ATIVADO E PERSISTIDO:
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('hu_logged_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Estados Globais de Navegação e Layout da Aplicação (App Shell)
  const [currentView, setCurrentView] = useState('portfolio_hub');
  const [activeModule, setActiveModule] = useState('projetos');
  const [isBacklogPinned, setIsBacklogPinned] = useState(false);
  const [isChatDrawerOpen, setIsChatDrawerOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isSprintModalOpen, setIsSprintModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [isPortfolioHubOpen, setIsPortfolioHubOpen] = useState(false);

  const [projects, setProjects] = useState(initialProjects);

  const fetchProjects = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/projects');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const normalized = data.map(p => ({
            id: p.id,
            name: p.name,
            sigla: p.sigla,
            key: p.sigla,
            productOwner: p.owner || '',
            owner: p.owner || '',
            color: p.color_theme || 'blue',
            theme: p.color_theme || 'blue',
            estimationScale: p.estimativa || 'fibonacci',
            status: p.status || 'Ativo',
            isActive: p.status === 'Ativo',
            budgetAction: p.budget_action || '',
            budget_action: p.budget_action || '',
            description: p.description || '',
            itemsCount: typeof p.itemsCount === 'number' ? p.itemsCount : (p.items_count || 0)
          }));
          setProjects(normalized);
        }
      }
    } catch (e) {
      console.error('Erro ao buscar projetos:', e);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleSaveProject = async (projectData) => {
    console.log('[PROJETO CRIADO/EDITADO DO MODAL]', projectData);
    try {
      const resp = await fetch('http://localhost:3001/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData)
      });
      if (resp.ok) {
        showToast(`Projeto "${projectData.name}" salvo com sucesso!`);
        fetchProjects(); // Atualiza a lista vinda da API
      } else {
        const errData = await resp.json();
        showErrorToast(errData.error || 'Erro ao salvar projeto.');
      }
    } catch (e) {
      console.error('Erro ao salvar projeto:', e);
      // Fallback offline
      showToast(`Projeto "${projectData.name}" salvo (Offline)`);
      setProjects(prev => {
        const exists = prev.some(p => p.id === projectData.id);
        if (exists) {
          return prev.map(p => p.id === projectData.id ? projectData : p);
        }
        return [...prev, projectData];
      });
    }
  };

  const handleDeleteProject = async (project) => {
    if (!window.confirm(`Tem certeza que deseja excluir o projeto "${project.name}"?`)) {
      return;
    }

    try {
      const resp = await fetch(`http://localhost:3001/api/projects/${project.id}`, {
        method: 'DELETE'
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        showErrorToast(errorData.error || 'Não foi possível excluir o projeto.');
        return;
      }

      showToast(`Projeto "${project.name}" excluído com sucesso.`);

      // Atualiza estado local de projetos
      setProjects(prev => prev.filter(p => p.id !== project.id));

      // Se o projeto deletado era o ativo, limpa
      if (activeProject === project.name) {
        setActiveProject(null);
      }
    } catch (e) {
      console.error('Erro de rede ao excluir projeto:', e);
      showErrorToast('Erro de conexão ao tentar excluir o projeto.');
    }
  };

  const handleToggleProjectStatus = async (project, newStatus = 'Inativo') => {
    try {
      const resp = await fetch(`http://localhost:3001/api/projects/${project.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        showErrorToast(errData.error || 'Erro ao alterar status do projeto.');
        return;
      }

      const actionText = newStatus === 'Inativo' ? 'desativado' : 'reativado';
      showToast(`Projeto "${project.name}" ${actionText} com sucesso.`);

      // Atualiza o projeto no estado local
      setProjects(prev => prev.map(p => p.id === project.id ? { ...p, status: newStatus, isActive: newStatus === 'Ativo' } : p));
    } catch (e) {
      console.error('Erro ao alterar status do projeto:', e);
      showErrorToast('Erro de conexão ao alterar status do projeto.');
    }
  };

  const [theme, setTheme] = useState(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('theme') || 'dark') : 'dark'
  );

  const [viewMode, setViewMode] = useState(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('hu_kanban_view') || 'flat') : 'flat'
  );

  const [isCompactMode, setIsCompactMode] = useState(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('hu_kanban_compact') === 'true') : false
  );

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('hu_kanban_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const toggleFavorite = (project) => {
    const updated = favorites.includes(project)
      ? favorites.filter(p => p !== project)
      : [...favorites, project];
    setFavorites(updated);
    localStorage.setItem('hu_kanban_favorites', JSON.stringify(updated));
  };

  const [toastMessage, setToastMessage] = useState('');
  const [errorToast, setErrorToast] = useState('');

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const showErrorToast = (message) => {
    setErrorToast(message);
    setTimeout(() => setErrorToast(''), 4000);
  };

  // ── Tema ─────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const root = window.document.documentElement;
    theme === 'dark' ? root.classList.add('dark') : root.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleOpenBacklog = () => {
      setActiveModule('backlog');
    };
    const handleCloseBacklog = () => {
      setActiveModule('closed');
    };
    window.addEventListener('open-backlog', handleOpenBacklog);
    window.addEventListener('close-backlog', handleCloseBacklog);
    return () => {
      window.removeEventListener('open-backlog', handleOpenBacklog);
      window.removeEventListener('close-backlog', handleCloseBacklog);
    };
  }, []);

  // ── Consumo do Custom Hook de Regras de Negócio (SRP) ───────────────────────
  const {
    allCards,
    sprints,
    laneOverrides,
    laneFilter,
    setLaneFilter,
    pendingFinalization,
    isPanelOpen,
    panelMode,
    selectedCard,
    searchTerm,
    setSearchTerm,
    isSyncing,
    setIsSyncing,
    activeProject,
    setActiveProject,
    selectedCards,
    labelFilter,
    setLabelFilter,
    sortConfig,
    setSortConfig,
    allTags,
    isModule3FilterActive,
    setIsModule3FilterActive,
    globalMetrics,
    dashboardData,
    filteredCards,
    displayCards,
    backlogColumnData,
    openPanel,
    closePanel,
    handlePanelSave,
    handleApplyChatAction,
    handleDragEnd,
    handleFeedbackConfirm,
    handleFeedbackSkip,
    handleFeedbackCancel,
    handleToggleCriterion,
    handleAddCriterion,
    handleMoveCardLateral,
    handleMoveToTop,
    handleArchiveCard,
    handleDeleteCard,
    handleToggleCardSelection,
    handleClearSelection,
    handleBulkDelete,
    handleBulkArchive
  } = useGovernanceState({ initialKanbanData, recordLog, fetchLogs });

  useEffect(() => {
    window.__allCards = allCards;
  }, [allCards]);

  const totalResults = filteredCards.length;
  const isSearching = searchTerm.length > 0;

  if (isLoggedIn && !user) {
    return (
      <div className={`h-screen w-screen flex flex-col items-center justify-center gap-4 ${theme === 'dark' ? 'bg-[#121212] text-white' : 'bg-slate-50 text-slate-800'}`}>
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        <p className="text-sm font-bold tracking-widest uppercase text-slate-500">Inicializando Ambiente Seguro...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginPage onLogin={(userData) => {
      const mockUser = userData || { name: 'Especialista', email: 'admin@ebserh.gov.br', avatar: '' };
      setUser(mockUser);
      setIsLoggedIn(true);
      setCurrentView('portfolio_hub');
      setActiveProject(null);
      localStorage.setItem('hu_logged_user', JSON.stringify(mockUser));
    }} />;
  }

  return (
    <DragDropContext
      onDragStart={() => {
        if (!isBacklogPinned && activeModule === 'backlog') {
          setActiveModule('closed');
        }
      }}
      onDragEnd={(res) => handleDragEnd(res, showErrorToast)}
    >
      <div className="flex h-screen bg-slate-50 dark:bg-[#121212] overflow-hidden font-sans antialiased text-slate-800 dark:text-slate-100 transition-colors duration-300">
        <ErrorBoundary>
          {/* Activity Bar (Barra Lateral Compacta / Encolhimento da Margem Esquerda - CA 1, CA 2, CA 3) */}
          <div className="w-14 flex-shrink-0 bg-slate-50 dark:bg-[#1a1a1a] border-r border-slate-200 dark:border-[#2D2D2D] z-[60] flex flex-col items-center py-3.5 px-1 gap-2.5">
            <button
              onClick={() => {
                if (currentView === 'ai_fullscreen') setCurrentView('kanban');
                setActiveModule(activeModule === 'projetos' ? 'closed' : 'projetos');
              }}
              className={`w-full py-2 px-0.5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer ${activeModule === 'projetos' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 font-bold shadow-xs' : 'text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-[#2D2D2D]'}`}
              title="Projetos"
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span className="text-[8.5px] font-bold uppercase tracking-tight whitespace-nowrap w-full text-center leading-none">Projetos</span>
            </button>
            <button
              onClick={() => setActiveModule(activeModule === 'backlog' ? 'closed' : 'backlog')}
              className={`w-full py-2 px-0.5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer ${activeModule === 'backlog' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 font-bold shadow-xs' : 'text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-[#2D2D2D]'}`}
              title="Gaveta de Backlog"
            >
              <ListTodo className="w-4 h-4 shrink-0" />
              <span className="text-[8.5px] font-bold uppercase tracking-tight whitespace-nowrap w-full text-center leading-none">Backlog</span>
            </button>
            <button
              onClick={() => setActiveModule(activeModule === 'dashboards' ? 'closed' : 'dashboards')}
              className={`w-full py-2 px-0.5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer ${activeModule === 'dashboards' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 font-bold shadow-xs' : 'text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-[#2D2D2D]'}`}
              title="Dashboards"
            >
              <BarChart2 className="w-4 h-4 shrink-0" />
              <span className="text-[8.5px] font-bold uppercase tracking-tight whitespace-nowrap w-full text-center leading-none">Dashboards</span>
            </button>
            <button
              onClick={() => setActiveModule(activeModule === 'governanca' ? 'closed' : 'governanca')}
              className={`w-full py-2 px-0.5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer ${activeModule === 'governanca' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 font-bold shadow-xs' : 'text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-[#2D2D2D]'}`}
              title="Gestão"
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span className="text-[8.5px] font-bold uppercase tracking-tight whitespace-nowrap w-full text-center leading-none">Gestão</span>
            </button>
            <button
              onClick={() => {
                setCurrentView('ai_fullscreen');
                setActiveModule('closed');
              }}
              className={`w-full py-2 px-0.5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer ${currentView === 'ai_fullscreen' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400 font-bold shadow-xs' : 'text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-[#2D2D2D]'}`}
              title="Assistente IA"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-[8.5px] font-bold uppercase tracking-tight whitespace-nowrap w-full text-center leading-none">IA</span>
            </button>
            <div className="mt-auto flex flex-col gap-4">
              <button className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#2D2D2D] transition-colors" title="Configurações">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dynamic Left Panel (Sidebar / Gaveta de Backlog Integrada no Fluxo Flex) */}
          <div
            className="transition-[width] duration-300 ease-in-out overflow-hidden z-[40] flex-shrink-0 flex h-full bg-white dark:bg-[#1E1E1E]"
            style={{
              width: activeModule === 'closed' ? '0px' : '320px'
            }}
          >
            {['projetos', 'dashboards', 'governanca', 'backlog'].includes(activeModule) && (
              <Sidebar
                activeModule={activeModule}
                setActiveModule={setActiveModule}
                currentView={currentView}
                setCurrentView={setCurrentView}
                laneFilter={laneFilter}
                setLaneFilter={setLaneFilter}
                viewMode={viewMode}
                setViewMode={setViewMode}
                labelFilter={labelFilter}
                setLabelFilter={setLabelFilter}
                theme={theme}
                setTheme={setTheme}
                user={user}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                projects={projects}
                activeProject={activeProject}
                setActiveProject={setActiveProject}
                onOpenProjectModal={(projToEdit) => {
                  setProjectToEdit(projToEdit || null);
                  setIsProjectModalOpen(true);
                }}
                backlogColumnData={backlogColumnData}
                onCardClick={(card) => openPanel('ITEM', card)}
                onArchiveCard={(c) => handleArchiveCard(c, showToast)}
                onToggleCriterion={handleToggleCriterion}
                onAddCriterion={handleAddCriterion}
                onMoveCardLateral={handleMoveCardLateral}
                onMoveToTop={handleMoveToTop}
                onNewCard={(columnId) => openPanel('ITEM', null, columnId || 'backlog')}
                isCompactMode={isCompactMode}
                onDeleteCard={(c) => handleDeleteCard(c, showToast)}
                selectedCards={selectedCards}
                onToggleCardSelection={handleToggleCardSelection}
                recordLog={recordLog}
                getLatestLogForCard={getLatestLogForCard}
                isBacklogPinned={isBacklogPinned}
                onToggleBacklogPin={() => setIsBacklogPinned(!isBacklogPinned)}
                onDeleteProject={handleDeleteProject}
                onToggleProjectStatus={handleToggleProjectStatus}
                onOpenPortfolioHub={() => {
                  setCurrentView('portfolio_hub');
                  setActiveProject(null);
                }}
                isPortfolioHubOpen={currentView === 'portfolio_hub'}
              />
            )}
          </div>

          <div className="flex-1 flex flex-col min-w-0 relative overflow-hidden">
            <Header
              projects={projects}
              activeProject={activeProject}
              setActiveProject={setActiveProject}
              currentContext="Governança"
              onNewCard={(mode) => openPanel(mode)}
              onOpenProjectModal={(projToEdit) => {
                const targetProj = projToEdit || (projects || []).find(p => p.name === activeProject || p.id === activeProject || p.sigla === activeProject);
                setProjectToEdit(targetProj || null);
                setIsProjectModalOpen(true);
              }}
              onOpenSprintModal={() => setIsSprintModalOpen(true)}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              totalResults={totalResults}
              isSearching={isSearching}
              metrics={globalMetrics}
              currentView={currentView}
              setCurrentView={setCurrentView}
              user={user}
              theme={theme}
              setTheme={setTheme}
              isCompactMode={isCompactMode}
              setIsCompactMode={(val) => {
                setIsCompactMode(val);
                localStorage.setItem('hu_kanban_compact', val);
              }}
              labelFilter={labelFilter}
              setLabelFilter={setLabelFilter}
              sortConfig={sortConfig}
              setSortConfig={setSortConfig}
              allTags={allTags}
            />

            <Suspense fallback={
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            }>
              {currentView === 'ai_fullscreen' ? (
                <AIFullscreen user={user} allCards={allCards} metrics={globalMetrics} onActionClick={(a) => handleApplyChatAction(a, showToast)} />
              ) : currentView === 'portfolio_hub' ? (
                <PortfolioHub
                  isOpen={true}
                  isPageView={true}
                  onClose={() => setCurrentView('kanban')}
                  projects={projects}
                  onEditProject={(proj) => {
                    setProjectToEdit(proj);
                    setIsProjectModalOpen(true);
                  }}
                  onNewProject={() => {
                    setProjectToEdit(null);
                    setIsProjectModalOpen(true);
                  }}
                  onToggleProjectStatus={handleToggleProjectStatus}
                  onDeleteProject={handleDeleteProject}
                  onToggleSidebar={(hideSidebar) => {
                    if (hideSidebar !== undefined) {
                      setActiveModule(hideSidebar ? 'closed' : 'projetos');
                    } else {
                      setActiveModule(prev => prev === 'closed' ? 'projetos' : 'closed');
                    }
                  }}
                  isSidebarCollapsed={activeModule === 'closed'}
                />
              ) : currentView === 'analytics' ? (
                <AnalyticsDashboard />
              ) : currentView === 'dashboard' ? (
                <AnalyticsDashboard />
              ) : currentView === 'dashboard_executivo' ? (
                <ExecutiveDashboard metrics={globalMetrics} data={dashboardData} projects={projects} allCards={allCards} />
              ) : currentView === 'painel_geral' ? (
                <AghuDashboard />
              ) : currentView === 'portfolio' ? (
                <ExecutiveDashboard metrics={globalMetrics} data={dashboardData} projects={projects} allCards={allCards} portfolioMode />
              ) : currentView === 'gestao_contratos' ? (
                <ContratosDashboard />
              ) : currentView === 'gestores_ti' ? (
                <GestoresDashboard />
              ) : currentView === 'sei_solicitacoes' ? (
                <SeiDashboard />
              ) : (
                <KanbanBoard
                  allCards={laneFilter ? displayCards.filter(c => c._laneId === laneFilter) : displayCards}
                  laneOverrides={laneOverrides}
                  onDragEnd={(res) => handleDragEnd(res, showErrorToast)}
                  onCardClick={(card) => openPanel('ITEM', card)}
                  onArchiveCard={(c) => handleArchiveCard(c, showToast)}
                  onToggleCriterion={handleToggleCriterion}
                  onAddCriterion={handleAddCriterion}
                  onMoveCardLateral={handleMoveCardLateral}
                  onMoveToTop={handleMoveToTop}
                  onNewCard={(columnId) => openPanel('ITEM', null, columnId)}
                  onAddColumn={() => { }}
                  onDeleteCard={(c) => handleDeleteCard(c, showToast)}
                  laneFilter={laneFilter}
                  viewMode={viewMode}
                  labelFilter={labelFilter}
                  isCompactMode={isCompactMode}
                  selectedCards={selectedCards}
                  onToggleCardSelection={handleToggleCardSelection}
                  recordLog={recordLog}
                  getLatestLogForCard={getLatestLogForCard}
                />
              )}
            </Suspense>
          </div>

          {/* Indicador de Sincronismo Global */}
          <div className={`fixed bottom-20 right-6 z-[110] flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold shadow-lg transition-all duration-300 ${isSyncing
            ? 'bg-blue-600 text-white opacity-100 translate-y-0'
            : 'bg-blue-600 text-white opacity-0 translate-y-4 pointer-events-none'
            }`}>
            <RefreshCw className="w-4 h-4 animate-spin" />
            Sincronizando...
          </div>

          {/* Modal de feedback AGHU — intercepta move de Sustentação → Finalizado */}
          {pendingFinalization && (
            <AghuFeedbackModal
              card={pendingFinalization.card}
              onRegisterFeedback={() => handleFeedbackConfirm(showToast)}
              onSkip={handleFeedbackSkip}
              onCancel={handleFeedbackCancel}
            />
          )}

          {selectedCards.length > 0 && (
            <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-slate-700 shadow-2xl rounded-2xl px-5 py-3 flex items-center gap-4 z-[110] animate-in slide-in-from-bottom-10 fade-in duration-300">
              <div className="flex items-center gap-2 pr-4 border-r border-slate-200 dark:border-slate-700">
                <CheckSquare className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{selectedCards.length} item(ns) selecionado(s)</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleBulkArchive(showToast)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 transition-colors"
                >
                  <Archive className="w-4 h-4" /> Arquivar
                </button>

                <button
                  onClick={() => handleBulkDelete(showToast)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 dark:text-rose-400 dark:bg-rose-900/30 dark:hover:bg-rose-900/50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" /> Excluir
                </button>
              </div>

              <button
                onClick={handleClearSelection}
                className="ml-2 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                title="Cancelar seleção"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <SidePanel
            isOpen={isPanelOpen}
            onClose={closePanel}
            mode={panelMode}
            card={selectedCard}
            onSave={(item) => handlePanelSave(item, showToast)}
            setIsSyncing={setIsSyncing}
            recordLog={recordLog}
          />

          {/* Portfolio Hub - Centro de Comando Global de Projetos (CA 1, CA 2 e CA 3) */}
          <PortfolioHub
            isOpen={isPortfolioHubOpen}
            onClose={() => setIsPortfolioHubOpen(false)}
            projects={projects}
            onEditProject={(proj) => {
              setProjectToEdit(proj);
              setIsProjectModalOpen(true);
            }}
            onNewProject={() => {
              setProjectToEdit(null);
              setIsProjectModalOpen(true);
            }}
            onToggleProjectStatus={handleToggleProjectStatus}
            onDeleteProject={handleDeleteProject}
          />

          {/* Project Modal */}
          <ProjectModal
            isOpen={isProjectModalOpen}
            onClose={() => {
              setIsProjectModalOpen(false);
              setProjectToEdit(null);
            }}
            onSave={handleSaveProject}
            onProjectUpdated={fetchProjects}
            projectToEdit={projectToEdit}
          />

          {toastMessage && (
            <div className="fixed bottom-6 right-24 bg-slate-800 text-white px-6 py-3 rounded-xl shadow-2xl font-bold flex items-center gap-3 z-[100] animate-in fade-in slide-in-from-bottom-5 duration-300">
              <Archive className="w-4 h-4 text-emerald-400" />
              {toastMessage}
            </div>
          )}

          {errorToast && (
            <div className="fixed bottom-6 right-24 bg-rose-100 dark:bg-rose-900/90 text-rose-800 dark:text-rose-100 px-6 py-4 rounded-xl shadow-2xl font-bold flex items-center gap-3 z-[100] border border-rose-200 dark:border-rose-800 animate-in fade-in slide-in-from-bottom-5 duration-300">
              <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
              <span className="text-sm">{errorToast}</span>
              <button
                onClick={() => setErrorToast('')}
                className="ml-2 text-rose-400 hover:text-rose-600 dark:text-rose-300 dark:hover:text-rose-100 transition-colors focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Botão Flutuante (FAB) do Agente de IA / ChatOps */}
          <AIAgentTrigger
            isOpen={isChatDrawerOpen}
            onClick={() => setIsChatDrawerOpen(prev => !prev)}
          />

          <div
            className={`fixed top-0 bottom-0 right-0 w-[400px] z-[120] bg-white dark:bg-[#121212] border-l border-slate-200 dark:border-[#2D2D2D] shadow-2xl transition-transform duration-300 ${isChatDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
          >
            <ChatCanvas
              isOpen={isChatDrawerOpen}
              onClose={() => setIsChatDrawerOpen(false)}
              metrics={globalMetrics}
              user={user}
              allCards={allCards}
              onActionClick={(a) => handleApplyChatAction(a, showToast)}
            />
          </div>

          <OnboardingTour />
        </ErrorBoundary>
      </div>
    </DragDropContext>
  );
}

export default App;

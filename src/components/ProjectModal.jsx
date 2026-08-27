import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
    FolderPlus, X, Check, Sparkles, 
    History, FileText, User, Clock, AlertCircle, RefreshCw, Maximize2, Minimize2 
} from 'lucide-react';

const COLOR_OPTIONS = [
    { id: 'blue', name: 'Azul', bg: 'bg-blue-500', ring: 'ring-blue-500', border: 'border-blue-500' },
    { id: 'emerald', name: 'Verde', bg: 'bg-emerald-500', ring: 'ring-emerald-500', border: 'border-emerald-500' },
    { id: 'amber', name: 'Âmbar', bg: 'bg-amber-500', ring: 'ring-amber-500', border: 'border-amber-500' },
    { id: 'rose', name: 'Rosa', bg: 'bg-rose-500', ring: 'ring-rose-500', border: 'border-rose-500' },
    { id: 'purple', name: 'Roxo', bg: 'bg-purple-500', ring: 'ring-purple-500', border: 'border-purple-500' },
];

export const pdtiOptions = [
    "Não informada",
    "20W4 - Ações de Apoio aos Hospitais Universitários",
    "20W4 - Ações de Apoio",
    "20GE - Gestão e Manutenção",
    "20RJ - Restruturação de Sistemas",
    "20RG - Expansão de TI",
    "20RG - Expansão TI",
    "Ações DTISD",
    "Vice-Presidência"
];

export default function ProjectModal({
    isOpen,
    onClose,
    onSave,
    onProjectUpdated,
    initialData = null,
    projectToEdit = null
}) {
    const editData = initialData || projectToEdit;
    const [isMaximized, setIsMaximized] = useState(false);

    // Controle de Abas (detalhes | historico)
    const [activeTab, setActiveTab] = useState('detalhes');
    const [historyLogs, setHistoryLogs] = useState([]);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);

    // Estado dos campos do formulário
    const [name, setName] = useState('');
    const [sigla, setSigla] = useState('');
    const [productOwner, setProductOwner] = useState('');
    const [color, setColor] = useState('blue');
    const [estimationScale, setEstimationScale] = useState('fibonacci');
    const [status, setStatus] = useState('Ativo');
    const [budgetAction, setBudgetAction] = useState('');
    const [documentNumber, setDocumentNumber] = useState('');
    const [description, setDescription] = useState('');
    const [isSiglaManuallyEdited, setIsSiglaManuallyEdited] = useState(false);

    // Estados de validação
    const [budgetActionError, setBudgetActionError] = useState(false);

    // Estados para controle de renderização e animação de slide-in
    const [isMounted, setIsMounted] = useState(false);
    const [isSlidIn, setIsSlidIn] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsMounted(true);
            const timer = setTimeout(() => setIsSlidIn(true), 50);
            return () => clearTimeout(timer);
        } else {
            setIsSlidIn(false);
            const timer = setTimeout(() => setIsMounted(false), 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        if (editData) {
            setName(editData.name || '');
            setSigla(editData.sigla || editData.key || editData.id?.toUpperCase() || '');
            setProductOwner(editData.productOwner || editData.leader || editData.po || '');
            setColor(editData.color || editData.theme || 'blue');
            setEstimationScale(editData.estimationScale || editData.estimationType || 'fibonacci');
            setStatus(editData.status || (editData.isActive === false ? 'Inativo' : 'Ativo'));
            setBudgetAction(editData.budgetAction || editData.budget_action || '');
            setDocumentNumber(editData.documentNumber || editData.document_number || editData.docNumber || editData.processoSei || '');
            setDescription(editData.description || '');
            setIsSiglaManuallyEdited(true);
            setBudgetActionError(false);
        } else {
            setName('');
            setSigla('');
            setProductOwner('');
            setColor('blue');
            setEstimationScale('fibonacci');
            setStatus('Ativo');
            setBudgetAction('');
            setDocumentNumber('');
            setDescription('');
            setIsSiglaManuallyEdited(false);
            setBudgetActionError(false);
        }
        setActiveTab('detalhes');
        setHistoryLogs([]);
    }, [editData, isOpen]);

    // Busca do histórico de auditoria quando a aba 'historico' estiver ativa
    useEffect(() => {
        if (isOpen && activeTab === 'historico' && editData?.id) {
            fetchHistory();
        }
    }, [isOpen, activeTab, editData?.id]);

    const fetchHistory = async () => {
        if (!editData?.id) return;
        setIsLoadingHistory(true);
        try {
            const resp = await fetch(`http://localhost:3001/api/projects/${editData.id}/history`);
            if (resp.ok) {
                const data = await resp.json();
                setHistoryLogs(Array.isArray(data) ? data : []);
            } else {
                setHistoryLogs([]);
            }
        } catch (err) {
            console.error('Erro ao buscar histórico do projeto:', err);
            setHistoryLogs([]);
        } finally {
            setIsLoadingHistory(false);
        }
    };

    // Geração automática da Sigla com base no Nome
    const handleNameChange = (e) => {
        const val = e.target.value;
        setName(val);
        if (!isSiglaManuallyEdited && !editData) {
            const words = val.trim().split(/\s+/).filter(Boolean);
            let generated = '';
            if (words.length === 1) {
                generated = words[0].slice(0, 4).toUpperCase();
            } else if (words.length > 1) {
                generated = words.map(w => w[0]).join('').slice(0, 6).toUpperCase();
            }
            generated = generated.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z0-9]/g, '');
            setSigla(generated);
        }
    };

    const handleSiglaChange = (e) => {
        setIsSiglaManuallyEdited(true);
        const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        setSigla(val);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        if (!budgetAction.trim()) {
            setBudgetActionError(true);
            return;
        }

        const finalSigla = sigla.trim().toUpperCase() || name.slice(0, 4).toUpperCase();
        const projectPayload = {
            id: editData?.id || finalSigla.toLowerCase(),
            name: name.trim(),
            sigla: finalSigla,
            key: finalSigla,
            productOwner: productOwner.trim(),
            leader: productOwner.trim(),
            color,
            theme: color,
            estimationScale,
            status,
            isActive: status === 'Ativo',
            budgetAction: budgetAction.trim(),
            documentNumber: documentNumber.trim(),
            document_number: documentNumber.trim(),
            description: description.trim(),
            updatedAt: new Date().toISOString()
        };

        if (onSave) {
            onSave(projectPayload);
        }
        if (onProjectUpdated) {
            onProjectUpdated(projectPayload);
        }

        onClose();
    };

    if (!isMounted) return null;

    const appName = import.meta.env?.VITE_APP_NAME || 'HU-Project';

    const content = (
        <div className="fixed inset-0 z-[200] flex justify-end pointer-events-auto">
            {/* Backdrop com desfoque e fade sutil */}
            <div 
                className={`absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300 ${isSlidIn ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />

            {/* Painel Lateral Offcanvas (Com suporte a Maximização Full-screen - CA 1 e CA 2) */}
            <div 
                className={`
                    relative h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col 
                    transition-all duration-300 ease-in-out border-l border-slate-200 dark:border-slate-800
                    ${isSlidIn ? 'translate-x-0' : 'translate-x-full'}
                    ${isMaximized ? 'w-full max-w-none' : 'w-full max-w-xl'}
                `}
            >
                {/* Cabeçalho do Painel */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between bg-slate-50/50 dark:bg-slate-800/30">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                            <FolderPlus className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-0.5 uppercase tracking-widest">
                                <span>{appName}</span>
                                <span>/</span>
                                <span>Portfólio</span>
                            </div>
                            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight leading-none">
                                {editData ? 'EDITAR PROJETO' : 'NOVO PROJETO'}
                            </h2>
                        </div>
                    </div>

                    {/* Botões de Ação do Cabeçalho: Maximizar / Restaurar e Fechar */}
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setIsMaximized(!isMaximized)}
                            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
                            title={isMaximized ? "Restaurar tamanho normal" : "Maximizar para tela cheia (Full-screen)"}
                        >
                            {isMaximized ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-2 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-slate-800 text-slate-400 rounded-lg transition-colors"
                            title="Fechar"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Navegação por Abas (Tabs) */}
                <div className="px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-6">
                    <button
                        type="button"
                        onClick={() => setActiveTab('detalhes')}
                        className={`py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors ${
                            activeTab === 'detalhes'
                                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                        }`}
                    >
                        <FileText className="w-4 h-4" />
                        DETALHES DO PROJETO
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('historico')}
                        className={`py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors ${
                            activeTab === 'historico'
                                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                        }`}
                    >
                        <History className="w-4 h-4" />
                        HISTÓRICO
                        {historyLogs.length > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 font-bold">
                                {historyLogs.length}
                            </span>
                        )}
                    </button>
                </div>

                {/* Conteúdo da Aba: DETALHES (Grid 12 colunas) */}
                {activeTab === 'detalhes' && (
                    <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 text-slate-800 dark:text-slate-100 custom-scrollbar">
                        <div className="grid grid-cols-12 gap-4">
                            {/* Linha 1 (Identificação): Nome do Projeto (col-span-12 md:col-span-8) | Sigla (col-span-12 md:col-span-4) */}
                            <div className="col-span-12 md:col-span-8">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">
                                    Nome do Projeto <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={handleNameChange}
                                    placeholder="ex: Comunidade AGHU"
                                    className="w-full px-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                                    autoFocus
                                />
                            </div>

                            <div className="col-span-12 md:col-span-4">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">
                                    Sigla
                                </label>
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={sigla}
                                    onChange={handleSiglaChange}
                                    placeholder="ex: AGHU"
                                    className="w-full px-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono font-bold uppercase tracking-wider"
                                />
                            </div>

                            {/* Linha 2 (Administrativo): Ação Orçamentária (col-span-12 md:col-span-8) | Nº Documento (col-span-12 md:col-span-4) */}
                            <div className="col-span-12 md:col-span-8">
                                <label htmlFor="budget-action-select" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block flex items-center justify-between">
                                    <span>Ação Orçamentária (PDTI) <span className="text-rose-500">*</span></span>
                                    {budgetActionError && <span className="text-[10px] font-bold text-rose-500 dark:text-rose-400 normal-case">Este campo é obrigatório</span>}
                                </label>
                                <select
                                    id="budget-action-select"
                                    aria-label="Ação Orçamentária (PDTI)"
                                    required
                                    value={budgetAction}
                                    onChange={(e) => {
                                        setBudgetAction(e.target.value);
                                        if (e.target.value.trim()) setBudgetActionError(false);
                                    }}
                                    className={`w-full px-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all font-medium cursor-pointer ${
                                        budgetActionError 
                                            ? 'border-rose-500 focus:ring-rose-500 ring-rose-500/50' 
                                            : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'
                                    }`}
                                >
                                    <option value="">Selecione uma Ação do PDTI...</option>
                                    {pdtiOptions.map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                    {budgetAction && !pdtiOptions.includes(budgetAction) && (
                                        <option value={budgetAction}>{budgetAction}</option>
                                    )}
                                </select>
                            </div>

                            <div className="col-span-12 md:col-span-4">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">
                                    Nº Documento
                                </label>
                                <input
                                    type="text"
                                    value={documentNumber}
                                    onChange={(e) => setDocumentNumber(e.target.value)}
                                    placeholder="ex: 23546.001234/2026-00"
                                    className="w-full px-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                                />
                            </div>

                            {/* Linha 3 (Gestão): Product Owner (PO) (col-span-12 md:col-span-6) | Status (col-span-12 md:col-span-6) */}
                            <div className="col-span-12 md:col-span-6">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">
                                    Product Owner (PO)
                                </label>
                                <input
                                    type="text"
                                    value={productOwner}
                                    onChange={(e) => setProductOwner(e.target.value)}
                                    placeholder="ex: João Silva"
                                    className="w-full px-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                                />
                            </div>

                            <div className="col-span-12 md:col-span-6">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">
                                    Status
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full px-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium cursor-pointer"
                                >
                                    <option value="Ativo">Ativo</option>
                                    <option value="Inativo">Inativo</option>
                                </select>
                            </div>

                            {/* Linha 4 (Detalhes): Descrição / Visão Geral (col-span-12) */}
                            <div className="col-span-12">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">
                                    Descrição / Visão Geral
                                </label>
                                <textarea
                                    rows={3}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Descreva brevemente o escopo, objetivos e visão geral do projeto..."
                                    className="w-full px-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium resize-none"
                                />
                            </div>

                            {/* Linha 5 (Configurações): Tema (Cor) (col-span-12 md:col-span-6) | Estimativa (col-span-12 md:col-span-6) */}
                            <div className="col-span-12 md:col-span-6">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 block">
                                    Tema (Cor)
                                </label>
                                <div className="flex items-center gap-2 pt-1">
                                    {COLOR_OPTIONS.map((c) => {
                                        const isSelected = color === c.id;
                                        return (
                                            <button
                                                key={c.id}
                                                type="button"
                                                onClick={() => setColor(c.id)}
                                                className={`w-7 h-7 rounded-full ${c.bg} flex items-center justify-center transition-all ${isSelected
                                                        ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900 scale-110 shadow-sm'
                                                        : 'opacity-70 hover:opacity-100 hover:scale-105'
                                                    }`}
                                                title={c.name}
                                            >
                                                {isSelected && <Check className="w-4 h-4 text-white stroke-[3]" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="col-span-12 md:col-span-6">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">
                                    Estimativa
                                </label>
                                <select
                                    value={estimationScale}
                                    onChange={(e) => setEstimationScale(e.target.value)}
                                    className="w-full px-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium cursor-pointer"
                                >
                                    <option value="fibonacci">Fibonacci (1, 2, 3, 5, 8, 13)</option>
                                    <option value="tshirt">T-Shirt (S, M, L, XL)</option>
                                    <option value="hours">Horas (1h, 4h, 8h)</option>
                                </select>
                            </div>
                        </div>

                        {/* Rodapé / Ações fixadas no final do formulário */}
                        <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-800 mt-auto">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700"
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="px-8 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg shadow-blue-200 dark:shadow-none transition-all active:scale-95 flex items-center gap-2"
                            >
                                <Sparkles className="w-3.5 h-3.5" />
                                {editData ? 'ATUALIZAR PROJETO' : 'SALVAR PROJETO'}
                            </button>
                        </div>
                    </form>
                )}

                {/* Conteúdo da Aba: HISTÓRICO */}
                {activeTab === 'historico' && (
                    <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 text-slate-800 dark:text-slate-100">
                        {!editData?.id ? (
                            <div className="flex flex-col items-center justify-center my-auto py-12 text-center p-6 bg-slate-50/50 dark:bg-slate-800/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700/60">
                                <div className="p-3 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-500 mb-3">
                                    <AlertCircle className="w-6 h-6" />
                                </div>
                                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">
                                    Histórico Indisponível
                                </h4>
                                <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                                    O histórico de auditoria estará disponível após a criação inicial do projeto.
                                </p>
                            </div>
                        ) : isLoadingHistory ? (
                            <div className="flex flex-col items-center justify-center my-auto py-12 text-slate-400">
                                <RefreshCw className="w-6 h-6 animate-spin mb-2 text-blue-500" />
                                <span className="text-xs font-semibold">Carregando trilha de auditoria...</span>
                            </div>
                        ) : historyLogs.length === 0 ? (
                            <div className="flex flex-col items-center justify-center my-auto py-12 text-center p-6 bg-slate-50/50 dark:bg-slate-800/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700/60">
                                <Clock className="w-6 h-6 text-slate-400 mb-2" />
                                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">
                                    Nenhuma Alteração Registrada
                                </h4>
                                <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                                    Todas as futuras modificações de dados ou status deste projeto serão listadas aqui cronologicamente.
                                </p>
                            </div>
                        ) : (
                            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                                {historyLogs.map((log, index) => (
                                    <div key={log.id || index} className="relative flex flex-col gap-1 text-xs">
                                        <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-blue-500 border-4 border-white dark:border-slate-900 flex items-center justify-center shadow-xs" />
                                        
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-bold text-slate-700 dark:text-slate-200">
                                                {log.action || 'Atualização de Registro'}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-mono">
                                                {log.timestamp ? new Date(log.timestamp).toLocaleString('pt-BR') : ''}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                                            <User className="w-3 h-3 text-blue-500" />
                                            <span>Responsável: <strong>{log.user_name || log.userName || log.user || 'Alex Alves'}</strong></span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );

    return createPortal(content, document.body);
}

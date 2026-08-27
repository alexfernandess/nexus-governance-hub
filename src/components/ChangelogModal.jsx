// src/components/ChangelogModal.jsx
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
    Megaphone, X, Sparkles, ShieldCheck, Layers, History, 
    Archive, BarChart3, Maximize2, Minimize2 
} from 'lucide-react';

export default function ChangelogModal({ isOpen, onClose }) {
    const [isMaximized, setIsMaximized] = useState(false);

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
            {/* Backdrop escurecido com Blur bloqueando a tela (CA 1) */}
            <div 
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity cursor-pointer"
                onClick={onClose}
            />

            {/* Container Modal SaaS Centralizado (CA 1, CA 2 & CA 3) */}
            <div 
                className={`
                    relative bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden
                    border border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out z-10 mx-4
                    ${isMaximized 
                        ? 'w-screen h-screen inset-0 rounded-none max-w-none m-0' 
                        : 'w-full max-w-2xl max-h-[85vh] rounded-3xl'
                    }
                `}
            >
                {/* --- CABEÇALHO DO CHANGELOG (Fixo no topo - CA 2) --- */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between bg-slate-50/70 dark:bg-slate-800/40 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-amber-500 text-white shadow-lg shadow-amber-500/30">
                            <Megaphone className="w-6 h-6 animate-bounce" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 mb-0.5 uppercase tracking-wider">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Release Notes & Atualizações</span>
                            </div>
                            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight leading-none">
                                Últimas Atualizações do Sistema
                            </h2>
                        </div>
                    </div>

                    {/* Controles de Janela (Maximizar e Fechar) */}
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setIsMaximized(!isMaximized)}
                            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl transition-colors"
                            title={isMaximized ? "Restaurar tamanho normal" : "Expandir para tela cheia"}
                        >
                            {isMaximized ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-2 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl transition-colors"
                            title="Fechar"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* --- MIOLO COM SCROLL INTERNO INDEPENDENTE (CA 3) --- */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                    {/* Bloco Versão 1.0 */}
                    <div className="relative pl-6 border-l-2 border-amber-500/50 space-y-4">
                        {/* Marcador da Versão */}
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-amber-500 border-4 border-white dark:border-slate-900 shadow-md" />

                        <div className="flex items-center justify-between">
                            <div>
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                    Release v1.0
                                </span>
                                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 mt-1">
                                    Governança de Portfólio & Analytics
                                </h3>
                            </div>
                            <span className="text-xs font-bold text-slate-400">Agosto 2026</span>
                        </div>

                        {/* Itens do Changelog */}
                        <div className="grid grid-cols-1 gap-3 pt-2">
                            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50">
                                <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 shrink-0">
                                    <Layers className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">📊 Hub Global de Projetos</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Visão executiva completa do portfólio com DataGrid gerencial, pesquisa e métricas em tempo real.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50">
                                <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 shrink-0">
                                    <ShieldCheck className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">🛡️ Design Defensivo</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Bloqueio inteligente de exclusão para projetos que possuem itens de trabalho vinculados em andamento.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50">
                                <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 shrink-0">
                                    <History className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">🗂️ Trilha de Auditoria</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Registro histórico detalhado de todas as alterações, criações e edições efetuadas nos projetos.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50">
                                <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shrink-0">
                                    <Archive className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">🗃️ Soft Delete</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Possibilidade de inativar/arquivar projetos sem perder o histórico ou desvincular cartões.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50">
                                <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 shrink-0">
                                    <BarChart3 className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">📈 Dashboard Executivo (B.I.)</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Gráficos visuais de funil de status e volume por projeto, com destaque para o gargalo em homologação.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- FOOTER DO MODAL (Fixo no rodapé - CA 2) --- */}
                <div className="p-4 px-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between shrink-0">
                    <span className="text-[11px] font-bold text-slate-400">
                        Plataforma Nexus • Versão 1.0.0
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 transition-all"
                    >
                        Entendi, obrigado!
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

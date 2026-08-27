// src/components/ContratosDashboard.jsx
import React from 'react';
import { Briefcase, Link, Clock, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';

const PanelCard = ({ title, subtitle, icon: Icon, iconColorClass, children, className = "" }) => (
    <div className={`bg-white dark:bg-[#111827] border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col hover:border-blue-500/30 transition-all group ${className}`}>
        <div className="flex justify-between items-start mb-6">
            <div>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">{title}</h3>
                {subtitle && <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">{subtitle}</p>}
            </div>
            {Icon && (
                <div className={`p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 ${iconColorClass} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                </div>
            )}
        </div>
        <div className="flex-1 flex flex-col justify-end">
            {children}
        </div>
    </div>
);

export default function ContratosDashboard() {
    // Mock Data para Eficiência e SLA
    const fluxoData = { 
        totalDays: 42, 
        fabrica: { percent: 28, days: 12, label: "Fábrica (Dev/Test)" },
        ebserh: { percent: 72, days: 30, label: "EBSERH (Análise/HML/Aprovação)" }
    };

    const slaData = {
        prazoCumprido: 85,
        estourado: 15,
        qualidade: 92 // % de entregas sem retrabalho
    };

    return (
        <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#121212] p-8 custom-scrollbar">
            
            {/* Cabeçalho */}
            <div className="flex justify-between items-end mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-200/50 dark:border-indigo-700/50">
                        <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Painel de Gestão de Contratos - Fábrica de Software</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium tracking-wide">Monitoramento de Eficiência de Fluxo, SLAs e Qualidade (Anexo I)</p>
                    </div>
                </div>

                {/* Botões de Links Rápidos (Topo Diereita) */}
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                        <Link className="w-4 h-4 text-blue-500" />
                        Minutas de ACT
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                        <FileText className="w-4 h-4 text-emerald-500" />
                        Termo de Referência (TR)
                    </button>
                </div>
            </div>

            {/* Gráfico Principal: Eficiência de Fluxo */}
            <div className="mb-6">
                <PanelCard 
                    title="Eficiência de Fluxo (Flow Efficiency)" 
                    subtitle="Comparativo de Tempo de Permamência nos Estágios do Ciclo de Vida"
                    icon={Clock} 
                    iconColorClass="text-indigo-500 dark:text-indigo-400"
                >
                    <div className="flex flex-col gap-5 mt-2">
                        {/* Indicadores Numéricos */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <span className="text-3xl font-black text-slate-800 dark:text-slate-100">{fluxoData.totalDays}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-tight">Dias Úteis<br/>(Ciclo Médio)</span>
                            </div>
                            
                            <div className="flex gap-8">
                                <div className="text-right">
                                    <div className="flex items-center justify-end gap-2 mb-1">
                                        <div className="w-3 h-3 rounded bg-blue-500"></div>
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{fluxoData.fabrica.label}</span>
                                    </div>
                                    <span className="text-lg font-black text-blue-600 dark:text-blue-400">{fluxoData.fabrica.percent}% DO TEMPO ({fluxoData.fabrica.days}d)</span>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-center justify-end gap-2 mb-1">
                                        <div className="w-3 h-3 rounded bg-rose-400 dark:bg-rose-500"></div>
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{fluxoData.ebserh.label}</span>
                                    </div>
                                    <span className="text-lg font-black text-rose-500 dark:text-rose-400">{fluxoData.ebserh.percent}% DO TEMPO ({fluxoData.ebserh.days}d)</span>
                                </div>
                            </div>
                        </div>

                        {/* Barra Horizonal Central */}
                        <div className="relative w-full h-10 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800 shadow-inner">
                            <div 
                                className="h-full bg-blue-500 flex items-center justify-center transition-all duration-1000 ease-out" 
                                style={{ width: `${fluxoData.fabrica.percent}%` }}
                                title="Tempo na Fábrica"
                            >
                                <span className="text-xs font-black text-white">{fluxoData.fabrica.percent}%</span>
                            </div>
                            <div 
                                className="h-full bg-rose-400 dark:bg-rose-500 flex items-center justify-center transition-all duration-1000 ease-out border-l-2 border-white/20" 
                                style={{ width: `${fluxoData.ebserh.percent}%` }}
                                title="Tempo com Solicitantes EBSERH"
                            >
                                <span className="text-xs font-black text-white">{fluxoData.ebserh.percent}%</span>
                            </div>
                        </div>
                        
                        <p className="text-xs font-medium text-slate-500 text-center uppercase tracking-wider mt-1">
                            Análise crítica: <span className="text-rose-500 font-bold">O maior volume de tempo (72%)</span> está atrelado aos retornos e análises do solicitante (EBSERH).
                        </p>
                    </div>
                </PanelCard>
            </div>

            {/* Grid Secundário: Qualidade e Prazos SLA */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
                <PanelCard 
                    title="Cumprimento de Prazo (SLA)" 
                    subtitle="Prazos fixados por contrato (Anexo I)" 
                    icon={CheckCircle2} 
                    iconColorClass="text-emerald-500 dark:text-emerald-400"
                >
                    <div className="flex items-center gap-6 mt-2">
                        <div className="relative w-28 h-28 flex-shrink-0">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                <path className="text-slate-100 dark:text-slate-800" strokeWidth="4" stroke="currentColor" fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                <path className="text-emerald-500" strokeWidth="4" strokeDasharray={`${slaData.prazoCumprido}, 100`} stroke="currentColor" fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-xl font-black text-slate-800 dark:text-slate-100">{slaData.prazoCumprido}%</span>
                            </div>
                        </div>

                        <div className="flex flex-col flex-1 gap-3">
                            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 rounded-lg p-3 border border-slate-100 dark:border-slate-700/50">
                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div> No Prazo
                                </span>
                                <span className="font-black text-slate-800 dark:text-slate-200">208 Fichas</span>
                            </div>
                            <div className="flex justify-between items-center bg-rose-50 dark:bg-rose-500/10 rounded-lg p-3 border border-rose-100 dark:border-rose-500/20">
                                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-rose-500"></div> Atrasados
                                </span>
                                <span className="font-black text-rose-600 dark:text-rose-400">36 Fichas</span>
                            </div>
                        </div>
                    </div>
                </PanelCard>

                <PanelCard 
                    title="Índice de Qualidade Técnica" 
                    subtitle="Entregas diretas sem retorno para Bugfix" 
                    icon={AlertTriangle} 
                    iconColorClass="text-amber-500 dark:text-amber-400"
                >
                    <div className="flex flex-col justify-center h-full gap-5">
                       <div className="flex items-end gap-3 justify-center mb-2">
                            <span className="text-5xl font-black text-amber-500">{slaData.qualidade}%</span>
                            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest pb-1 mt-1">Conformidade Inicial</span>
                       </div>
                       
                       <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-xs font-bold text-slate-500">Meta Mínima: 90%</span>
                                <span className="text-xs font-black text-emerald-500">+2% Acima</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)]" style={{ width: `${slaData.qualidade}%` }}></div>
                            </div>
                       </div>
                    </div>
                </PanelCard>
            </div>
            
        </div>
    );
}

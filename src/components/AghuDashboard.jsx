// src/components/AghuDashboard.jsx
import React from 'react';
import { Network, FileText, MonitorCheck, Filter, MapPin, CheckCircle2, Clock, Inbox } from 'lucide-react';

const PanelCard = ({ title, subtitle, icon: Icon, iconColorClass, children }) => (
    <div className="bg-white dark:bg-[#111827] border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col hover:border-blue-500/30 transition-all group">
        <div className="flex justify-between items-start mb-6">
            <div>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">{title}</h3>
                {subtitle && <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">{subtitle}</p>}
            </div>
            <div className={`p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 ${iconColorClass} group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5" />
            </div>
        </div>
        <div className="flex-1 flex flex-col justify-end">
            {children}
        </div>
    </div>
);

export default function AghuDashboard() {
    // Mock Data Local
    const seiData = { inbox: 45, analysis: 120, approved: 350 };
    const siteData = { done: 104, pending: 12 };
    const funnelData = [
        { label: 'Interessados', value: 125, color: 'bg-slate-300 dark:bg-slate-700' },
        { label: 'Em Implantação', value: 42, color: 'bg-amber-400 dark:bg-amber-500' },
        { label: 'Em Produção', value: 89, color: 'bg-emerald-500 dark:bg-emerald-400' }
    ];
    const mapData = [
        { uf: 'SP', count: 18 }, { uf: 'MG', count: 12 }, { uf: 'RJ', count: 9 },
        { uf: 'RS', count: 7 }, { uf: 'PR', count: 6 }, { uf: 'CE', count: 5 }
    ];

    return (
        <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#121212] p-8 custom-scrollbar">
            
            {/* Header */}
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400 shadow-sm border border-blue-200/50 dark:border-blue-700/50">
                    <Network className="w-6 h-6" />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Comunidade AGHU</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium tracking-wide">Visão 360º • Indicadores Operacionais e Mapeamento de Rede</p>
                </div>
            </div>

            {/* Grid Principal (4 Blocks) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">

                {/* 1. Painel Administrativo (SEI) */}
                <PanelCard 
                    title="Volume de Processos" 
                    subtitle="Solicitações via SEI" 
                    icon={FileText} 
                    iconColorClass="text-indigo-500 dark:text-indigo-400"
                >
                    <div className="flex items-end justify-between gap-4 mb-4">
                        <div className="flex-1 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-100 dark:border-slate-700/50">
                            <span className="block text-2xl font-black text-slate-700 dark:text-slate-200">{seiData.inbox}</span>
                            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-center gap-1 mt-1"><Inbox className="w-3 h-3" /> Triagem</span>
                        </div>
                        <div className="flex-1 text-center bg-amber-50 dark:bg-amber-500/10 rounded-xl p-4 border border-amber-100 dark:border-amber-500/20">
                            <span className="block text-2xl font-black text-amber-600 dark:text-amber-400">{seiData.analysis}</span>
                            <span className="text-[10px] uppercase font-bold text-amber-500/80 flex items-center justify-center gap-1 mt-1"><Clock className="w-3 h-3" /> Análise</span>
                        </div>
                        <div className="flex-1 text-center bg-emerald-50 dark:bg-emerald-500/10 rounded-xl p-4 border border-emerald-100 dark:border-emerald-500/20">
                            <span className="block text-2xl font-black text-emerald-600 dark:text-emerald-400">{seiData.approved}</span>
                            <span className="text-[10px] uppercase font-bold text-emerald-500/80 flex items-center justify-center gap-1 mt-1"><CheckCircle2 className="w-3 h-3" /> Aprovados</span>
                        </div>
                    </div>
                    {/* Barra de Proporção */}
                    <div className="h-2 flex w-full rounded-full overflow-hidden opacity-80 mt-2">
                        <div className="bg-slate-300 dark:bg-slate-600" style={{ width: `${(seiData.inbox / 515)*100}%` }}></div>
                        <div className="bg-amber-400 border-l border-white/20" style={{ width: `${(seiData.analysis / 515)*100}%` }}></div>
                        <div className="bg-emerald-500 border-l border-white/20" style={{ width: `${(seiData.approved / 515)*100}%` }}></div>
                    </div>
                </PanelCard>

                {/* 2. Painel de Operação (Site) */}
                <PanelCard 
                    title="Status Portal Web" 
                    subtitle="Atualização Site HU" 
                    icon={MonitorCheck} 
                    iconColorClass="text-blue-500 dark:text-blue-400"
                >
                    <div className="flex items-center gap-6">
                        {/* Circular Chart Simulado via SVG nativo */}
                        <div className="relative w-32 h-32 flex-shrink-0">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                <path className="text-slate-100 dark:text-slate-800" strokeWidth="3" stroke="currentColor" fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                <path className="text-blue-500" strokeWidth="3" strokeDasharray="90, 100" stroke="currentColor" fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">89%</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Saúde</span>
                            </div>
                        </div>

                        <div className="flex flex-col flex-1 gap-3">
                            <div className="bg-slate-50 dark:bg-slate-800/30 rounded-lg p-3 border border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Páginas Concluídas</span>
                                </div>
                                <span className="font-black text-slate-800 dark:text-slate-200">{siteData.done}</span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/30 rounded-lg p-3 border border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600"></div>
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Updates Pendentes</span>
                                </div>
                                <span className="font-black text-slate-800 dark:text-slate-200">{siteData.pending}</span>
                            </div>
                        </div>
                    </div>
                </PanelCard>

                {/* 3. Painel de Expansão (Funil) */}
                <PanelCard 
                    title="Funil de Adoção" 
                    subtitle="Implantação Comunidade" 
                    icon={Filter} 
                    iconColorClass="text-emerald-500 dark:text-emerald-400"
                >
                    <div className="flex flex-col gap-4 mt-2">
                        {(funnelData || []).map((stage, idx) => (
                            <div key={idx} className="relative">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{stage.label}</span>
                                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">{stage.value} UND</span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                                    <div className={`h-full rounded-full ${stage.color} transition-all duration-1000`} style={{ width: `${(stage.value / 125) * 100}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </PanelCard>

                {/* 4. Distribuição Geográfica (UF) */}
                <PanelCard 
                    title="Cobertura Nacional" 
                    subtitle="Distribuição por Estado" 
                    icon={MapPin} 
                    iconColorClass="text-rose-500 dark:text-rose-400"
                >
                    <div className="grid grid-cols-3 gap-3">
                        {(mapData || []).map((item, idx) => (
                            <div key={item.uf} className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-xl p-3 flex flex-col items-center justify-center group-hover:border-rose-500/20 transition-colors">
                                <div className="flex items-center gap-1.5 mb-1">
                                    <MapPin className="w-3 h-3 text-rose-500" />
                                    <span className="text-sm font-black text-slate-700 dark:text-slate-200">{item.uf}</span>
                                </div>
                                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                                    {item.count} Hospitais
                                </div>
                            </div>
                        ))}
                    </div>
                </PanelCard>

            </div>
        </div>
    );
}

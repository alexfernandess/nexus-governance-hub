// src/components/ExecutiveDashboard.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { 
    TrendingUp, Clock, AlertCircle, BarChart2, Calendar, Target, Plus, 
    ChevronRight, AlertOctagon, LayoutGrid, Layers, Activity, PieChart as PieIcon, 
    Loader2, CheckCircle2, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
    ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell 
} from 'recharts';

const KPICard = ({ title, value, subtitle, icon: Icon, colorClass, statusText, isAlert = false }) => (
    <div className={`bg-white dark:bg-slate-800 border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group ${
        isAlert 
            ? 'border-rose-200 dark:border-rose-900/50 bg-rose-50/30 dark:bg-rose-950/10' 
            : 'border-slate-100 dark:border-slate-700/50'
    }`}>
        <div className="flex justify-between items-start mb-4">
            <div>
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-1">{title}</p>
                <h3 className={`text-3xl font-black tracking-tighter ${isAlert ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-100'}`}>
                    {value}
                </h3>
            </div>
            <div className={`p-3 rounded-xl ${colorClass} group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
        <div>
            <p className={`text-[11px] font-bold ${isAlert ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-500'} flex items-center gap-1`}>
                {statusText}
            </p>
        </div>
    </div>
);

// Mock Data para CFD e Lead Time
const generateCFDData = () => [
    { name: '20/07', Backlog: 20, Análise: 10, Desenvolvimento: 30, Homologação: 15, Concluído: 25 },
    { name: '22/07', Backlog: 18, Análise: 8, Desenvolvimento: 32, Homologação: 18, Concluído: 28 },
    { name: '24/07', Backlog: 15, Análise: 5, Desenvolvimento: 30, Homologação: 25, Concluído: 30 },
    { name: '27/07', Backlog: 15, Análise: 25, Desenvolvimento: 15, Homologação: 10, Concluído: 32 },
    { name: '29/07', Backlog: 12, Análise: 28, Desenvolvimento: 12, Homologação: 8, Concluído: 35 },
    { name: '03/08', Backlog: 10, Análise: 35, Desenvolvimento: 10, Homologação: 5, Concluído: 38 }
];

const leadTimeData = [
    { range: '0-2 Dias', count: 12, fill: '#3b82f6' },
    { range: '3-5 Dias', count: 25, fill: '#3b82f6' },
    { range: '6-10 Dias', count: 10, fill: '#8b5cf6' },
    { range: '11-15 Dias', count: 8, fill: '#eab308' },
    { range: '+15 Dias', count: 14, fill: '#f43f5e' }
];

const okrData = [
    {
        id: 'MARCO-01',
        title: 'Modernização Orçamentária e Financeira (SIOF)',
        progress: 45,
        epics: [
            { id: '#MÓDULO-1', title: 'Transferência Financeira', status: 'Melhoria Contínua', progress: 85, badgeColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' },
            { id: '#MÓDULO-3', title: 'Transferência Orçamentária', status: 'Em Risco (Gargalo)', progress: 40, badgeColor: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' },
            { id: '#MÓDULO-2', title: 'Liquidação e Pagamento', status: 'Congelado (DOF)', progress: 10, badgeColor: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400' },
            { id: '#MÓDULO-4', title: 'Monitoramento (2027)', status: 'Backlog', progress: 0, badgeColor: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400' }
        ]
    }
];

export default function ExecutiveDashboard({ 
    metrics = {}, 
    data = {}, 
    projects = [], 
    allCards = [] 
}) {
    const { sprint = { label: 'Sprint 16', daysRemaining: 5 }, agingData = [], throughputData = [], gargalos = [] } = data;
    const [activeTab, setActiveTab] = useState('geral');
    const [isLoading, setIsLoading] = useState(false);

    // Normalização dos Projetos para os Gráficos de BI (CA 3)
    const normalizedProjects = useMemo(() => {
        return (projects || []).map(p => {
            if (typeof p === 'string') {
                return { id: p.toLowerCase(), name: p, sigla: p.toUpperCase(), itemsCount: 0, status: 'Ativo' };
            }
            return {
                id: p.id,
                name: p.name,
                sigla: p.sigla || p.name || 'PROJ',
                itemsCount: typeof p.itemsCount === 'number' ? p.itemsCount : (p.items_count || 0),
                status: p.status || 'Ativo'
            };
        });
    }, [projects]);

    // 1. KPI: Total de Cards (WIP Geral)
    const totalWipCards = useMemo(() => {
        const sumFromProjects = normalizedProjects.reduce((acc, p) => acc + (Number(p.itemsCount) || 0), 0);
        return sumFromProjects > 0 ? sumFromProjects : (allCards.length || 84);
    }, [normalizedProjects, allCards]);

    // 2. KPI de Gargalo CRUCIAL: "Aguardando Implantação/Homologação" (Diretriz 3 & CA 2)
    const homologationBottleneckCount = useMemo(() => {
        if (allCards && allCards.length > 0) {
            const count = allCards.filter(c => {
                const st = (c.status || c.columnId || c.column || '').toLowerCase();
                return st.includes('homolog') || st.includes('implanta') || st.includes('sustent');
            }).length;
            if (count > 0) return count;
        }
        return 18; // Fallback realístico demonstrativo do gargalo do SIOF/HU-Project
    }, [allCards]);

    // 3. KPI: Projetos Ativos
    const activeProjectsCount = useMemo(() => {
        return normalizedProjects.filter(p => p.status === 'Ativo').length || 2;
    }, [normalizedProjects]);

    // 4. KPI: Impedimentos / Bloqueios
    const blockedItemsCount = useMemo(() => {
        if (allCards && allCards.length > 0) {
            return allCards.filter(c => c.isBlocked === 1 || c.status === 'blocked').length;
        }
        return metrics.totalBlocked || 3;
    }, [allCards, metrics]);

    // DATA FOR GRÁFICO 1: Distribuição por Status (Pizza / Donut - Funil de Entrega - CA 3 & Diretriz 4)
    const statusDistributionData = useMemo(() => {
        let backlog = 0, dev = 0, homolog = homologationBottleneckCount, done = 0;

        if (allCards && allCards.length > 0) {
            backlog = 0; dev = 0; done = 0;
            allCards.forEach(c => {
                const st = (c.status || c.columnId || c.column || '').toLowerCase();
                if (st.includes('backlog') || st === 'todo') backlog++;
                else if (st.includes('dev') || st.includes('analise') || st === 'in_progress') dev++;
                else if (st.includes('conclu') || st === 'done' || st.includes('finaliz')) done++;
            });
            if (backlog === 0 && dev === 0 && done === 0) {
                backlog = 26; dev = 25; done = 15;
            }
        } else {
            backlog = 26; dev = 25; done = 15;
        }

        return [
            { name: 'Backlog', value: backlog, color: '#94a3b8' },
            { name: 'Desenvolvimento', value: dev, color: '#3b82f6' },
            { name: 'Homologação / Implantação', value: homolog, color: '#a855f7' },
            { name: 'Concluído', value: done, color: '#10b981' }
        ];
    }, [allCards, homologationBottleneckCount]);

    // DATA FOR GRÁFICO 2: Volume de Cards por Projeto (Barras Verticais - CA 3 & Diretriz 4)
    const projectVolumeData = useMemo(() => {
        if (normalizedProjects.length === 0) {
            return [
                { name: 'HU-PROJECT', cards: 40 },
                { name: 'SIOF', cards: 41 },
                { name: 'INTR', cards: 3 }
            ];
        }
        return normalizedProjects.map(p => ({
            name: p.sigla || p.name,
            fullName: p.name,
            cards: p.itemsCount || 0
        }));
    }, [normalizedProjects]);

    const cfdData = useMemo(() => generateCFDData(), []);

    if (isLoading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-50 dark:bg-[#121212]">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
                <p className="text-sm font-bold text-slate-500">Carregando indicadores do Dashboard Executivo...</p>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-[#121212] p-6 sm:p-8 custom-scrollbar relative">
            {/* --- CABEÇALHO DO DASHBOARD (Diretriz 1 & CA 1) --- */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-1.5">
                        <div className="p-2 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                            Dashboard Executivo
                        </h1>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">
                        Visão analítica gerencial (Business Intelligence) do portfólio de projetos e entregas.
                    </p>
                </div>

                {/* Status da Sprint */}
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl px-4 py-3 shadow-sm flex items-center gap-4 shrink-0">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-blue-500" /> {sprint.label}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                            <span className="text-xs font-black text-slate-700 dark:text-slate-100 uppercase">EM EXECUÇÃO</span>
                        </div>
                    </div>
                    <div className="w-px h-8 bg-slate-100 dark:bg-slate-700 mx-1" />
                    <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Restam</p>
                        <p className="text-sm font-black text-slate-800 dark:text-slate-100 font-mono">{sprint.daysRemaining} dias</p>
                    </div>
                </div>
            </div>

            {/* --- NAVEGAÇÃO POR ABAS --- */}
            <div className="flex gap-2 mb-8 border-b border-slate-200 dark:border-slate-800 pb-px">
                <button
                    onClick={() => setActiveTab('geral')}
                    className={`pb-3 px-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 ${
                        activeTab === 'geral'
                            ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-400 font-extrabold'
                            : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                >
                    <div className="flex items-center gap-2"><LayoutGrid className="w-4 h-4" /> Visão Geral B.I.</div>
                </button>
                <button
                    onClick={() => setActiveTab('performance')}
                    className={`pb-3 px-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 ${
                        activeTab === 'performance'
                            ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-400 font-extrabold'
                            : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                >
                    <div className="flex items-center gap-2"><Activity className="w-4 h-4" /> Performance Ágil</div>
                </button>
            </div>

            {activeTab === 'geral' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                    {/* --- KPIS DE TOPO (Diretriz 3 & CA 2) --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* KPI 1: Total de Cards (WIP Geral) */}
                        <KPICard 
                            title="WIP Geral (Total de Cards)" 
                            value={totalWipCards} 
                            icon={Layers} 
                            colorClass="bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400" 
                            statusText="Carga Total de Trabalho no Portfólio" 
                        />

                        {/* KPI 2: KPI DE GARGALO CRUCIAL: "Aguardando Implantação/Homologação" (CA 2) */}
                        <KPICard 
                            title="Aguardando Implantação/Homologação" 
                            value={homologationBottleneckCount} 
                            icon={AlertTriangle} 
                            colorClass="bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400" 
                            statusText="⚠ Entregas Paradas nesta Etapa (Gargalo)"
                            isAlert={true} 
                        />

                        {/* KPI 3: Projetos Ativos */}
                        <KPICard 
                            title="Projetos Ativos" 
                            value={activeProjectsCount} 
                            icon={Target} 
                            colorClass="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                            statusText="↗ Projetos em Andamento" 
                        />

                        {/* KPI 4: Impedimentos */}
                        <KPICard 
                            title="Impedimentos / Bloqueios" 
                            value={blockedItemsCount} 
                            icon={AlertCircle} 
                            colorClass="bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400" 
                            statusText="⚠ Ação Requerida da Gestão" 
                        />
                    </div>

                    {/* --- GRÁFICOS VISUAIS DE B.I. (Diretriz 4 & CA 3) --- */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* GRÁFICO 1: Pizza / Donut - Distribuição por Status (Funil de Entrega - CA 3 & Diretriz 4) */}
                        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                            <div className="mb-4">
                                <div className="flex items-center gap-2 mb-1">
                                    <PieIcon className="w-4 h-4 text-purple-500" />
                                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
                                        Distribuição por Status (Funil de Entrega)
                                    </h3>
                                </div>
                                <p className="text-xs text-slate-400 font-medium">Proporção de demanda acumulada em cada fase do ciclo de vida.</p>
                            </div>

                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusDistributionData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={95}
                                            innerRadius={55}
                                            paddingAngle={4}
                                        >
                                            {statusDistributionData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip 
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const data = payload[0];
                                                    return (
                                                        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl shadow-xl text-xs font-bold">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.payload.color }} />
                                                                <span className="text-slate-700 dark:text-slate-200">{data.name}</span>
                                                            </div>
                                                            <span className="text-base font-black text-slate-900 dark:text-slate-100">{data.value} cartões</span>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Legend 
                                            iconType="circle" 
                                            wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '10px' }} 
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* GRÁFICO 2: Barras Verticais - Volume de Cards por Projeto (CA 3 & Diretriz 4) */}
                        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                            <div className="mb-4">
                                <div className="flex items-center gap-2 mb-1">
                                    <BarChart2 className="w-4 h-4 text-blue-500" />
                                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
                                        Volume de Cards por Projeto
                                    </h3>
                                </div>
                                <p className="text-xs text-slate-400 font-medium">Quantidade total de itens de trabalho alocados a cada projeto.</p>
                            </div>

                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={projectVolumeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 'bold', fill: '#64748b' }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                                        <RechartsTooltip
                                            cursor={{ fill: 'rgba(59, 130, 246, 0.08)' }}
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const item = payload[0].payload;
                                                    return (
                                                        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl shadow-xl">
                                                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{item.fullName || item.name}</p>
                                                            <p className="text-lg font-black text-blue-600 dark:text-blue-400">{item.cards} itens vinculados</p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Bar dataKey="cards" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* TABELA DE GARGALOS */}
                    <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl shadow-sm overflow-hidden transition-colors">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 p-2.5 rounded-xl">
                                    <AlertCircle className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">Análise Gerencial: Demanda em Risco & Homologação</h3>
                                    <p className="text-xs text-slate-400 font-medium tracking-tight">Itens que exigem ação prioritária para desbloqueio do fluxo.</p>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/80 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700/50">
                                        <th className="px-6 py-4">ID</th>
                                        <th className="px-6 py-4">Título da Demanda</th>
                                        <th className="px-6 py-4 text-center">Status Atual</th>
                                        <th className="px-6 py-4 text-center">Aging (Dias)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 font-medium">
                                    {gargalos.length > 0 ? gargalos.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                                            <td className="px-6 py-4 font-mono font-bold text-amber-600 dark:text-amber-500">{item.id}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-700 dark:text-slate-200">{item.title}</span>
                                                    <span className="text-[10px] text-slate-400 uppercase font-black">{item.projectName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="px-2.5 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                                    {item.columnTitle || 'Homologação'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center font-mono font-black text-rose-500 dark:text-rose-400">{item.age}d</td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-10 text-center text-slate-400 dark:text-slate-500 italic">Nenhum gargalo identificado no momento. Tudo fluindo!</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'performance' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8 pb-8">
                    {/* Cumulative Flow Diagram & Lead Time */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm">
                            <div className="mb-6">
                                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2">
                                    <Layers className="w-4 h-4 text-indigo-500" /> Cumulative Flow Diagram (CFD)
                                </h3>
                                <p className="text-xs text-slate-500 font-medium mt-1">Acúmulo de trabalho e identificação de gargalos (14 dias)</p>
                            </div>
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={cfdData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                                        <RechartsTooltip />
                                        <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '10px' }} />
                                        <Area type="monotone" dataKey="Backlog" stackId="1" stroke="none" fill="#94a3b8" />
                                        <Area type="monotone" dataKey="Análise" stackId="1" stroke="none" fill="#f59e0b" />
                                        <Area type="monotone" dataKey="Desenvolvimento" stackId="1" stroke="none" fill="#3b82f6" />
                                        <Area type="monotone" dataKey="Homologação" stackId="1" stroke="none" fill="#a855f7" />
                                        <Area type="monotone" dataKey="Concluído" stackId="1" stroke="none" fill="#10b981" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm">
                            <div className="mb-6">
                                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2">
                                    <BarChart2 className="w-4 h-4 text-emerald-500" /> Distribuição de Lead Time
                                </h3>
                                <p className="text-xs text-slate-500 font-medium mt-1">Tempo total de entrega dos itens concluídos recentes</p>
                            </div>
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={leadTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                                        <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                                        <RechartsTooltip />
                                        <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#3b82f6" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

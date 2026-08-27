// src/components/AnalyticsDashboard.jsx
import React, { useState } from 'react';
import { 
    TrendingDown, Layers, Activity, Calendar, Zap, 
    CheckCircle2, AlertCircle, RefreshCw, BarChart2, 
    Flame, Info
} from 'lucide-react';
import { 
    ResponsiveContainer, AreaChart, Area, LineChart, Line, 
    XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend 
} from 'recharts';

// --- 2. SIMULAÇÃO DE DADOS HISTÓRICOS (MOCK DATA DOS ÚLTIMOS 7 DIAS - DIRETRIZ 2 & CA 3) ---
// Estrutura isolada e preparada para futuro consumo via API (CA 3)
export const mockCfdData = [
    { dia: 'Dia 1', Backlog: 28, WIP: 12, Homologação: 4, Concluído: 6 },
    { dia: 'Dia 2', Backlog: 24, WIP: 16, Homologação: 6, Concluído: 10 },
    { dia: 'Dia 3', Backlog: 20, WIP: 19, Homologação: 8, Concluído: 15 },
    { dia: 'Dia 4', Backlog: 15, WIP: 18, Homologação: 11, Concluído: 22 },
    { dia: 'Dia 5', Backlog: 11, WIP: 15, Homologação: 14, Concluído: 28 },
    { dia: 'Dia 6', Backlog: 6,  WIP: 12, Homologação: 13, Concluído: 36 },
    { dia: 'Dia 7', Backlog: 3,  WIP: 7,  Homologação: 9,  Concluído: 44 }
];

export const mockBurndownData = [
    { dia: 'Dia 1', 'Pontos Ideais': 120, 'Pontos Restantes': 120 },
    { dia: 'Dia 2', 'Pontos Ideais': 100, 'Pontos Restantes': 114 },
    { dia: 'Dia 3', 'Pontos Ideais': 80,  'Pontos Restantes': 98 },
    { dia: 'Dia 4', 'Pontos Ideais': 60,  'Pontos Restantes': 76 },
    { dia: 'Dia 5', 'Pontos Ideais': 40,  'Pontos Restantes': 52 },
    { dia: 'Dia 6', 'Pontos Ideais': 20,  'Pontos Restantes': 30 },
    { dia: 'Dia 7', 'Pontos Ideais': 0,   'Pontos Restantes': 14 }
];

export default function AnalyticsDashboard() {
    const [cfdData, setCfdData] = useState(mockCfdData);
    const [burndownData, setBurndownData] = useState(mockBurndownData);
    const [isLoading, setIsLoading] = useState(false);

    // Simulação de Sincronização (preparado para fetch da API - CA 3)
    const handleRefresh = () => {
        setIsLoading(true);
        setTimeout(() => {
            setCfdData([...mockCfdData]);
            setBurndownData([...mockBurndownData]);
            setIsLoading(false);
        }, 500);
    };

    // KPIs calculados
    const latestCfd = cfdData[cfdData.length - 1] || {};
    const latestBurndown = burndownData[burndownData.length - 1] || {};
    const totalPoints = burndownData[0]?.['Pontos Ideais'] || 120;
    const remainingPoints = latestBurndown['Pontos Restantes'] || 0;
    const burnedPoints = totalPoints - remainingPoints;
    const burnPercent = Math.round((burnedPoints / totalPoints) * 100);

    // Tooltip customizado para o CFD (Áreas Empilhadas)
    const CustomCfdTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const total = payload.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
            return (
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-xl text-xs space-y-2 min-w-[200px]">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                        <span className="font-black text-slate-800 dark:text-slate-100">{label}</span>
                        <span className="font-bold text-slate-400">Total: {total} cards</span>
                    </div>
                    <div className="space-y-1.5 pt-0.5">
                        {payload.slice().reverse().map((entry, index) => (
                            <div key={index} className="flex items-center justify-between font-medium">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                                    <span className="text-slate-600 dark:text-slate-300">{entry.name}:</span>
                                </div>
                                <span className="font-mono font-black text-slate-800 dark:text-slate-100">{entry.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return null;
    };

    // Tooltip customizado para o Burndown (Linhas)
    const CustomBurndownTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const ideais = payload.find(p => p.dataKey === 'Pontos Ideais')?.value || 0;
            const restantes = payload.find(p => p.dataKey === 'Pontos Restantes')?.value || 0;
            const diff = restantes - ideais;

            return (
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-xl text-xs space-y-2 min-w-[210px]">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                        <span className="font-black text-slate-800 dark:text-slate-100">{label}</span>
                        <span className={`font-mono font-bold ${diff <= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {diff === 0 ? 'No ritmo ideal' : diff > 0 ? `+${diff} pts acima` : `${diff} pts adiantado`}
                        </span>
                    </div>
                    <div className="space-y-1.5 pt-0.5">
                        {payload.map((entry, index) => (
                            <div key={index} className="flex items-center justify-between font-medium">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-1 rounded" style={{ backgroundColor: entry.color }} />
                                    <span className="text-slate-600 dark:text-slate-300">{entry.name}:</span>
                                </div>
                                <span className="font-mono font-black text-slate-800 dark:text-slate-100">{entry.value} pts</span>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-[#121212] p-6 sm:p-8 custom-scrollbar relative">
            {/* --- CABEÇALHO DO DASHBOARD ANALÍTICO (Diretriz 1 & CA 1) --- */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-2.5 mb-1.5">
                        <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
                            <Activity className="w-5 h-5" />
                        </div>
                        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                            Dashboard Analítico
                        </h1>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            Sprint 16
                        </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">
                        Métricas visuais de gestão ágil: Acompanhamento de fluxo cumulativo (CFD) e taxa de queima (Burndown).
                    </p>
                </div>

                {/* Controles de Atualização */}
                <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 shadow-sm">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        <span>Janela: 7 Dias da Sprint</span>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={isLoading}
                        className="flex items-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700/60 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm transition-all active:scale-95"
                        title="Atualizar dados do Dashboard"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 text-blue-500 ${isLoading ? 'animate-spin' : ''}`} />
                        <span>Sincronizar</span>
                    </button>
                </div>
            </div>

            {/* --- CARDS DE KPIS DO TOPO --- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {/* KPI 1: Progresso do Burndown */}
                <div className="bg-white dark:bg-slate-800/80 backdrop-blur-xl border border-slate-100 dark:border-slate-700/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Queima da Sprint</p>
                            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                                {burnedPoints} <span className="text-sm font-bold text-slate-400 font-sans">/ {totalPoints} pts</span>
                            </h3>
                        </div>
                        <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                            <Flame className="w-5 h-5" />
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between items-center text-[11px] font-bold mb-1.5">
                            <span className="text-slate-500 dark:text-slate-400">Progresso</span>
                            <span className="text-blue-600 dark:text-blue-400 font-mono font-black">{burnPercent}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden">
                            <div 
                                className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                                style={{ width: `${burnPercent}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* KPI 2: WIP Atual */}
                <div className="bg-white dark:bg-slate-800/80 backdrop-blur-xl border border-slate-100 dark:border-slate-700/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">WIP Atual (Em Curso)</p>
                            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                                {latestCfd.WIP || 7} <span className="text-sm font-bold text-slate-400 font-sans">cards</span>
                            </h3>
                        </div>
                        <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                            <Layers className="w-5 h-5" />
                        </div>
                    </div>
                    <p className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" /> Capacidade do Time Estável
                    </p>
                </div>

                {/* KPI 3: Homologação */}
                <div className="bg-white dark:bg-slate-800/80 backdrop-blur-xl border border-purple-100 dark:border-purple-900/40 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group bg-purple-50/20 dark:bg-purple-950/10">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <p className="text-[10px] font-black text-purple-600/70 dark:text-purple-400/70 uppercase tracking-widest mb-1">Homologação</p>
                            <h3 className="text-2xl font-black text-purple-700 dark:text-purple-300 tracking-tight">
                                {latestCfd.Homologação || 9} <span className="text-sm font-bold text-purple-400 font-sans">cards</span>
                            </h3>
                        </div>
                        <div className="p-2.5 rounded-xl bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 group-hover:scale-110 transition-transform">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                    </div>
                    <p className="text-[11px] font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1">
                        ⚠ Ponto de Atenção Gerencial
                    </p>
                </div>

                {/* KPI 4: Concluídos */}
                <div className="bg-white dark:bg-slate-800/80 backdrop-blur-xl border border-slate-100 dark:border-slate-700/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Entregas Concluídas</p>
                            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                                {latestCfd.Concluído || 44} <span className="text-sm font-bold text-slate-400 font-sans">cards</span>
                            </h3>
                        </div>
                        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                            <CheckCircle2 className="w-5 h-5" />
                        </div>
                    </div>
                    <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        ↗ Throughput Acumulado Alto
                    </p>
                </div>
            </div>

            {/* --- GRID DE GRÁFICOS: BURNDOWN À ESQUERDA, CFD À DIREITA (DIRETRIZ 1) --- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* GRÁFICO 1 (À ESQUERDA): Burndown Chart (Line Chart Duplo - Diretriz 1 & CA 1) */}
                <div className="bg-white dark:bg-slate-800/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                                    <TrendingDown className="w-4 h-4" />
                                </div>
                                <h2 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">
                                    Burndown Chart
                                </h2>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-wider bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-md border border-blue-200/60 dark:border-blue-800/40">
                                Story Points (120 pts)
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-6">
                            Comparativo entre a curva ideal de queima (meta) e a queima real executada pela equipe.
                        </p>
                    </div>

                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={burndownData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                                <XAxis 
                                    dataKey="dia" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 11, fontWeight: 'bold', fill: '#64748b' }} 
                                    dy={10} 
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 11, fill: '#64748b' }} 
                                    domain={[0, 130]}
                                />
                                <RechartsTooltip content={<CustomBurndownTooltip />} />
                                <Legend 
                                    iconType="plainline" 
                                    wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '16px' }} 
                                />
                                {/* Linha 1: Meta Ideal (Tracejada / Cinza) */}
                                <Line 
                                    type="monotone" 
                                    dataKey="Pontos Ideais" 
                                    name="Pontos Ideais (Meta)" 
                                    stroke="#94a3b8" 
                                    strokeWidth={2} 
                                    strokeDasharray="5 5" 
                                    dot={{ r: 3, fill: '#94a3b8' }}
                                />
                                {/* Linha 2: Queima Real da Equipe (Sólida / Azul) */}
                                <Line 
                                    type="monotone" 
                                    dataKey="Pontos Restantes" 
                                    name="Pontos Restantes (Real)" 
                                    stroke="#3b82f6" 
                                    strokeWidth={3.5} 
                                    dot={{ r: 5, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                                    activeDot={{ r: 7, fill: '#2563eb' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700/50 flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                        <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <span>
                            <strong>Burndown (Queima de Esforço):</strong> Linha tracejada cinza representa a meta linear até zero; linha sólida azul demonstra o avanço real da equipe.
                        </span>
                    </div>
                </div>

                {/* GRÁFICO 2 (À DIREITA): Cumulative Flow Diagram (CFD - Stacked Area Chart - Diretriz 1 & CA 1) */}
                <div className="bg-white dark:bg-slate-800/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400">
                                    <Layers className="w-4 h-4" />
                                </div>
                                <h2 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">
                                    Cumulative Flow Diagram (CFD)
                                </h2>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-wider bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-md border border-purple-200/60 dark:border-purple-800/40">
                                Áreas Empilhadas
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-6">
                            Visualização do acúmulo e fluxo de trabalho nas etapas ao longo dos 7 dias da Sprint.
                        </p>
                    </div>

                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={cfdData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="cfdColorConcluido" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.85}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.45}/>
                                    </linearGradient>
                                    <linearGradient id="cfdColorHomologacao" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.85}/>
                                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0.45}/>
                                    </linearGradient>
                                    <linearGradient id="cfdColorWip" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.85}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.45}/>
                                    </linearGradient>
                                    <linearGradient id="cfdColorBacklog" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.85}/>
                                        <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.45}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                                <XAxis 
                                    dataKey="dia" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 11, fontWeight: 'bold', fill: '#64748b' }} 
                                    dy={10} 
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 11, fill: '#64748b' }} 
                                />
                                <RechartsTooltip content={<CustomCfdTooltip />} />
                                <Legend 
                                    iconType="circle" 
                                    wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '16px' }} 
                                />
                                {/* Áreas Empilhadas (Stacked Areas - CA 2): Backlog (Cinza), WIP (Azul), Homologação (Roxo), Concluído (Verde) */}
                                <Area type="monotone" dataKey="Concluído" stackId="1" stroke="#10b981" fill="url(#cfdColorConcluido)" strokeWidth={2} />
                                <Area type="monotone" dataKey="Homologação" stackId="1" stroke="#a855f7" fill="url(#cfdColorHomologacao)" strokeWidth={2} />
                                <Area type="monotone" dataKey="WIP" stackId="1" stroke="#3b82f6" fill="url(#cfdColorWip)" strokeWidth={2} />
                                <Area type="monotone" dataKey="Backlog" stackId="1" stroke="#94a3b8" fill="url(#cfdColorBacklog)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700/50 flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                        <Info className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                        <span>
                            <strong>CFD (Fluxo Cumulativo):</strong> Camadas empilhadas representando o volume total do fluxo: <strong>Backlog</strong> (Cinza), <strong>WIP</strong> (Azul), <strong>Homologação</strong> (Roxo) e <strong>Concluído</strong> (Verde).
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export const showcaseSIOF = {
    // 1. Visão Executiva (Adaptado de OKRs para Marcos de Entrega)
    marcos: [
        {
            id: "M1",
            titulo: "Módulo 1: Transferência Financeira",
            status: "ENTREGUE / MELHORIA",
            progresso: 85,
            color: "bg-emerald-500" // Verde
        },
        {
            id: "M3",
            titulo: "Módulo 3: Transferência Orçamentária",
            status: "EM RISCO (REFLUXO DE REQUISITO)",
            progresso: 40,
            color: "bg-amber-400" // Laranja/Amarelo
        },
        {
            id: "M2",
            titulo: "Módulo 2: Liquidação e Pagamento",
            status: "CONGELADO PELO NEGÓCIO (DOF)",
            progresso: 10,
            color: "bg-red-500" // Vermelho
        }
    ],

    // 2. CFD - A Prova do Gargalo (Acúmulo em Análise a partir de 27/07)
    cfdData: [
        { data: '20/07', homologacao: 15, desenvolvimento: 30, analise: 10 },
        { data: '22/07', homologacao: 18, desenvolvimento: 32, analise: 8 },
        { data: '24/07', homologacao: 25, desenvolvimento: 30, analise: 5 }, // Fim Sprint 93
        { data: '27/07', homologacao: 10, desenvolvimento: 15, analise: 25 }, // Sprint 94: Refluxo das planilhas
        { data: '29/07', homologacao: 8, desenvolvimento: 12, analise: 28 },
        { data: '03/08', homologacao: 5, desenvolvimento: 10, analise: 35 }  // Atual: Gargalo consolidado
    ],

    // 3. Distribuição de Tempo (Mostrando as planilhas envelhecendo)
    tempoResolucao: [
        { range: '0-2 Dias', count: 12, fill: '#3b82f6' },
        { range: '3-5 Dias', count: 25, fill: '#60a5fa' },
        { range: '6-10 Dias', count: 10, fill: '#a78bfa' },
        { range: '11-15 Dias', count: 8, fill: '#fbbf24' },
        { range: '+15 Dias (Risco)', count: 14, fill: '#ef4444' } // SAPEs 60004+ travados
    ]
};
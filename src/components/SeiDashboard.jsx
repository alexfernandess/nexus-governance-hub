// src/components/SeiDashboard.jsx
import React, { useState } from 'react';
import { FileText, Building2, Calendar, Activity, X, Fingerprint, Paperclip, CheckCircle2, ChevronRight, Clock, Copy } from 'lucide-react';

export default function SeiDashboard() {
    const [selectedProcess, setSelectedProcess] = useState(null);

    const [processes, setProcesses] = useState([
        { 
            id: "23000.114455/2026-11", 
            hospital: "HU-UFSCar (São Carlos)", 
            modalidade: "Adesão Direta", 
            start: "12/02/2026", 
            status: "Análise Jurídica (CONJUR)", 
            days: 62,
            history: [
                { date: "12/02/2026", text: "Processo Peticionado pelo HU." },
                { date: "15/02/2026", text: "Triagem Documental Finalizada." },
                { date: "10/03/2026", text: "Remetido à Consultoria Jurídica." }
            ]
        },
        { 
            id: "23000.008811/2026-33", 
            hospital: "HC-UFG (Goiânia)", 
            modalidade: "Substituição de Módulo", 
            start: "20/03/2026", 
            status: "Triagem Documental", 
            days: 25,
            history: [
                { date: "20/03/2026", text: "Ofício de requerimento recebido." },
                { date: "25/03/2026", text: "Iniciada a triagem de infraestrutura." }
            ]
        },
        { 
            id: "23000.009955/2026-22", 
            hospital: "MEAC-UFC (Fortaleza)", 
            modalidade: "Adesão Direta", 
            start: "10/04/2026", 
            status: "Aguardando Assinatura", 
            days: 4,
            history: [
                { date: "10/04/2026", text: "Termo de Descentralização emitido." },
                { date: "12/04/2026", text: "Disponibilizado Bloco de Assinatura." }
            ]
        },
        { 
            id: "23000.556677/2026-44", 
            hospital: "HUPAA-UFAL (Maceió)", 
            modalidade: "Expansão de Leitos", 
            start: "05/01/2026", 
            status: "Diligência (Pendente HU)", 
            days: 100,
            history: [
                { date: "05/01/2026", text: "Processo aberto pelo HU." },
                { date: "10/01/2026", text: "Identificação de pendências de rede elétrica." },
                { date: "15/02/2026", text: "Reiterada solicitação de Laudo Técnico." }
            ]
        }
    ]);

    const [actionType, setActionType] = useState(null); // 'approve' | 'reject' | null
    const [rejectReason, setRejectReason] = useState('');
    const [actionMessage, setActionMessage] = useState('');

    const handleConfirmAction = () => {
        if (!selectedProcess) return;
        
        const newStatus = actionType === 'approve' ? 'Aprovado' : 'Reprovado';
        
        setProcesses(prev => prev.map(p => {
            if (p.id === selectedProcess.id) {
                return { ...p, status: newStatus };
            }
            return p;
        }));
        
        setSelectedProcess(null);
        setActionType(null);
        setRejectReason('');
        setActionMessage('');
    };

    const getSlaColor = (days) => {
        if (days > 30) return 'text-rose-500 font-black';
        if (days > 15) return 'text-amber-500 font-bold';
        return 'text-emerald-500 font-bold';
    };

    return (
        <div className="flex h-full w-full bg-slate-50 dark:bg-[#121212] overflow-hidden">
            
            {/* Esquerda: Datagrid Premium */}
            <div className={`flex-1 flex flex-col p-8 transition-all duration-300 ${selectedProcess ? 'pr-4' : ''}`}>
                
                {/* Header Section */}
                <div className="flex justify-between items-end mb-8 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400 shadow-sm border border-blue-200/50 dark:border-blue-700/50">
                            <FileText className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Solicitações via SEI</h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium tracking-wide">Acompanhamento e Triagem de Tramitações Institucionais</p>
                        </div>
                    </div>
                </div>

                {/* Tabela de Dados (Simulada com Flex para maior controle visual) */}
                <div className="flex-1 bg-white/50 dark:bg-[#111827]/70 backdrop-blur-xl border border-slate-200 dark:border-slate-800/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
                    {/* Header da Tabela */}
                    <div className="flex items-center px-6 py-4 border-b border-slate-200 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/30">
                        <div className="w-[18%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Processo SEI</div>
                        <div className="w-[28%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Instituição</div>
                        <div className="w-[18%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Modalidade</div>
                        <div className="w-[12%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Início</div>
                        <div className="flex-1 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Status Atual</div>
                        <div className="w-[10%] text-center text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Dias Ativos</div>
                    </div>

                    {/* Linhas da Tabela */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {(processes || []).map((proc) => {
                            const isActive = selectedProcess?.id === proc.id;
                            
                            return (
                                <button
                                    key={proc.id}
                                    onClick={() => setSelectedProcess(proc)}
                                    className={`w-full flex items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 text-left transition-all duration-200 relative group
                                        ${isActive 
                                            ? 'bg-blue-50/50 dark:bg-blue-600/10' 
                                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                                        }
                                    `}
                                >
                                    {isActive && (
                                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600 dark:bg-blue-500 shadow-[0_0_10px_rgba(37,99,235,0.8)]"></div>
                                    )}
                                    
                                    <div className="w-[18%] pr-4 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                                        {proc.id}
                                    </div>
                                    <div className="w-[28%] pr-4 flex items-center gap-2">
                                        <Building2 className={`w-3.5 h-3.5 ${isActive ? 'text-blue-500' : 'text-slate-400'}`} />
                                        <span className={`text-[13px] font-bold ${isActive ? 'text-blue-700 dark:text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                                            {proc.hospital}
                                        </span>
                                    </div>
                                    <div className="w-[18%] pr-4 text-[13px] font-medium text-slate-600 dark:text-slate-400">
                                        {proc.modalidade}
                                    </div>
                                    <div className="w-[12%] pr-4 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-500">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {proc.start}
                                    </div>
                                    <div className="flex-1 flex items-center gap-1.5 text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                        <Activity className="w-3.5 h-3.5 text-slate-400" />
                                        <span className="truncate">{proc.status}</span>
                                    </div>
                                    <div className={`w-[10%] text-center text-sm font-mono tracking-wider bg-slate-50 dark:bg-slate-800/50 py-1 rounded-md border border-slate-100 dark:border-slate-700/30 ${getSlaColor(proc.days)}`}>
                                        {proc.days}d
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Direita: Drawer Interativa */}
            <div 
                className={`flex-shrink-0 bg-white dark:bg-[#1E1E1E] border-l border-slate-200 dark:border-[#2D2D2D] shadow-2xl transition-all duration-300 ease-in-out relative flex flex-col h-full
                    ${selectedProcess ? 'w-[400px] translate-x-0' : 'w-0 translate-x-full border-none'}`
                }
            >
                {selectedProcess && (
                    <>
                        <div className="flex items-start justify-between p-6 border-b border-slate-200 dark:border-slate-800">
                            <div>
                                <span className="text-[10px] font-black tracking-widest uppercase text-blue-500 flex items-center gap-1 mb-1.5">
                                    <Fingerprint className="w-3 h-3" /> Ficha do Processo
                                </span>
                                <h3 className="text-sm font-bold font-mono text-slate-800 dark:text-slate-100 leading-tight mb-2">{selectedProcess.id}</h3>
                                <div className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                                    <Building2 className="w-3 h-3 text-slate-500" />
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{selectedProcess.hospital}</span>
                                </div>
                            </div>
                            <button 
                                onClick={() => {
                                    setSelectedProcess(null);
                                    setActionType(null);
                                }}
                                className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                           
                            {/* Ações (Infra e Equipe) */}
                            <div className="mb-8">
                                <h4 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Anexos Vinculados</h4>
                                <div className="space-y-2">
                                    <button className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 bg-slate-50 dark:bg-slate-800/40 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/10 transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-md bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                                <Paperclip className="w-4 h-4" />
                                            </div>
                                            <div className="flex flex-col items-start">
                                                <span className="text-[13px] font-bold text-slate-700 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">Laudo de Infraestrutura</span>
                                                <span className="text-[10px] font-medium text-slate-500">Aprovado pelo DTI</span>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-500" />
                                    </button>

                                    <button className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500/50 dark:hover:border-blue-500/50 bg-slate-50 dark:bg-slate-800/40 hover:bg-blue-50/50 dark:hover:bg-blue-500/10 transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-md bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                                <Building2 className="w-4 h-4" />
                                            </div>
                                            <div className="flex flex-col items-start">
                                                <span className="text-[13px] font-bold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Equipe Técnica Mínima</span>
                                                <span className="text-[10px] font-medium text-slate-500">Pendência de 2 DBAs</span>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                                    </button>
                                </div>
                            </div>
                            
                            {/* Histórico/Timeline */}
                            <div>
                                <h4 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Tramitações (Histórico SEI)</h4>
                                <div className="relative pl-3 space-y-6 before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700/50">
                                    {(selectedProcess?.history || []).map((step, idx) => (
                                        <div key={idx} className="relative flex items-start gap-4">
                                            <div className="absolute left-0 w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600 mt-1 border-2 border-white dark:border-[#1E1E1E] shadow"></div>
                                            <div className="pl-6 flex flex-col pt-0.5">
                                                <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {step.date}</span>
                                                <p className="text-[13px] font-medium text-slate-600 dark:text-slate-300 mt-0.5">{step.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                    
                                    {/* Bolinha fantasma do inicio ou fim */}
                                    <div className="relative flex items-start gap-4 h-4">
                                        <div className="absolute left-0 w-2.5 h-2.5 rounded-full bg-blue-500 mt-1 ring-4 ring-blue-50 dark:ring-blue-900/30"></div>
                                        <div className="pl-6 flex flex-col pt-0.5">
                                            <span className="text-[11px] font-black text-blue-600 dark:text-blue-400">Fila Atual</span>
                                            <p className="text-[12px] font-bold text-slate-800 dark:text-slate-100 mt-0.5">{selectedProcess.status}</p>
                                        </div>
                                    </div>
                                    
                                </div>
                            </div>

                        </div>
                        
                        {/* Rodapé de Ações SEI (Aprovação / Reprovação) */}
                        <div className="mt-auto p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                            
                            {!actionType && (
                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => {
                                            setActionType('approve');
                                            setActionMessage(`Prezado Responsável pelo ${selectedProcess?.hospital},

Temos o prazer de comunicar a aprovação e finalização da triagem para sua ${selectedProcess?.modalidade} à Comunidade.

Para dar prosseguimento, consulte nossa infraestrutura técnica:
- Portal Principal: [Link]
- Documentação e Fontes do Repositório: [Link]

Atenciosamente,
Coordenação - Fábrica de Software`);
                                        }}
                                        className="flex-1 flex justify-center items-center gap-2 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-sm transition-colors"
                                    >
                                        <CheckCircle2 className="w-4 h-4" /> Aprovar
                                    </button>
                                    <button 
                                        onClick={() => setActionType('reject')}
                                        className="flex-1 flex justify-center items-center gap-2 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm shadow-sm transition-colors"
                                    >
                                        <X className="w-4 h-4" /> Reprovar
                                    </button>
                                </div>
                            )}

                            {/* Formulário Interativo de Aprovação */}
                            <div className={`overflow-hidden transition-all duration-300 ease-in-out flex flex-col gap-3 ${actionType === 'approve' ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'}`}>
                                <div className="flex justify-between items-center mt-3">
                                    <h4 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                                        <CheckCircle2 className="w-4 h-4" /> Template de Boas-Vindas
                                    </h4>
                                    <button 
                                        onClick={() => { navigator.clipboard.writeText(actionMessage); alert('Texto copiado com sucesso!'); }} 
                                        className="text-[10px] uppercase tracking-widest flex items-center gap-1 text-slate-500 hover:text-emerald-500 font-bold transition-colors bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded"
                                    >
                                        <Copy className="w-3 h-3" /> Copiar para SEI
                                    </button>
                                </div>
                                <textarea 
                                    className="w-full text-xs p-3 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-[#121212] text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none h-32 custom-scrollbar font-medium"
                                    placeholder="Mensagem Automática..."
                                    value={actionMessage}
                                    onChange={(e) => setActionMessage(e.target.value)}
                                ></textarea>
                                <div className="flex gap-2">
                                    <button onClick={() => setActionType(null)} className="flex-1 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300">Cancelar</button>
                                    <button onClick={handleConfirmAction} className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition-colors">Confirmar Adesão</button>
                                </div>
                            </div>

                            {/* Formulário Interativo de Reprovação */}
                            <div className={`overflow-hidden transition-all duration-300 ease-in-out flex flex-col gap-3 ${actionType === 'reject' ? 'max-h-[400px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                <h4 className="text-xs font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest flex items-center gap-1.5 mt-3">
                                    <X className="w-4 h-4" /> Motivo da Reprovação (Ofício)
                                </h4>
                                <select 
                                    className="w-full text-sm p-2.5 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-[#121212] text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                                    value={rejectReason}
                                    onChange={(e) => {
                                        setRejectReason(e.target.value);
                                        const motivos = {
                                            infra: "1. Infraestrutura Insuficiente (Anexo I)",
                                            equipe: "2. Equipe Técnica Incompleta (Anexos II/III)",
                                            doc: "3. Documentação Pendente (CEBAS ou Jurídico)",
                                            ti: "4. TI não Formalizada no Organograma"
                                        };
                                        setActionMessage(`Informamos que o seu pedido de ${selectedProcess?.modalidade} retornou para adequação.

Motivo Principal: ${motivos[e.target.value]}

Por favor, sane a pendência e retroceda o processo ao nosso departamento. 
Em caso de dúvidas, nossa equipe está inteiramente à disposição.

Atenciosamente,\nFábrica de Software`);
                                    }}
                                >
                                    <option value="" disabled>Selecione o descumprimento principal...</option>
                                    <option value="infra">1. Infraestrutura Insuficiente (Anexo I)</option>
                                    <option value="equipe">2. Equipe Técnica Incompleta (Anexos II/III)</option>
                                    <option value="doc">3. Documentação Pendente (CEBAS ou Jurídico)</option>
                                    <option value="ti">4. TI não Formalizada no Organograma</option>
                                </select>
                                
                                <div className="flex justify-between items-center mt-1">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Prévia do Despacho:</span>
                                    {rejectReason && (
                                        <button 
                                            onClick={() => { navigator.clipboard.writeText(actionMessage); alert('Texto copiado com sucesso!'); }} 
                                            className="text-[10px] uppercase tracking-widest flex items-center gap-1 text-slate-500 hover:text-rose-500 font-bold transition-colors bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded"
                                        >
                                            <Copy className="w-3 h-3" /> Copiar para SEI
                                        </button>
                                    )}
                                </div>
                                
                                <textarea 
                                    className="w-full text-xs p-3 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-[#121212] text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/50 resize-none h-32 custom-scrollbar font-medium"
                                    placeholder="Mensagem Automática..."
                                    value={actionMessage}
                                    onChange={(e) => setActionMessage(e.target.value)}
                                ></textarea>
                                <div className="flex gap-2">
                                    <button onClick={() => setActionType(null)} className="flex-1 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300">Cancelar</button>
                                    <button onClick={handleConfirmAction} className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow transition-colors">Confirmar Devolução</button>
                                </div>
                            </div>

                        </div>
                    </>
                )}
            </div>

        </div>
    );
}

import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, AlertCircle, Loader2, X } from 'lucide-react';
import { useChatAssistant } from './useChatAssistant';

export default function ChatCanvas({ isOpen, onClose, metrics, user, allCards, onActionClick }) {
    const [appliedActions, setAppliedActions] = useState(new Set());
    const [input, setInput] = useState('');
    const scrollRef = useRef(null);
    const textareaRef = useRef(null);

    // INJEÇÃO DA LÓGICA (O CÉREBRO)
    const { messages, isLoading, handleSendMessage } = useChatAssistant(user, metrics, allCards);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (customPrompt = null) => {
        const textToSend = customPrompt || input;
        if (!textToSend.trim()) return;

        handleSendMessage(textToSend); // Chama a função que está no Hook
        setInput('');

        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    };

    const handleInputChange = (e) => {
        setInput(e.target.value);
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 250)}px`;
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!isLoading) handleSend();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="h-full w-full bg-slate-50 dark:bg-[#121212] border-r border-slate-200 dark:border-[#2D2D2D] flex flex-col z-[50]">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-600 to-indigo-700 text-white shrink-0 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center border border-white/20">
                        <Bot className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-black tracking-tight leading-none">HU-Brasil AI</h2>
                        <span className="text-[10px] font-bold text-blue-100 uppercase tracking-widest pl-0.5">Agente de Governança</span>
                    </div>
                </div>
                <div className="flex gap-2 opacity-80">
                    <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors" title="Fechar">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Mensagens */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'assistant' ? 'justify-start' : 'justify-end animate-in slide-in-from-right-2'}`}>
                        <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${m.role === 'assistant'
                            ? 'bg-slate-100 text-slate-700 rounded-tl-none'
                            : 'bg-blue-600 text-white rounded-tr-none shadow-lg'
                            }`}>
                            <div className="flex items-center gap-2 mb-1 opacity-50">
                                {m.role === 'assistant' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                                <span className="text-[9px] font-black uppercase tracking-widest">{m.role === 'assistant' ? 'AI Agent' : 'Você'}</span>
                            </div>
                            <p className="leading-relaxed font-medium whitespace-pre-wrap">{m.content}</p>
                            {m.action && (
                                <div className="mt-4 border-t border-slate-200/50 dark:border-slate-700/50 pt-3">
                                    <button
                                        onClick={() => {
                                            if (onActionClick && !appliedActions.has(i)) {
                                                onActionClick(m.action);
                                                setAppliedActions(prev => new Set(prev).add(i));
                                            }
                                        }}
                                        disabled={appliedActions.has(i)}
                                        className={`w-full py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${appliedActions.has(i)
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 cursor-not-allowed'
                                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg border border-transparent shadow-blue-500/20'
                                            }`}
                                    >
                                        {appliedActions.has(i) ? (
                                            <>✅ Aplicado</>
                                        ) : (
                                            <>
                                                <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                                                ✨ Aplicar Critérios ao Card #{m.action.targetCardId}
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start animate-pulse">
                        <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            <span className="text-xs font-bold text-slate-400">Analisando dados...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Sugestões Rápidas */}
            <div className="px-6 pb-2 flex gap-2 overflow-x-auto no-scrollbar shrink-0">
                <button
                    onClick={() => handleSend("Faça uma análise rápida dos meus indicadores de governança.")}
                    className="whitespace-nowrap bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-1.5 rounded-full text-[10px] font-bold border border-blue-100 transition-colors flex items-center gap-1.5"
                >
                    <Sparkles className="w-3 h-3" /> Analisar Dashboard
                </button>
                <button
                    onClick={() => handleSend("Quais são os principais gargalos no meu quadro kanban hoje?")}
                    className="whitespace-nowrap bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 rounded-full text-[10px] font-bold border border-rose-100 transition-colors flex items-center gap-1.5"
                >
                    <AlertCircle className="w-3 h-3" /> Ver Gargalos
                </button>
            </div>

            {/* Input Flexível Glassmorphism */}
            <div className="p-4 pb-20 border-t border-slate-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1E1E1E] shrink-0">
                <div className="relative flex items-end shadow-sm border border-slate-200 dark:border-slate-700/50 rounded-2xl bg-slate-50 dark:bg-slate-800/50 focus-within:ring-2 focus-within:ring-blue-500/30 transition-all">
                    <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        placeholder="Cole transcrições longas ou faça perguntas... (Shift+Enter p/ quebrar linha)"
                        rows={1}
                        className="w-full bg-transparent p-3 pl-4 pr-12 text-sm font-medium text-slate-800 dark:text-slate-100 resize-none outline-none custom-scrollbar min-h-[46px]"
                        style={{ overflowY: input.length > 100 ? 'auto' : 'hidden' }}
                    />
                    <button
                        onClick={() => handleSend()}
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 bottom-[7px] p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 shrink-0 shadow disabled:shadow-none"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                </div>
            </div>
        </div>
    );
}
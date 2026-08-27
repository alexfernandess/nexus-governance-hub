import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { useChatAssistant } from './useChatAssistant'; // O mesmo cérebro compartilhado!

export default function AIFullscreen({ user, allCards, metrics, onActionClick }) {
    const [appliedActions, setAppliedActions] = useState(new Set());
    const [input, setInput] = useState('');
    const scrollRef = useRef(null);
    const textareaRef = useRef(null);

    // INJEÇÃO DO HOOK ÚNICO (DRY - Don't Repeat Yourself)
    const { messages, isLoading, handleSendMessage } = useChatAssistant(user, metrics, allCards);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleInputChange = (e) => {
        setInput(e.target.value);
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSend = (customPrompt = null) => {
        const textToSend = customPrompt || input;
        if (!textToSend.trim()) return;

        handleSendMessage(textToSend); // Executa a lógica centralizada
        setInput('');

        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-white dark:bg-[#121212] transition-colors">
            {/* Header */}
            <div className="h-16 flex items-center justify-center border-b border-slate-200 dark:border-[#2D2D2D] bg-white/80 dark:bg-[#1E1E1E]/80 backdrop-blur-md shrink-0">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <h1 className="font-bold text-slate-800 dark:text-slate-100 tracking-wider">ASSISTENTE DE IA</h1>
                </div>
            </div>

            {/* Chat Area - Centered Content */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto px-4 py-8 custom-scrollbar scroll-smooth"
            >
                <div className="max-w-4xl mx-auto flex flex-col gap-8">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            {/* Avatar */}
                            <div className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center border shadow-sm ${msg.role === 'user'
                                ? 'bg-blue-600 border-blue-700 text-white'
                                : 'bg-gradient-to-br from-purple-500 to-indigo-600 border-indigo-700 text-white'
                                }`}>
                                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                            </div>

                            {/* Message Bubble */}
                            <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className="text-[11px] font-bold text-slate-400 mb-1 px-1">
                                    {msg.role === 'user' ? (user?.name || 'Você') : 'Assistente AGHU'}
                                </div>
                                <div className={`p-5 rounded-3xl shadow-sm text-[15px] leading-relaxed ${msg.role === 'user'
                                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tr-sm'
                                    : 'bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-[#2D2D2D] text-slate-700 dark:text-slate-300 rounded-tl-sm'
                                    }`}>
                                    <span className="whitespace-pre-wrap">{msg.content || msg.text}</span>
                                    {msg.action && (
                                        <div className="mt-5 border-t border-slate-200/60 dark:border-slate-700/60 pt-4">
                                            <button
                                                onClick={() => {
                                                    if (onActionClick && !appliedActions.has(idx)) {
                                                        onActionClick(msg.action);
                                                        setAppliedActions(prev => new Set(prev).add(idx));
                                                    }
                                                }}
                                                disabled={appliedActions.has(idx)}
                                                className={`w-full py-2.5 px-5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${appliedActions.has(idx)
                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 cursor-not-allowed'
                                                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg border border-transparent shadow-purple-500/20'
                                                    }`}
                                            >
                                                {appliedActions.has(idx) ? (
                                                    <>✅ Aplicado</>
                                                ) : (
                                                    <>
                                                        <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
                                                        ✨ Aplicar Critérios ao Card #{msg.action.targetCardId}
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex gap-4">
                            <div className="w-10 h-10 flex-shrink-0 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 border border-indigo-700 text-white flex items-center justify-center">
                                <Bot className="w-5 h-5" />
                            </div>
                            <div className="p-5 rounded-3xl rounded-tl-sm bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-[#2D2D2D] shadow-sm flex items-center gap-3 text-slate-500">
                                <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
                                <span className="text-[15px] font-medium animate-pulse">Processando os dados do projeto...</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Input Area - Centered */}
            <div className="shrink-0 bg-white/80 dark:bg-[#1E1E1E]/80 backdrop-blur-md border-t border-slate-200 dark:border-[#2D2D2D] p-6 pb-8">
                <div className="max-w-4xl mx-auto flex flex-col gap-4">
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 justify-center">
                        <button
                            onClick={() => handleSend("Faça uma análise rápida dos meus indicadores de governança.")}
                            className="whitespace-nowrap bg-purple-50 hover:bg-purple-100 text-purple-700 px-5 py-2.5 rounded-xl text-sm font-bold border border-purple-100 transition-colors flex items-center gap-2"
                        >
                            <Sparkles className="w-4 h-4" /> Resumo do Projeto
                        </button>
                        <button
                            onClick={() => handleSend("Quais são os principais gargalos no meu quadro kanban hoje?")}
                            className="whitespace-nowrap bg-rose-50 hover:bg-rose-100 text-rose-700 px-5 py-2.5 rounded-xl text-sm font-bold border border-rose-100 transition-colors flex items-center gap-2"
                        >
                            <AlertCircle className="w-4 h-4" /> Diagnóstico de Gargalos
                        </button>
                    </div>

                    <div className="relative flex items-end shadow-lg border border-slate-200 dark:border-slate-700 rounded-3xl bg-white dark:bg-slate-800 focus-within:ring-2 focus-within:ring-purple-500/50 transition-all">
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                            placeholder="Faça uma pergunta ou solicite uma ação... (Shift+Enter para quebrar linha)"
                            rows={1}
                            className="w-full bg-transparent p-5 pl-6 pr-14 text-[16px] font-medium text-slate-800 dark:text-slate-100 resize-none outline-none custom-scrollbar min-h-[60px]"
                            style={{ overflowY: input.length > 100 ? 'auto' : 'hidden' }}
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={isLoading || !input.trim()}
                            className="absolute right-3 bottom-[10px] p-2.5 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors disabled:opacity-50 shrink-0 shadow-md disabled:shadow-none"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        </button>
                    </div>
                    <div className="text-center text-[12px] text-slate-400 font-medium mt-1">
                        O Assistente IA pode cometer erros. Verifique os dados importantes no Kanban.
                    </div>
                </div>
            </div>
        </div>
    );
}
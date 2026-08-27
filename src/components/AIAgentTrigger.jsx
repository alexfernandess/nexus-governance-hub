import React from 'react';
import { Sparkles, MessageSquare, X } from 'lucide-react';

export default function AIAgentTrigger({ onClick, isOpen, isVisible = true }) {
    if (!isVisible) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[130] flex flex-col items-end gap-3">
            {/* 1. Etiqueta (Badge Superior) */}
            <div className="bg-white dark:bg-slate-800 px-4 py-2 rounded-full shadow-md border border-gray-100 dark:border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    ASSISTENTE DE GOVERNANÇA ATIVO
                </span>
            </div>

            {/* 2. O Botão (Gradient FAB) */}
            <button
                onClick={onClick}
                id="btn-ai-agent-fab"
                aria-label="Abrir Assistente de IA"
                title="Assistente de Governança IA"
                className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center hover:scale-105 transition-transform duration-300 cursor-pointer active:scale-95 ${
                    isOpen
                    ? 'bg-slate-900 text-white border border-slate-700'
                    : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
                }`}
            >
                {/* 3. Ícone com Notificação */}
                <div className="relative flex items-center justify-center">
                    {isOpen ? (
                        <X className="w-6 h-6 text-white" />
                    ) : (
                        <>
                            <MessageSquare className="w-6 h-6 text-white" />
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 rounded-full border border-purple-600"></span>
                        </>
                    )}
                </div>
            </button>
        </div>
    );
}



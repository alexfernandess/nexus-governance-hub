// src/components/AghuFeedbackModal.jsx
// Modal de confirmação: movimentação de card da raia AGHU → Finalizado
import React, { useEffect, useRef } from 'react';
import { MessageCircle, CheckCheck, X, Clock, AlertTriangle } from 'lucide-react';

export default function AghuFeedbackModal({ card, onRegisterFeedback, onSkip, onCancel }) {
  const modalRef = useRef(null);

  // Fechar com Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  if (!card) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-end p-6"
      style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      {/* Panel — slide in from bottom-right */}
      <div
        ref={modalRef}
        className="
          w-full max-w-md bg-white dark:bg-[#111827]
          rounded-2xl shadow-2xl border border-slate-200/60 dark:border-slate-700/60
          overflow-hidden
          animate-in slide-in-from-bottom-4 fade-in duration-300
        "
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Comunidade AGHU
              </p>
              <h3 className="text-[15px] font-black text-slate-800 dark:text-white leading-tight">
                Registrar Feedback?
              </h3>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Card preview */}
        <div className="px-5 py-4">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/40 mb-4">
            <div className="w-1.5 flex-shrink-0 self-stretch rounded-full bg-emerald-400" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">
                {card.id} · {card.project}
              </p>
              <p className="text-[13px] font-bold text-slate-700 dark:text-slate-200 leading-snug">
                {card.title}
              </p>
            </div>
          </div>

          {/* Aviso */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-700/30">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-amber-700 dark:text-amber-300 font-medium leading-relaxed">
              Este card pertence à <strong>raia de Sustentação AGHU</strong>. Deseja registrar o
              feedback da Comunidade antes de marcar como Finalizado?
            </p>
          </div>
        </div>

        {/* Ações */}
        <div className="flex gap-2.5 px-5 pb-5">
          {/* Primária */}
          <button
            onClick={onRegisterFeedback}
            className="
              flex-1 flex items-center justify-center gap-2 py-2.5 px-4
              rounded-xl text-[13px] font-black
              bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500
              text-white shadow-md shadow-emerald-500/25
              transition-all duration-200 hover:scale-[1.02] active:scale-95
            "
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Registrar Feedback
          </button>

          {/* Secundária */}
          <button
            onClick={onSkip}
            className="
              flex items-center justify-center gap-1.5 py-2.5 px-4
              rounded-xl text-[12px] font-bold
              text-slate-500 dark:text-slate-400
              border border-slate-200 dark:border-slate-700
              hover:bg-slate-50 dark:hover:bg-slate-800
              transition-all duration-200 whitespace-nowrap
            "
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Finalizar assim
          </button>
        </div>

        {/* Rodapé info */}
        <div className="flex items-center gap-1.5 px-5 pb-4">
          <Clock className="w-3 h-3 text-slate-400" />
          <p className="text-[10px] text-slate-400 dark:text-slate-500">
            O Lead Time será registrado ao confirmar a finalização.
          </p>
        </div>
      </div>
    </div>
  );
}

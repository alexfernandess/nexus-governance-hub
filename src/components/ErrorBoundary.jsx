// src/components/ErrorBoundary.jsx
import React from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary detectou um crash:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-slate-50 dark:bg-[#121212] p-8 text-center animate-in fade-in duration-500">
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border border-rose-200 dark:border-rose-900/50 rounded-2xl p-10 max-w-lg shadow-2xl flex flex-col items-center">
                <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/40 text-rose-500 rounded-full flex items-center justify-center mb-6">
                    <AlertTriangle className="w-8 h-8" />
                </div>
                <h1 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-2 tracking-tight">Falha Crítica de Renderização</h1>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                    A interface encontrou um valor inesperado ou nulo e precisou ser interrompida por segurança (WSOD Interceptado).
                </p>
                <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl w-full text-left overflow-x-auto mb-8 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-black uppercase text-rose-500 tracking-widest block mb-2">Stack Trace</span>
                    <pre className="text-[10px] text-slate-500 dark:text-slate-500 font-mono">
                        {this.state.errorInfo ? this.state.errorInfo.componentStack : 'Sem detalhes do stack.'}
                    </pre>
                </div>
                <button 
                    onClick={() => {
                        this.setState({ hasError: false });
                        window.location.reload();
                    }}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md active:scale-95"
                >
                    <RefreshCcw className="w-4 h-4" /> Recarregar Sessão
                </button>
            </div>
        </div>
      );
    }

    return this.props.children;
  }
}

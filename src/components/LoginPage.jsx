import React, { useState } from 'react';
import { Shield, Lock, User, Globe } from 'lucide-react';

export default function LoginPage({ onLogin }) {
    const [isLoading, setIsLoading] = useState(false);

    const handleEnter = () => {
        setIsLoading(true);
        setTimeout(() => {
            onLogin();
            setIsLoading(false);
        }, 1500);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden">
            {/* Background Imersivo (Baseado na imagem do Hospital/Recepção) */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-[10s] scale-110 hover:scale-100"
                style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2053&auto=format&fit=crop")' }}
            >
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"></div>
            </div>

            {/* Card de Login (Glassmorphism) */}
            <div className="relative w-full max-w-[440px] px-6 animate-in fade-in zoom-in duration-700">
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[40px] shadow-2xl p-10 flex flex-col items-center text-white">

                    {/* Badge do Setor */}
                    <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-[#2D2D2D] mb-8">
                        <Globe className="w-3 h-3" />
                        <span className="text-[10px] font-bold tracking-widest uppercase">CG-SIC / GESI / DTISD</span>
                    </div>

                    {/* Logo Mock (Maleta Branca da Imagem) */}
                    <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mb-6 border border-white/30 shadow-inner">
                        <Shield className="w-10 h-10 text-white" />
                    </div>

                    <h1 className="text-3xl font-black tracking-tighter mb-1">HU-BRASIL <span className="text-white/60 font-medium">PORTAL</span></h1>
                    <p className="text-[11px] font-medium text-white/50 uppercase tracking-widest mb-10 text-center">
                        Gestão de Portfólio Hospitalar
                    </p>

                    {/* Botões de Ação */}
                    <div className="w-full space-y-4">
                        <button
                            onClick={handleEnter}
                            disabled={isLoading}
                            className="group relative w-full bg-[#0052cc] hover:bg-[#0747a6] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-lg active:scale-95 overflow-hidden"
                        >
                            <div className="flex items-center gap-2">
                                <span className="bg-yellow-400 w-1 h-4 rounded-full"></span>
                                <span className="bg-green-500 w-1 h-4 rounded-full"></span>
                            </div>
                            {isLoading ? 'Autenticando...' : 'Entrar com gov.br'}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]"></div>
                        </button>

                        <button
                            onClick={handleEnter}
                            className="w-full bg-white/10 hover:bg-white/20 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all border border-[#2D2D2D]"
                        >
                            <User className="w-4 h-4 opacity-70" />
                            Acesso Corporativo (SIG)
                        </button>
                    </div>

                    {/* Footer Seguro */}
                    <div className="mt-12 flex flex-col items-center gap-4">
                        <div className="flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-1.5 rounded-full border border-emerald-500/20 text-[10px] font-bold">
                            <Lock className="w-3 h-3" /> AMBIENTE SEGURO
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-bold text-white/40 tracking-widest uppercase">
                            <span>GESI / DTISD</span>
                            <span>•</span>
                            <span>HU-BRASIL SEDE</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Styles Adicionais para Shimmer */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes shimmer {
                    100% { transform: translateX(100%); }
                }
            `}} />
        </div>
    );
}

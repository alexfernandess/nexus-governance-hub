import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronRight, ChevronLeft, X, Sparkles } from 'lucide-react';

export const TOUR_STEPS = [
    {
        target: '#portfolio-kpis',
        title: 'Visão Geral de Projetos',
        content: 'Bem-vindo ao Centro de Comando. Aqui consolidamos a saúde de todo o portfólio em tempo real. Os KPIs revelam imediatamente o que está fluindo e o que está travado na nossa esteira.',
        position: 'bottom'
    },
    {
        target: '#portfolio-ai-trigger',
        title: 'Assistente de Governança',
        content: 'O sistema não apenas exibe dados, ele pensa. Através do nosso assistente (ícone roxo), a IA analisa os padrões e sugere realocações ou identifica riscos automaticamente.',
        position: 'bottom'
    },
    {
        target: '#portfolio-row-siof',
        title: 'Controle Rigoroso de WIP',
        content: 'Identificamos gargalos antes que afetem a fábrica. O alerta de Work In Progress (WIP) disparou no SIOF, evidenciando 41 itens ativos. O limite nos protege de iniciar o que não podemos terminar.',
        position: 'bottom'
    },
    {
        target: '#portfolio-btn-edit-hu',
        title: 'Blindagem de Requisitos',
        content: 'Para curar o represamento, a governança desce ao nível do item de trabalho. Nenhum card desce para a fábrica sem que o Definition of Ready (DoR) e os Critérios de Aceite estejam validados.',
        position: 'top'
    },
    {
        target: '#portfolio-new-project-btn',
        title: 'Um Backlog Realista',
        content: 'Com limites claros e inteligência ativa, conduzimos um fluxo de valor puxado. A prioridade agora é destravar a análise com qualidade.',
        position: 'bottom'
    }
];

// Tooltip dimensions (must match CSS w-[340px] and approximate height)
const TOOLTIP_W = 340;
const TOOLTIP_H = 220;
const GAP = 20;        // space between target and tooltip
const PADDING = 20;    // minimum distance from viewport edge

/**
 * Computes tooltip {top, left} clamped within the viewport.
 * If the preferred position overflows, it auto-flips to the opposite side.
 */
function getTooltipPosition(position, coords) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let top, left;

    // --- Compute ideal position based on preferred side ---
    const tryPosition = (pos) => {
        switch (pos) {
            case 'bottom':
                top = coords.top + coords.height + GAP;
                left = coords.left + (coords.width / 2) - (TOOLTIP_W / 2);
                break;
            case 'top':
                top = coords.top - TOOLTIP_H - GAP;
                left = coords.left + (coords.width / 2) - (TOOLTIP_W / 2);
                break;
            case 'right':
                top = coords.top + (coords.height / 2) - (TOOLTIP_H / 2);
                left = coords.left + coords.width + GAP;
                break;
            case 'left':
                top = coords.top + (coords.height / 2) - (TOOLTIP_H / 2);
                left = coords.left - TOOLTIP_W - GAP;
                break;
            default:
                top = coords.top + coords.height + GAP;
                left = coords.left;
        }
        return { top, left };
    };

    // Try preferred position first
    ({ top, left } = tryPosition(position));

    // --- Auto-flip if the tooltip overflows ---
    const flipMap = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

    const overflowsTop    = top < PADDING;
    const overflowsBottom = top + TOOLTIP_H > vh - PADDING;
    const overflowsLeft   = left < PADDING;
    const overflowsRight  = left + TOOLTIP_W > vw - PADDING;

    const needsFlip =
        (position === 'top' && overflowsTop) ||
        (position === 'bottom' && overflowsBottom) ||
        (position === 'left' && overflowsLeft) ||
        (position === 'right' && overflowsRight);

    if (needsFlip) {
        ({ top, left } = tryPosition(flipMap[position]));
    }

    // --- Final clamp to guarantee it stays inside the viewport ---
    top  = Math.max(PADDING, Math.min(top,  vh - TOOLTIP_H - PADDING));
    left = Math.max(PADDING, Math.min(left, vw - TOOLTIP_W  - PADDING));

    return { top, left };
}

export default function OnboardingTour() {
    const [active, setActive] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, height: 0 });

    const finishTour = useCallback(() => {
        localStorage.setItem('hu_tour_done', 'true');
        window.dispatchEvent(new CustomEvent('close-backlog'));
        setActive(false);
    }, []);

    const updateCoords = useCallback(() => {
        const step = TOUR_STEPS[currentStep];

        const performAlign = () => {
            const current = TOUR_STEPS[currentStep];
            if (!current) return;
            let element = document.querySelector(current.target);
            if (!element) {
                if (current.target === '#portfolio-kpis') element = document.querySelector('#portfolio-kpis') || document.querySelector('.grid-cols-5');
                else if (current.target === '#portfolio-ai-trigger') element = document.querySelector('#portfolio-ai-trigger') || document.querySelector('#portfolio-actions-header');
                else if (current.target === '#portfolio-row-siof') element = document.querySelector('#portfolio-row-siof') || document.querySelector('tbody tr');
                else if (current.target === '#portfolio-btn-edit-hu') element = document.querySelector('#portfolio-btn-edit-hu') || document.querySelector('tbody button');
                else if (current.target === '#portfolio-new-project-btn') element = document.querySelector('#portfolio-new-project-btn') || document.querySelector('button.bg-blue-600');
            }
            if (element) {
                const rect = element.getBoundingClientRect();
                setCoords({
                    top: rect.top,
                    left: rect.left,
                    width: rect.width,
                    height: rect.height
                });
            }
        };

        const element = document.querySelector(step.target);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            setTimeout(performAlign, 100);
            setTimeout(performAlign, 300);
            setTimeout(performAlign, 600);
        } else {
            performAlign();
        }
    }, [currentStep]);

    // Auto-start on first load if not previously completed
    useEffect(() => {
        const tourDone = localStorage.getItem('hu_tour_done');
        if (!tourDone) {
            const timer = setTimeout(() => {
                setActive(true);
                setCurrentStep(0);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    useEffect(() => {
        const handleStart = () => {
            setActive(true);
            setCurrentStep(0);
        };
        window.addEventListener('start-onboarding', handleStart);
        return () => window.removeEventListener('start-onboarding', handleStart);
    }, []);

    useEffect(() => {
        if (active) {
            updateCoords();
            window.addEventListener('resize', updateCoords);
        }
        return () => window.removeEventListener('resize', updateCoords);
    }, [active, updateCoords]);

    useEffect(() => {
        if (active) {
            document.body.classList.add('tour-active');
        } else {
            document.body.classList.remove('tour-active');
        }
        return () => {
            document.body.classList.remove('tour-active');
        };
    }, [active]);

    useEffect(() => {
        if (!active) return;

        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                if (currentStep < TOUR_STEPS.length - 1) {
                    setCurrentStep(prev => prev + 1);
                } else {
                    finishTour();
                }
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                if (currentStep > 0) {
                    setCurrentStep(prev => prev - 1);
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                finishTour();
            }
        };

        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [active, currentStep, finishTour]);

    // Compute tooltip position with boundary detection
    const tooltipPos = useMemo(() => {
        if (!active) return { top: 0, left: 0 };
        const step = TOUR_STEPS[currentStep];
        return getTooltipPosition(step.position, coords);
    }, [active, currentStep, coords]);

    if (!active) return null;

    const step = TOUR_STEPS[currentStep];

    return (
        <div className="fixed inset-0 z-[200] pointer-events-none" style={{ overflow: 'visible' }}>
            {/* Overlay com Furo (Spotlight) */}
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] pointer-events-auto" style={{
                clipPath: `polygon(0% 0%, 0% 100%, ${coords.left}px 100%, ${coords.left}px ${coords.top}px, ${coords.left + coords.width}px ${coords.top}px, ${coords.left + coords.width}px ${coords.top + coords.height}px, ${coords.left}px ${coords.top + coords.height}px, ${coords.left}px 100%, 100% 100%, 100% 0%)`
            }}></div>

            {/* Bloqueador invisível sobre o spotlight — impede cliques no elemento destacado */}
            <div className="absolute pointer-events-auto cursor-default" style={{
                top: coords.top,
                left: coords.left,
                width: coords.width,
                height: coords.height,
            }} onClick={(e) => { e.stopPropagation(); e.preventDefault(); }} />

            {/* Marcador de Destaque Pulsante */}
            <div className="absolute border-2 border-blue-400 rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all duration-500 animate-pulse pointer-events-none" style={{
                top: coords.top - 4,
                left: coords.left - 4,
                width: coords.width + 8,
                height: coords.height + 8
            }}></div>

            {/* Tooltip Card (Glassmorphism) — viewport-aware positioning */}
            <div
                className="absolute bg-white/95 backdrop-blur-md border border-slate-200 shadow-2xl rounded-[24px] p-6 w-[340px] pointer-events-auto transition-all duration-500 z-[999999]"
                style={{ top: tooltipPos.top, left: tooltipPos.left }}
            >
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-blue-600">
                        <Sparkles className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Guia do Portal</span>
                    </div>
                    <button onClick={finishTour} className="p-1 hover:bg-slate-100 rounded-full text-slate-400"><X className="w-4 h-4" /></button>
                </div>

                <h3 className="text-xl font-black text-slate-800 tracking-tight mb-2 flex items-center gap-2">
                    <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white text-[12px] rounded-lg">{currentStep + 1}</span>
                    {step.title}
                </h3>
                <p className="text-slate-500 text-[13px] leading-relaxed mb-6 font-medium">
                    {step.content}
                </p>

                <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                        {TOUR_STEPS.map((_, i) => (
                            <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentStep ? 'bg-blue-600 w-4' : 'bg-slate-200'}`}></div>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        {currentStep > 0 && (
                            <button onClick={() => setCurrentStep(prev => prev - 1)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors">
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                        )}
                        <button 
                            onClick={() => {
                                if (currentStep < TOUR_STEPS.length - 1) {
                                    setCurrentStep(prev => prev + 1);
                                } else {
                                    finishTour();
                                }
                            }}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-200 active:scale-95 cursor-pointer pointer-events-auto"
                        >
                            {currentStep === TOUR_STEPS.length - 1 ? 'Finalizar' : 'Próximo'}
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}


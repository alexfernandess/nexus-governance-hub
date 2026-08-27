// src/components/SidePanel.jsx
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Maximize2, Minimize2, ChevronRight, Plus, ImagePlus, Sparkles, Trash2, Loader2, CheckSquare, GripVertical, Activity } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { normalizeCard } from '../utils/dataUtils';
import { useAuditTrail } from '../utils/useAuditTrail';

const DEFAULT_USER_STORY_TEMPLATE = `Como PO\nQuero \nPara `;

export default function SidePanel({ isOpen, onClose, card, mode = 'ITEM', onSave, setIsSyncing, recordLog }) {
    // Estado que controla a largura dinâmica (modo foco vs gaveta normal)
    const [isMaximized, setIsMaximized] = useState(false);
    // Estado para controlar a renderização do portal (animação de entrada/saída)
    const [isMounted, setIsMounted] = useState(false);

    // Estado para controlar as abas do modal
    const [activeTab, setActiveTab] = useState('detalhes'); // 'detalhes' | 'historico'

    // Trilha de Auditoria
    const { logs, fetchLogs } = useAuditTrail();

    // Estados de Formulário Controlado
    const [title, setTitle] = useState('');
    const [titleError, setTitleError] = useState(false);
    const [targetAghu, setTargetAghu] = useState('');
    const [selectedProject, setSelectedProject] = useState('HU-Project');
    const [sprint, setSprint] = useState('Sprint 42 (Ativa)');
    const [description, setDescription] = useState(DEFAULT_USER_STORY_TEMPLATE);
    const [storyPoints, setStoryPoints] = useState('Outros');
    const [priority, setPriority] = useState('Média');
    const [isBlocked, setIsBlocked] = useState(0);

    // Tags e POs (Listas Dinâmicas)
    const [tags, setTags] = useState([]);
    const [newTag, setNewTag] = useState('');
    const [productOwners, setProductOwners] = useState([]);
    const [newPO, setNewPO] = useState('');
    const [assignees, setAssignees] = useState(['Não Atribuído']);

    // Estado para Critérios de Aceite (DoD)
    const [newDodText, setNewDodText] = useState('');
    const [dodItems, setDodItems] = useState([]);

    // Estados de Upload e Refinamento IA
    const [uiScreenshot, setUiScreenshot] = useState(null);
    const [isRefining, setIsRefining] = useState(false);
    const [isGeneratingCA, setIsGeneratingCA] = useState(false); // NOVO: Estado para a geração de CA
    const [notification, setNotification] = useState(null); // NOVO: Estado para notificações (erro, sucesso)
    const [hasExternalDependency, setHasExternalDependency] = useState(false);

    // Listas Prévias (Sugestões)
    const PRESET_TAGS = ['Governança', 'Arquitetura', 'Backend', 'Frontend', 'UI/UX', 'Infra', 'IA', 'Dívida Técnica'];
    const PRESET_POS = ['João Silva', 'Maria Souza', 'Paulo Roberto'];

    // Lógica de Cores Dinâmicas para Tags
    const getTagColor = (text) => {
        const colors = [
            'bg-blue-50 text-blue-600 border-blue-100',
            'bg-purple-50 text-purple-600 border-purple-100',
            'bg-emerald-50 text-emerald-600 border-emerald-100',
            'bg-amber-50 text-amber-600 border-amber-100',
            'bg-rose-50 text-rose-600 border-rose-100',
            'bg-indigo-50 text-indigo-600 border-indigo-100',
            'bg-cyan-50 text-cyan-600 border-cyan-100'
        ];
        let hash = 0;
        for (let i = 0; i < text.length; i++) hash = text.charCodeAt(i) + ((hash << 5) - hash);
        return colors[Math.abs(hash) % colors.length];
    };

    const autoSave = async (payloadUpdates) => {
        const itemId = card?.rawId || card?.id;
        if (itemId && !String(itemId).startsWith('TEMP')) {
            if (setIsSyncing) setIsSyncing(true);
            try {
                const payload = {
                    id: itemId,
                    externalId: card?.externalId || `#EP-${Math.floor(Math.random() * 10000).toString().padStart(3, '0')}`,
                    title: title.trim(),
                    targetAghu: selectedProject || targetAghu || card?.project || 'Geral',
                    priority: priority ? priority.toUpperCase() : 'MÉDIA',
                    status: card?.status || 'BACKLOG',
                    tags: JSON.stringify(tags || []),
                    productOwners: JSON.stringify(productOwners || []),
                    storyPoints: parseInt(storyPoints) || 0,
                    assignee: JSON.stringify(assignees),
                    dod: JSON.stringify(dodItems),
                    acceptanceCriteria: JSON.stringify(dodItems),
                    uiScreenshot: uiScreenshot || null,
                    description: description,
                    isBlocked: isBlocked,
                    hasExternalDependency: hasExternalDependency,
                    ...payloadUpdates
                };
                await fetch(`http://localhost:3001/items/${encodeURIComponent(itemId)}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (recordLog && (payloadUpdates.title !== undefined || payloadUpdates.description !== undefined)) {
                    const cardIdToLog = card?.id || card?.rawId || itemId;
                    recordLog('UPDATE_TEXT', 'Alex Alves', cardIdToLog, { field: 'detalhes' });
                }
                if (onSave) onSave(payload);
            } catch (err) {
                console.error("Erro ao auto-salvar item:", err);
            } finally {
                if (setIsSyncing) setIsSyncing(false);
            }
        }
    };

    // Sincroniza o histórico com o backend SQLite sempre que a gaveta abre ou a aba de histórico é selecionada
    useEffect(() => {
        if (isOpen && typeof fetchLogs === 'function') {
            fetchLogs();
        }
    }, [isOpen, activeTab, fetchLogs]);

    const handleAddTag = (tag) => {
        const val = tag || newTag.trim();
        if (val && !tags.includes(val)) {
            const newTags = [...tags, val];
            setTags(newTags);
            setNewTag('');
            autoSave({ tags: JSON.stringify(newTags) });
        }
    };

    const handleAddPO = (po) => {
        const val = po || newPO.trim();
        if (val && !productOwners.includes(val)) {
            const newPOs = [...productOwners, val];
            setProductOwners(newPOs);
            setNewPO('');
            autoSave({ productOwners: JSON.stringify(newPOs) });
        }
    };

    const removeTag = (t) => {
        const newTags = tags.filter(tag => tag !== t);
        setTags(newTags);
        autoSave({ tags: JSON.stringify(newTags) });
    };

    const removePO = (p) => {
        const newPOs = productOwners.filter(po => po !== p);
        setProductOwners(newPOs);
        autoSave({ productOwners: JSON.stringify(newPOs) });
    };

    const removeCriterion = (index) => {
        const updatedDod = dodItems.filter((_, i) => i !== index);
        setDodItems(updatedDod);
        persistDod(updatedDod);
    };

    useEffect(() => {
        const handleDragEndFormCA = (e) => {
            const result = e.detail;
            if (!result.destination || result.destination.index === result.source.index) return;

            setDodItems(prev => {
                const newItems = Array.from(prev);
                const [reorderedItem] = newItems.splice(result.source.index, 1);
                newItems.splice(result.destination.index, 0, reorderedItem);

                // Persistir a nova ordem
                setTimeout(() => persistDod(newItems), 0);

                return newItems;
            });
        };
        window.addEventListener('reorder-checklist', handleDragEndFormCA);
        return () => window.removeEventListener('reorder-checklist', handleDragEndFormCA);
    }, []);

    const persistDod = (updatedDod) => {
        autoSave({
            dod: JSON.stringify(updatedDod),
            acceptanceCriteria: JSON.stringify(updatedDod)
        });
    };

    const handleAddDod = (text) => {
        if (!text || !text.trim()) return;
        const newItem = { id: crypto.randomUUID(), text: text.trim(), done: false };
        const updatedDod = [...dodItems, newItem];
        setDodItems(updatedDod);
        setNewDodText('');
        persistDod(updatedDod);
    };

    const handleToggleDod = (id) => {
        const updatedDod = dodItems.map(item => item.id === id ? { ...item, done: !item.done } : item);
        setDodItems(updatedDod);
        persistDod(updatedDod);
    };

    const handleTextChange = (id, newText) => {
        setDodItems(prev => prev.map(item => item.id === id ? { ...item, text: newText } : item));
    };

    const handleTextBlur = () => {
        persistDod(dodItems);
    };

    // Efeito de Sincronização de Dados e Animação
    useEffect(() => {
        if (isOpen) {
            setIsMounted(true);
            setActiveTab('detalhes');
            const normalized = normalizeCard(card) || {};
            const isEditing = !!(card?.rawId || card?.id);

            if (isEditing) {
                setTitle(normalized.title === 'S/ Título' ? '' : (normalized.title || ''));
                setDescription(normalized.description || DEFAULT_USER_STORY_TEMPLATE);
            } else {
                setTitle('');
                setDescription(DEFAULT_USER_STORY_TEMPLATE);
            }
            setTitleError(false);
            setNotification(null);
            setTargetAghu(normalized.project || normalized.targetAghu || '');
            setSelectedProject(normalized.project || normalized.selectedProject || 'HU-Project');
            setSprint(normalized.sprint || 'Sprint 42 (Ativa)');
            setStoryPoints(normalized.complexity || 'Outros');

            let p = normalized.type || normalized.priority || 'Média';
            if (typeof p === 'string') {
                p = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
                if (p === 'Media' || p === 'Média') p = 'Média';
                if (p === 'Critica' || p === 'Crítica') p = 'Crítica';
            }
            setPriority(p);

            setUiScreenshot(normalized.uiScreenshot || null);
            setTags(normalized.tags || []);

            if (isEditing) {
                const existingDod = normalized.dod || [];
                // Garante que todo item antigo ou sem id ganhe um identificador único real
                setDodItems(existingDod.map(item => ({
                    ...item,
                    id: item.id || crypto.randomUUID()
                })));
            } else {
                setDodItems([{ id: crypto.randomUUID(), text: 'Cobertura de Testes Automatizados >= 75%', done: false }]);
            }

            setProductOwners(normalized.productOwners || []);
            setAssignees(normalized.assignees?.length > 0 ? normalized.assignees : ['Não Atribuído']);
            setIsBlocked(!!normalized.isBlocked);
            setHasExternalDependency(!!normalized.hasExternalDependency);
        } else {
            const timer = setTimeout(() => setIsMounted(false), 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen, card]);

    // Funções de IA e Comunicação com API
    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('image', file);
        if (setIsSyncing) setIsSyncing(true);
        try {
            const resp = await fetch('http://localhost:3001/upload', { method: 'POST', body: formData });
            const data = await resp.json();
            if (data.url) setUiScreenshot(data.url);
        } catch (err) { console.error("Erro no upload:", err); }
        finally { if (setIsSyncing) setIsSyncing(false); }
    };

    // NOVO: Função Mestre de Geração de CAs via Gemini Flash/Pro
    const handleGenerateCA = async () => {
        setIsGeneratingCA(true);
        if (setIsSyncing) setIsSyncing(true);

        try {
            const payload = {
                projeto: selectedProject || targetAghu || 'HU-Project',
                titulo: title,
                descricao: description
            };

            const response = await fetch('http://localhost:3001/ai/gerar-ca', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('Falha na comunicação com o servidor');

            const data = await response.json();

            // Parser Inteligente: Transforma texto corrido em array de objetos (Checkbox)
            const generatedItems = data.criterios
                .split('\n')
                .map(line => line.replace(/^[-*•]\s*/, '').replace(/^\d+\.\s*/, '').trim()) // Remove bullets
                .filter(line => line.length > 5) // Remove linhas vazias
                .map((text) => ({
                    id: crypto.randomUUID(),
                    text: text,
                    done: false
                }));

            // Adiciona na lista e salva no banco
            const updatedDodItems = [...dodItems, ...generatedItems];
            setDodItems(updatedDodItems);
            persistDod(updatedDodItems);

        } catch (error) {
            console.error('Erro na IA:', error);
            setNotification({ type: 'error', message: 'Ocorreu um erro ao tentar gerar os Critérios de Aceitação. Verifique se o backend está rodando.' });
        } finally {
            setIsGeneratingCA(false);
            if (setIsSyncing) setIsSyncing(false);
        }
    };

    // Mantida a função antiga de Refinar caso use o Vision futuramente para as imagens
    const handleAIRefine = async () => {
        if (!title.trim()) return;
        setIsRefining(true);
        if (setIsSyncing) setIsSyncing(true);
        try {
            const resp = await fetch('http://localhost:3001/ai/refine', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description, imageUrl: uiScreenshot })
            });
            const data = await resp.json();
            if (data.userStory) {
                setDescription(data.userStory);
                const newCriteria = data.criteria.map((c) => ({ text: c, done: false, id: crypto.randomUUID() }));
                setDodItems(newCriteria);
            }
        } catch (err) { console.error("Erro na IA Vision:", err); }
        finally {
            setIsRefining(false);
            if (setIsSyncing) setIsSyncing(false);
        }
    };

    const handleSave = async () => {
        if (!title || !title.trim()) {
            setTitleError(true);
            return;
        }

        const isEditing = !!(card?.rawId || card?.id);
        const basePayload = {
            ...card,
            externalId: card?.externalId || `#EP-${Math.floor(Math.random() * 10000).toString().padStart(3, '0')}`,
            title: title.trim(),
            targetAghu: selectedProject || targetAghu || card?.project || 'Geral',
            priority: priority ? priority.toUpperCase() : 'MÉDIA',
            status: card?.status || 'BACKLOG',
            tags: JSON.stringify(tags || []),
            productOwners: JSON.stringify(productOwners || []),
            storyPoints: parseInt(storyPoints) || 0,
            assignee: JSON.stringify(assignees),
            dod: JSON.stringify(dodItems),
            acceptanceCriteria: JSON.stringify(dodItems),
            uiScreenshot: uiScreenshot || null,
            description: description,
            isBlocked: isBlocked,
            hasExternalDependency: hasExternalDependency
        };

        const payload = isEditing ? { id: card?.rawId || card?.id, ...basePayload } : basePayload;

        if (setIsSyncing) setIsSyncing(true);

        try {
            let resp;
            const itemId = card?.rawId || card?.id;
            if (isEditing && itemId && !String(itemId).startsWith('TEMP')) {
                resp = await fetch(`http://localhost:3001/items/${encodeURIComponent(itemId)}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } else {
                resp = await fetch('http://localhost:3001/items', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }

            if (resp.ok) {
                const result = await resp.json();
                const cardIdToLog = isEditing ? (card?.id || card?.rawId || itemId) : (result.id || result.externalId);
                if (recordLog) {
                    if (isEditing) {
                        recordLog('UPDATE_TEXT', 'Alex Alves', cardIdToLog, { action: 'Título ou descrição alterados' });
                    } else {
                        recordLog('CREATE_CARD', 'Alex Alves', cardIdToLog, { action: 'Criou este item de trabalho' });
                    }
                }
                const clientCard = {
                    ...payload,
                    assignees: assignees,
                    productOwners: productOwners || [],
                    tags: tags || [],
                    acceptanceCriteria: dodItems,
                    dod: dodItems
                };

                if (isEditing) {
                    const updatedCard = { ...clientCard, id: card?.id, rawId: card?.rawId || card?.id };
                    if (onSave) onSave(updatedCard);
                } else if (result.id) {
                    const fullCard = { ...clientCard, id: result.id, rawId: result.id };
                    if (onSave) onSave(fullCard);
                } else {
                    if (onSave) onSave(result);
                }
                if (setIsSyncing) setIsSyncing(false);
                onClose();
            } else {
                if (resp.status === 409) {
                    const errorData = await resp.json();
                    setNotification({ type: 'error', message: errorData.error || 'Um item de trabalho com este título já existe no backlog.' });

                    if (errorData.duplicateId || errorData.externalId) {
                        const evtId = errorData.externalId || `#EP-${String(errorData.duplicateId).padStart(3, '0')}`;
                        window.dispatchEvent(new CustomEvent('highlight-card', {
                            detail: { cardId: evtId, rawId: errorData.duplicateId }
                        }));
                    }

                    if (setIsSyncing) setIsSyncing(false);
                    return; // Impede o fallback offline e mantém o painel aberto
                }
                throw new Error('API Falhou');
            }
        } catch (err) {
            console.warn('Backend indisponível. Usando fallback offline:', err);
            if (setIsSyncing) setIsSyncing(false);
            if (onSave) onSave(payload);
            onClose();
        }
    };

    if (!isMounted) return null;

    // Trava de segurança (GIGO) - O botão desabilita se não tiver título ou descrição mínima
    const isAiButtonDisabled = !title.trim() || !description.trim() || isGeneratingCA;

    const content = (
        <div className="fixed inset-0 z-[200] flex justify-end pointer-events-auto">
            <div
                className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />

            <div
                className={`
                    relative h-full bg-white shadow-2xl flex flex-col 
                    transition-all duration-300 ease-in-out border-l border-slate-200
                    ${isOpen ? 'translate-x-0' : 'translate-x-full'}
                    ${isMaximized ? 'w-[90%]' : 'w-[450px]'}
                `}
            >
                {/* Cabeçalho */}
                <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
                    <div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">
                            <span>SDS</span>
                            <ChevronRight className="w-3 h-3" />
                            <span>{mode === 'PROJETO' ? 'PORTFÓLIO' : 'CDSI'}</span>
                        </div>
                        <h2 className="text-xl font-black text-slate-800 tracking-tight">
                            {mode === 'PROJETO'
                                ? 'NOVO PROJETO'
                                : card ? 'Editar Item de Trabalho' : 'Novo Item de Trabalho'}
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsMaximized(!isMaximized)}
                            className="p-2 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                            title={isMaximized ? "Restaurar tamanho" : "Maximizar painel"}
                        >
                            {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-rose-100 hover:text-rose-600 text-slate-400 rounded-lg transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Tabs de Navegação (Apenas para edição/visualização de ITEM existente) */}
                {mode === 'ITEM' && card && (
                    <div className="px-6 border-b border-slate-100 flex gap-4 bg-slate-50/50">
                        <button
                            onClick={() => setActiveTab('detalhes')}
                            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${activeTab === 'detalhes'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            Detalhes
                        </button>
                        <button
                            onClick={() => setActiveTab('historico')}
                            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${activeTab === 'historico'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            Histórico
                        </button>
                    </div>
                )}

                {/* Banner de Notificação Inline */}
                {notification && (
                    <div className={`mx-6 mt-6 px-4 py-3 rounded-xl border flex items-center justify-between text-sm font-medium animate-in slide-in-from-top-2 ${notification.type === 'error' ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20' :
                        notification.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' :
                            'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                        }`}>
                        <span>{notification.message}</span>
                        <button onClick={() => setNotification(null)} className="hover:opacity-70 transition-opacity">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Corpo do Formulário */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar flex flex-col gap-6">
                    {mode === 'ITEM' ? (
                        activeTab === 'detalhes' ? (
                            <>
                                {/* Linha 1: Título */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-[10px] tracking-wider">Título do Item de Trabalho</label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => { setTitle(e.target.value); setTitleError(false); }}
                                        onBlur={() => title.trim() && autoSave({ title: title.trim() })}
                                        className={`w-full bg-slate-50 border rounded-xl px-4 py-2 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 ${titleError ? 'border-rose-500 focus:ring-4 focus:ring-rose-100' : 'border-slate-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-400'}`}
                                        placeholder="Título do item de trabalho..."
                                        autoFocus
                                        onFocus={(e) => e.target.select()}
                                    />
                                    {titleError && <span className="text-[10px] text-rose-500 font-bold mt-1 block">O título é obrigatório.</span>}
                                </div>

                                {/* Linha 2: Tags e POs */}
                                <div className="flex flex-col gap-5">
                                    {/* Campo Tags */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-[10px] tracking-wider">Tags da Demanda</label>
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {tags.map(t => (
                                                <span key={t} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold ${getTagColor(t)}`}>
                                                    {t}
                                                    <button onClick={() => removeTag(t)} className="hover:text-rose-500 transition-colors"><X className="w-3 h-3" /></button>
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                list="preset-tags"
                                                value={newTag}
                                                onChange={(e) => setNewTag(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                                                placeholder="Adicionar nova tag..."
                                                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-blue-400 outline-none"
                                            />
                                            <datalist id="preset-tags">
                                                {PRESET_TAGS.map(t => <option key={t} value={t} />)}
                                            </datalist>
                                            <button onClick={() => handleAddTag()} className="bg-slate-100 text-slate-500 p-2 rounded-xl hover:bg-slate-200"><Plus className="w-4 h-4" /></button>
                                        </div>
                                    </div>

                                    {/* Campo POs */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-[10px] tracking-wider">Product Owners (POs)</label>
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {productOwners.map(po => (
                                                <span key={po} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold shadow-sm">
                                                    {po}
                                                    <button onClick={() => removePO(po)} className="hover:text-rose-400 transition-colors"><X className="w-3 h-3" /></button>
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                list="preset-pos"
                                                value={newPO}
                                                onChange={(e) => setNewPO(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleAddPO()}
                                                placeholder="Digitar nome do PO e apertar Enter..."
                                                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-slate-800 outline-none"
                                            />
                                            <datalist id="preset-pos">
                                                {PRESET_POS.map(p => <option key={p} value={p} />)}
                                            </datalist>
                                            <button onClick={() => handleAddPO()} className="bg-slate-800 text-white p-2 rounded-xl hover:bg-slate-700"><Plus className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                </div>

                                {/* Linha 3: Projeto e Responsável */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-[10px] tracking-wider">Projeto Vinculado</label>
                                        <select
                                            value={selectedProject}
                                            onChange={(e) => setSelectedProject(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 outline-none transition-all cursor-pointer"
                                        >
                                            <option>HU-Project</option>
                                            <option>Comunidade AGHU</option>
                                            <option>SIOF</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-[10px] tracking-wider">Responsável Execução</label>
                                        <select
                                            value={assignees[0] || 'Não Atribuído'}
                                            onChange={(e) => setAssignees([e.target.value])}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 outline-none transition-all cursor-pointer"
                                        >
                                            <option>Não Atribuído</option>
                                            <option>AL</option>
                                            <option>JM</option>
                                            <option>RC</option>
                                            <option>PR</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Linha 4: Descrição Rica */}
                                <div className="flex-grow flex flex-col min-h-[120px]">
                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-[10px] tracking-wider">Descrição Detalhada</label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        onBlur={() => autoSave({ description })}
                                        className="flex-1 w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700 focus:ring-4 focus:ring-slate-100 outline-none transition-all resize-none placeholder:text-slate-400 font-normal"
                                        placeholder="Detalhe o contexto da demanda..."
                                        rows={4}
                                    />
                                </div>

                                {/* Linha 5: Metadados (Complexity / SP e Prioridade Técnica) - Posicionado imediatamente abaixo da Descrição e acima dos CA */}
                                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-[10px] tracking-wider">Complexity / SP</label>
                                        <select
                                            value={storyPoints}
                                            onChange={(e) => setStoryPoints(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 outline-none transition-all cursor-pointer"
                                        >
                                            <option>Outros</option>
                                            <option value="1">1 (Muito Simples)</option>
                                            <option value="3">3 (Normal)</option>
                                            <option value="5">5 (Complexo)</option>
                                            <option value="8">8 (Épico/Dividir)</option>
                                            <option value="13">13 (Muito Complexo)</option>
                                            <option value="21">21 (Atenção: Dividir)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-[10px] tracking-wider">Prioridade Técnica</label>
                                        <select
                                            value={priority}
                                            onChange={(e) => setPriority(e.target.value)}
                                            className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-all appearance-none font-bold cursor-pointer ${priority === 'Crítica' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-white border-slate-200 text-slate-700'
                                                }`}
                                        >
                                            <option>Baixa</option>
                                            <option>Média</option>
                                            <option>Alta</option>
                                            <option>Crítica</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Linha 6: Critérios de Aceite (CA) */}
                                <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
                                    <div className="flex justify-between items-center w-full mb-2">
                                        <label className="block text-xs font-bold text-slate-500 uppercase text-[10px] tracking-wider mb-0">Critérios de Aceite (CA)</label>
                                        <button
                                            type="button"
                                            onClick={handleGenerateCA}
                                            disabled={isAiButtonDisabled}
                                            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-[10px] font-black flex items-center gap-1.5 transition-all whitespace-nowrap
                                            ${isAiButtonDisabled
                                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                                                    : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md hover:scale-105 active:scale-95 cursor-pointer'
                                                }`}
                                        >
                                            {isGeneratingCA ? (
                                                <>
                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                    GERANDO...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-3.5 h-3.5" />
                                                    GERAR COM IA
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newDodText}
                                            onChange={(e) => setNewDodText(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleAddDod(newDodText);
                                                }
                                            }}
                                            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
                                            placeholder="Ex: A rota da API deve retornar status 200..."
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleAddDod(newDodText)}
                                            className="bg-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white px-4 py-2.5 rounded-xl transition-colors font-bold flex items-center gap-1"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    {dodItems.length > 0 && (
                                        <Droppable droppableId="modal-checklist" type="form-checklist">
                                            {(provided) => (
                                                <ul
                                                    {...provided.droppableProps}
                                                    ref={provided.innerRef}
                                                    className="mt-2 space-y-2"
                                                >
                                                    {dodItems.map((crit, index) => {
                                                        const itemId = String(crit.id);
                                                        return (
                                                            <Draggable key={itemId} draggableId={itemId} index={index}>
                                                                {(provided, snapshot) => (
                                                                    <li
                                                                        ref={provided.innerRef}
                                                                        {...provided.draggableProps}
                                                                        className={`flex gap-3 items-center bg-slate-50 border border-slate-100 p-2.5 rounded-lg group transition-colors ${snapshot.isDragging ? 'shadow-lg bg-white z-[120] ring-2 ring-blue-500/50 scale-[1.02]' : ''}`}
                                                                    >
                                                                        {/* Puxador (Drag Handle) Isolado */}
                                                                        <div
                                                                            {...provided.dragHandleProps}
                                                                            className="flex-shrink-0 text-slate-400 hover:text-blue-500 cursor-grab active:cursor-grabbing p-1 -ml-1 transition-colors"
                                                                            title="Arrastar para reordenar"
                                                                        >
                                                                            <GripVertical className="w-4 h-4" />
                                                                        </div>

                                                                        <input
                                                                            type="checkbox"
                                                                            checked={crit.done || false}
                                                                            onChange={() => handleToggleDod(crit.id)}
                                                                            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer flex-shrink-0 transition-colors"
                                                                        />

                                                                        <input
                                                                            type="text"
                                                                            value={crit.text || ''}
                                                                            onChange={(e) => handleTextChange(crit.id, e.target.value)}
                                                                            onBlur={handleTextBlur}
                                                                            className={`text-sm flex-1 bg-transparent border border-transparent hover:border-slate-300 hover:bg-white focus:bg-white focus:border-blue-400 rounded px-2 py-1.5 transition-all outline-none focus:ring-2 focus:ring-blue-100 ${crit.done ? 'line-through text-slate-400' : 'text-slate-700'}`}
                                                                        />

                                                                        <button
                                                                            type="button"
                                                                            onClick={() => removeCriterion(index)}
                                                                            className="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded transition-all flex-shrink-0"
                                                                        >
                                                                            <X className="w-4 h-4" />
                                                                        </button>
                                                                    </li>
                                                                )}
                                                            </Draggable>
                                                        );
                                                    })}
                                                    {provided.placeholder}
                                                </ul>
                                            )}
                                        </Droppable>
                                    )}
                                </div>



                                {/* Área de Protótipo / Screenshot (Movido para o final) */}
                                <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase text-[10px] tracking-wider">Interface / Protótipo de Referência</label>
                                    {uiScreenshot ? (
                                        <div className="relative group rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 aspect-video flex items-center justify-center">
                                            <img src={uiScreenshot} alt="Protótipo" className="max-h-full object-contain" />
                                            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                                <button
                                                    onClick={() => setUiScreenshot(null)}
                                                    className="bg-rose-500 text-white p-3 rounded-full hover:bg-rose-600 transition-all shadow-xl"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <label className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group">
                                            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                                                <ImagePlus className="w-6 h-6 text-slate-400 group-hover:text-blue-500" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xs font-bold text-slate-500 group-hover:text-blue-600 transition-colors">Anexar Screenshot da Interface</p>
                                                <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-tighter">Gemini Vision investigará o design</p>
                                            </div>
                                            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                                        </label>
                                    )}
                                </div>
                            </>
                        ) : (
                            /* Aba de Histórico (Timeline) */
                            <div className="flex flex-col gap-6">
                                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                                        Trilha de Auditoria (Audit Trail)
                                    </label>
                                </div>
                                {(() => {
                                    const cardLogs = logs.filter(log => log.entityId === card?.externalId || log.entityId === card?.id || (card?.externalId && String(log.entityId).replace(/#EP-|#AG-/g, '') === String(card.externalId).replace(/#EP-|#AG-/g, '')));

                                    const formatTime = (iso) => {
                                        try {
                                            return new Intl.DateTimeFormat('pt-BR', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                timeZone: 'America/Sao_Paulo'
                                            }).format(new Date(iso)).replace(', ', ' às ');
                                        } catch (e) {
                                            return '';
                                        }
                                    };

                                    const getActionText = (log) => {
                                        const fromVal = log.details?.from;
                                        const toVal = log.details?.to;

                                        if (log.action === 'MOVE_COLUMN') {
                                            return (
                                                <span>
                                                    Moveu o cartão de <span className="font-bold text-slate-800">{fromVal || '?'}</span> para <span className="font-bold text-slate-800">{toVal || '?'}</span>
                                                </span>
                                            );
                                        }
                                        if (log.action === 'UPDATE_DOD') {
                                            return <span>Alterou critérios de aceite</span>;
                                        }
                                        if (log.action === 'UPDATE_TEXT') {
                                            return <span>Alterou o título ou descrição do cartão</span>;
                                        }
                                        if (log.action === 'CREATE_CARD') {
                                            return <span>Criou o cartão</span>;
                                        }
                                        return <span>Item de trabalho alterado</span>;
                                    };

                                    const getUserInitials = (userName) => {
                                        if (!userName) return 'UA';
                                        const parts = userName.trim().split(/\s+/);
                                        if (parts.length >= 2) {
                                            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
                                        }
                                        return userName.slice(0, 2).toUpperCase();
                                    };

                                    return cardLogs.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 text-center">
                                            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mb-3 border border-slate-100">
                                                <Activity className="w-6 h-6" />
                                            </div>
                                            <p className="text-sm font-semibold text-slate-500">Nenhuma alteração registrada neste cartão até o momento.</p>
                                        </div>
                                    ) : (
                                        <div className="relative pl-6 border-l-2 border-slate-100 flex flex-col gap-6 ml-3 py-2">
                                            {cardLogs.map((log) => {
                                                const initials = getUserInitials(log.user);
                                                return (
                                                    <div key={log.id} className="relative flex gap-4 items-start">
                                                        {/* Marcador Redondo com Iniciais (Avatar) */}
                                                        <div className="absolute -left-[37px] top-0.5 w-7 h-7 rounded-full bg-blue-50 border-2 border-white flex items-center justify-center text-[10px] font-black text-blue-600 shadow-sm font-mono">
                                                            {initials}
                                                        </div>
                                                        <div className="flex-1 flex flex-col gap-1 bg-slate-50/50 hover:bg-slate-50 p-3 rounded-xl border border-slate-100 transition-colors">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="text-xs font-bold text-slate-700">{log.user || 'Usuário Ativo'}</span>
                                                                <span className="text-[10px] font-bold text-slate-400 font-mono">{formatTime(log.timestamp)}</span>
                                                            </div>
                                                            <p className="text-xs text-slate-600 leading-relaxed">
                                                                {getActionText(log)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    );
                                })()}
                            </div>
                        )
                    ) : (
                        <>
                            {/* Formulário Modo PROJETO */}
                            {/* Linha 1: Nome do Projeto */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Nome do Projeto / Iniciativa</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => { setTitle(e.target.value); setTitleError(false); }}
                                    className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-lg font-bold text-slate-800 outline-none transition-all placeholder:text-slate-300 placeholder:font-normal ${titleError ? 'border-rose-500 focus:ring-4 focus:ring-rose-100' : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'}`}
                                    placeholder="Ex: Refatoração do Prontuário Eletrônico..."
                                    autoFocus
                                    onFocus={(e) => e.target.select()}
                                />
                                {titleError && <span className="text-[10px] text-rose-500 font-bold mt-1 block">O título do projeto é obrigatório.</span>}
                            </div>

                            {/* Linha 2: Cliente e Gestor */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Unidade / Cliente</label>
                                    <input
                                        type="text"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-400"
                                        placeholder="Ex: EBSERH SEDE"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Gestor Responsável</label>
                                    <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer">
                                        <option>Selecione um gestor...</option>
                                        <option>Diretoria TI</option>
                                        <option>João Silva</option>
                                        <option>Superintendência</option>
                                    </select>
                                </div>
                            </div>

                            {/* Linha 3: Planejamento (Início e Fim) */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Data Prevista de Início</label>
                                    <input
                                        type="date"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Previsão de Término</label>
                                    <input
                                        type="date"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
                                    />
                                </div>
                            </div>

                            {/* Linha 4: Objetivo Estratégico (Rich Text) */}
                            <div className="flex-1 flex flex-col min-h-[200px]">
                                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Objetivo Estratégico / Justificativa</label>
                                <textarea
                                    className="flex-1 w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none placeholder:text-slate-400 leading-relaxed"
                                    placeholder="Qual impacto este projeto trará para a instituição?&#10;Quais os principais resultados esperados?"
                                />
                            </div>
                        </>
                    )}
                </div>

                {/* Rodapé / Ações */}
                <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-white">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-8 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-200 transition-all active:scale-95"
                    >
                        {mode === 'PROJETO' ? 'Criar Projeto' : 'Salvar Item'}
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(content, document.body);
}
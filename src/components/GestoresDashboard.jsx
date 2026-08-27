// src/components/GestoresDashboard.jsx
import React, { useState } from 'react';
import { Users, Search, Plus, MapPin, Building2, User, Phone, Mail, MessageCircle, RefreshCw, ChevronDown, ChevronUp, X, Edit2, Archive } from 'lucide-react';

export default function GestoresDashboard() {
    const HOSPITAIS_EBSERH = [
        { regiao: "Centro-Oeste", uf: "DF", sigla: "HUB-UnB", nome_unidade: "Hospital Universitário de Brasília" },
        { regiao: "Centro-Oeste", uf: "GO", sigla: "HC-UFG", nome_unidade: "Hospital das Clínicas de Goiânia" },
        { regiao: "Centro-Oeste", uf: "MS", sigla: "HU-UFGD", nome_unidade: "Hospital Universitário Grande Dourados" },
        { regiao: "Centro-Oeste", uf: "MS", sigla: "HUMAP-UFMS", nome_unidade: "Hospital Universitário Maria Aparecida Pedrossian" },
        { regiao: "Centro-Oeste", uf: "MT", sigla: "HUJM-UFMT", nome_unidade: "Hospital Universitário Júlio Müller" },
        { regiao: "Norte", uf: "TO", sigla: "HDT-UFT", nome_unidade: "Hospital de Doenças Tropicais" },
        { regiao: "Norte", uf: "AP", sigla: "HU-Unifap", nome_unidade: "Hospital Universitário da UNIFAP" },
        { regiao: "Norte", uf: "AM", sigla: "HUGV-Ufam", nome_unidade: "Hospital Universitário Getúlio Vargas" },
        { regiao: "Norte", uf: "PA", sigla: "CHU-UFPA", nome_unidade: "Complexo Hospitalar da UFC (HUJBB/HUBFS)" },
        { regiao: "Sudeste", uf: "MG", sigla: "HC-UFTM", nome_unidade: "Hospital de Clinicas do Triângulo Mineiro" },
        { regiao: "Sudeste", uf: "ES", sigla: "HUCAM-UFES", nome_unidade: "Hospital Universitário Cassiano Antonio de Moraes" },
        { regiao: "Sudeste", uf: "SP", sigla: "HU-UFSCar", nome_unidade: "Hospital Escola de São Carlos" },
        { regiao: "Sudeste", uf: "MG", sigla: "HU-UFJF", nome_unidade: "Hospital Universitário de Juiz de Fora" },
        { regiao: "Sudeste", uf: "MG", sigla: "HCU-UFU", nome_unidade: "Hospital das Clínicas de Uberlândia" },
        { regiao: "Sudeste", uf: "RJ", sigla: "HUGG-UNIRIO", nome_unidade: "Hospital Universitário Gaffrée e Guinle" },
        { regiao: "Sudeste", uf: "RJ", sigla: "HUAP-UFF", nome_unidade: "Hospital Universitário Antonio Pedro" },
        { regiao: "Sudeste", uf: "MG", sigla: "HC-UFMG", nome_unidade: "Hospital de Clínicas de Minas Gerais" },
        { regiao: "Sul", uf: "PR", sigla: "CHC-UFPR", nome_unidade: "Complexo do Hospital de Clínicas" },
        { regiao: "Sul", uf: "RS", sigla: "HU-FURG", nome_unidade: "Hospital Universitário Dr. Miguel Riet Correa Júnior" },
        { regiao: "Sul", uf: "RS", sigla: "HE-UFPel", nome_unidade: "Hospital Escola de Pelotas" },
        { regiao: "Sul", uf: "SC", sigla: "HU-UFSC", nome_unidade: "Hospital Universitário Polydoro Ernani de São Thiago" },
        { regiao: "Sul", uf: "RS", sigla: "HUSM-UFSM", nome_unidade: "Hospital Universitário de Santa Maria" },
        { regiao: "Nordeste", uf: "MA", sigla: "HU-UFMA", nome_unidade: "Hospital Universitário do Maranhão" },
        { regiao: "Nordeste", uf: "PI", sigla: "HU-UFPI", nome_unidade: "Hospital Universitário do Piauí" },
        { regiao: "Nordeste", uf: "RN", sigla: "MEJC-UFRN", nome_unidade: "Maternidade Escola Januário Cicco" },
        { regiao: "Nordeste", uf: "RN", sigla: "HUOL-UFRN", nome_unidade: "Hospital Universitário Onofre Lopes" },
        { regiao: "Nordeste", uf: "RN", sigla: "HUAB-UFRN", nome_unidade: "Hospital Universitário Ana Bezerra" },
        { regiao: "Nordeste", uf: "SE", sigla: "HUL-UFS", nome_unidade: "Hospital Universitário de Lagarto" },
        { regiao: "Nordeste", uf: "SE", sigla: "HU-UFS", nome_unidade: "Hospital Universitário de Sergipe" },
        { regiao: "Nordeste", uf: "CE", sigla: "CH-UFC", nome_unidade: "Complexo Hospitalar da UFC (HUWC/MEAC)" },
        { regiao: "Nordeste", uf: "BA", sigla: "HUPES-UFBA", nome_unidade: "Hospital Universitário Prof. Edgard Santos" },
        { regiao: "Nordeste", uf: "BA", sigla: "MCO-UFBA", nome_unidade: "Maternidade Climério de Oliveira" },
        { regiao: "Nordeste", uf: "PE", sigla: "HC-UFPE", nome_unidade: "Hospital das Clínicas de Pernambuco" },
        { regiao: "Nordeste", uf: "PE", sigla: "HU-Univasf", nome_unidade: "Hospital de Ensino da UNIVASF" },
        { regiao: "Nordeste", uf: "PB", sigla: "HUAC-UFCG", nome_unidade: "Hospital Universitário Alcides Carneiro" },
        { regiao: "Nordeste", uf: "PB", sigla: "HUJB-UFCG", nome_unidade: "Hospital Universitário Julio Bandeira" },
        { regiao: "Nordeste", uf: "PB", sigla: "HULW-UFPB", nome_unidade: "Hospital Universitário Lauro Wanderley" },
        { regiao: "Nordeste", uf: "AL", sigla: "HUPAA-UFAL", nome_unidade: "Hospital Universitário Prof. Alberto Antunes" }
    ];


    const [searchTerm, setSearchTerm] = useState('');
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [isSubstitutoOpen, setIsSubstitutoOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const [gestores, setGestores] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    React.useEffect(() => {
        fetch(`http://${window.location.hostname}:3001/api/gestores`)
            .then(res => res.json())
            .then(data => {
                setGestores(data);
                setIsLoading(false);
            })
            .catch(err => {
                console.error('Erro ao buscar gestores:', err);
                setIsLoading(false);
            });
    }, []);

    const initialFormState = { 
        sigla: '', unidade: '', uf: '', regiao: '', 
        gestor: '', telefone: '', email: '',
        substitutoNome: '', substitutoTelefone: '', substitutoEmail: ''
    };
    const [formData, setFormData] = useState(initialFormState);

    const formatPhone = (val) => {
        if (!val) return '';
        const v = val.replace(/\D/g, '');
        if (v.length <= 2) return v;
        if (v.length <= 6) return `(${v.slice(0, 2)}) 9${v.slice(2)}`;
        return `(${v.slice(0, 2)}) 9${v.slice(3, 7)}-${v.slice(7, 11)}`;
    };

    const handleSiglaChange = (e) => {
        const selectedSigla = e.target.value;
        const hospitalInfo = HOSPITAIS_EBSERH.find(h => h.sigla === selectedSigla);
        
        if (hospitalInfo) {
            setFormData(prev => ({
                ...prev,
                sigla: hospitalInfo.sigla,
                unidade: hospitalInfo.nome_unidade,
                uf: hospitalInfo.uf,
                regiao: hospitalInfo.regiao
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                sigla: selectedSigla
            }));
        }
    };

    const filteredGestores = (gestores || []).filter(g => 
        (g.sigla || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (g.uf || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (g.chefe_titular || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (g.nome_unidade || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleEdit = (g) => {
        setFormData({
            sigla: g.sigla || '',
            unidade: g.nome_unidade || '',
            uf: g.uf || '',
            regiao: g.regiao || '',
            gestor: g.chefe_titular || '',
            telefone: formatPhone(g.celular_titular || ''),
            email: g.email_titular || '',
            substitutoNome: g.chefe_substituto || '',
            substitutoTelefone: formatPhone(g.celular_substituto || ''),
            substitutoEmail: g.email_substituto || ''
        });
        setIsEditMode(true);
        setIsDrawerOpen(true);
        if (g.chefe_substituto && g.chefe_substituto !== 'Ainda não possui substituto') {
            setIsSubstitutoOpen(true);
        } else {
            setIsSubstitutoOpen(false);
        }
    };

    const handleInactivate = async (sigla) => {
        if (!window.confirm(`Deseja realmente inativar este gestor (${sigla})? Ele deixará de ser o ponto de contacto principal desta unidade.`)) {
            return;
        }

        try {
            const response = await fetch(`http://${window.location.hostname}:3001/api/gestores/${sigla}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'Inativo' })
            });

            if (!response.ok) {
                const errorData = await response.json();
                alert(`Erro ao inativar: ${errorData.error || response.statusText}`);
                return;
            }

            setGestores(prev => 
                prev.map(g => g.sigla === sigla ? { ...g, status: 'Inativo' } : g)
            );
        } catch (error) {
            console.error('Erro ao inativar gestor:', error);
            alert('Erro de conexão ao inativar gestor.');
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        
        const payload = {
            sigla: formData.sigla,
            nome_unidade: formData.unidade,
            uf: formData.uf,
            regiao: formData.regiao,
            chefe_titular: formData.gestor,
            celular_titular: formData.telefone,
            email_titular: formData.email,
            chefe_substituto: formData.substitutoNome,
            celular_substituto: formData.substitutoTelefone,
            email_substituto: formData.substitutoEmail
        };

        try {
            const response = await fetch(`http://${window.location.hostname}:3001/api/gestores`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Falha ao salvar gestor:', errorData.error || response.statusText);
                alert(`Erro ao salvar: ${errorData.error || 'Verifique os logs.'}`);
                setIsSaving(false);
                return;
            }

            setGestores(prev => {
                const updated = prev.filter(g => g.sigla !== payload.sigla);
                const existing = prev.find(g => g.sigla === payload.sigla);
                const finalRecord = { ...payload, status: existing ? existing.status : 'Ativo' };
                return [...updated, finalRecord].sort((a, b) => a.sigla.localeCompare(b.sigla));
            });
            
            closeDrawer();
        } catch (error) {
            console.error('Erro de conexão ao salvar gestor:', error);
            alert('Erro de conexão com o servidor. Verifique o console.');
        } finally {
            setIsSaving(false);
        }
    };

    const openCreateDrawer = () => {
        setFormData(initialFormState);
        setIsEditMode(false);
        setIsDrawerOpen(true);
        setIsSubstitutoOpen(false);
    };

    const closeDrawer = () => {
        setIsDrawerOpen(false);
        setTimeout(() => {
            setFormData(initialFormState);
            setIsEditMode(false);
            setIsSubstitutoOpen(false);
        }, 300);
    };

    return (
        <div className="flex h-full w-full bg-slate-50 dark:bg-[#121212] overflow-hidden">
            <div className="flex-1 flex flex-col p-8">
                
                {/* Header Section */}
                <div className="flex justify-between items-end mb-8 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-200/50 dark:border-emerald-700/50">
                            <Users className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Gestores de TI</h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium tracking-wide">Rede Ebserh • Pontos Focais de Tecnologia nas Unidades</p>
                        </div>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex justify-between items-center mb-6">
                    <div className="relative w-80">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Buscar por Sigla, UF ou Nome..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#111827]/70 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all shadow-sm"
                        />
                    </div>
                    
                    <button 
                        onClick={openCreateDrawer}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 border border-emerald-500/20"
                    >
                        <Plus className="w-4 h-4" /> Cadastrar Novo Gestor
                    </button>
                </div>

                {/* Tabela de Dados (Datagrid) */}
                <div className="flex-1 overflow-hidden bg-white/50 dark:bg-[#111827]/70 backdrop-blur-xl border border-slate-200 dark:border-slate-800/80 rounded-2xl flex flex-col shadow-sm">
                    {/* Cabeçalho da Tabela */}
                    <div className="flex items-center px-6 py-4 border-b border-slate-200 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/30">
                        <div className="w-[12%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2">Sigla / UF</div>
                        <div className="w-[28%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2">Unidade Hospitalar</div>
                        <div className="w-[20%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2">Nome do Gestor</div>
                        <div className="w-[15%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2">Contato</div>
                        <div className="flex-1 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2">E-mail</div>
                        <div className="w-[10%] text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2 text-right">Ações</div>
                    </div>

                    {/* Linhas da Tabela */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {filteredGestores.map((g) => {
                            const isInativo = g.status === 'Inativo';
                            return (
                                <div key={g.sigla} className={`flex items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${isInativo ? 'opacity-60 bg-slate-50/30 dark:bg-slate-900/30' : ''}`}>
                                    <div className="w-[12%] px-2 flex flex-col justify-center gap-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-black text-slate-800 dark:text-slate-200 text-sm tracking-tight">{g.sigla}</span>
                                            <span className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">{g.uf}</span>
                                        </div>
                                        {isInativo && (
                                            <span className="inline-block w-fit bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border border-red-200 dark:border-red-800">Inativo</span>
                                        )}
                                    </div>
                                    
                                    <div className="w-[28%] px-2 flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
                                        <span className="text-sm font-bold text-slate-600 dark:text-slate-300 truncate" title={g.nome_unidade}>{g.nome_unidade || 'N/A'}</span>
                                    </div>
                                    
                                    <div className="w-[20%] px-2 flex flex-col justify-center">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${isInativo ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'}`}>
                                                <User className="w-3 h-3" />
                                            </div>
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate" title={g.chefe_titular}>{g.chefe_titular || 'N/A'}</span>
                                        </div>
                                        {g.chefe_substituto && g.chefe_substituto !== 'Ainda não possui substituto' && (
                                            <div className="flex items-center gap-2 mt-1 pl-7">
                                                <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">Substituto: {g.chefe_substituto}</span>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="w-[15%] px-2 flex items-center gap-2">
                                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 font-mono tracking-tighter truncate">
                                            {g.celular_titular || '-'}
                                        </span>
                                        {g.celular_titular && !isInativo && (
                                            <a 
                                                href={`https://wa.me/${(g.celular_titular || '').replace(/\D/g, '')}`} 
                                                target="_blank" 
                                                rel="noreferrer"
                                                className="p-1.5 bg-green-50 hover:bg-green-100 text-green-600 dark:bg-green-900/20 dark:hover:bg-green-900/40 dark:text-green-400 rounded-lg transition-colors border border-green-200 dark:border-green-800/50"
                                                title="Chamar no WhatsApp"
                                            >
                                                <MessageCircle className="w-3.5 h-3.5" />
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex-1 px-2 flex items-center gap-2 text-slate-500 dark:text-slate-400">
                                        {g.email_titular ? (
                                            <>
                                                <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                                                <a href={`mailto:${g.email_titular}`} className="text-sm hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors truncate" title={g.email_titular}>
                                                    {g.email_titular}
                                                </a>
                                            </>
                                        ) : (
                                            <span className="text-sm italic opacity-50">Não informado</span>
                                        )}
                                    </div>

                                    {/* Ações */}
                                    <div className="w-[10%] px-2 flex items-center justify-end gap-1">
                                        <button 
                                            onClick={() => handleEdit(g)}
                                            className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                                            title="Editar Gestor"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        {!isInativo && (
                                            <button 
                                                onClick={() => handleInactivate(g.sigla)}
                                                className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                                title="Inativar Gestor"
                                            >
                                                <Archive className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        {isLoading && (
                            <div className="p-8 text-center flex flex-col items-center justify-center text-slate-400">
                                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                                <span className="text-sm font-bold tracking-wide">Carregando gestores...</span>
                            </div>
                        )}
                        {!isLoading && filteredGestores.length === 0 && (
                            <div className="p-8 text-center text-slate-400 text-sm font-bold tracking-wide">
                                Nenhum gestor encontrado com os critérios de busca.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Drawer Overlay */}
            {isDrawerOpen && (
                <div 
                    className="fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-sm transition-opacity" 
                    onClick={closeDrawer}
                />
            )}

            {/* Drawer Panel */}
            <div className={`fixed inset-y-0 right-0 z-[210] w-[480px] bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 transform transition-transform duration-300 ease-in-out flex flex-col ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                {/* Drawer Header */}
                <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex justify-between items-center shrink-0">
                    <div>
                        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                            {isEditMode ? 'Editar Gestor de TI' : 'Cadastro de Gestor de TI'} 
                        </h3>
                        {formData.sigla && <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1 block">- {formData.sigla}</span>}
                    </div>
                    <button onClick={closeDrawer} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                {/* Drawer Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                    <form id="gestor-form" onSubmit={handleSave} className="space-y-8">
                        
                        {/* Seção 1: Dados da Unidade */}
                        <section className="space-y-4">
                            <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                                <Building2 className="w-4 h-4 text-emerald-500" /> 1. Dados da Unidade
                            </h4>
                            <div className="flex gap-4">
                                <div className="w-1/3">
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Sigla *</label>
                                    <select 
                                        required 
                                        value={formData.sigla} 
                                        onChange={handleSiglaChange} 
                                        disabled={isEditMode}
                                        className={`w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors ${isEditMode ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    >
                                        <option value="" disabled>Selecione a Unidade</option>
                                        {HOSPITAIS_EBSERH.map(hu => (
                                            <option key={hu.sigla} value={hu.sigla}>
                                                {hu.sigla}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="w-1/3">
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">UF *</label>
                                    <input required value={formData.uf} onChange={(e) => setFormData({...formData, uf: e.target.value.toUpperCase()})} maxLength={2} type="text" placeholder="DF" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors uppercase" />
                                </div>
                                <div className="w-1/3">
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Região</label>
                                    <input value={formData.regiao} onChange={(e) => setFormData({...formData, regiao: e.target.value})} type="text" placeholder="Centro-Oeste" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Nome da Unidade *</label>
                                <input required value={formData.unidade} onChange={(e) => setFormData({...formData, unidade: e.target.value})} type="text" placeholder="Hospital Universitário de Brasília" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors" />
                            </div>
                        </section>

                        {/* Seção 2: Gestor Titular */}
                        <section className="space-y-4">
                            <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                                <User className="w-4 h-4 text-emerald-500" /> 2. Gestor Titular
                            </h4>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Nome Completo *</label>
                                <input required value={formData.gestor} onChange={(e) => setFormData({...formData, gestor: e.target.value})} type="text" placeholder="Nome do titular" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors" />
                            </div>
                            <div className="flex gap-4">
                                <div className="w-1/2">
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Telefone</label>
                                    <input value={formData.telefone} onChange={(e) => setFormData({...formData, telefone: formatPhone(e.target.value)})} type="text" placeholder="(XX) 9XXXX-XXXX" maxLength={15} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors" />
                                </div>
                                <div className="w-1/2">
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">E-mail Corporativo</label>
                                    <input value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} type="email" placeholder="nome@ebserh.gov.br" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors" />
                                </div>
                            </div>
                        </section>

                        {/* Seção 3: Gestor Substituto */}
                        <section className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                            <button 
                                type="button"
                                onClick={() => setIsSubstitutoOpen(!isSubstitutoOpen)}
                                className="w-full flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                    <Users className="w-4 h-4 text-emerald-500" /> 3. Dados do Substituto
                                </h4>
                                {isSubstitutoOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                            </button>
                            
                            {isSubstitutoOpen && (
                                <div className="p-4 space-y-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Nome do Substituto</label>
                                        <input value={formData.substitutoNome} onChange={(e) => setFormData({...formData, substitutoNome: e.target.value})} type="text" placeholder="Nome do substituto" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors" />
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="w-1/2">
                                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Telefone</label>
                                            <input value={formData.substitutoTelefone} onChange={(e) => setFormData({...formData, substitutoTelefone: formatPhone(e.target.value)})} type="text" placeholder="(XX) 9XXXX-XXXX" maxLength={15} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors" />
                                        </div>
                                        <div className="w-1/2">
                                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">E-mail Corporativo</label>
                                            <input value={formData.substitutoEmail} onChange={(e) => setFormData({...formData, substitutoEmail: e.target.value})} type="email" placeholder="nome@ebserh.gov.br" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500 transition-colors" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </section>

                    </form>
                </div>
                
                {/* Drawer Footer */}
                <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-end gap-3 shrink-0">
                    <button type="button" onClick={closeDrawer} className="px-6 py-2.5 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                        Cancelar
                    </button>
                    <button 
                        type="submit" 
                        form="gestor-form"
                        disabled={isSaving}
                        className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95"
                    >
                        {isSaving ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <RefreshCw className="w-4 h-4" />
                        )}
                        {isSaving ? 'Sincronizando...' : 'Salvar Alterações'}
                    </button>
                </div>
            </div>
        </div>
    );
}

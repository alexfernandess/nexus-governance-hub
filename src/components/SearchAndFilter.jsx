import React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { ListFilter, ArrowUpDown } from 'lucide-react';

export function SearchAndFilter({
    activeProject,
    allTags = [],
    selectedTags = [],
    setSelectedTags,
    sortConfig,
    setSortConfig,
    searchTerm = '',
    setSearchTerm
}) {
    const activeCount = selectedTags.length;

    // Lógica de Multi-Select (Toggle)
    const toggleTag = (tag) => {
        if (typeof setSelectedTags !== 'function') return;
        setSelectedTags((prev) => {
            const current = Array.isArray(prev) ? prev : [];
            return current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag];
        });
    };

    const clearFilters = () => {
        if (typeof setSelectedTags === 'function') {
            setSelectedTags([]);
        }
    };

    const isSorted = sortConfig && sortConfig.key === 'aging';

    return (
        <div className="relative w-full max-w-lg">
            <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm && setSearchTerm(e.target.value)}
                placeholder="Buscar Projeto, Item de Trabalho..."
                className="w-full pl-4 pr-24 py-2 border border-gray-300 rounded-full outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
            />

            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {/* Popover de Ordenação por Aging */}
                <Popover.Root>
                    <Popover.Trigger asChild>
                        <button
                            className={`p-1.5 rounded-full flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                isSorted
                                    ? 'bg-blue-600 text-white shadow'
                                    : 'text-gray-500 hover:bg-gray-100'
                            }`}
                            aria-label="Ordenar por aging"
                            title="Ordenar por Aging"
                        >
                            <ArrowUpDown className="w-4 h-4" />
                            {isSorted && (
                                <span className="absolute top-0 right-0 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
                            )}
                        </button>
                    </Popover.Trigger>

                    <Popover.Portal>
                        <Popover.Content
                            className="z-50 w-60 p-4 mt-2 bg-white rounded-lg shadow-xl border border-gray-100 outline-none"
                            align="end"
                            sideOffset={5}
                        >
                            <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
                                <span className="text-sm font-semibold text-gray-700">Ordenar por Aging</span>
                                {isSorted && (
                                    <button
                                        onClick={() => setSortConfig && setSortConfig(null)}
                                        className="text-xs text-rose-600 hover:text-rose-800 font-medium focus:outline-none"
                                    >
                                        Limpar
                                    </button>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <button
                                    onClick={() => setSortConfig && setSortConfig({ key: 'aging', direction: 'asc' })}
                                    className={`w-full text-left px-3 py-2 text-xs rounded-md font-medium transition-colors ${
                                        isSorted && sortConfig.direction === 'asc'
                                            ? 'bg-blue-50 text-blue-700 font-bold'
                                            : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    Mais Antigos Primeiro (Aging Alto)
                                </button>
                                <button
                                    onClick={() => setSortConfig && setSortConfig({ key: 'aging', direction: 'desc' })}
                                    className={`w-full text-left px-3 py-2 text-xs rounded-md font-medium transition-colors ${
                                        isSorted && sortConfig.direction === 'desc'
                                            ? 'bg-blue-50 text-blue-700 font-bold'
                                            : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    Mais Recentes Primeiro (Aging Baixo)
                                </button>
                            </div>

                            <Popover.Arrow className="fill-white" />
                        </Popover.Content>
                    </Popover.Portal>
                </Popover.Root>

                {/* O Filtro só existe se houver um projeto ativo */}
                {activeProject && (
                    <Popover.Root>
                        {/* Trigger: O botão de filtro embutido no input */}
                        <Popover.Trigger asChild>
                            <button
                                className="p-1.5 hover:bg-gray-100 rounded-full flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 relative"
                                aria-label="Filtrar por tags"
                            >
                                <ListFilter className="w-4 h-4 text-gray-500" />

                                {/* Badge visual de Filtro Ativo */}
                                {activeCount > 0 && (
                                    <span className="absolute top-0 right-0 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" />
                                )}
                            </button>
                        </Popover.Trigger>

                        {/* Portal: Garante que o menu sobreponha qualquer coluna do Kanban */}
                        <Popover.Portal>
                            <Popover.Content
                                className="z-50 w-64 p-4 mt-2 bg-white rounded-lg shadow-xl border border-gray-100 outline-none"
                                align="end"
                                sideOffset={5}
                            >
                                <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
                                    <span className="text-sm font-semibold text-gray-700">Filtrar por Tag</span>
                                    {activeCount > 0 && (
                                        <button
                                            onClick={clearFilters}
                                            className="text-xs text-blue-600 hover:text-blue-800 font-medium focus:outline-none"
                                        >
                                            Limpar tudo
                                        </button>
                                    )}
                                </div>

                                <div className="max-h-60 overflow-y-auto space-y-2">
                                    {allTags.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-4">Nenhuma tag encontrada.</p>
                                    ) : (
                                        allTags.map((tag) => (
                                            <label
                                                key={tag}
                                                className="flex items-center space-x-3 cursor-pointer group p-1.5 hover:bg-gray-50 rounded transition-colors"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedTags.includes(tag)}
                                                    onChange={() => toggleTag(tag)}
                                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                                                />
                                                <span className="text-sm text-gray-700 group-hover:text-gray-900">{tag}</span>
                                            </label>
                                        ))
                                    )}
                                </div>

                                {/* Uma setinha estética apontando para o botão */}
                                <Popover.Arrow className="fill-white" />
                            </Popover.Content>
                        </Popover.Portal>
                    </Popover.Root>
                )}
            </div>
        </div>
    );
}

export default SearchAndFilter;
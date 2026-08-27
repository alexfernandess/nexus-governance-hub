// src/utils/colors.js

/**
 * Gera uma cor dinâmica e harmoniosa baseada no texto da tag.
 * @param {string} text 
 * @returns {string} Tailwind classes para background, texto e borda.
 */
export const getTagColor = (text) => {
    const colors = [
        'bg-blue-50 text-blue-600 border-blue-100',
        'bg-purple-50 text-purple-600 border-purple-100',
        'bg-emerald-50 text-emerald-600 border-emerald-100',
        'bg-amber-50 text-amber-600 border-amber-100',
        'bg-rose-50 text-rose-600 border-rose-100',
        'bg-indigo-50 text-indigo-600 border-indigo-100',
        'bg-cyan-50 text-cyan-600 border-cyan-100'
    ];
    
    if (!text) return colors[0];
    
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
        hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const index = Math.abs(hash) % colors.length;
    return colors[index];
};

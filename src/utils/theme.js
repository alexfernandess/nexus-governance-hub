// src/utils/constants.js

/**
 * Cores e estilos para prioridades
 */
export const priorityStyles = {
    'CRÍTICA': {
        badge: 'text-red-700 bg-red-50 border border-red-200',
        leftBorder: 'border-l-4 border-l-red-500',
    },
    'ALTA': {
        badge: 'text-orange-700 bg-orange-50 border border-orange-200',
        leftBorder: 'border-l-4 border-l-orange-500',
    },
    'MÉDIA': {
        badge: 'text-blue-700 bg-blue-50 border border-blue-200',
        leftBorder: 'border-l-4 border-l-transparent hover:border-l-blue-300',
    },
    'BAIXA': {
        badge: 'text-slate-600 bg-slate-50 border border-slate-200',
        leftBorder: 'border-l-4 border-l-transparent hover:border-l-slate-300',
    },
    'DEFAULT': {
        badge: 'text-gray-600 bg-gray-50 border border-gray-200',
        leftBorder: 'border-l-4 border-l-transparent',
    }
};
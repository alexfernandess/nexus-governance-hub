// src/utils/timeUtils.js

/**
 * Calcula a quinzena (Sprint) atual com base na data de hoje.
 * @returns {Object} { id: number, label: string, start: string, end: string, daysRemaining: number }
 */
export const getCurrentSprint = () => {
    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth(); // 0-11
    const year = today.getFullYear();

    // Determinar se estamos na 1ª ou 2ª quinzena (1-15 ou 16-fim)
    const isFirstHalf = day <= 15;
    const sprintNumber = (month * 2) + (isFirstHalf ? 1 : 2);
    
    const startDate = isFirstHalf ? new Date(year, month, 1) : new Date(year, month, 16);
    const endDate = isFirstHalf ? new Date(year, month, 15) : new Date(year, month + 1, 0);

    const diffTime = Math.abs(endDate - today);
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const options = { day: '2-digit', month: 'short' };
    const label = `Sprint ${String(sprintNumber).padStart(2, '0')}: ${startDate.toLocaleDateString('pt-BR', options)} a ${endDate.toLocaleDateString('pt-BR', options)}`;

    return {
        id: sprintNumber,
        label,
        daysRemaining
    };
};

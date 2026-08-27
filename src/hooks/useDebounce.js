import { useState, useEffect } from 'react';

/**
 * Hook para debouncing de valores (atrasa a propagação da mudança)
 * @param {any} value - O valor a ser monitorado
 * @param {number} delay - O tempo de espera em ms
 * @returns {any} - O valor após o delay
 */
export default function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

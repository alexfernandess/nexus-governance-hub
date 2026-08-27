/**
 * Utilitários para tratamento e normalização de dados do HU-Project
 */

/**
 * Normaliza um objeto de card vindo do banco de dados (SQLite)
 * Garante que campos salvos como JSON Strings sejam convertidos em Arrays/Objetos
 */
export const normalizeCard = (card) => {
    if (!card) return null;

    const cleanText = (text) => typeof text === 'string' ? text.replace(/##/g, '').trim() : text;

    const parseField = (field) => {
        if (!field) return [];
        let parsed = field;
        if (!Array.isArray(field)) {
            try {
                parsed = JSON.parse(field);
            } catch (e) {
                console.warn("Falha ao parsear campo JSON:", field, e);
                parsed = [];
            }
        }
        return Array.isArray(parsed) ? parsed.map(cleanText) : [];
    };

    const parseChecklist = (field) => {
        if (!field) return [];
        let parsed = field;
        if (typeof field === 'string') {
            try {
                parsed = JSON.parse(field);
            } catch (e) {
                return [{ text: String(field), done: false, id: Date.now() }];
            }
        }
        if (!Array.isArray(parsed)) {
            return [{ text: String(parsed), done: false, id: Date.now() }];
        }
        return parsed.map((item, idx) => {
            if (typeof item === 'string') {
                return { text: cleanText(item), done: false, id: Date.now() + idx };
            }
            if (item && typeof item === 'object') {
                return {
                    text: cleanText(item.text || ''),
                    done: !!item.done,
                    id: item.id || (Date.now() + idx)
                };
            }
            return item;
        });
    };

    return {
        ...card,
        title: cleanText(card.title || 'S/ Título'),
        tags: parseField(card.tags),
        productOwners: parseField(card.productOwners),
        assignees: parseField(card.assignees || card.assignee),
        acceptanceCriteria: parseChecklist(card.acceptanceCriteria || card.dod),
        dod: parseChecklist(card.dod || card.acceptanceCriteria),
        age: parseInt(card.age) || 0,
        complexity: card.complexity || card.storyPoints || '-'
    };
};

/**
 * Normaliza toda a estrutura de dados (kanban)
 */
export const normalizeKanbanData = (data) => {
    const normalized = {};
    Object.keys(data).forEach(projKey => {
        const project = data[projKey];
        normalized[projKey] = {
            ...project,
            columns: project.columns.map(col => ({
                ...col,
                cards: col.cards.map(normalizeCard)
            }))
        };
    });
    return normalized;
};

import { useState } from 'react';

export const useChatAssistant = (user, metrics, allCards) => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Olá! Sou o seu Assistente de Governança. Posso analisar os indicadores ou ajudar no refinamento das suas demandas. Como posso ajudar hoje?' }
    ]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSendMessage = async (textToSend) => {
        if (!textToSend.trim()) return;

        const newMessages = [...messages, { role: 'user', content: textToSend }];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            // MOCK INTERCEPTOR: Generative UI
            const idMatch = textToSend.match(/\d+/);
            const isAddCriterion = /critério/i.test(textToSend);
            const textMatch = textToSend.match(/"([^"]+)"/);

            if (idMatch && isAddCriterion) {
                const targetCardId = idMatch[0];
                const actionData = textMatch
                    ? [{ title: textMatch[1], completed: true }]
                    : [
                        { title: 'O componente deve deslizar suavemente da esquerda ao invés de usar position: fixed', completed: false },
                        { title: 'A largura da gaveta deve ser padronizada (w-[320px]) para harmonia visual', completed: false },
                        { title: 'Deve conter um campo de busca local case-insensitive focado no backlog', completed: false }
                    ];

                setTimeout(() => {
                    setMessages(prev => [...prev, {
                        role: 'assistant',
                        content: `Analisei a demanda #${targetCardId}. Aqui estão os critérios de aceite focados em UX e usabilidade. Clique no botão abaixo para inseri-los no card.`,
                        action: {
                            type: 'ADD_CA',
                            targetCardId: targetCardId,
                            data: actionData
                        }
                    }]);
                    setIsLoading(false);
                }, 1000);
                return;
            }

            // Setup timeout manual usando a AbortController API
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s limite

            // Extrair os itens atrasados (gargalos) do board
            let stalledItems = [];
            if (allCards && allCards.length > 0) {
                stalledItems = allCards
                    .filter(c => c._columnId !== 'concluido' && c._columnId !== 'backlog')
                    .sort((a, b) => (b.age || 0) - (a.age || 0))
                    .slice(0, 10)
                    .map(item => ({ id: item.id, title: item.title, age: item.age, assignee: item.assignees?.join(', ') }));
            }

            const extendedContext = {
                ...metrics,
                nome: user?.name,
                telefone: user?.email,
                stalledItems: stalledItems
            };

            const API_URL = `http://${window.location.hostname}:3001`;
            const payload = { prompt: textToSend, context: extendedContext };

            const response = await fetch(`${API_URL}/ai/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            if (!response.ok) throw new Error('Falha HTTP do Cérebro Central');

            const data = await response.json();

            if (data?.reply) {
                setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
            } else {
                throw new Error('Payload da IA vazio ou inválido');
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                setMessages(prev => [...prev, { role: 'assistant', content: 'Ops, ocorreu um TimeOut. A transcrição foi longa demais para processar a tempo.' }]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: 'Ops, tive um problema ao me conectar com o cérebro central. ' + (error.message || 'Erro de rede desconhecido.') }]);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return { messages, isLoading, handleSendMessage };
};
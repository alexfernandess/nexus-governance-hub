# 03. Hardness e Resiliência (Arquitetura e Sustentação)

## Visão Geral
Este documento estabelece as diretrizes de estabilidade, arquitetura e mitigação de débito técnico do HU-PROJECT. O foco principal é garantir que a aplicação escale com segurança, mantendo a integridade dos dados, a fluidez da interface e a resiliência operacional do painel Kanban sob diferentes cargas de uso.

## 1. Persistência de Dados e Concorrência
O painel lida com movimentações de estado sensíveis no fluxo de portfólio. A arquitetura de persistência deve assegurar:
*   **Acesso Simultâneo (SQLite / Banco de Dados):** Implementação de estratégias seguras de controle de concorrência (como *lock* de escrita temporário ou controle de transações) para evitar a corrupção de dados quando múltiplos cards ou alertas forem atualizados na mesma fração de tempo.
*   **Integridade Referencial:** Garantir que o relacionamento estrutural das tags (ex: Governança, Backend, Arquitetura, Expertise Visual) e as métricas de Critérios de Aceite permaneçam consistentes, blindando o sistema contra perdas de dados em exclusões em cascata.

## 2. Tratamento de Erros e Fallbacks (Error Handling)
O sistema precisa se comunicar de forma transparente com o usuário perante instabilidades. O nível de *Hardness* exige que:
*   **Resiliência em Mudanças de Status:** Se a gravação no banco de dados falhar durante o movimento de um card de uma coluna para outra, a interface deve reverter a ação visualmente (efeito elástico) e emitir um alerta imediato, sem travar a tela silenciosamente.
*   **Mecanismos de Retry:** Implementação de tentativas automáticas para requisições que falharem por picos de latência antes de notificar o usuário.
*   **Logs Estruturados:** Registro padronizado de erros operacionais para facilitar o diagnóstico de falhas no motor de alertas e nas integrações de IA.

## 3. Performance e Otimização de Interface (UI)
*   **Gestão de Estado Eficiente:** Otimizar a árvore de componentes da interface para que a abertura da Gaveta de Backlog ou o disparo de alertas visuais não causem re-renderizações desnecessárias em colunas que não sofreram alteração.
*   **Lazy Loading e Paginação:** Limitar o carregamento inicial de itens em colunas muito volumosas (como a coluna "CONCLUÍDO"), buscando os dados no backend progressivamente para economizar recursos de processamento e memória.

## 4. Governança de Código e Débito Técnico
*   **Isolamento de Domínios:** Manter a lógica de *Skills* de IA e o motor de alertas (CRUD) estritamente desacoplados da lógica central de movimentação do Kanban. Uma falha no gerador de Critérios de Aceite não pode impedir o time de atualizar o status de uma tarefa.
*   **Mitigação Contínua:** Estabelecer que tarefas de refatoração, ajuste de largura de cards e melhorias de infraestrutura sejam devidamente mapeadas no fluxo, evitando o envelhecimento da base de código.
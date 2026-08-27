# 01. Escopo e Objetivos do HU-PROJECT

## Visão Geral
O HU-PROJECT é um painel de gestão de portfólio focado em governança digital e controle visual através do modelo Kanban (Flight Level 3), potencializado por Inteligência Artificial. Seu escopo central é garantir rastreabilidade, apoiar o fluxo de trabalho diário e atuar como um copiloto inteligente para a equipe, auxiliando na qualidade técnica e na sinalização de demandas.

## Objetivos Core (Aumentados por IA)
1. **Visibilidade de Portfólio (Flight Level 3):** Fornecer um panorama claro e em tempo real do estágio de cada demanda, conectando a estratégia de alto nível à execução técnica.
2. **Copiloto de Qualidade (Critérios de Aceite):** Utilizar modelos de IA para sugerir, refinar e validar automaticamente os Critérios de Aceite (CA) dos cards, garantindo que nenhuma tarefa crítica avance sem a cobertura adequada.
3. **Gestão Preditiva e Alertas Inteligentes:** Monitorar o fluxo de tarefas para acionar gatilhos de alerta contextuais (ex: dependências bloqueadas, tempo excessivo em uma coluna, anomalias no WIP).
4. **Governança Automatizada:** Auxiliar na classificação de demandas, sugerindo tags de arquitetura, governança ou tecnologias (ex: SQLite, Java) com base na descrição do escopo inserido.

## Princípios da Inteligência Artificial no Sistema
* **Human-in-the-loop:** A IA atua como uma conselheira e aceleradora. A aprovação de mudanças de status, a aceitação final dos critérios gerados e as decisões críticas permanecem sob controle humano.
* **Foco em Produtividade:** Reduzir a carga cognitiva da equipe na escrita de documentações repetitivas e no setup inicial de tarefas complexas.

## Limites do Escopo (O que o sistema NÃO faz)
* [ ] Tomada de decisão autônoma sobre a prioridade de deploy em produção.
* [ ] Execução de código ou alterações diretas na infraestrutura sem validação humana.

## Governança de Status e Terminologia
* **Escopo:** Fase de definição, onde a IA pode auxiliar a estruturar a demanda e gerar os primeiros drafts de requisitos.
* **Documentação (Docs):** Artefatos técnicos e regras de negócio. Pode incluir resumos gerados dinamicamente para facilitar a leitura técnica.
* **Backlog Sprint:** Fila de trabalho refinada, com os critérios de aceite validados, pronta para desenvolvimento.
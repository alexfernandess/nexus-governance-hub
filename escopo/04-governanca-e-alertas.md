# 04. Governança e Motor de Alertas

## Visão Geral
Este documento estabelece as políticas explícitas de fluxo do HU-PROJECT e define as regras de negócio que alimentam o Motor de Alertas. O objetivo é garantir que a gestão do portfólio (Flight Level 3) seja proativa, sinalizando gargalos, quebras de qualidade e desvios de SLA antes que impactem as entregas.

## 1. Políticas Explícitas do Kanban
As regras inegociáveis para a movimentação de cards no painel:
* **Critérios de Aceite (CA):** Um item não pode transitar para as colunas de "Homologação" ou "Concluído" sem que 100% dos seus Critérios de Aceite estejam validados e marcados.
* **Limites de WIP (Work in Progress):** O sistema deve respeitar a capacidade de absorção do time. O limite máximo de itens simultâneos deve ser configurado por coluna (ex: máximo de 3 itens em "Em Desenvolvimento").
* **Tag Obrigatória:** Todo card saindo da coluna de "Escopo" para o "Backlog Sprint" deve conter ao menos uma tag de domínio (ex: Governança, Arquitetura, Backend, Expertise Visual).

## 2. Motor de Alertas e Gatilhos (Regras para o CRUD)
O sistema contará com um módulo (CRUD) para que a gestão configure alertas dinâmicos. Os gatilhos base baseiam-se em três pilares:

### A. Alertas Baseados em Tempo (SLA / Lead Time)
* **Gatilho de Estagnação:** Disparar um alerta visual (ícone/cor de advertência) se um card permanecer na mesma coluna por um tempo superior ao limite configurado (ex: 5 dias em "Em Análise").
* **Gatilho de Envelhecimento (Aging):** Sinalizar itens no Backlog que estão sem movimentação ou refinamento há mais de 30 dias.

### B. Alertas de Qualidade e Governança
* **Alerta de Débito Técnico:** Acionado quando um card é forçado a avançar sem o cumprimento total dos Critérios de Aceite (exige justificativa registrada).
* **Alerta de Dependência:** Sinalização crítica (geralmente em vermelho) indicando que o item atual está bloqueado por outro card pendente.

### C. Alertas de Carga (WIP Limit)
* **Estouro de WIP:** Se uma coluna atingir seu limite máximo de itens, a interface deve alertar visualmente a restrição (ex: colorindo o contador da coluna), desincentivando o time a "empurrar" novas tarefas para aquele estágio.

## 3. Governança Aumentada por IA
A Inteligência Artificial atuará de forma consultiva no motor de alertas:
* **Previsão de Gargalos:** A IA analisará o fluxo (Lead Time e Cycle Time histórico) para alertar preventivamente se a coluna atual tem alta probabilidade de se tornar um gargalo na sprint atual.
* **Auditoria de Escopo:** A IA emitirá um "Alerta de Ambiguidade" caso detecte que os Critérios de Aceite definidos em um card estão vagos demais ou não condizem com a descrição técnica da tarefa, sugerindo refinamentos antes do desenvolvimento iniciar.
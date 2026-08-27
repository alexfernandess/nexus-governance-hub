# 02. Skills e Capacidades do HU-PROJECT

## Visão Geral
Este documento mapeia as habilidades centrais (Skills) do sistema. As capacidades estão divididas entre o motor de governança visual e as assistências baseadas em Inteligência Artificial, garantindo que a aplicação atue tanto como um painel de controle rigoroso quanto como um facilitador do dia a dia da equipe.

## 1. Skills de Governança e Fluxo (Core)
Estas são as capacidades essenciais de gestão de portfólio e operação do painel Kanban.

* **Gestão de Gaveta de Backlog:** Capacidade de renderizar e gerenciar itens não iniciados em um painel lateral dinâmico (offcanvas), otimizando o espaço da tela principal.
* **Motor de Critérios de Aceite (CA):** Sistema de checklist com barra de progresso embutida nos cards, bloqueando ou alertando transições de fase caso a qualidade mínima não seja atingida.
* **Governança de Tags:** Capacidade de classificar e filtrar visualmente os itens por domínio (Ex: Arquitetura, Backend, Governança, Expertise Visual).
* **Persistência e Acesso Simultâneo:** Habilidade do sistema de gerenciar múltiplas leituras e escritas seguras de estado utilizando bancos estruturados (como SQLite), garantindo integridade dos dados durante transições de status.

## 2. Skills Aumentadas por IA (Copiloto)
Módulos onde a Inteligência Artificial atua para reduzir a carga cognitiva, acelerar o preenchimento e manter a padronização técnica.

* **Assistente de Refinamento (UX/UI & Escopo):** Skill que analisa títulos e breves descrições inseridas na coluna "Escopo" e sugere detalhamentos automáticos para o corpo do card.
* **Gerador Preditivo de Critérios de Aceitação:** Capacidade de ler a descrição de uma *Feature* ou *História* e sugerir uma lista de Critérios de Aceite (CA) técnicos e de negócio.
* **Classificador Automático de Contexto:** Ao criar um card, a IA sugere automaticamente as tags pertinentes (ex: se o texto fala de banco de dados, sugere "Backend" e "Arquitetura").
* **Sintetizador de Documentação:** Skill para ler longas threads de comentários ou anexos em um card e gerar um resumo gerencial (TL;DR) focado em bloqueios e próximos passos.

* **Gerador Preditivo de Critérios de Aceitação:** Capacidade de ler a descrição de uma Feature ou História e sugerir uma lista de Critérios de Aceite (CA) técnicos e de negócio.
  * **Restrição de Comportamento:** O assistente NÃO deve incluir critérios de "cobertura de testes automatizados" (unitários, integração ou E2E) na geração padrão. O foco deve ser estrito em regras de negócio e Expertise Visual, a menos que o escopo exija automação explicitamente.

## 3. Skills de Monitoramento e Alertas
* **Rastreador de Gargalos (WIP Limits):** Capacidade de monitorar colunas (como "Em Homologação") e disparar indicativos visuais quando o limite de trabalho em progresso é estourado.
* **Sinalização de Inatividade:** Skill que altera a interface de cards que não sofrem atualizações há "X" dias, mudando cores ou adicionando ícones de alerta para forçar a revisão do time.

## 4. Skills de Navegação e Visualização (Layout Modernizado)

Capacidades focadas na experiência do usuário e na organização espacial da aplicação, garantindo que a informação seja acessível sem poluição visual.

* **Navegação por Painel de Atividades (Activity Bar):** Habilidade de alternar entre diferentes visões do sistema (Menu Principal, Gaveta de Backlog e Configurações) através de uma barra de navegação vertical minimalista, otimizando o uso do espaço horizontal do layout.
* **Layout "Off-Canvas":** Capacidade de sobrepor painéis laterais (como o Backlog) ao quadro principal (Kanban). Isso permite consultar ou editar informações contextuais sem perder o estado ou a posição atual do tabuleiro.
* **Visualização Híbrida (Kanban + Lista):** Flexibilidade para alternar a visualização de um mesmo conjunto de dados entre o formato de quadro (Kanban) e o formato de lista (List View). Isso é essencial para facilitar a gestão de grandes volumes de itens ou para análises mais detalhadas e ordenadas.

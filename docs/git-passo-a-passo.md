# Passo a Passo: Enviando Código para o Git

Este documento descreve os comandos básicos necessários para adicionar, commitar e enviar suas alterações para o repositório remoto do Git.

## 1. Verificar o Status das Alterações
Antes de mais nada, é uma boa prática verificar quais arquivos foram modificados, adicionados ou excluídos.
```bash
git status
```

## 2. Adicionar as Alterações (Staging)
Para informar ao Git quais arquivos modificados você deseja incluir no seu próximo commit.

Para adicionar **todos** os arquivos modificados de uma vez:
```bash
git add .
```

Se quiser adicionar um arquivo específico:
```bash
git add nome-do-arquivo.extensao
```

## 3. Criar o Commit
O commit é como tirar uma "foto" do estado atual do seu código. É obrigatório incluir uma mensagem curta descrevendo o que foi feito.
```bash
git commit -m "Sua mensagem descritiva do que foi alterado"
```
*Dica: Seja claro na mensagem, como "feat: adiciona componente de header" ou "fix: corrige bug de layout no formulário".*

## 4. Enviar para o Repositório Remoto (Push)
Após fazer o commit das alterações localmente, você precisa enviá-las para o repositório remoto (como GitHub, GitLab, etc.), para que outras pessoas (ou para que fique salvo na nuvem) tenham acesso.
```bash
git push
```

*Nota: Se for a primeira vez fazendo push de uma branch nova, o Git pode pedir para você rodar `git push --set-upstream origin nome-da-branch`.*

---
**Resumo Rápido (O mais utilizado no dia a dia):**
```bash
git add .
git commit -m "mensagem da alteração"
git push
```

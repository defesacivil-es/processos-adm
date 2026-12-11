# Design: tipo de processo e conclusão automática

**Data:** 2026-12-11
**Status:** Aprovado pelo usuário em 2026-12-11

## Intenção
Adicionar o tipo de processo à aba `ACOMPANHAMENTO` da planilha `ACOMPANHAMENTO_PROCESSOS`, orientar a conclusão documental pela situação `CONCLUIDO` e manter o painel local coerente com os dados publicados.

## Objetivos
- Inserir `Tipo de Processo` na coluna I, entre `PROCESSO E-DOCS` e `AUTUAÇÃO`.
- Aplicar lista suspensa estrita com `ADESÃO EM ATA`, `PARTICIPE EM ATA`, `DISPENSA` e `LICITAÇÃO`.
- Quando a situação de uma linha for definida como `CONCLUIDO`, marcar seus cinco checkboxes documentais, totalizando 100%.
- Completar também os checkboxes das linhas já `CONCLUIDO`.
- Atualizar o painel para ler o CSV após a mudança de coluna e apresentar, pesquisar e filtrar por tipo.
- Revisar a interface e a lógica, sem publicar ou enviar ao GitHub.

## Fora de escopo
- Transformar o painel em editor da planilha.
- Desmarcar etapas quando uma situação concluída for alterada para outro valor.
- Enviar mudanças para o GitHub sem aprovação explícita posterior.

## Abordagens consideradas
1. **Fórmulas nas etapas:** propagam a conclusão automaticamente, mas tornam os checkboxes dependentes de fórmula e impedem a marcação manual independente.
2. **Gatilho Apps Script na planilha (escolhida):** reage à edição da situação e marca as etapas como valores booleanos, mantendo os checkboxes editáveis. A lógica de edição fica na planilha, fonte de verdade.

## Decisões e chamadas de implementação
- Inserir uma coluna física antes de `AUTUAÇÃO`, preservando valores, fórmulas, caixas de seleção, validações e estilos existentes.
- Usar comparação de situação sem distinção de caixa/acentos no gatilho e na atualização em lote das linhas legadas.
- Não desmarcar etapas ao mudar a situação depois, pois essa reversão não foi solicitada.
- Atualizar o leitor do CSV por cabeçalhos, reduzindo a fragilidade dos índices fixos; ainda validar o esquema esperado antes de renderizar.
- Exibir o tipo como campo textual na tabela, disponibilizar busca e filtro, manter navegação horizontal existente em telas estreitas e corrigir escopos dos cabeçalhos de tabela e o rótulo de progresso médio.
- O painel continua somente leitura; os cinco marcadores e o progresso decorrem dos valores da planilha.

## Restrições e pré-condições
- Edição da planilha requer que a conta Google conectada `felipeb.goncalves@gmail.com` tenha papel Editor. O usuário informou que o Editor atual é `defesacivil.es199@gmail.com` e pode conceder acesso à conta conectada.
- A aba tem 68 linhas e 19 colunas antes da mudança; checkboxes ocupam as cinco colunas imediatamente antes de `SITUAÇÃO`.
- A página lê uma publicação CSV da aba `ACOMPANHAMENTO`; a nova coluna desloca os dados posteriores em uma posição.

## Verificação
- Relê cabeçalhos, validação, fórmulas, checkboxes e dados deslocados após a inserção.
- Confirma as quatro opções da lista suspensa e que linhas `CONCLUIDO` têm cinco valores booleanos verdadeiros.
- Confirma que status diferentes não foram alterados e que fórmulas de `AUTUAÇÃO` continuam corretas.
- Verifica no código/localmente parsing, pesquisa, filtro, progresso, acessibilidade e layout responsivo; não publica no GitHub.

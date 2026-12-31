# Melhorias de UX: análise do guia de micro-interações

Análise do "Checklist de boas práticas de micro-interações e animações" aplicada ao Seu Neco. Documento de planejamento: **nenhuma alteração foi feita no código**. Cada melhoria precisa de aprovação antes de ser implementada.

Critério: só entra o que ajuda o público de 35 a 65 anos a entender o app e a usá-lo sem esforço. Animação não é objetivo em si. Clareza vem antes de movimento.

## Resumo por seção do guia

| Seção do guia | Situação no app | Ação |
|---|---|---|
| 1. Confirmação de ações | Parcial. Favorito troca o texto ("Salvar" → "Salvo") e o coração fica vermelho, mas sem transição nem pulso. | **Melhorar** (prioridade alta) |
| 2. Expansão de cartões | Receita abre em tela cheia, sem relação visual com o cartão. | **Opcional** (prioridade média) |
| 3. Troca de ícones e estados | O coração muda de forma instantânea (corte seco). | **Melhorar**, junto com a seção 1 |
| 4. Limite de listas e rolagem | Lista carrega as 350 receitas de uma vez (sem paginação). Não há fim de lista a sinalizar. | **Não aplicável** agora |
| 5. Entrada de imagens | Receitas não têm imagens. | **Não aplicável** |
| 6. Janelas e modais | Fundo escurecido com desfoque já existe. Modais têm `role="dialog"`. Falta animação de entrada e devolver o foco ao fechar. | **Verificar e ajustar** (prioridade média) |
| 7. Frequência e intensidade | Transições já são curtas (200 ms). | **Manter**. Não adicionar animações chamativas |
| 8. Tamanho e posição dos controles | Botões de 48 a 56 px. Barra inferior com 52 px. | **Atende**. Manter |
| 9. Quantidade de opções (Hick) | Tela "Mais" já é dividida em seções (Módulos e Guias, Minha Conta, Minha Assinatura, Painel administrador, Aparência, Suporte e Termos). | **Revisão de ordem** (prioridade baixa). Ver correção abaixo |
| 10. Velocidade de resposta | Favorito responde na hora (estado local). Há indicador de carregamento. | **Atende**. Manter |
| 11. Acessibilidade e movimento reduzido | Não existe `prefers-reduced-motion` no código. | **Corrigir** (prioridade alta, simples) |
| 12. Revisão final | Usar este documento como checklist antes de cada publicação. | Recomendado |

## Melhorias propostas, em ordem de prioridade

### Status de implementação (14/12/2026)
- Itens 1 e 2: **implementados**, aguardando teste no preview.
- Item 3: **sem mudança de código**. Ver correção abaixo.

### 1. Respeitar movimento reduzido (seção 11)
- **Problema:** o app não verifica a preferência de movimento reduzido do aparelho. Pessoas sensíveis a movimento recebem todas as transições.
- **Proposta:** regra global em `src/index.css` que reduz transições e animações quando o aparelho pede movimento reduzido.
- **Custo:** baixo. Uma regra CSS.

### 2. Confirmação visual do favorito (seções 1 e 3)
- **Problema:** salvar uma receita muda o coração e o texto, mas sem transição. A confirmação é fraca para quem usa o app com menos familiaridade.
- **Proposta:** transição de 150 a 200 ms no preenchimento do coração e um pulso curto ao salvar. Desativado com movimento reduzido (item 1).
- **Custo:** baixo. Ajuste em `RecipeCard.tsx` e `RecipeDetail.tsx`.

### 3. Organizar a tela "Mais" (seção 9)
> **Correção (14/12/2026):** a análise inicial dizia que a tela tinha 16 botões em lista única. Isso estava errado. A tela já é dividida em seções com títulos. A única mudança que faria sentido é a ordem: "Minha Assinatura" aparece depois de cinco cards de guias. Subir "Minha Assinatura" para perto do topo depende de decisão sua. Não foi alterado.

- **Problema:** 16 botões em lista única aumentam o tempo para encontrar a ação certa.
- **Proposta:** agrupar em seções (por exemplo: Conta e assinatura, Guias e ferramentas, Aparência, Suporte e legal). Destacar as duas ou três ações mais usadas. Nenhuma função é removida.
- **Custo:** médio. Reorganização de `MoreView.tsx`, sem mudança de regra de negócio.
- **Precisa de decisão:** quais ações devem ficar em destaque.

### 4. Verificar foco e entrada dos modais (seção 6)
- **Problema:** os modais escurecem o fundo, mas não há animação de entrada consistente e não está garantido que o foco volta ao botão de origem ao fechar.
- **Proposta:** verificar os modais um a um. Entrada curta (até 200 ms) e foco devolvido ao fechar.
- **Custo:** médio, porque são 8 componentes.

### 5. Transição do cartão para a receita (seção 2) — opcional
- **Problema:** abrir uma receita troca a tela inteira, sem continuidade visual.
- **Proposta:** transição simples de 200 ms (aparecer com deslize vertical). Evitar efeitos mais complexos.
- **Custo:** baixo a médio. Pode ser deixado para depois.

## Não implementar (por enquanto)

- **Efeito elástico no fim da lista (seção 4):** a lista não tem fim visível porque carrega tudo de uma vez. O elástico de rolagem já vem do sistema operacional em toques.
- **Animações de imagens (seção 5):** as receitas não têm imagens.
- **Animações chamativas (seção 7):** o público do app não precisa delas. Cada movimento a mais tira atenção do conteúdo.

## Pontos que dependem de decisão antes de implementar

1. **Prévia de receitas:** 300 das 350 receitas estão marcadas como `is_preview` no banco. Antes de qualquer tela de prévia ou de mudança na tela "Mais", é preciso entender essa marcação. Pode ser um erro de cadastro ou uma intenção de produto.
2. **Ações em destaque na tela "Mais":** quais duas ou três ações devem aparecer no topo.
3. **Cartão para receita (item 5):** fazer ou não.

## Como medir depois

- Quantas pessoas salvam pelo menos uma receita (usando o estado dos favoritos).
- Quantas chegam à tela de planos a partir da tela "Mais".
- Tempo até a primeira receita aberta, em teste com pessoas da faixa de 35 a 65 anos.
- Verificação com movimento reduzido ativado no aparelho.

## Ordem sugerida de implementação

1. Movimento reduzido (item 1).
2. Confirmação do favorito (item 2).
3. Organização da tela "Mais" (item 3), depois de decidir as ações em destaque.
4. Modais (item 4).
5. Transição do cartão (item 5), se fizer sentido depois dos testes.

## Sugestões de UI/UX levantadas em 15/12/2026 (aguardando aprovação)

Pelo print da aba Mais, em ordem de prioridade:

1. **Contraste nos cards de guias (prioridade alta).** Os cards "Guia de Medidas Caseiras" (gradiente laranja claro) e "Calendário de 30 Dias" (cinza claro) têm texto branco ou claro sobre fundo claro. Trechos como "Tabela de conversão simples..." e "Grade simples com receitas sugeridas..." ficam difíceis de ler, e os selos ("Fonte Grande", "Grade de 30 Dias") também. Para o público de 35 a 65 anos, é o ponto mais importante. Proposta: escurecer o gradiente desses cards ou usar texto escuro sobre fundo claro. Conferir o contraste com uma ferramenta antes de aprovar.
2. **Altura dos cards de guias (prioridade média).** Os cinco cards ocupam várias telas. Uma versão mais compacta (título e descrição em uma linha menor) faria a tela Mais caber melhor. Só se o contraste for resolvido primeiro.
3. **Estado da assinatura visível no topo (prioridade baixa).** A seção Minha Assinatura já mostra "Sem assinatura". Se a pessoa for assinante, um selo "Ativa até dd/mm" no topo da tela facilitaria a leitura. Depende de decisão de produto.

Nenhuma dessas sugestões foi implementada.

## Status das sugestões de 15/12/2026 (aprovadas)
1. Contraste dos cards de guias: **implementado** (gradientes com cores válidas; contraste calculado entre 6,8:1 e 18:1).
2. Altura dos cards: **implementado** (componente `GuideCard` compacto).
3. Status da assinatura no topo: **implementado** (card unificado "Minha Conta" no topo da aba, com status e plano).
Unificação de "Minha Conta" e "Minha Assinatura": **implementado**.

## Status consolidado (15/12/2026)
- Movimento reduzido: implementado (commit `6ad30d5`).
- Confirmação do favorito: implementada (commit `6ad30d5`).
- Ordem da aba Mais: implementada (commit `70b723e`).
- Conta e assinatura unificadas, guias compactos e contraste: implementados (commit `7fbb98e`).
- Botão de login da paywall pela lei de Fitts: implementado (commit `a139f4c`).
- Pendências de UX: validar tudo no preview. Foco e entrada dos modais (prioridade média) e transição do cartão para a receita (opcional) ainda não foram feitos.

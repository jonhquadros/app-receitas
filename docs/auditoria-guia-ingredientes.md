# Auditoria do Guia de Ingredientes (para aprovação)

Auditoria feita em 30/12/2026 sobre a tabela `ingredient_guide` (246 itens ativos) e sobre os campos de atenção das receitas. **Nenhum texto foi alterado.**

## 1. Erro de digitação citado
- "SUCO DE MELÂNCIA COM CENOURA E LIMÃO" (receita com acento indevido). A forma correta usada no restante do app é **MELANCIA**.
- Proposta: corrigir esse título. É o único caso encontrado com esse acento.

## 2. Duplicidades
- **Nome igual, ignorando acento e maiúsculas (2 casos):**
  - "Pariparoba / Capeba"
  - "Nó-de-cachorro / Raiz"
  - Proposta: revisar cada par e unir ou diferenciar o nome.
- **Mesma espécie em partes diferentes (cerca de 20 espécies):** exemplos: Manga (fruto e folha), Maracujá (folha e casca), Gengibre (fresco e seco), Tomate (fruto e folha).
  - Não são duplicidade real se as partes forem usadas de forma diferente. Proposta: manter, mas padronizar o nome, por exemplo "Gengibre (raiz fresca)" e "Gengibre (em pó)".
- **Mesma espécie com nomes diferentes (ex.: Lippia alba, com três nomes populares):** proposta: escolher um nome principal e citar os outros como "também conhecida como".
- **Nomes em caixa alta:** 67 de 246. Proposta: exibir em caixa normal, como já fazemos nos títulos das receitas. O banco não muda.

## 3. Dicas e avisos repetidos
- Dicas das receitas (`recipe_tips`): 486 dicas, 485 textos diferentes. **Quase não há repetição.**
- Avisos de atenção das receitas (`atencao`): 470 textos, 427 diferentes.
- Cuidados do guia (`cuidados`): 246 textos, 242 diferentes.
- "Quem deve ter atenção" do guia: 243 textos, 215 diferentes.
- **Proposta:** não reduzir os avisos de segurança. Apenas padronizar textos idênticos. Remover aviso para diminuir repetição pode diminuir a segurança do usuário.

## 4. Ponto de atenção: frases com tom de promessa (decisão necessária)
- 22 de 246 itens do guia usam verbos de efeito no campo "como utilizar" (alivia, trata, cura, combate, desintoxica, previne, elimina, recupera).
- Exemplos reais:
  - Palma-christi (folhas): "para alívio de inchaços, contusões e dores articulares". Ao mesmo tempo, o campo "cuidados" diz "NUNCA INGERIR".
  - Romã (casca): "para o alívio de desconfortos na garganta".
- Além do tom, há itens com **planta de uso externo e planta com cuidados fortes**. Recomendo revisão por farmacêutico ou profissional de saúde antes de manter esses textos.
- **Proposta de linguagem** (a aprovar): "tradicionalmente usado para..." no lugar de "alivia", "trata" e "cura"; manter todos os avisos.

## 5. Consultas usadas
```sql
-- nomes iguais ignorando acento
select lower(translate(nome_popular,'ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç','AAAAEEIOOOUCaaaaeeiooouc')) chave, count(*)
from public.ingredient_guide group by 1 having count(*)>1;

-- verbos de efeito em "como utilizar"
select count(*) from public.ingredient_guide
where como_utilizar ~* '(alivi|trat|cura|combat|desintoxic|previn|elimin|recuper)';

-- ocorrências de melancia
select titulo from public.recipes where titulo ~* 'melanc|melânc';
```

## 6. Decisões necessárias
1. Corrigir "MELÂNCIA" para "MELANCIA" no título da receita? (sim/não)
2. Exibir nomes do guia em caixa normal? (sim/não)
3. Unir os nomes iguais ignorando acento (Pariparoba, Nó-de-cachorro)? Revisar caso a caso?
4. Padronizar as partes da mesma espécie (ex.: "Gengibre (raiz fresca)")? (sim/não)
5. Aprovar a linguagem "tradicionalmente usado para" no lugar de verbos de efeito?
6. Quem revisa os 22 itens com verbos de efeito e as plantas de uso externo ou com cuidados fortes? Você tem um profissional de saúde ou farmacêutico disponível?

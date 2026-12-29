# Revisão de títulos e textos das receitas (para aprovação)

Auditoria feita em 29/12/2026 sobre as 370 receitas do banco (`public.recipes`). **Nenhum texto foi alterado.** Este documento lista o que foi encontrado e a proposta, para aprovação antes de qualquer mudança.

## 1. Títulos em caixa alta
- 290 de 370 títulos estão em caixa alta (ex.: "CHÁ DE CAMOMILA COM MAÇÃ E CANELA").
- Proposta: **mudar só a exibição**, sem alterar o banco. O app mostra o título em caixa normal (primeira letra maiúscula e o restante minúsculo, mantendo siglas e nomes próprios). Os dados continuam como estão.
- Consulta para conferir: `select count(*) filter (where titulo = upper(titulo)) from public.recipes;`

## 2. Palavras de saúde citadas no pedido
| Termo | Onde aparece | Ação proposta |
|---|---|---|
| "emagrecimento" | Não encontrado nas receitas | Nenhuma |
| "controle glicêmico" | Não encontrado. Aparece só em avisos de segurança (ex.: receita 73, 154, 246, 360) | Manter os avisos |
| "detox" | Descrição do card da categoria Sucos, na Início (`HomeView.tsx`, linha 68) | Trocar por "Sucos naturais e refrescantes cheios de vida" |

## 3. Frases de uso tradicional com possível tom de promessa
Contagem por palavra no campo `uso_tradicional`:
- **"alivia"**: cerca de 50 receitas. Ex.: receitas 16, 19, 30, 51, 102, 233, 259, 260.
- **"trata / tratamento"**: cerca de 15 receitas. Ex.: receitas 127, 162, 172, 180, 183, 184, 185, 186, 187, 192, 194, 195, 197, 198.
- **"cura"**: 4 receitas. Ex.: receitas 65, 182, 205.
- **"combate"**: 5 receitas. Ex.: receitas 85, 282, 284, 306, 313.
- **"desintoxica"**: 3 receitas. Ex.: receitas 63, 167, 178.
- **"previne"**: 1 receita. Receita 196.

Proposta de troca (linguagem de uso tradicional, sem promessa):
- "alivia" → "é tradicionalmente usado para aliviar" (ou "costuma ser usado para")
- "trata / tratamento" → "é tradicionalmente usado em" / "faz parte de"
- "cura" → "tradicionalmente lembrado por"
- "combate" → "costuma ser lembrado por"
- "desintoxica" → "costuma ser lembrado por" / retirar
- "previne" → "tradicionalmente associado a"

Essa troca depende de revisão de cada frase. Recomendo revisar com você em lotes (por exemplo, 20 receitas por vez).

## 4. Avisos de segurança ("atenção")
Os avisos sobre diabetes, medicamentos e outras condições **devem ser mantidos**. Não são promessas: orientam quem deve procurar um profissional antes de consumir.

## 5. Como conferir
```sql
-- títulos em caixa alta
select count(*) filter (where titulo = upper(titulo)) as caixa_alta, count(*) as total from public.recipes;

-- frases de promessa em uso tradicional
select numero, titulo, uso_tradicional from public.recipes
where uso_tradicional ~* '(\mcura\M|\mtrata\M|tratamento|alivia|combate|desintoxic|previne)'
order by numero;
```

## Decisões necessárias
1. Aprovar a exibição do título em caixa normal (sem alterar o banco).
2. Aprovar a troca de "detox" no card de Sucos.
3. Aprovar a proposta de linguagem para "alivia", "trata", "cura", "combate", "desintoxica" e "previne", e como revisar (lotes de 20).

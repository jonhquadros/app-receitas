# Status das correções do fluxo de compra

Documento de acompanhamento das correções pedidas no teste do fluxo de compra (26–27/12/2026). Atualizado em 28/12/2026, commit `0147545`.

Legenda: **Feito** (no commit e validado pelo cliente) · **Parcial** · **Pendente** (aguarda item do cliente ou próxima etapa).

## P0 — antes de anunciar/vender

| # | Item | Status | Observação |
|---|------|--------|------------|
| 1 | Cadastro leva direto ao pagamento do plano escolhido | **Feito** (validado) | Passo a passo no topo do pagamento aplicado (commit `90cad1f`), pendente de teste. |
| 2 | Reduzir campos do pagamento Pix | **Feito** (pendente de teste) | Padrão Pix a cada renovação, sem endereço (validado). Nome pré-preenchido do perfil. O pagamento não tem campo de e-mail. CPF e celular com frase explicativa. |
| 3 | Explicar renovação e cancelamento na tela de pagar | **Feito** (pendente de teste) | Texto muda conforme a forma de Pix escolhida. Revisão jurídica junto com os termos. |
| 4 | Garantia de 7 dias visível antes de pagar | **Feito** (pendente de teste) | Na tela de planos e no modal de pagamento. |
| 5 | Erro de e-mail já cadastrado em português | **Parcial** | Mensagem traduzida. Falta o botão "Entrar com este e-mail". |
| 6 | Regra da senha antes de enviar | **Parcial** | Dica aparece no cadastro. Falta validação enquanto digita. |
| 7 | Botão de cadastro sem "grátis" | **Feito** (pendente de teste) | Botão "Criar minha conta" e plano com preço no topo do cadastro. |
| 8 | Conteúdo bloqueado não parece quebrado | **Feito** (validado) | Guias bloqueados abrem tela de bloqueio com "Ver planos". Sem receitas de amostra (decisão do cliente). Falta o aviso "Olá, [nome]..." no paywall logado. |
| 9 | Link público final, sem proteção da Vercel | **Pendente** | Configuração no Vercel, feita pelo cliente. |
| 10 | Consistência de preço e número de receitas | **Pendente** | Código correto: R$ 9,90, R$ 89,00 e 350 receitas. Conferir no preview. |

## P1 — na sequência

| # | Item | Status |
|---|------|--------|
| 11 | Convite de instalar o app só depois da compra | Pendente |
| 12 | Login não pode esconder o cadastro | **Feito** (pendente de teste) | Duas opções de mesmo peso, com o plano escolhido. |
| 13 | Suporte que não presume pagamento feito | **Parcial**: mensagem neutra no suporte da tela de planos (validado). Falta o link "Preciso de ajuda" dentro do modal de pagamento. |
| 14 | Explicar como o acesso é liberado após o Pix | Pendente |
| 15 | Minha Conta completa para assinante | Pendente (precisa de conta paga para testar) |
| 16 | Recuperação de senha e retorno de quem não pagou | **Parcial** | Quem volta logado sem pagar retoma o plano escolhido. Falta o e-mail de recuperação em português (configuração do Supabase). |
| 17 | Cartão de crédito além do Pix | Pendente (decisão de negócio) |

## P2 — polimento e diferenciação

| # | Item | Status |
|---|------|--------|
| 18 | Acessibilidade e leitura | Pendente |
| 19 | Busca que não se perde | Pendente |
| 20 | Fotos reais | Pendente |
| 21 | Compartilhar e suporte nomeados | Pendente |
| 22 | Avisos de cuidado mais visíveis | Pendente |

## Próximas etapas sugeridas

1. Item 1: passo a passo no topo do pagamento (aguarda aprovação do texto).
2. Item 3: texto de renovação e cancelamento por forma de Pix (aguarda aprovação).
3. Itens 2, 4, 5, 6 e 7: fechar as partes que faltam.
4. Itens 11 a 16 (P1).

## Critério de pronto para anunciar

Uma pessoa de 50 anos, sozinha no celular, abre o link público, entende a oferta, cria a conta, paga no Pix e abre a primeira receita sem chamar o suporte, e sabe quanto pagou, quando renova e como cancela.

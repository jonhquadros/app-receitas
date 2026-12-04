# Contexto do projeto — leitura inicial

Este arquivo existe para retomar o projeto em uma nova conversa sem perder o fio.
Atualizado em 27/11/2026, commit `e5309a5` (branch `pagamento-uvvipay`).

## O que é
App de receitas naturais, com paywall. Quem não assina não vê receitas (a prévia de 3 receitas ainda não foi implementada). Quem assina vê tudo. A prévia existe no banco, mas não aparece na tela.
Público de 35 a 65 anos: interface simples, texto grande, alto contraste, alvos de toque amplos.

## Onde está o código
- Repositório: `jonhquadros/app-receitas` (GitHub).
- Branch de trabalho e de produção prevista: `pagamento-uvvipay`. PR #3 aponta para `main`, ainda não mesclado.
- Front: Vercel, preview por branch.
- Backend: Supabase, projeto `alvmzypczzwzotjnvflc`.
- Pagamentos: UvviPay (painel e API em `api.uvvipay.com.br`).

## Como trabalhamos (importante)
- A integração do GitHub usada pelo assistente **não tem permissão de escrita** no repositório. Todas as alterações de código chegam em forma de **patch** gerado no assistente, baixado e aplicado pelo cmd do Windows com `git apply`.
- O assistente valida o patch numa árvore limpa antes de entregar.
- Funções do Supabase são publicadas pelo assistente, direto do código. Migrations são aplicadas pelo assistente, depois de autorização.
- Não existe ferramenta para apagar funções no Supabase. Isso é feito no painel.
- Sempre conferir o resultado de `git status` antes do commit. Não commitar `package-lock.json`.

## Estado atual (resumo)
- Assinatura via UvviPay: criação, webhook, trava contra assinatura duplicada, revogação em estorno/chargeback, cancelamento com pop-up de confirmação.
- Acesso: assinatura cancelada mantém acesso até `periodo_atual_fim`. Estorno/chargeback corta na hora. `past_due` corta na hora (sem carência).
- Formas de pagamento: Pix Automático e Pix a cada renovação. Cartão aparece desabilitado ("Em breve").
- Preços: mensal R$ 9,90, anual R$ 89,00 (no front e nos planos da UvviPay). **O plano mensal ainda pode estar com R$ 0,20 de teste** — conferir antes de produção.
- CI: job `frontend` (obrigatório) e `edge-functions-uvvipay` (não bloqueante). Ambos passaram no commit `e5309a5`.
- Stripe: removido do repositório. Funções antigas no Supabase respondem 410.

## Pendências críticas (ver docs/pendencias.md)
1. Pix da fatura não validado de ponta a ponta (teste com o código exato do modal).
2. Criação sem `grace_period_days` ainda não testada na UvviPay.
3. Cancelamento pelo app ainda não validado na tela.
4. Estorno e chargeback reais ainda não testados.
5. Definir se o job `edge-functions-uvvipay` vira obrigatório.
6. Termos, privacidade, direito de arrependimento e nota fiscal.

## Decisões já tomadas
Ver docs/decisoes.md. As principais:
- Sem carência: `past_due` corta acesso.
- Cancelamento mantém acesso até o fim do período pago.
- Uma linha de assinatura por usuário; trava impede segunda assinatura ativa.
- Pix Automático é a forma padrão; Pix a cada renovação também fica disponível.
- Quem não assina não vê nenhuma receita. A prévia (`is_preview`) existe no banco, mas o front não a carrega (decisão pendente: mostrar prévia ou não).
- Cartão fica desabilitado até nova decisão.

## Pontos de atenção para novas conversas
- O Pix de renovação só existe depois que a UvviPay envia `transaction.waiting_payment` com referência `charge-…`. Não há geração sob demanda.
- Transações sem referência `charge-…` não podem ser ligadas a uma assinatura depois (confirmado pelo suporte da UvviPay).
- Eventos de transação não trazem `event_id`; a deduplicação usa hash do corpo.
- Não há testes automatizados no front; os testes automatizados cobrem só o webhook.

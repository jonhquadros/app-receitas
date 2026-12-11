# Roteiro de testes de pagamento

Testes que dependem de pagamento real na UvviPay (não há modo de teste). Cada teste tem: passo a passo, o que verificar e o que enviar para o registro.

## Antes de começar
- Usar uma conta de teste **nova**, com e-mail que você controla.
- Testar no **preview** (não em produção).
- Valor real: plano mensal está em R$ 0,20 no teste. Confirmar o valor antes de produção.
- Anotar: data e hora (horário de Brasília), e-mail da conta, IDs da transação e da assinatura.

## Teste 1 — Pix da fatura (confirmação de ponta a ponta)
**Objetivo:** pagar o Pix da fatura exatamente como o app mostra e confirmar a ativação.

1. Criar assinatura com a conta de teste (plano mensal, forma Pix Automático ou Pix a cada renovação).
2. No modal, copiar o código Pix **exatamente** como aparece.
3. Pagar pelo app do banco usando esse código (não outro Pix).
4. Aguardar até 2 minutos.

**Verificar:**
- Tela do app: acesso liberado.
- Painel da UvviPay: transação aprovada, e a assinatura passa de "Aberta" para "Ativa".
- Log `subscription.activated` na função `uvvipay-webhook`.
- Linha em `subscriptions` com `status = active`.
- Linha em `renewal_charges` com o `transaction_id` pago (se for Pix a cada renovação).

**Se falhar:** registrar o horário, o tipo de Pix e os logs `transaction_unmapped`, `renewal_*` e `webhook_*`.

## Teste 2 — Cancelamento pelo app
**Objetivo:** cancelar pelo app e confirmar que o acesso continua até o fim do período pago.

1. Com a conta do Teste 1 (assinatura ativa), abrir **Mais → Minha assinatura**.
2. Tocar em cancelar. Conferir o pop-up: data do fim do acesso, texto e caixa de leitura.
3. Confirmar o cancelamento.

**Verificar:**
- Tela do app: acesso mantido e data exibida.
- Painel da UvviPay: assinatura cancelada.
- Log `subscription.cancelled`.
- Linha em `subscriptions` com `status = canceled` e `periodo_atual_fim` preservado.
- Depois da data de fim: o acesso deve cair sozinho.

## Teste 3 — Estorno
**Objetivo:** estornar um pagamento e confirmar o corte de acesso e o cancelamento na UvviPay.

**Atenção:** a UvviPay não aceita estorno abaixo do valor mínimo. Usar um valor acima do mínimo, ou testar só depois do lançamento com um valor maior.

1. Com a assinatura ativa de um pagamento aprovado, estornar pelo painel da UvviPay.
2. Aguardar até 2 minutos.

**Verificar:**
- Log `revocation_applied` com `cancelled: true`, ou `revocation_unmapped` se a transação não tiver referência de fatura (registrar o caso).
- Tela do app: acesso cortado na hora.
- Painel da UvviPay: assinatura cancelada.
- Linha em `subscriptions` com `status = canceled` e `periodo_atual_fim` igual ao horário do estorno.

## Teste 4 — Chargeback (opcional, só com cliente real)
Não testar com cartão de terceiros. Só acompanhar se acontecer, com os mesmos verificações do Teste 3.

## Registro
Enviar, para cada teste:
- resultado: passou, falhou ou parcial;
- horário, IDs, e-mail da conta de teste;
- print da tela e do painel, quando possível;
- trecho dos logs.

Com isso, o item correspondente em `pendencias.md` é marcado como concluído.

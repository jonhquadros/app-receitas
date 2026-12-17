# Assinatura UvviPay — fluxos, estados e regras

Este documento descreve o comportamento **implementado**. Quando algo depende de confirmação da UvviPay, está marcado como tal.

## 1. Planos e formas de pagamento
| Plano | Preço no app | Observação |
|---|---|---|
| Mensal | R$ 9,90 | Valor no plano da UvviPay deve bater (conferir antes de produção; ver pendências). |
| Anual | R$ 89,00 | Idem. |

| Forma | `pix_type` na UvviPay | Como funciona |
|---|---|---|
| Pix Automático (padrão) | `automatic` | Cliente autoriza uma vez; a UvviPay cobra sozinha a cada ciclo. Exige endereço completo. |
| Pix a cada renovação | `immediate` | A cada ciclo, a UvviPay gera um Pix novo, que chega pelo webhook. Não exige endereço. |
| Cartão | — | Desabilitado no modal ("Em breve"). Não funcional. |

## 2. Criação da assinatura
Função: `create-uvvipay-subscription` (ver [edge-functions.md](edge-functions.md)).

1. Usuário logado preenche dados no modal de pagamento.
2. Front chama a função com o token do usuário e um `client_request_id` (UUID).
3. A função valida tudo no servidor (CPF/CNPJ, CEP, UF, telefone, e-mail, UUID). Nenhum valor financeiro vem do cliente: o preço vem do plano configurado.
4. **Rate limit**: 5 tentativas por minuto por usuário.
5. **Trava**: se a assinatura atual do usuário está `active`, `trialing` ou `past_due`, responde 409. Não cria outra.
6. **Idempotência**: a mesma requisição (mesmo UUID e mesmos dados) devolve o mesmo resultado. Dados diferentes com o mesmo UUID respondem 409.
7. Cria o cliente na UvviPay (ou reaproveita `uvvipay_customer_id`) e a assinatura.
8. Grava a linha em `subscriptions` com status inicial (normalmente `incomplete`).
9. Devolve o QR Code e o copia e cola.

**A criação não libera acesso.** Só o webhook libera.

## 3. Confirmação do pagamento
Eventos chegam em `uvvipay-webhook`:

| Evento | O que o webhook faz |
|---|---|
| `subscription.activated` | status `active`, grava `periodo_atual_fim`. |
| `subscription.renewed` | status `active`, atualiza `periodo_atual_fim`. |
| `subscription.reactivated` | status `active`, atualiza `periodo_atual_fim`. |
| `subscription.past_due` | status `past_due` (sem acesso). |
| `subscription.cancelled` | status `canceled`. `periodo_atual_fim` **não muda**, então o acesso vai até o fim do período pago. |
| `subscription.completed` | status `canceled`. |
| `subscription.created`, `subscription.trial_started` | Não alteram status (evita desfazer uma ativação que chegou antes). |
| `transaction.waiting_payment` (com `charge-…`) | Grava a cobrança de renovação em `renewal_charges`, com o código Pix e a validade. |
| `transaction.paid` / `transaction.expired` (com `charge-…`) | Atualiza o status da cobrança de renovação. Não apaga o código Pix. |
| `transaction.refunded` / `transaction.chargedback` | Revoga o acesso (ver seção 6). |
| Demais `transaction.*` e eventos de disputa, submerchant | Aceitos com 200 e **não gravados**. |

### Transações sem `charge-…`
Pagamentos sem referência de fatura (por exemplo, uma venda avulsa de Pix) **não podem ser ligados a uma assinatura depois**. O suporte da UvviPay confirmou isso. O webhook registra o caso no log `transaction_unmapped`, com as chaves do payload, para diagnóstico.

### Deduplicação e reenvio
- Eventos de assinatura trazem `event_id`. Eventos de transação, pelo exemplo recebido, não trazem: a chave passa a ser o hash do corpo.
- Cada evento é reservado antes de ser processado (`uvvipay_webhook_events`).
  - Já concluído: responde 200 (a UvviPay para de reenviar).
  - Em andamento há menos de 2 minutos: responde 409 (a UvviPay tenta de novo).
  - Interrompido há mais de 2 minutos sem conclusão: é retomado.
- Se o processamento falha, a marca é removida e o webhook responde 500, para a UvviPay reenviar.
- O processamento só é marcado como concluído no fim (`processed_at`).

### Verificação de autenticidade
- Cabeçalho `X-UvviPay-Signature` = `sha256=` + HMAC-SHA256 de `timestamp.corpo`, com o secret do webhook.
- Cabeçalho `X-UvviPay-Timestamp` precisa estar a até 300 segundos do horário do servidor.
- Comparação em tempo constante. Sem assinatura válida: 401.

## 4. Estados da assinatura (`subscriptions.status`)
| Status | Acesso | Quando |
|---|---|---|
| `incomplete` | Não | Criada, aguardando primeiro pagamento. |
| `active` | Sim | Pagamento confirmado. |
| `trialing` | Sim | Período de teste (não usado hoje). |
| `past_due` | **Não** | Falha de cobrança. Sem carência (decisão). |
| `canceled` | Sim, **até** `periodo_atual_fim` | Cancelado pelo cliente. Acesso vai até o fim do período pago. |
| `canceled` com `periodo_atual_fim` no passado ou vazio | Não | Fim do acesso. |

Regra de acesso, idêntica no front (`hasAccess`) e no banco (`has_active_subscription`):
- `active`, `trialing` ou `canceled`, **e** `periodo_atual_fim` no futuro; ou
- `manual_override = true` com `active`/`trialing` (uso administrativo); ou
- usuário administrador.

## 5. Cancelamento pelo cliente
1. Em **Mais**, o cliente toca em cancelar.
2. Abre o pop-up de confirmação: explica a renovação interrompida, mostra a data até a qual o acesso continua, informa que voltar exige nova assinatura e pagamento, e pede a caixa de leitura.
3. "Confirmar cancelamento" só fica ativo com a caixa marcada.
4. Chama `cancel-uvvipay-subscription`, que pede o cancelamento à UvviPay.
5. O status final chega por `subscription.cancelled`. O acesso segue até `periodo_atual_fim`.

**Texto do pop-up:** a data vem de `periodo_atual_fim`. Se não houver período pago em aberto, o texto diz que o acesso não será liberado.

## 6. Estorno e chargeback
Função: `handleRevocation` dentro de `uvvipay-webhook`.

1. Só age se a transação tiver `charge-…` (senão, só registra no log).
2. Busca a assinatura pela fatura.
3. **Corta o acesso na hora**: status `canceled` e `periodo_atual_fim = agora`.
4. **Cancela a cobrança na UvviPay** (`POST /v1/subscriptions/{id}/cancel`). Isso também vale quando a linha não existe mais no banco (assinatura antiga substituída).
5. Falha de rede, 5xx ou 429 no cancelamento: pede reenvio. 4xx: registra e não repete.

**Não testado com evento real.** O último estorno de teste ficou abaixo do valor mínimo da UvviPay.

## 7. Renovação Pix a cada renovação
- O Pix da fatura só existe depois que a UvviPay envia `transaction.waiting_payment` com `charge-…`.
- **Não há geração de Pix sob demanda.** O front nunca cria cobrança; só mostra o que já está em `renewal_charges`.
- Validade: vem de `GET /v1/payments/{id}`, campo `pix.expiresAt`. A UvviPay informou 72 horas.
- No modal de renovação: se há Pix válido, mostra; se venceu, mostra "Pix venceu"; se não há cobrança recente, mostra "ainda não disponível".

**Pendente:** o fluxo de Pix a cada renovação ainda não foi validado de ponta a ponta. Ver [pendencias.md](pendencias.md).

## 8. Limites e custos conhecidos
- O webhook faz no máximo duas chamadas à UvviPay, com 8 segundos de timeout cada. A UvviPay desiste da entrega em 30 segundos.
- A criação da assinatura usa timeout de 20 segundos.

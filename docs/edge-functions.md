# Edge Functions (Supabase)

Projeto `alvmzypczzwzotjnvflc`. Código em `supabase/functions/`. Configuração publicada verificada em 27/11/2026.

## Funções em uso

### `create-uvvipay-subscription`
- **Para que serve:** cria cliente e assinatura na UvviPay e devolve o QR Code do primeiro Pix.
- **Versão publicada:** 9. **verify_jwt:** `false` (a função valida o token do usuário no código, com `auth.getUser`).
- **Chamada por:** `SubscriptionContext.createSubscription` no front.
- **Entrada (JSON):** `plan` (`mensal` | `anual`), `method` (`pix_automatic` | `pix_cycle`), `client_request_id` (UUID), `name`, `email`, `phone`, `document` (`{type, number}`), `address` (obrigatório só para `pix_automatic`).
- **Saída:** `201` com `subscription_id`, `status` e `pix` (`qrcode`, `qrcode_image`). Erros: `401`, `403` (origem), `409` (assinatura ativa, duplicada ou requisição conflitante), `422` (dados inválidos ou recusados pela UvviPay), `429`, `502`, `503`.
- **Regras:** origem restrita por `APP_ALLOWED_ORIGINS`; rate limit de 5 por minuto; trava contra assinatura ativa; idempotência por `client_request_id`; preço vem do plano configurado, nunca do cliente; sem `grace_period_days` (removido).
- **Variáveis:** `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `UVVIPAY_CLIENT_ID`, `UVVIPAY_CLIENT_SECRET`, `UVVIPAY_PLAN_ID_MENSAL`, `UVVIPAY_PLAN_ID_ANUAL`, `APP_ALLOWED_ORIGINS`.
- **Arquivos compartilhados:** `_shared/cors.ts`, `_shared/http.ts`, `_shared/validate.ts`, `_shared/status.ts`.

### `cancel-uvvipay-subscription`
- **Para que serve:** pede à UvviPay o cancelamento da assinatura do usuário logado.
- **Versão publicada:** 2. **verify_jwt:** `false` (valida o token no código).
- **Chamada por:** `SubscriptionContext.cancelSubscription`, a partir do pop-up de cancelamento em Mais.
- **Saída:** `202` com `cancellation_requested` (pedido enviado à UvviPay) ou `200` com `canceled` (já estava cancelada). Valida o token do usuário e aplica CORS.
- **Efeito no banco:** nenhum direto. O status final chega por `subscription.cancelled` no webhook. O acesso segue até `periodo_atual_fim`.
- **Variáveis:** as mesmas de criação, mais as de conexão com o Supabase.

### `uvvipay-webhook`
- **Para que serve:** recebe os eventos da UvviPay e atualiza assinaturas, cobranças de renovação e revogações.
- **Versão publicada:** 12. **verify_jwt:** `false` (a UvviPay não envia JWT; a autenticidade vem da assinatura HMAC).
- **Entrada:** corpo JSON com `event` (tipo do evento) e `id`. Cabeçalhos `X-UvviPay-Signature` e `X-UvviPay-Timestamp`.
- **Saída:** `200` (processado, duplicado ou ignorado), `401` (assinatura inválida), `400` (JSON inválido), `405` (método), `409` (em processamento, reenviar), `500` (falha temporária, reenviar).
- **Comportamento completo:** ver [assinatura-uvvipay.md](assinatura-uvvipay.md), seções 3 e 6.
- **Variáveis:** `UVVIPAY_WEBHOOK_SECRET`, `UVVIPAY_CLIENT_ID`, `UVVIPAY_CLIENT_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
- **Timeouts:** chamadas à UvviPay com 8 segundos cada (`WEBHOOK_UPSTREAM_TIMEOUT_MS`).

## Código compartilhado (`supabase/functions/_shared/`)
| Arquivo | Conteúdo |
|---|---|
| `uvvipay-signature.ts` | Verificação HMAC-SHA256 do webhook, com janela de 300 s e comparação em tempo constante. |
| `status.ts` | Mapeia eventos de assinatura para `subscriptions.status`. Também `isSubscriptionEvent`. |
| `renewal.ts` | Tratamento de `transaction.*` de renovação e de revogação (estorno/chargeback). Lê a referência `charge-…`. |
| `uvvipay-api.ts` | Cliente HTTP da UvviPay: `uvvipayGet` e `uvvipayPost`, com timeout e autenticação. |
| `http.ts` | Resposta JSON, URL base da UvviPay, timeout padrão e log sem dados pessoais. |
| `cors.ts` | CORS restrito por lista de origens. |
| `validate.ts` | Validação de CPF, CNPJ, CEP, UF, telefone e UUID. |
| `webhook.test.ts` | Testes do webhook (25 testes, `npm test`). Ver [testes-e-ci.md](testes-e-ci.md). |

## Funções publicadas que **não** existem mais no repositório
Estas funções estavam no Supabase, mas o código foi removido do repositório.

| Função | Estado publicado | Situação |
|---|---|---|
| `stripe-webhook` | Versão 33, responde 410 | Legado do Stripe. Pode ser apagada no painel. |
| `create-checkout-session` | Versão 42, responde 410 | Legado do Stripe. Pode ser apagada no painel. |
| `verify-checkout-session` | Versão 17, responde 410 | Legado do Stripe. Pode ser apagada no painel. |
| `create-customer-portal` | Versão 33, responde 410, `verify_jwt: true` | Legado do Stripe. Não tem código no repositório. Recomendado apagar no painel. |

Se alguma delas for republicada a partir do GitHub, a versão antiga volta. Por isso o recomendado é apagar.

## Divergência de configuração
`supabase/config.toml` ainda declara `stripe-webhook`, `create-checkout-session` e `verify-checkout-session`, e não declara as funções da UvviPay. A configuração real está no Supabase (tabela acima). Ver [limpeza-e-legado.md](limpeza-e-legado.md).

## Como publicar uma função
Não há CLI nem pipeline de deploy no projeto. Hoje a publicação é feita pelo assistente via API do Supabase, a partir do código do commit. Ao alterar uma função:
1. Atualizar o arquivo em `supabase/functions/`.
2. Publicar **todos** os arquivos importados (inclusive `_shared/`).
3. Conferir a versão e o `verify_jwt` com a listagem de funções.
4. Commitar a mesma alteração no repositório, para o código publicado e o código versionado não divergirem.

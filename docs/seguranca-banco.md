# Segurança do banco (Supabase)

Estado verificado em 26/11/2026. Itens revisados antes de produção.

## Tabelas com RLS ativo e sem policy
Acesso só pelo service role (funções de backend). Nenhum usuário final lê ou escreve direto.

- `uvvipay_webhook_events`: registro e deduplicação dos eventos da UvviPay.
- `uvvipay_creation_requests`: chaves de idempotência da criação de assinatura.
- `rate_limit_hits`: contagem de tentativas por usuário (limite de criação).

## Funções SECURITY DEFINER executáveis por `authenticated`
- `is_admin(uuid)` e `has_active_subscription(uuid)`: as políticas de RLS de receitas dependem delas, então o EXECUTE não pode ser revogado.
- Ambas checam que um usuário autenticado só consulta o próprio id. Não é brecha.
- O advisor do Supabase acusa esse ponto. Está avaliado como aceito.

## Proteção contra senha vazada
Desligada até esta revisão. Ligar em Auth, em Password Security.

## Limpeza automática
- `cleanup_uvvipay_tables()` roda todo dia às 03:00 UTC, pelo pg_cron.
- Remove eventos processados e chaves de idempotência com mais de 30 dias, e janelas de limite com mais de 1 hora.
- Eventos não processados nunca são apagados.

## Backup
Confirmar no painel do Supabase o plano e a política de backup antes de produção.

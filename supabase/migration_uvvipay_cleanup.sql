-- Limpeza das tabelas de apoio do fluxo de pagamento.
-- APLICADA no projeto alvmzypczzwzotjnvflc.
-- uvvipay_webhook_events: só eventos já processados, com mais de 30 dias (os não processados nunca são apagados).
-- uvvipay_creation_requests: chaves de idempotência com mais de 30 dias.
-- rate_limit_hits: janelas de limite com mais de 1 hora.

create or replace function public.cleanup_uvvipay_tables()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.uvvipay_webhook_events
   where processed_at is not null
     and received_at < now() - interval '30 days';

  delete from public.uvvipay_creation_requests
   where created_at < now() - interval '30 days';

  delete from public.rate_limit_hits
   where window_start < now() - interval '1 hour';
end;
$$;

revoke all on function public.cleanup_uvvipay_tables() from public, anon, authenticated;
grant execute on function public.cleanup_uvvipay_tables() to service_role;

-- Agendamento (pg_cron, todo dia às 03:00 UTC). Já criado no projeto:
--   create extension if not exists pg_cron;
--   select cron.schedule('uvvipay-cleanup', '0 3 * * *', $$select public.cleanup_uvvipay_tables()$$);

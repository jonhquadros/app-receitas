-- Keep-alive do projeto gratuito do Supabase (evita pausa por inatividade).
-- APLICADA no projeto alvmzypczzwzotjnvflc em 2026-12-10.
-- Job: supabase-keepalive, a cada 12 horas (0 */12 * * *), grava um ping no banco.
-- Observacao: uma chamada HTTP via pg_net foi testada e retornou 401; por isso o job faz so a escrita no banco.

create table if not exists public.keepalive_log (
  id int primary key default 1 check (id = 1),
  last_ping timestamptz not null default now(),
  pings bigint not null default 0
);
alter table public.keepalive_log enable row level security;
revoke all on public.keepalive_log from anon, authenticated;
grant all on public.keepalive_log to service_role;
insert into public.keepalive_log (id) values (1) on conflict (id) do nothing;

create or replace function public.keepalive_ping()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.keepalive_log set last_ping = now(), pings = pings + 1 where id = 1;
end;
$$;
revoke all on function public.keepalive_ping() from public, anon, authenticated;
grant execute on function public.keepalive_ping() to service_role;

-- Agendamento (ja criado no projeto):
--   select cron.schedule('supabase-keepalive', '0 */12 * * *', $$select public.keepalive_ping();$$);
-- Para conferir: select * from public.keepalive_log;   (last_ping deve ser recente)

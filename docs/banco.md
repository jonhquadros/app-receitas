# Banco de dados (Supabase / Postgres)

Projeto: `alvmzypczzwzotjnvflc`. Schema `public`. Colunas verificadas no banco em 27/11/2026.

## Tabelas

### Conteúdo
| Tabela | Colunas principais | Uso |
|---|---|---|
| `recipes` | `id`, `numero`, `titulo`, `categoria`, `uso_tradicional`, `tempo_*`, `rendimento`, `como_utilizar`, `melhor_momento`, `armazenamento`, `substituicoes`, `atencao`, `is_preview` | Receitas. `is_preview` marca as receitas de prévia. |
| `recipe_ingredients`, `recipe_steps`, `recipe_tips`, `recipe_utensils` | `recipe_id`, `ordem`, `texto` | Itens ordenados de cada receita. |
| `recipe_tags`, `tags` | `nome` | Etiquetas de receita. |
| `ingredient_guide` | `nome_popular`, `nome_cientifico`, `slug`, `categoria`, `como_*`, `cuidados`, `interacoes`, `ordem`, `ativo` | Guia de ingredientes. |
| `measures_guide` | `medida`, `equivalencia` | Guia de medidas. |
| `techniques` | `nome`, `descricao`, `quando_usar` | Técnicas de preparo. |
| `shopping_lists` | `tipo`, `grupo`, `itens` (jsonb) | Listas de compras. |
| `calendar_days` | `dia`, `receitas` (array), `observacao` | Calendário de 30 dias. |

### Usuário
| Tabela | Colunas principais | Uso |
|---|---|---|
| `profiles` | `id`, `nome`, `tema`, `role`, `created_at` | Perfil. `role = 'admin'` dá acesso ao painel. |
| `favorites` | `user_id`, `recipe_id` | Favoritos no banco. **O front não usa hoje**: os favoritos ficam no `localStorage`. |

### Assinatura e pagamento
| Tabela | Colunas principais | Uso |
|---|---|---|
| `subscriptions` | `user_id`, `status`, `plano`, `periodo_atual_fim`, `current_period_end`, `manual_override`, `payment_provider`, `uvvipay_customer_id`, `uvvipay_subscription_id`, `uvvipay_plan_id`, `updated_at` | **Uma linha por usuário.** Estado da assinatura. Ver [assinatura-uvvipay.md](assinatura-uvvipay.md). |
| `renewal_charges` | `transaction_id` (pk), `user_id`, `subscription_id`, `invoice_id`, `attempt`, `amount_cents`, `pix_code`, `pix_expires_at`, `status` | Cobranças Pix de renovação. `status` ∈ `waiting_payment`, `expired`, `paid`. |
| `uvvipay_webhook_events` | `event_id` (pk), `event_type`, `subscription_id`, `received_at`, `processed_at` | Deduplicação e controle de processamento dos eventos. |
| `uvvipay_creation_requests` | `user_id`, `idempotency_key`, `payload_hash`, `subscription_id`, `created_at` | Idempotência da criação de assinatura. |
| `rate_limit_hits` | `key`, `window_start`, `hits` | Contagem para o limite de tentativas. |
| `keepalive_log` | `id` (sempre 1), `last_ping`, `pings` | Ping do keep-alive. Só o service role acessa. |

### Colunas legadas do Stripe
`subscriptions.stripe_customer_id` e `stripe_subscription_id` continuam no banco, sem uso. Não remover sem revisar o histórico de dados.

## Regras de acesso
- Receitas só são lidas por usuário autenticado **com** `has_active_subscription(auth.uid())` (assinante ativo ou admin). Visitantes não leem nenhuma receita.
- Desde 22/12/2026, a coluna `is_preview` não libera mais leitura. Ela permanece no banco sem efeito.
- Visitantes (`anon`) recebem erro de permissão ao consultar `recipes` (a função `has_active_subscription` não tem `EXECUTE` para `anon`). O app não faz essa consulta sem login.
- Tabelas de pagamento só são acessadas pelo service role, dentro das Edge Functions e pelo pg_cron.

## Funções SQL (schema `public`)
Verificado no banco em 27/11/2026.

| Função | Argumentos | Segurança | Papel |
|---|---|---|---|
| `has_active_subscription` | `user_id_param uuid` | SECURITY DEFINER | Regra de acesso (ver [assinatura-uvvipay.md](assinatura-uvvipay.md), seção 4). Só responde sobre o próprio usuário logado. |
| `is_admin` | `user_id_param uuid` | SECURITY DEFINER | Verifica o papel admin. Usada nas políticas e pela regra de acesso. |
| `consume_rate_limit` | `p_key text, p_limit int, p_window_seconds int` | SECURITY DEFINER | Conta tentativas; usada pela criação de assinatura. |
| `cleanup_uvvipay_tables` | — | SECURITY DEFINER | Limpeza diária (pg_cron). Só `service_role` executa. |
| `keepalive_ping` | — | SECURITY DEFINER | Grava um ping em `keepalive_log` (job a cada 12 horas). Só `service_role` executa. |
| `handle_new_user_profile` | — | SECURITY DEFINER | **Trigger** `on_auth_user_created` em `auth.users`: cria o perfil no cadastro. Nome por `nome`, `full_name`, `name` ou e-mail. Primeira conta vira administradora. |
| `prevent_profile_role_escalation` | — | SECURITY DEFINER | **Trigger** `trg_prevent_role_escalation` em `profiles`: impede o usuário de se promover a admin. |
| `recipes_search_vector` | `titulo, categoria, uso` (text) | INVOKER | Função auxiliar da busca de texto (sem acento). |
| `immutable_unaccent`, `unaccent`, `unaccent_init`, `unaccent_lexize` | — | INVOKER | Funções da extensão `unaccent`, usadas pela busca. |
| `rls_auto_enable` | — | SECURITY DEFINER | **Não documentada no repositório.** Origem a confirmar antes de produção. |

## Agendamentos (pg_cron)
- `uvvipay-cleanup`: `0 3 * * *`, chama `cleanup_uvvipay_tables()`.
- `supabase-keepalive`: `0 */12 * * *`, chama `keepalive_ping()`. Grava um ping em `keepalive_log` para o projeto gratuito não pausar por inatividade. Ver `supabase/migration_keepalive.sql`.
  - Remove eventos processados com mais de 30 dias.
  - Remove chaves de idempotência com mais de 30 dias.
  - Remove janelas de limite com mais de 1 hora.
  - Nunca remove eventos não processados.

## Segurança
Ver [seguranca-banco.md](seguranca-banco.md): RLS, advisors, decisões sobre `SECURITY DEFINER`.

## Migrations e schemas
Os arquivos ficam em `supabase/`. **Estão aplicados no banco** (conferido em `schema_migrations`), exceto quando indicado.

| Arquivo | Conteúdo real | Ordem sugerida |
|---|---|---|
| `schema.sql` | Schema inicial: tabelas de conteúdo (receitas, ingredientes, passos, dicas, utensílios, tags), RLS e busca. Inclui a receita de teste 004. | 1 |
| `seed_recipe_004.sql` | Receita de teste 004 (dados de exemplo). | — |
| `schema_fase3.sql` | Cria `user_favorites` e as políticas de RLS da fase 3. | 2 |
| `migration_fase4_auth_admin.sql` | Tabela `profiles`, função `is_admin`, triggers de perfil e bloqueio de escalonamento de papel. | 3 |
| `migration_fase4_grants_policies.sql` | Permissões para o papel `authenticated` nas tabelas, com RLS filtrando usuário comum e admin. | 4 |
| `migration_fase7_subscriptions.sql` | Colunas adicionais em `subscriptions` (`plano`, `periodo_atual_fim`, `manual_override`). Ainda com nomes do Stripe. | 5 |
| `migration_producao_security_hardening.sql` | Redefine `has_active_subscription` com endurecimento (só o próprio usuário pode consultar). **Substituída** em parte pela migration de acesso cancelado. | 6 |
| `migration_uvvipay_fase1_suporte.sql` | Colunas da UvviPay em `subscriptions` (`payment_provider`, `uvvipay_*`). Já aplicada. | 7 |
| `migration_uvvipay_service_role_grants.sql` | Permissões do service role nas tabelas da UvviPay (sem isso, a gravação falha com 42501). Já aplicada. | 8 |
| `migration_uvvipay_revoke_anon_authenticated.sql` | Remove de `anon` e `authenticated` as permissões nas tabelas da UvviPay. Já aplicada. | 9 |
| `migration_uvvipay_renewal_charges.sql` | Tabela `renewal_charges` com RLS (leitura própria). Aplicada. | 10 |
| `migration_uvvipay_webhook_processed_at.sql` | Coluna `processed_at` e marcação dos eventos antigos como concluídos. Aplicada. | 11 |
| `migration_uvvipay_cleanup.sql` | Função `cleanup_uvvipay_tables` e agendamento pg_cron. Aplicada. | 12 |
| `migration_uvvipay_acesso_cancelado.sql` | Redefine `has_active_subscription` para aceitar `canceled` até o fim do período. **Versão vigente.** Aplicada. | 13 |
| `migration_google_login_nome.sql` | Redefine `handle_new_user_profile`: o nome vem de `nome`, `full_name`, `name` ou da parte do e-mail antes do `@`. Regra de primeira conta administradora mantida. Aplicada. | 14 |
| `migration_remove_previa.sql` | Recria as políticas de leitura de `recipes` e das tabelas filhas sem a condição `is_preview`, usando `CASE` para não chamar `has_active_subscription` para `anon`. Aplicada em 22/12/2026. | 16 |
| `migration_keepalive.sql` | Tabela `keepalive_log`, função `keepalive_ping()` e job `supabase-keepalive` (a cada 12 horas). Aplicada. | 15 |

**Atenção à ordem:** `has_active_subscription` aparece em três migrations. A versão vigente é a da última (`migration_uvvipay_acesso_cancelado.sql`). Ao recriar o banco do zero, rodar as migrations na ordem da tabela, sem pular nenhuma.

Arquivos de dados de apoio: `sample_batch_350_format.json` (formato de importação em lote das 350 receitas).

## Ferramentas de consulta úteis
```sql
-- Eventos da UvviPay ainda não processados (deve ser zero)
select * from uvvipay_webhook_events where processed_at is null;

-- Situação de uma assinatura
select * from subscriptions where user_id = '<uuid>';

-- Cobranças de renovação recentes
select * from renewal_charges order by created_at desc limit 20;
```

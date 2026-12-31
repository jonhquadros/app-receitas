# Limpeza e legado

Itens que ainda existem no repositório ou no Supabase e não são usados pelo produto atual. Não remover sem conferir a seção de "antes de remover".

## Legado do Stripe
| Item | Onde está | Situação | Ação recomendada |
|---|---|---|---|
| Funções `stripe-webhook`, `create-checkout-session`, `verify-checkout-session`, `create-customer-portal` | Supabase (respondem 410) | Desativadas. `create-customer-portal` sem código no repositório. | Apagar no painel do Supabase. |
| Entradas do Stripe em `supabase/config.toml` | Repositório | Referenciam funções que não existem mais. | Remover do arquivo. |
| Colunas `stripe_customer_id` e `stripe_subscription_id` em `subscriptions` | Banco | Sem uso. | Manter por enquanto. Remover só depois de revisar o histórico. |
| Migration `migration_fase7_subscriptions.sql` | Repositório | Criou colunas com nomes do Stripe. Já aplicada. | Manter como histórico. |

**Antes de remover o Stripe por completo:** confirmar no painel do Stripe que não há cobrança recorrente restante.

## Configuração do Supabase desatualizada
- `supabase/config.toml` não declara `verify_jwt` das funções da UvviPay. No Supabase, elas estão com `verify_jwt: false`, o que é o correto para o webhook e para as funções que validam o token no código.
- Alinhar o arquivo com o que está publicado, para ninguém se confundir numa próxima publicação.

## Variáveis de ambiente não usadas
- `GEMINI_API_KEY` e `APP_URL` em `.env.example`: vêm de um template antigo. Nenhuma usada pelo código atual (confirmar com busca antes de remover).

## Scripts de auditoria e teste (`scripts/`)
Arquivos de auditorias antigas e testes contra o banco real (`audit-*.ts`, `test-*.ts`, `verify-supabase-live.ts`, `deep-audit-fase2.ts`, `run-fase7-audit.ts`). Somam cerca de 2 mil linhas.
- Não rodam no CI.
- Dependem de credenciais e de dados de teste.
- Um deles, `test-fase3.ts`, já foi removido por importar um arquivo inexistente.
- **Recomendação:** mover para uma pasta `scripts/legado/` ou remover os que não são mais usados. Antes de remover, conferir com o cliente.

## Arquivos de apoio
- `supabase/sample_batch_350_format.json`: exemplo de importação em lote. Útil para o Admin. Manter.
- `supabase/.temp/`: artefatos da CLI do Supabase. Não versionar.
- `supabase/seed_recipe_004.sql`: receita de teste. Não usar em produção.

## Gerenciadores de pacote
- O projeto tem `bun.lock` e usa `npm` no CI e nos comandos. Decidir um só.
- Hoje: `npm`, com `.npmrc` (`legacy-peer-deps=true`). O `bun.lock` fica sem uso.

## Comentários e textos com nomes antigos
- Comentários no código que citam "fase" ou "Stripe" podem confundir. Revisar ao tocar nos arquivos.

## O que NÃO é legado
- Tabela `favorites` e `user_favorites`: a segunda é usada pela migration da fase 3, mas o front usa `localStorage`. Antes de remover, decidir se favoritos vão para o banco.
- Função `rls_auto_enable`: **não é legado conhecido.** Não mexer até confirmar a origem.

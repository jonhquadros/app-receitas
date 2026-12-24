# Operação

Guia para publicar, diagnosticar e manter o projeto. Para o estado atual e as pendências, ver [CONTEXTO.md](CONTEXTO.md) e [pendencias.md](pendencias.md).

## 1. Variáveis de ambiente

### Front (Vite, arquivo `.env` local e variáveis da Vercel)
| Variável | Uso | Observação |
|---|---|---|
| `VITE_SUPABASE_URL` | URL do projeto Supabase | Pública. |
| `VITE_SUPABASE_ANON_KEY` | Chave pública do Supabase | Pública. A segurança depende de RLS. |

Sem essas variáveis, `src/lib/supabase.ts` não cria o cliente e o app não carrega dados.

`GEMINI_API_KEY` e `APP_URL` aparecem em `.env.example` por causa de um template antigo. Não são usadas pelo código atual (ver [limpeza-e-legado.md](limpeza-e-legado.md)).

### Edge Functions (painel do Supabase, em Edge Functions → Secrets)
| Variável | Usada por | Descrição |
|---|---|---|
| `SUPABASE_URL` | todas | Preenchida pelo Supabase. |
| `SUPABASE_ANON_KEY` | criação e cancelamento | Usada para validar o token do usuário. |
| `SUPABASE_SERVICE_ROLE_KEY` | todas | **Segredo.** Acesso total ao banco. |
| `UVVIPAY_CLIENT_ID` | criação, cancelamento, webhook | Credencial da API. |
| `UVVIPAY_CLIENT_SECRET` | criação, cancelamento, webhook | **Segredo.** |
| `UVVIPAY_WEBHOOK_SECRET` | webhook | Secret HMAC cadastrado no endpoint da UvviPay. **Segredo.** |
| `UVVIPAY_PLAN_ID_MENSAL` | criação | ID do plano mensal na UvviPay. |
| `UVVIPAY_PLAN_ID_ANUAL` | criação | ID do plano anual na UvviPay. |
| `APP_ALLOWED_ORIGINS` | criação, cancelamento | Lista de origens separadas por vírgula. Sem ela, vale a lista padrão de `_shared/cors.ts`. |

**Nunca** colocar segredos no repositório, no `.env.example` ou no front.

## 2. Publicação

### Front
- Vercel publica automaticamente a partir da branch. Cada commit gera um preview.
- Produção: branch a definir (ver [decisoes.md](decisoes.md)).

### Banco (migrations)
- Aplicadas pelo assistente via API, depois de autorização.
- Todo SQL aplicado deve ir para `supabase/` no mesmo commit, para o repositório refletir o banco.

### Edge Functions
- Publicadas pelo assistente via API, a partir do código do commit.
- Procedimento e cuidados em [edge-functions.md](edge-functions.md#como-publicar-uma-função).

## 3. Fluxo de trabalho com patches

A integração do GitHub usada pelo assistente não tem permissão de escrita. Por isso:

1. O assistente cria a alteração e gera um arquivo `.patch`, testado numa árvore limpa.
2. Você baixa o patch e salva em `C:\Users\wjquadros\Downloads`.
3. No cmd, dentro da pasta do projeto:

```
cd C:\Users\wjquadros\Downloads\app-receitas\app-receitas
git checkout pagamento-uvvipay
git pull
git apply C:\Users\wjquadros\Downloads\<arquivo>.patch
git status
```

4. Conferir a lista de arquivos do `git status`. Se houver algo além do esperado, parar e enviar a saída.
5. Commitar só os caminhos esperados (nunca `git add .` sem olhar):

```
git add <caminhos>
git commit -m "<mensagem>"
git push origin pagamento-uvvipay
```

### Armadilhas conhecidas
- **Caminhos de exemplo:** copiar `C:\caminho\...` literalmente faz o `git apply` falhar. Usar o caminho real.
- **Patches cumulativos:** um patch gerado com alterações locais não commitadas pode incluir mudanças já enviadas. Ao aplicar, sempre conferir se a base é o commit atual do GitHub.
- **`package-lock.json`:** aparece como não rastreado. Está no `.gitignore` desde o commit de cancelamento. Não commitar.
- **`package.json` modificado na pasta de fora:** a pasta `app-receitas` que contém o repositório (um nível acima) é outro repositório, na branch `main`. Não usar para commits do projeto.

## 4. Diagnóstico

### Logs
- Edge Functions: painel do Supabase → Edge Functions → logs. O assistente também consulta esses logs.
- Os logs usam uma linha JSON com `where` (onde ocorreu) e campos sem dados pessoais. Exemplos:

| `where` | Significado |
|---|---|
| `webhook_signature` | Assinatura do webhook inválida. Checar `UVVIPAY_WEBHOOK_SECRET`. |
| `webhook_unknown_subscription` | Evento de assinatura sem linha no banco. |
| `transaction_unmapped` | Transação sem `charge-…`. Mostra as chaves do payload para diagnóstico. |
| `renewal_invoice_lookup` | Falha ao consultar a fatura na UvviPay. Webhook pede reenvio. |
| `renewal_no_pix_code` | `waiting_payment` sem código Pix. Webhook pede reenvio. |
| `revocation_applied` | Estorno/chargeback aplicado e cancelamento pedido. |
| `revocation_cancel_retry` | Cancelamento na UvviPay falhou (5xx/429/rede). Reenvio pedido. |
| `upstream_status` | Erro da UvviPay na criação, com o código (`code`). |
| `current_lookup`, `idem_insert`, `rate_limit` | Falhas de banco na criação. |

### Banco
Consultas úteis em [banco.md](banco.md#ferramentas-de-consulta-úteis).

### Problemas comuns
| Sintoma | Causa provável | O que fazer |
|---|---|---|
| Cliente pagou e não liberou acesso | Pagamento sem `charge-…` ou webhook não chegou | Ver `transaction_unmapped` e `subscription.activated` nos logs. |
| Criação recusada com 422 | Dados recusados pela UvviPay | Ver `upstream_status` e o `code`. Endereço incompleto para Pix Automático é o caso mais comum. |
| Criação recusada com 409 "assinatura neste plano" | UVV154158 | Cliente já tem assinatura no mesmo plano na UvviPay. |
| CORS bloqueado no preview | Origem fora de `APP_ALLOWED_ORIGINS` | Adicionar o domínio do preview à variável. |
| Acesso cortado sem motivo | `past_due` ou `periodo_atual_fim` vencido | Conferir `subscriptions` do usuário. |
| Dados de cobrança sumiram do modal de renovação | Cobrança antiga ou expirada | Ver `renewal_charges` do usuário. |

## 4b. Projeto gratuito: pausa por inatividade
- No plano gratuito, o Supabase pausa o projeto após uma semana sem atividade no banco.
- Pausado **não é apagado**: pode ser restaurado pelo painel em até 90 dias.
- Proteção atual: job `supabase-keepalive` grava um ping a cada 12 horas (ver `migration_keepalive.sql`).
- Não está documentado aqui se a escrita feita pelo pg_cron conta como atividade. Por isso, a rotina manual abaixo continua necessária.
- Execuções automáticas confirmadas em 10/12/2026, 12:00 UTC, e em 11/12/2026, 00:00 UTC (ambas `succeeded`). Intervalo de 12 horas funcionando.
- Verificar pelo menos uma vez por semana: `select last_ping from keepalive_log;` (deve ser recente) e o status do projeto no painel.
- Se o projeto aparecer pausado: restaurar pelo painel imediatamente, antes dos 90 dias.
- Não usar ferramentas externas de ping sem antes ler o SQL que elas executam.

## 5. Rotina
- **Diária (automática):** limpeza das tabelas de apoio às 03:00 UTC.
- **A cada alteração de código:** rodar `npm test`, `npm run lint` e `npm run build`.
- **A cada mudança no banco:** registrar a migration em `supabase/` e atualizar [banco.md](banco.md).
- **Semanal:** conferir o status do projeto no painel e o `last_ping` de `keepalive_log`.
- **Mensal:** conferir alertas (quando existirem), eventos sem processamento e assinaturas `past_due`.

## 6. Segurança operacional
- Rotacionar `UVVIPAY_CLIENT_SECRET` e `UVVIPAY_WEBHOOK_SECRET` se houver suspeita de vazamento. Lembrar que o webhook precisa do mesmo secret cadastrado na UvviPay.
- Não colar segredos em conversas, e-mails ou commits.
- Ver [seguranca-banco.md](seguranca-banco.md).

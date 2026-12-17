# Arquitetura

## Visão geral

```
Navegador (PWA)                   Vercel
  React + Vite + Tailwind  ───────▶ hospeda o build (dist/)
        │
        │ supabase-js (chave pública, RLS)
        ▼
Supabase (projeto alvmzypczzwzotjnvflc)
  ├── Postgres: receitas, favoritos, perfis, assinaturas, cobranças, eventos
  ├── Auth: e-mail e senha
  ├── Edge Functions: create-uvvipay-subscription, cancel-uvvipay-subscription,
  │                   uvvipay-webhook
  └── pg_cron: limpeza diária das tabelas de apoio
        ▲                     │
        │ webhook (HTTPS,     │ API (client-id / client-secret)
        │ assinatura HMAC)    ▼
        └──────────────── UvviPay (api.uvvipay.com.br)
                           Pix Automático, Pix a cada renovação, painel
```

## Front (`src/`)
- Ponto de entrada: `main.tsx` → `App.tsx`.
- Navegação por abas (`BottomNav`): Início, Busca, Favoritos, Mais. Admin é uma tela à parte (`AdminView`), para o perfil administrador.
- Estado global em contextos (`src/context/`): autenticação, assinatura, favoritos, receitas recentes, tema e tamanho de fonte.
- Acesso a dados: `services/recipeService.ts` (busca paginada via RPC/consultas) e `lib/supabase.ts` (cliente).
- Conteúdo estático: `data/` (guias de ingredientes e módulos, usados offline).
- PWA: `public/sw.js` (service worker, registrado só em produção), `manifest.webmanifest`, ícones.

Detalhes em [estrutura-front.md](estrutura-front.md).

## Backend (`supabase/`)
- Edge Functions para tudo que mexe com dinheiro. O navegador nunca fala direto com a UvviPay.
- Código compartilhado em `functions/_shared/`: verificação de assinatura, mapeamento de status, cliente HTTP da UvviPay, validação de CPF/CNPJ/CEP etc.
- Banco com RLS. O usuário só lê as próprias linhas de assinatura e cobranças. Escrita de pagamento é feita só pelo service role, dentro das funções.

Detalhes em [edge-functions.md](edge-functions.md) e [banco.md](banco.md).

## Pagamentos (UvviPay)
- Criação: a função cria o cliente e a assinatura na UvviPay e devolve o QR Code do primeiro Pix.
- Confirmação: a UvviPay avisa por webhook. A liberação de acesso depende **somente** do webhook, nunca da resposta da criação.
- Cobrança recorrente: no Pix Automático, a UvviPay cobra sozinha. No Pix a cada renovação, a UvviPay gera um Pix novo por ciclo, que chega pelo webhook.

Detalhes em [assinatura-uvvipay.md](assinatura-uvvipay.md).

## Fronteiras de segurança
- Chave pública do Supabase no front (`VITE_SUPABASE_ANON_KEY`). Segura, porque o acesso depende de RLS.
- Credenciais da UvviPay e secret do webhook só nas variáveis das Edge Functions.
- Service role só nas Edge Functions e no pg_cron.
- CORS restrito por `APP_ALLOWED_ORIGINS`.
- Rate limit de criação de assinatura: 5 tentativas por minuto por usuário.

## Ambientes
- Desenvolvimento: `npm run dev`, apontando para o mesmo projeto Supabase (não há projeto separado de teste).
- Preview: Vercel gera um preview por branch. O preview da branch `pagamento-uvvipay` precisa estar em `APP_ALLOWED_ORIGINS` para criar assinatura.
- Produção: a definir (ver [pendencias.md](pendencias.md)). Não há projeto Supabase separado de produção ainda.

# Seu Neco — Receitas Naturais

Aplicativo (PWA) de receitas naturais (chás, sucos, infusões) para o público de 35 a 65 anos.
Conteúdo vindo de um ebook com ~350 receitas, com módulos de ingredientes, medidas, técnicas, lista de compras e calendário de 30 dias.

Assinatura paga via **UvviPay** (Pix Automático e Pix a cada renovação). Login com e-mail e senha ou com Google. Backend no **Supabase**. Front na **Vercel**.

## Documentação

Comece por **[docs/CONTEXTO.md](docs/CONTEXTO.md)** se for retomar o projeto em uma nova conversa.

| Documento | Conteúdo |
|---|---|
| [docs/CONTEXTO.md](docs/CONTEXTO.md) | Resumo do estado atual, decisões e pendências. Leitura inicial. |
| [docs/arquitetura.md](docs/arquitetura.md) | Como as partes se conectam: front, Supabase, UvviPay, Vercel. |
| [docs/estrutura-front.md](docs/estrutura-front.md) | Telas, componentes, contextos, serviços e dados locais. |
| [docs/assinatura-uvvipay.md](docs/assinatura-uvvipay.md) | Fluxos de assinatura, webhook, estados, acesso, cancelamento e estorno. |
| [docs/edge-functions.md](docs/edge-functions.md) | Cada função do Supabase: o que faz, autenticação e variáveis. |
| [docs/banco.md](docs/banco.md) | Tabelas, funções, políticas de acesso e migrations. |
| [docs/seguranca-banco.md](docs/seguranca-banco.md) | Revisão de segurança do banco (advisors, RLS, funções). |
| [docs/operacao.md](docs/operacao.md) | Variáveis, publicação, logs, diagnóstico e fluxo de trabalho com patches. |
| [docs/testes-e-ci.md](docs/testes-e-ci.md) | Testes, lint, build e o workflow de CI. |
| [docs/decisoes.md](docs/decisoes.md) | Registro de decisões de produto e técnicas, com data. |
| [docs/pendencias.md](docs/pendencias.md) | Checklist do que falta para produção. |
| [docs/limpeza-e-legado.md](docs/limpeza-e-legado.md) | O que é legado, o que pode ser removido e o que é ruído. |
| [docs/changelog.md](docs/changelog.md) | Histórico de alterações, planejamento e validações, do mais recente para o mais antigo. |
| [docs/planejamento-design.md](docs/planejamento-design.md) | Fases do planejamento de design e status de cada uma. |
| [docs/especificacao-imagens.md](docs/especificacao-imagens.md) | Formato e tamanho do mascote e da ilustração de login. |
| [docs/login-google-fase2.md](docs/login-google-fase2.md) | Tela de login: o que foi feito, decisões e teste no preview. |
| [docs/configuracao-google-login.md](docs/configuracao-google-login.md) | Passo a passo do login com Google (Google Cloud e Supabase). |
| [docs/roteiro-testes-pagamento.md](docs/roteiro-testes-pagamento.md) | Roteiro dos testes de pagamento (Pix da fatura, cancelamento, estorno). |

## Como rodar

Requisitos: Node 22 e npm. No Windows, use `npm.cmd` no PowerShell (ou `npm` no cmd).

```
npm install --legacy-peer-deps
npm run dev        # desenvolvimento, porta 3000
npm run build      # gera dist/
npm run lint       # tsc --noEmit
npm test           # testes do webhook da UvviPay
```

`--legacy-peer-deps` é necessário por conflito de peer dependencies entre `vite` 8 e `esbuild` (já existe no projeto). O arquivo `.npmrc` faz isso automaticamente para o CI.

Variáveis do front: ver `.env.example` e [docs/operacao.md](docs/operacao.md).

## Estrutura de pastas (resumo)

```
src/              front (React + Vite + Tailwind)
  views/          telas principais (Home, Busca, Favoritos, Mais, Admin)
  components/     modais, paywall, pix, banners, módulos
  context/        estado global (auth, assinatura, favoritos, tema, fonte...)
  services/       acesso a dados (busca paginada, mapeamento)
  types/          tipos de receita, módulos, assinatura e banco
  data/           conteúdo estático (guias de ingredientes e módulos)
  utils/          importador de lotes, matcher de guias
supabase/
  functions/      Edge Functions (UvviPay)
  functions/_shared/  código compartilhado e testes do webhook
  *.sql           migrations e schemas (ver docs/banco.md)
  config.toml     configuração de funções (ver docs/limpeza-e-legado.md)
scripts/          scripts de auditoria e teste contra o banco real (ver docs/limpeza-e-legado.md)
docs/             esta documentação
.github/workflows/  CI (frontend, lint, build, checagem de tipos das funções)
public/           sw.js (service worker), manifest, ícones
```
